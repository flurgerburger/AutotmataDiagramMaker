import { compileRegexToDFA } from '../../utils/regex/dfaMinimizer.ts';

export function compileExpressionToRG(inputRaw: string): {
  code: string;
  defaultInput: string;
} {
  const input = inputRaw.trim();

  // If already grammar rules with ->, return as-is
  if (input.includes('->') || input.includes('→') || input.includes('::=')) {
    return { code: input, defaultInput: 'bbba' };
  }

  // Compile Regex -> Minimized DFA (without dead state)
  const dfa = compileRegexToDFA(input, false);
  const varNames = ['S', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];

  const stateToVar = new Map<string, string>();
  dfa.states.forEach((st, idx) => {
    stateToVar.set(st, varNames[idx] || `V${idx}`);
  });

  const lines: string[] = [
    `# Right-Linear Regular Grammar Auto-Compiled from Regex: ${input}`,
    `# Non-terminals: ${Array.from(stateToVar.values()).join(', ')}`,
    '',
    `start: ${stateToVar.get(dfa.startState) || 'S'}`,
    '',
  ];

  // Group productions by head variable
  const prodGroups = new Map<string, string[]>();
  for (const st of dfa.states) {
    const head = stateToVar.get(st)!;
    prodGroups.set(head, []);
  }

  // Start state epsilon if accepting
  if (dfa.acceptStates.includes(dfa.startState)) {
    prodGroups.get(stateToVar.get(dfa.startState)!)!.push('eps');
  }

  for (const t of dfa.transitions) {
    const head = stateToVar.get(t.source)!;
    const targetVar = stateToVar.get(t.target)!;
    const isTargetAccept = dfa.acceptStates.includes(t.target);
    const symbols = t.symbol.split(',').map(s => s.trim());

    for (const sym of symbols) {
      if (isTargetAccept) {
        prodGroups.get(head)!.push(`${sym} ${targetVar}`);
        prodGroups.get(head)!.push(sym);
      } else {
        prodGroups.get(head)!.push(`${sym} ${targetVar}`);
      }
    }
  }

  for (const [head, bodies] of prodGroups.entries()) {
    const uniqueBodies = Array.from(new Set(bodies));
    if (uniqueBodies.length > 0) {
      lines.push(`${head} -> ${uniqueBodies.join(' | ')}`);
    }
  }

  const defaultInput = input.includes('bbb') ? 'bbba' : dfa.alphabet.length > 0 ? dfa.alphabet[0].repeat(3) : 'a';

  return { code: lines.join('\n'), defaultInput };
}
