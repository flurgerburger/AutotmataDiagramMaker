import type { Preset } from '../../types/index.ts';

export const cfgPresets: Preset[] = [
  {
    id: 'cfg_an_bn',
    name: 'aⁿ bⁿ Language',
    expression: 'S -> a S b | eps',
    description: 'Generates equal number of "a"s followed by equal number of "b"s: S -> a S b | ε.',
    defaultInput: 'aabb',
    code: `# Context-Free Grammar: L = { a^n b^n | n >= 0 }
# Production format: Head -> Body | Alternative

S -> a S b | eps
`,
  },
  {
    id: 'cfg_balanced_parens',
    name: 'Dyck Language (Balanced Parentheses)',
    description: 'Generates well-formed parentheses expressions: S -> ( S ) S | ε.',
    expression: 'S -> ( S ) S | eps',
    defaultInput: '()(())',
    code: `# CFG: Well-formed balanced parentheses
S -> ( S ) S | eps
`,
  },
  {
    id: 'cfg_arithmetic_expr',
    name: 'Arithmetic Expressions (+ and *)',
    description: 'Standard textbook grammar capturing operator precedence (* over +): E -> E + T | T.',
    expression: 'E -> E + T | T\nT -> T * F | F\nF -> ( E ) | a',
    defaultInput: 'a+a*a',
    code: `# CFG: Arithmetic Expression Grammar with Precedence
# Variables: E, T, F
# Terminals: +, *, (, ), a

E -> E + T | T
T -> T * F | F
F -> ( E ) | a
`,
  },
];
