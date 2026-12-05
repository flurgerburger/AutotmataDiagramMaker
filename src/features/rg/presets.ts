import type { Preset } from '../../types/index.ts';

export const rgPresets: Preset[] = [
  {
    id: 'rg_bbb_ab_star',
    name: 'RG: bbb(a|b)*',
    description: 'Right-linear grammar for strings starting with "bbb" followed by any mix of a and b.',
    expression: 'bbb(a|b)*',
    defaultInput: 'bbba',
    code: `# Right-Linear Regular Grammar Auto-Compiled from: bbb(a|b)*
# Non-terminals correspond to minimized DFA states

start: S

S -> b A
A -> b B
B -> b C
C -> a C | b C | eps
`,
  },
  {
    id: 'rg_identifiers',
    name: 'Right-Linear: Programming Identifiers',
    description: 'Generates valid variable identifiers: begins with letter (a-z), followed by any mix of letters and digits (0-9).',
    expression: 'S -> a A | b A | c A | x A | y A',
    defaultInput: 'x12a',
    code: `# Right-Linear Regular Grammar (RLG): Identifiers
# Rule: A -> a B | a | eps

start: S

S -> a A | b A | c A | x A | y A
A -> a A | b A | 0 A | 1 A | 2 A | eps
`,
  },
  {
    id: 'rg_divisible_by_3',
    name: 'Right-Linear: Binary Modulo 3',
    description: 'Generates binary numbers whose numeric value modulo 3 equals 0.',
    expression: '(0|(1(01*0)*1))*',
    defaultInput: '110',
    code: `# Right-Linear Regular Grammar: Binary Multiples of 3
# State A (rem 0), B (rem 1), C (rem 2)

start: A

A -> 0 A | 1 B | eps
B -> 0 C | 1 A
C -> 0 B | 1 C
`,
  },
  {
    id: 'rg_left_linear_ends_with_10',
    name: 'Left-Linear: Strings Ending with 10',
    description: 'Left-linear grammar where non-terminal variables appear at the beginning of each right-hand side.',
    expression: '(0|1)*10',
    defaultInput: '0010',
    code: `# Left-Linear Regular Grammar (LLG): Strings ending with '10'
# Rule: A -> B a | a

start: S

S -> A 0
A -> B 1
B -> B 0 | B 1 | eps
`,
  },
];
