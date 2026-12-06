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
  {
    id: 'cfg_palindromes',
    name: 'L = { w ∈ {a,b}* | w = w^R } (Palindromes)',
    category: 'Formal Languages',
    description: 'Generates all even and odd length palindromes over {a, b}.',
    expression: 'S->aSa\nS->bSb\nS->a\nS->b\nS->e',
    defaultInput: 'abba',
    code: `# CFG: Palindromes over {a, b}
S->aSa
S->bSb
S->a
S->b
S->e
`,
  },
  {
    id: 'cfg_an_bm_ck_n_eq_k',
    name: 'L = { a^n b^m c^k | n = k }',
    category: 'Formal Languages',
    description: 'Matches outer a^n and c^n around an arbitrary middle block b^m.',
    expression: 'S->aSc\nS->B\nB->bB\nB->e',
    defaultInput: 'aabbbcc',
    code: `# CFG: L = { a^n b^m c^k | n = k }
S->aSc
S->B
B->bB
B->e
`,
  },
  {
    id: 'cfg_equal_na_nb',
    name: 'L = { w ∈ {a,b}* | n_a(w) = n_b(w) }',
    category: 'Formal Languages',
    description: 'Generates all strings over {a, b} with equal numbers of a and b.',
    expression: 'S->aSbS\nS->bSaS\nS->e',
    defaultInput: 'aababb',
    code: `# CFG: Equal counts of a and b
S->aSbS
S->bSaS
S->e
`,
  },
  {
    id: 'cfg_k_eq_n_plus_m',
    name: 'L = { a^n b^m c^k | k = n + m }',
    category: 'Formal Languages',
    description: 'Number of trailing c symbols equals the sum of a and b counts.',
    expression: 'S->aSc\nS->B\nB->bBc\nB->e',
    defaultInput: 'abcc',
    code: `# CFG: L = { a^n b^m c^k | k = n + m }
S->aSc
S->B
B->bBc
B->e
`,
  },
  {
    id: 'cfg_an_bm_n_neq_m',
    name: 'L = { a^n b^m | n ≠ m }',
    category: 'Formal Languages',
    description: 'Generates a^n b^m where n is strictly greater than or strictly less than m.',
    expression: 'S->aSb\nS->A\nS->B\nA->aA\nA->a\nB->bB\nB->b',
    defaultInput: 'aaab',
    code: `# CFG: L = { a^n b^m | n != m }
S->aSb
S->A
S->B
A->aA
A->a
B->bB
B->b
`,
  },
  {
    id: 'cfg_ai_bj_ck_eq',
    name: 'L = { a^i b^j c^k | i = j or i = k }',
    category: 'Formal Languages',
    description: 'Union CFG matching either i = j (with free c^k) or i = k (with free b^j).',
    expression: 'S->XC\nS->Y\nX->aXb\nX->e\nC->cC\nC->e\nY->aYc\nY->M\nM->bM\nM->e',
    defaultInput: 'aabcc',
    code: `# CFG: L = { a^i b^j c^k | i = j or i = k }
S->XC
S->Y
X->aXb
X->e
C->cC
C->e
Y->aYc
Y->M
M->bM
M->e
`,
  },
  {
    id: 'cfg_na_eq_2nb',
    name: 'L = { w ∈ {a,b}* | n_a(w) = 2 * n_b(w) }',
    category: 'Formal Languages',
    description: 'Strings over {a, b} with twice as many a symbols as b symbols.',
    expression: 'S->aSaSbS\nS->aSbSaS\nS->bSaSaS\nS->e',
    defaultInput: 'aababa',
    code: `# CFG: L = { w ∈ {a, b}* | n_a(w) = 2 * n_b(w) }
S->aSaSbS
S->aSbSaS
S->bSaSaS
S->e
`,
  },
  {
    id: 'cfg_arith_ab',
    name: 'L = { w ∈ {a,b,+,*,(,)}* | Arithmetic }',
    category: 'Formal Languages',
    description: 'Valid arithmetic expressions over {a, b} with +, *, and parentheses.',
    expression: 'E->E+T\nE->T\nT->T*F\nT->F\nF->(E)\nF->a\nF->b',
    defaultInput: '(a+b)*a',
    code: `# CFG: Valid arithmetic expressions over {a, b, +, *, (, )}
E->E+T
E->T
T->T*F
T->F
F->(E)
F->a
F->b
`,
  },
  {
    id: 'cfg_an_bm_le_2n',
    name: 'L = { a^n b^m | n ≤ m ≤ 2n }',
    category: 'Formal Languages',
    description: 'For every a, generates either one b or two b symbols.',
    expression: 'S->aSb\nS->aSbb\nS->e',
    defaultInput: 'aabbb',
    code: `# CFG: L = { a^n b^m | n <= m <= 2n }
S->aSb
S->aSbb
S->e
`,
  },
];
