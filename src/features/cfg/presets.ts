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
  {
    id: 'cfg_n_eq_m_plus_k',
    name: 'L = { a^n b^m c^k | n = m + k }',
    category: 'Additional CFG Templates',
    description: 'Leading a count equals the sum of b and c counts.',
    expression: 'S->aSc\nS->A\nA->aAb\nA->e',
    defaultInput: 'aaabbc',
    code: `# CFG: L = { a^n b^m c^k | n = m + k }
S->aSc
S->A
A->aAb
A->e
`,
  },
  {
    id: 'cfg_m_eq_2n',
    name: 'L = { a^n b^m c^k | m = 2n }',
    category: 'Additional CFG Templates',
    description: 'Number of b symbols is twice the number of a symbols, followed by c^k.',
    expression: 'S->AC\nA->aAbb\nA->e\nC->cC\nC->e',
    defaultInput: 'aabbbbcc',
    code: `# CFG: L = { a^n b^m c^k | m = 2n }
S->AC
A->aAbb
A->e
C->cC
C->e
`,
  },
  {
    id: 'cfg_wcwr',
    name: 'L = { w c w^R | w ∈ {a,b}* }',
    category: 'Additional CFG Templates',
    description: 'Odd-length palindromes with center marker c.',
    expression: 'S->aSa\nS->bSb\nS->c',
    defaultInput: 'abcba',
    code: `# CFG: L = { w c w^R | w ∈ {a, b}* }
S->aSa
S->bSb
S->c
`,
  },
  {
    id: 'cfg_na_plus_nb_eq_nc',
    name: 'L = { w ∈ {a,b,c}* | n_a + n_b = n_c }',
    category: 'Additional CFG Templates',
    description: 'Total count of a and b equals count of c in any order.',
    expression: 'S->aScS\nS->cSaS\nS->bScS\nS->cSbS\nS->e',
    defaultInput: 'abcc',
    code: `# CFG: n_a(w) + n_b(w) = n_c(w)
S->aScS
S->cSaS
S->bScS
S->cSbS
S->e
`,
  },
  {
    id: 'cfg_an_bm_ck_n_neq_m',
    name: 'L = { a^n b^m c^k | n ≠ m }',
    category: 'Additional CFG Templates',
    description: 'a^n b^m c^k where n != m and k >= 0.',
    expression: 'S->XC\nX->aXb\nX->A\nX->B\nA->aA\nA->a\nB->bB\nB->b\nC->cC\nC->e',
    defaultInput: 'aaabcc',
    code: `# CFG: L = { a^n b^m c^k | n != m }
S->XC
X->aXb
X->A
X->B
A->aA
A->a
B->bB
B->b
C->cC
C->e
`,
  },
  {
    id: 'cfg_n_eq_m_or_m_eq_k',
    name: 'L = { a^n b^m c^k | n = m or m = k }',
    category: 'Additional CFG Templates',
    description: 'Union CFG matching n = m (free c^k) or m = k (free a^n).',
    expression: 'S->XC\nS->AY\nX->aXb\nX->e\nC->cC\nC->e\nA->aA\nA->e\nY->bYc\nY->e',
    defaultInput: 'aabbc',
    code: `# CFG: L = { a^n b^m c^k | n = m or m = k }
S->XC
S->AY
X->aXb
X->e
C->cC
C->e
A->aA
A->e
Y->bYc
Y->e
`,
  },
  {
    id: 'cfg_xcy_x_neq_yr',
    name: 'L = { x c y | |x| = |y| and x ≠ y^R }',
    category: 'Additional CFG Templates',
    description: 'Strings x c y of equal-length halves where x is not the reverse of y.',
    expression: 'S->aSa\nS->bSb\nS->aTb\nS->bTa\nT->aTa\nT->aTb\nT->bTa\nT->bTb\nT->c',
    defaultInput: 'abcaa',
    code: `# CFG: L = { x c y | |x| = |y| and x != y^R }
S->aSa
S->bSb
S->aTb
S->bTa
T->aTa
T->aTb
T->bTa
T->bTb
T->c
`,
  },
  {
    id: 'cfg_an_bm',
    name: 'L = { a^n b^m | n, m ≥ 0 }',
    category: 'Additional CFG Templates',
    description: 'Zero or more a symbols followed by zero or more b symbols.',
    expression: 'S->AB\nA->aA\nA->e\nB->bB\nB->e',
    defaultInput: 'aaabb',
    code: `# CFG: L = { a^n b^m | n, m >= 0 }
S->AB
A->aA
A->e
B->bB
B->e
`,
  },
  {
    id: 'cfg_aabb_aba_bab',
    name: 'L = { (aa+bb)*aba + bab(aa+bb)* }',
    category: 'Additional CFG Templates',
    description: 'Strings matching (aa+bb)*aba or bab(aa+bb)*.',
    expression: 'S->Paba\nS->babP\nP->aaP\nP->bbP\nP->e',
    defaultInput: 'aabbaba',
    code: `# CFG: (aa + bb)* aba + bab(aa + bb)*
S->Paba
S->babP
P->aaP
P->bbP
P->e
`,
  },
  {
    id: 'cfg_an_b2n',
    name: 'L = { a^n b^(2n) | n ≥ 0 }',
    category: 'Additional CFG Templates',
    description: 'Twice as many b symbols as a symbols.',
    expression: 'S->aSbb\nS->e',
    defaultInput: 'aabbbb',
    code: `# CFG: L = { a^n b^(2n) | n >= 0 }
S->aSbb
S->e
`,
  },
  {
    id: 'cfg_a2n_bn',
    name: 'L = { a^(2n) b^n | n ≥ 0 }',
    category: 'Additional CFG Templates',
    description: 'Twice as many a symbols as b symbols.',
    expression: 'S->aaSb\nS->e',
    defaultInput: 'aaaabb',
    code: `# CFG: L = { a^(2n) b^n | n >= 0 }
S->aaSb
S->e
`,
  },
  {
    id: 'cfg_an_bn_cm',
    name: 'L = { a^n b^n c^m | n, m ≥ 0 }',
    category: 'Additional CFG Templates',
    description: 'Equal a and b followed by any number of c symbols.',
    expression: 'S->AC\nA->aAb\nA->e\nC->cC\nC->e',
    defaultInput: 'aabbccc',
    code: `# CFG: L = { a^n b^n c^m | n, m >= 0 }
S->AC
A->aAb
A->e
C->cC
C->e
`,
  },
  {
    id: 'cfg_an_bm_cm',
    name: 'L = { a^n b^m c^m | n, m ≥ 0 }',
    category: 'Additional CFG Templates',
    description: 'Any number of a symbols followed by equal b and c symbols.',
    expression: 'S->AB\nA->aA\nA->e\nB->bBc\nB->e',
    defaultInput: 'aaabbcc',
    code: `# CFG: L = { a^n b^m c^m | n, m >= 0 }
S->AB
A->aA
A->e
B->bBc
B->e
`,
  },
  {
    id: 'cfg_balanced_parens_brackets',
    name: 'L = { balanced () and [] }',
    category: 'Additional CFG Templates',
    description: 'Properly nested parentheses () and square brackets [].',
    expression: 'S->(S)S\nS->[S]S\nS->e',
    defaultInput: '([()])[]',
    code: `# CFG: Balanced parentheses () and square brackets []
S->(S)S
S->[S]S
S->e
`,
  },
];
