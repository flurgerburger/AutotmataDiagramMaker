import { compileRegexToDFA } from '../../utils/regex/dfaMinimizer.ts';

export function compilePatternToTM(patternRaw: string): {
  code: string;
  defaultInput: string;
} {
  const pattern = patternRaw.trim();

  // 1. Check for special language patterns like a^n b^n or 0^n 1^n
  if (/^a\^?n\s*b\^?n$/i.test(pattern) || pattern === 'a^nb^n' || pattern === 'anbn') {
    const code = `# Turing Machine Auto-Compiled for Language: L = { a^n b^n | n >= 0 }
# Split Start Block [L# | R], Move Nodes (R/L), and Erase Terminals (E Ⓨ R / E Ⓝ R)

start_split: L# | R

# Transitions from split start block
start_split -- a --> r1
start_split -- b --> ENR
start_split -- # --> EYR

# State r1 (R): scans right over 'a's, marks first 'a'
r1 -- a --> r1
r1 -- b --> r2
r1 -- # --> ENR

# State r2 (R): scans right over 'b's to matching pair
r2 -- b --> r2
r2 -- # --> l1
r2 -- a --> ENR

# State l1 (L): rewinds left back towards start
l1 -- b --> l1
l1 -- a --> l2
l1 -- # --> EYR

# State l2 (L): rewinds across 'a's to blank #
l2 -- a --> l2
l2 -- # --> start_split
`;
    return { code, defaultInput: 'aabb' };
  }

  // 2. Regular Expression Recognizer TM
  // Strip optional wrapping '#' (e.g. #bbb(a|b)*# -> bbb(a|b)*)
  let cleanRegex = pattern;
  if (cleanRegex.startsWith('#') && cleanRegex.endsWith('#') && cleanRegex.length > 2) {
    cleanRegex = cleanRegex.slice(1, -1);
  }

  // Compile regex to minimized DFA
  const dfa = compileRegexToDFA(cleanRegex, false);
  const alphabet = dfa.alphabet;

  // Map DFA states to R move nodes: r0, r1, r2, ...
  const stateToTM = new Map<string, string>();
  dfa.states.forEach((st, idx) => {
    stateToTM.set(st, `r${idx}`);
  });

  const lines: string[] = [
    `# Turing Machine Auto-Compiled from Expression: ${pattern}`,
    `# Visual Style: Split Start [L# | R], Rounded R/L Nodes, E Ⓨ R / E Ⓝ R Terminals`,
    '',
    'start_split: L# | R',
    '',
  ];

  // From split start block:
  // Mirrors transitions from DFA start state
  const dfaStart = dfa.startState;
  const startAccept = dfa.acceptStates.includes(dfaStart);

  // Transitions from start_split
  const startTransitions = dfa.transitions.filter(t => t.source === dfaStart);
  for (const t of startTransitions) {
    const tmTarget = stateToTM.get(t.target) || 'r0';
    lines.push(`start_split -- ${t.symbol} --> ${tmTarget}`);
  }

  // Missing symbols from start_split lead to R#_ENR (or ENR if single symbol)
  const coveredFromStart = new Set(startTransitions.flatMap(t => t.symbol.split(',').map(s => s.trim())));
  const missingFromStart = alphabet.filter(a => !coveredFromStart.has(a));
  if (missingFromStart.length > 0) {
    lines.push(`start_split -- ${missingFromStart.join(', ')} --> R#_ENR`);
  }

  // On # from start_split
  lines.push(`start_split -- # --> ${startAccept ? 'EYR' : 'ENR'}`);
  lines.push('');

  // R move nodes: r0, r1, r2, ...
  dfa.states.forEach(st => {
    const rId = stateToTM.get(st)!;
    const isAccept = dfa.acceptStates.includes(st);
    const outgoing = dfa.transitions.filter(t => t.source === st);

    lines.push(`# State ${rId} (R) [from DFA state ${st}]`);
    for (const t of outgoing) {
      const tmTarget = stateToTM.get(t.target) || rId;
      lines.push(`${rId} -- ${t.symbol} --> ${tmTarget}`);
    }

    // Missing symbols lead to prefixed reject terminal R#_ENR
    const covered = new Set(outgoing.flatMap(t => t.symbol.split(',').map(s => s.trim())));
    const missing = alphabet.filter(a => !covered.has(a));
    if (missing.length > 0) {
      lines.push(`${rId} -- ${missing.join(', ')} --> R#_ENR`);
    }

    // On blank #: if accept state, go to EYR (E Ⓨ R); else ENR (E Ⓝ R)
    lines.push(`${rId} -- # --> ${isAccept ? 'EYR' : 'ENR'}`);
    lines.push('');
  });

  // Prefixed Reject Terminal self-loops
  if (alphabet.length > 0) {
    lines.push('# Prefixed Non-accepting Terminal: scans unread symbols to # and erases');
    lines.push(`R#_ENR -- ${alphabet.join(', ')} --> R#_ENR`);
    lines.push('R#_ENR -- # --> ENR');
  }

  const defaultInput = pattern.includes('bbb') ? 'bbba' : alphabet.length > 0 ? alphabet[0].repeat(2) : 'a';

  return { code: lines.join('\n'), defaultInput };
}
