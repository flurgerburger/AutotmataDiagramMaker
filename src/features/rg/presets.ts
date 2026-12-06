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
  {
    id: 'rg_an_bm_n1_m2',
    name: 'L = { a^n b^m | n ≥ 1, m ≥ 2 }',
    category: 'Additional RG Templates',
    description: 'At least one a followed by at least two b symbols.',
    expression: 'aa*bbb*',
    defaultInput: 'aabb',
    code: `# RG: L = { a^n b^m | n >= 1, m >= 2 }
start: S

S->aA
A->aA
A->bB
B->bC
C->bC
C->e
`,
  },
  {
    id: 'rg_even_a_ends_b',
    name: 'L = { w ∈ {a,b}* | even a, ends with b }',
    category: 'Additional RG Templates',
    description: 'Strings with an even number of a symbols ending in b.',
    expression: '',
    defaultInput: 'aab',
    code: `# RG: Even number of a's and ends with b
start: E

E->aO
E->bE
E->b
O->aE
O->bO
`,
  },
  {
    id: 'rg_at_most_2_b',
    name: 'L = { w ∈ {a,b}* | at most two b }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} containing 0, 1, or 2 occurrences of b.',
    expression: 'a*(b+ε)a*(b+ε)a*',
    defaultInput: 'aabab',
    code: `# RG: At most two b's
start: S

S->aS
S->bA
S->e
A->aA
A->bB
A->e
B->aB
B->e
`,
  },
  {
    id: 'rg_no_adjacent_same',
    name: 'L = { w ∈ {a,b}* | no adjacent identical }',
    category: 'Additional RG Templates',
    description: 'Alternating a and b symbols with no aa or bb.',
    expression: '(b+ε)(ab)*(a+ε)',
    defaultInput: 'ababa',
    code: `# RG: No two adjacent symbols are identical
start: S

S->aA
S->bB
S->e
A->bB
A->e
B->aA
B->e
`,
  },
  {
    id: 'rg_an_bm_odd_sum',
    name: 'L = { a^n b^m | n + m is odd }',
    category: 'Additional RG Templates',
    description: 'Strings of form a^n b^m where total length n + m is odd.',
    expression: '',
    defaultInput: 'aab',
    code: `# RG: L = { a^n b^m | n + m is odd }
start: S

S->aO
S->bB
O->aS
O->bA
O->e
A->bB
B->bA
B->e
`,
  },
  {
    id: 'rg_ends_aa',
    name: 'L = { w ∈ {a,b}* | ends with "aa" }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} terminating with "aa".',
    expression: '(a+b)*aa',
    defaultInput: 'bbaa',
    code: `# RG: Ends with "aa"
start: S

S->aS
S->bS
S->aA
A->a
`,
  },
  {
    id: 'rg_starts_aa',
    name: 'L = { w ∈ {a,b}* | starts with "aa" }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} beginning with "aa".',
    expression: 'aa(a+b)*',
    defaultInput: 'aab',
    code: `# RG: Starts with "aa"
start: S

S->aA
A->aB
B->aB
B->bB
B->e
`,
  },
  {
    id: 'rg_contains_ab',
    name: 'L = { w ∈ {a,b}* | contains "ab" }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} containing substring "ab".',
    expression: '(a+b)*ab(a+b)*',
    defaultInput: 'baba',
    code: `# RG: Contains "ab"
start: S

S->aS
S->bS
S->aA
A->bB
B->aB
B->bB
B->e
`,
  },
  {
    id: 'rg_an_bm',
    name: 'L = { a^n b^m | n, m ≥ 0 }',
    category: 'Additional RG Templates',
    description: 'Zero or more a symbols followed by zero or more b symbols.',
    expression: 'a*b*',
    defaultInput: 'aaabb',
    code: `# RG: L = { a^n b^m | n, m >= 0 }
start: S

S->aS
S->bB
S->e
B->bB
B->e
`,
  },
  {
    id: 'rg_aaa_aabb_aba_bab',
    name: 'L = { aaa((aa+bb)*aba + bab(aa+bb)*) }',
    category: 'Additional RG Templates',
    description: 'Right-linear grammar for aaa((aa+bb)*aba + bab(aa+bb)*).',
    expression: 'aaa((aa+bb)*aba+bab(aa+bb)*)',
    defaultInput: 'aaaababa',
    code: `# RG: aaa((aa + bb)* aba + bab(aa + bb)*)
start: S

S->aA
A->aB
B->aC
C->aD
D->aC
C->bE
E->bC
C->aF
F->bG
G->a
C->bH
H->aI
I->bJ
J->aK
K->aJ
J->bL
L->bJ
J->e
`,
  },
  {
    id: 'rg_even_a',
    name: 'L = { w ∈ {a,b}* | n_a(w) is even }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} with an even number of a symbols.',
    expression: 'b*(ab*ab*)*',
    defaultInput: 'abba',
    code: `# RG: n_a(w) is even
start: S

S->bS
S->aA
S->e
A->bA
A->aS
`,
  },
  {
    id: 'rg_odd_length',
    name: 'L = { w ∈ {a,b}* | |w| is odd }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} of odd length.',
    expression: '(a+b)((a+b)(a+b))*',
    defaultInput: 'aba',
    code: `# RG: |w| is odd
start: S

S->aA
S->bA
A->aS
A->bS
A->e
`,
  },
  {
    id: 'rg_no_bb',
    name: 'L = { w ∈ {a,b}* | no substring "bb" }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} not containing "bb".',
    expression: '(a+ba)*(b+ε)',
    defaultInput: 'ababa',
    code: `# RG: Does not contain "bb"
start: S

S->aS
S->bA
S->e
A->aS
A->e
`,
  },
  {
    id: 'rg_no_abb',
    name: 'L = { w ∈ {a,b}* | no substring "abb" }',
    category: 'Additional RG Templates',
    description: 'Strings over {a, b} not containing "abb".',
    expression: '',
    defaultInput: 'ababa',
    code: `# RG: Does not contain "abb"
start: S

S->bS
S->aA
S->e
A->aA
A->bB
A->e
B->aA
B->e
`,
  },
  {
    id: 'rg_ab_ba_star_a',
    name: 'L = { ((ab)* + (ba)*)a }',
    category: 'Additional RG Templates',
    description: 'Strings matching ((ab)* + (ba)*)a.',
    expression: '((ab)*+(ba)*)a',
    defaultInput: 'ababa',
    code: `# RG: ((ab)* + (ba)*)a
start: S

S->a
S->aA
A->bC
C->aA
C->a
S->bB
B->aD
D->bB
D->a
`,
  },
];
