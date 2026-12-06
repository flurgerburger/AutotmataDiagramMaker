import type { Preset } from '../../types/index.ts';

export const rgPresets: Preset[] = [
  {
    id: 'rg_bbb_ab_star',
    name: 'RG: bbb(a+b)*',
    description: 'Right-linear grammar for strings starting with "bbb" followed by any mix of a and b.',
    expression: 'bbb(a+b)*',
    defaultInput: 'bbba',
    code: `# Right-Linear Regular Grammar Auto-Compiled from: bbb(a+b)*
# One production per line; terminals on the left of the non-terminal

start: S

S->bA
A->bB
B->bC
C->aC
C->bC
C->e
`,
  },
  {
    id: 'rg_aaA_example',
    name: 'Right-Linear: S->aaA',
    description: 'Right-linear grammar where terminals sit before the non-terminal on the RHS.',
    expression: 'S->aaA\nA->b\nA->e',
    defaultInput: 'aab',
    code: `# Right-Linear Regular Grammar (RLG)
start: S

S->aaA
A->b
A->e
`,
  },
  {
    id: 'rg_identifiers',
    name: 'Right-Linear: Programming Identifiers',
    description: 'Generates valid variable identifiers: begins with letter, followed by letters and digits.',
    expression: 'S->aA\nS->bA\nS->cA\nS->xA\nS->yA',
    defaultInput: 'x12a',
    code: `# Right-Linear Regular Grammar (RLG): Identifiers
start: S

S->aA
S->bA
S->cA
S->xA
S->yA
A->aA
A->bA
A->0A
A->1A
A->2A
A->e
`,
  },
  {
    id: 'rg_divisible_by_3',
    name: 'Right-Linear: Binary Modulo 3',
    description: 'Generates binary numbers whose numeric value modulo 3 equals 0.',
    expression: '(0+(1(01*0)*1))*',
    defaultInput: '110',
    code: `# Right-Linear Regular Grammar: Binary Multiples of 3
# State A (rem 0), B (rem 1), C (rem 2)

start: A

A->0A
A->1B
A->e
B->0C
B->1A
C->0B
C->1C
`,
  },
  {
    id: 'rg_left_linear_ends_with_10',
    name: 'Left-Linear: Strings Ending with 10',
    description: 'Left-linear grammar where non-terminal variables appear at the beginning of each RHS.',
    expression: '(0+1)*10',
    defaultInput: '0010',
    code: `# Left-Linear Regular Grammar (LLG): Strings ending with '10'
start: S

S->A0
A->B1
B->B0
B->B1
B->e
`,
  },
  {
    id: 'rg_an_bm_n1',
    name: 'L = { a^n b^m | n ≥ 1, m ≥ 0 }',
    category: 'Formal Languages',
    description: 'Right-linear grammar for one or more "a"s followed by zero or more "b"s.',
    expression: 'aa*b*',
    defaultInput: 'aab',
    code: `# RG: L = { a^n b^m | n >= 1, m >= 0 }
start: S

S->aA
A->aA
A->bB
A->e
B->bB
B->e
`,
  },
  {
    id: 'rg_no_consecutive_11',
    name: 'L = { w ∈ {0,1}* | no consecutive 1s }',
    category: 'Formal Languages',
    description: 'Right-linear grammar forbidding "11" in binary strings.',
    expression: '(0+10)*(1+ε)',
    defaultInput: '01010',
    code: `# RG: L = { w ∈ {0, 1}* | no two consecutive 1s }
start: S

S->0S
S->1A
S->e
A->0S
A->e
`,
  },
  {
    id: 'rg_an_b_am_even',
    name: 'L = { a^n b a^m | n + m is even }',
    category: 'Formal Languages',
    description: 'Tracks parity of a-count across a single separator "b".',
    expression: '',
    defaultInput: 'aabaa',
    code: `# RG: L = { a^n b a^m | n, m >= 0 and n + m is even }
start: S

S->aO
S->bE
O->aS
O->bD
E->aD
E->e
D->aE
`,
  },
  {
    id: 'rg_len_mod3_1',
    name: 'L = { w ∈ {a,b}* | |w| mod 3 = 1 }',
    category: 'Formal Languages',
    description: 'Accepts strings over {a, b} whose length leaves remainder 1 modulo 3.',
    expression: '(a+b)((a+b)(a+b)(a+b))*',
    defaultInput: 'abba',
    code: `# RG: L = { w ∈ {a, b}* | |w| mod 3 = 1 }
start: S

S->aA
S->bA
A->aB
A->bB
A->e
B->aS
B->bS
`,
  },
  {
    id: 'rg_starts_10_ends_01',
    name: 'L = { w ∈ {0,1}* | starts 10, ends 01 }',
    category: 'Formal Languages',
    description: 'Binary strings beginning with "10" and ending with "01".',
    expression: '10(0+1)*01',
    defaultInput: '10101',
    code: `# RG: L = { w ∈ {0, 1}* | begins with "10" and ends with "01" }
start: S

S->1A
A->0B
B->0B
B->1B
B->0C
C->1
`,
  },
  {
    id: 'rg_a_followed_by_b',
    name: 'L = { w ∈ {a,b}* | every a followed by b }',
    category: 'Formal Languages',
    description: 'Every "a" is immediately followed by at least one "b".',
    expression: '(b+ab)*',
    defaultInput: 'bbabb',
    code: `# RG: L = { w ∈ {a, b}* | every 'a' is followed by at least one 'b' }
start: S

S->bS
S->aA
S->e
A->bS
`,
  },
  {
    id: 'rg_an_bm_ck_odd_even',
    name: 'L = { a^n b^m c^k | n odd, m even }',
    category: 'Formal Languages',
    description: 'Right-linear grammar with odd count of a, even count of b, and any count of c.',
    expression: 'a(aa)*(bb)*c*',
    defaultInput: 'abbcc',
    code: `# RG: L = { a^n b^m c^k | n odd, m even, k >= 0 }
start: S

S->aA
A->aS
A->bD
A->cC
A->e
D->bE
E->bD
E->cC
E->e
C->cC
C->e
`,
  },
];
