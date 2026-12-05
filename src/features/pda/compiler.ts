import { parseCFG } from '../cfg/parser.ts';

export function compilePatternToPDA(inputRaw: string): {
  code: string;
  defaultInput: string;
} {
  const input = inputRaw.trim();

  // 1. Shorthand template: a^n b^n
  if (/^a\^?n\s*b\^?n$/i.test(input) || input === 'anbn') {
    const code = `# Pushdown Automaton for Language: L = { a^n b^n | n >= 0 }
states: q0, q1, q2
start: q0
accept: q2

# Read 'a', push 'A'
q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0

# Read 'b', pop 'A'
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1

# Accept on Z0
q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
`;
    return { code, defaultInput: 'aaabbb' };
  }

  // 2. Shorthand template: Palindromes w c w^R
  if (/palindrom/i.test(input) || /w\s*c\s*w\^?R/i.test(input)) {
    const code = `# Pushdown Automaton for Palindromes: w c w^R
states: q_read, q_match, q_acc
start: q_read
accept: q_acc

q_read -- a, Z0 -> aZ0 --> q_read
q_read -- a, a -> aa --> q_read
q_read -- a, b -> ab --> q_read
q_read -- b, Z0 -> bZ0 --> q_read
q_read -- b, a -> ba --> q_read
q_read -- b, b -> bb --> q_read

q_read -- c, a -> a --> q_match
q_read -- c, b -> b --> q_match
q_read -- c, Z0 -> Z0 --> q_match

q_match -- a, a -> eps --> q_match
q_match -- b, b -> eps --> q_match
q_match -- eps, Z0 -> Z0 --> q_acc
`;
    return { code, defaultInput: 'abacaba' };
  }

  // 3. CFG-to-PDA 3-State Top-Down Parser Construction
  // Canonical Sipser / Hopcroft Theorem: CFG -> PDA
  // States: q_start, q_loop, q_accept
  const cfg = parseCFG(input).data;
  const startVar = cfg.startVariable || 'S';
  const terminals = cfg.terminals.length > 0 ? cfg.terminals : ['a', 'b'];

  const lines: string[] = [
    `# Pushdown Automaton Auto-Compiled from CFG: ${input.replace(/\n/g, ' ')}`,
    '# Construction: 3-State Top-Down Parser PDA (Sipser Theorem 2.20)',
    '',
    'states: q_start, q_loop, q_accept',
    'start: q_start',
    'accept: q_accept',
    '',
    '# 1. Initialize: push stack-bottom $ and start variable',
    `q_start -- eps, eps -> ${startVar}$ --> q_loop`,
    '',
    '# 2. Variable Expansions: for each production A -> α, pop A and push α',
  ];

  for (const prod of cfg.productions) {
    const rhs = prod.body.join('') || 'eps';
    lines.push(`q_loop -- eps, ${prod.head} -> ${rhs} --> q_loop`);
  }

  lines.push('');
  lines.push('# 3. Terminal Matches: match input symbol with top of stack');
  for (const term of terminals) {
    if (term !== 'ε' && term !== '$') {
      lines.push(`q_loop -- ${term}, ${term} -> eps --> q_loop`);
    }
  }

  lines.push('');
  lines.push('# 4. Completion: when stack-bottom $ is reached, accept');
  lines.push('q_loop -- eps, $ -> eps --> q_accept');

  const defaultInput = input.includes('(') ? '(())' : input.includes('b') ? 'aabb' : 'a';

  return { code: lines.join('\n'), defaultInput };
}
