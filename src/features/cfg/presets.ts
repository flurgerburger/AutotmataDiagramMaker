import type { Preset } from '../../types/index.ts';

export const cfgPresets: Preset[] = [
  {
    id: 'cfg_an_bn',
    name: 'aⁿ bⁿ Language',
    expression: 'S->aSb\nS->e',
    description: 'Generates equal number of "a"s followed by equal number of "b"s: one production per line.',
    defaultInput: 'aabb',
    code: `# Context-Free Grammar: L = { a^n b^n | n >= 0 }
# One production per line (use e for epsilon)

S->aSb
S->e
`,
  },
  {
    id: 'cfg_aab_ab',
    name: 'aAb / ab Language',
    description: 'CFG allowing terminals and non-terminals in any order/position on the RHS.',
    expression: 'S->aAb\nS->ab\nA->aAb\nA->e',
    defaultInput: 'aabb',
    code: `# CFG: Terminals and non-terminals in any RHS order
S->aAb
S->ab
A->aAb
A->e
`,
  },
  {
    id: 'cfg_balanced_parens',
    name: 'Dyck Language (Balanced Parentheses)',
    description: 'Generates well-formed parentheses expressions: one production per line.',
    expression: 'S->(S)S\nS->e',
    defaultInput: '()(())',
    code: `# CFG: Well-formed balanced parentheses
S->(S)S
S->e
`,
  },
  {
    id: 'cfg_arithmetic_expr',
    name: 'Arithmetic Expressions (+ and *)',
    description: 'Standard textbook grammar capturing operator precedence (* over +), one production per line.',
    expression: 'E->E+T\nE->T\nT->T*F\nT->F\nF->(E)\nF->a',
    defaultInput: 'a+a*a',
    code: `# CFG: Arithmetic Expression Grammar with Precedence
# Variables: E, T, F
# Terminals: +, *, (, ), a

E->E+T
E->T
T->T*F
T->F
F->(E)
F->a
`,
  },
];
