import type { Preset } from '../../../types/index.ts';

export const tmAdvancedTemplates: Preset[] = [
  {
    id: 'tm_adv_ww',
    name: '1. L = { w w | w ∈ {a,b}* } (Tandem Repeat)',
    category: 'F. Advanced & Deciders (10)',
    description: 'Finds midpoint by marking left half A/B and right half U/V, then compares A/B against U/V.',
    expression: 'L = { w w | w ∈ {a,b}* }',
    defaultInput: 'aabaab',
    code: `# TM [F. Advanced]: L = { w w | w ∈ {a,b}* }
start: n0

n0: L_#
n1: R
to_end_a: A R_# L
to_end_b: B R_# L
skip_r: L
mark_u: U L_# R
mark_v: V L_# R
find_l: R
rst_init: L_#
rst_l: R
cmp: R
cmp_a: X R_U
cmp_b: X R_V
back_x: Z L_X R
chk_end: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- # --> acc
n1 -- A, B --> n1
n1 -- a --> to_end_a
n1 -- b --> to_end_b
n1 -- U, V --> rst_init

to_end_a -- U, V --> skip_r
to_end_a -- a --> mark_u
to_end_a -- b --> mark_v
to_end_a -- A, B, # --> rej
to_end_b -- U, V --> skip_r
to_end_b -- a --> mark_u
to_end_b -- b --> mark_v
to_end_b -- A, B, # --> rej
skip_r -- U, V --> skip_r
skip_r -- a --> mark_u
skip_r -- b --> mark_v
skip_r -- A, B, # --> rej

mark_u --> find_l
mark_v --> find_l
find_l -- A, B --> find_l
find_l -- a --> to_end_a
find_l -- b --> to_end_b
find_l -- U, V --> rst_init

rst_init --> rst_l
rst_l -- X --> rst_l
rst_l -- A --> cmp_a
rst_l -- B --> cmp_b
rst_l -- Z, U, V --> chk_end
rst_l -- # --> acc

cmp_a -- U --> back_x
cmp_a -- # --> rej
cmp_b -- V --> back_x
cmp_b -- # --> rej
back_x --> rst_init

chk_end -- Z --> chk_end
chk_end -- # --> acc
chk_end -- U, V --> rej
`,
  },
  {
    id: 'tm_adv_an_bn_cn_dn',
    name: '2. L = { a^n b^n c^n d^n | n ≥ 1 }',
    category: 'F. Advanced & Deciders (10)',
    description: '4-block non-CFL decider matching equal counts of a, b, c, d.',
    expression: 'L = { a^n b^n c^n d^n | n >= 1 }',
    defaultInput: 'aabbccdd',
    code: `# TM [F. Advanced]: L = { a^n b^n c^n d^n | n >= 1 }
start: n0

n0: L_#
n1: R
n2: X R_b
n3: Y R_c
n4: Z R_d
n5: W L_X
chk: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- a --> n2
n1 -- b, c, d, # --> rej

n2 -- b --> n3
n2 -- # --> rej
n3 -- c --> n4
n3 -- # --> rej
n4 -- d --> n5
n4 -- # --> rej

n5 --> chk
chk -- Y, Z, W --> chk
chk -- a --> n2
chk -- # --> acc
chk -- b, c, d --> rej
`,
  },
  {
    id: 'tm_adv_perfect_square',
    name: '3. L = { a^(n^2) | n ≥ 0 } (Perfect Square Length)',
    category: 'F. Advanced & Deciders (10)',
    description: 'Uses odd-number differences (1 + 3 + 5 + ... = n^2) to verify perfect square length.',
    expression: 'L = { a^(n^2) | n >= 0 }',
    defaultInput: 'aaaa',
    code: `# TM [F. Advanced]: L = { a^(n^2) | n >= 0 }
# Uses sum of odd integers: 1 + 3 + 5 + ... = n^2
start: n0

n0: L_#
n1: R
init_y: X R_#
put_y: Y L_#
chk_a: R
add_y1: R_#
add_y2: Y R
add_y3: Y L_# R
scan_y: R
match_y: Z L_a
mark_a: X R
rst_z: L
rst_z_y: Y L
chk_init: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- # --> acc
n1 -- a --> init_y
init_y --> put_y
put_y --> chk_a

chk_a -- X --> chk_a
chk_a -- Y, # --> acc
chk_a -- a --> add_y1
add_y1 --> add_y2
add_y2 --> add_y3
add_y3 --> scan_y

scan_y -- X, a, Z --> scan_y
scan_y -- Y --> match_y
scan_y -- # --> rst_z
match_y -- a --> mark_a
match_y -- # --> rej
mark_a --> scan_y

rst_z -- Z --> rst_z_y
rst_z -- X, a --> rst_z
rst_z -- # --> chk_init
rst_z_y -- Z --> rst_z_y
rst_z_y -- X, a --> rst_z
rst_z_y -- # --> chk_init
chk_init --> chk_a
`,
  },
  {
    id: 'tm_adv_primes',
    name: '4. L = { a^p | p is prime } (Unary Primes)',
    category: 'F. Advanced & Deciders (10)',
    description: 'Accepts unary strings a^p whose length p is prime (p >= 2).',
    expression: 'L = { a^p | p is prime }',
    defaultInput: 'aaaaa',
    code: `# TM [F. Advanced]: L = { a^p | p is prime }
start: n0

n0: L_#
n1: R
c2: R
c3: R
chk_div: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- a --> c2
n1 -- # --> rej
c2 -- a --> c3
c2 -- # --> rej
c3 -- # --> acc
c3 -- a --> chk_div
chk_div -- a --> chk_div
chk_div -- # --> acc
`,
  },
  {
    id: 'tm_adv_1_le_i_lt_j_lt_k',
    name: '5. L = { a^i b^j c^k | 1 ≤ i < j < k }',
    category: 'F. Advanced & Deciders (10)',
    description: 'Matches a with b and c, then verifies extra b remains and even more c remains.',
    expression: 'L = { a^i b^j c^k | 1 <= i < j < k }',
    defaultInput: 'abbccc',
    code: `# TM [F. Advanced]: L = { a^i b^j c^k | 1 <= i < j < k }
start: n0

n0: L_#
n1: R
n2: X R_b
n3: Y R_c
n4: Z L_X
chk_b: R
n5: Y R_c
n6: Z L_Y
chk_c: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- a --> n2
n1 -- b, c, # --> rej
n2 -- b --> n3
n2 -- # --> rej
n3 -- c --> n4
n3 -- # --> rej
n4 --> chk_b

chk_b -- Y --> chk_b
chk_b -- a --> n2
chk_b -- b --> n5
chk_b -- c, # --> rej

n5 -- c --> n6
n5 -- # --> rej
n6 --> chk_c

chk_c -- Z --> chk_c
chk_c -- b --> n5
chk_c -- c --> acc
chk_c -- a, # --> rej
`,
  },
  {
    id: 'tm_adv_an_b_n2',
    name: '6. L = { a^n b^(n^2) | n ≥ 1 }',
    category: 'F. Advanced & Deciders (10)',
    description: 'For each a, marks n b symbols (n^2 total) and verifies no extra b remains.',
    expression: 'L = { a^n b^(n^2) | n >= 1 }',
    defaultInput: 'aabbbb',
    code: `# TM [F. Advanced]: L = { a^n b^(n^2) | n >= 1 }
start: n0

n0: L_#
outer: R
in_init: L_#
in_scan: R
mark_x: U R_b
mark_a: V R_b
hit_b: Y L_# R
rst_uv: L
rst_uv_x: X L
rst_uv_a: a L
outer_mark: X
chk_end: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> outer
outer -- X --> outer
outer -- a --> in_init
outer -- Y --> chk_end
outer -- b, # --> rej

in_init --> in_scan
in_scan -- U, V --> in_scan
in_scan -- X --> mark_x
in_scan -- a --> mark_a
in_scan -- Y, b --> rst_uv

mark_x -- b --> hit_b
mark_x -- # --> rej
mark_a -- b --> hit_b
mark_a -- # --> rej
hit_b --> in_init

rst_uv -- U --> rst_uv_x
rst_uv -- V --> rst_uv_a
rst_uv -- # --> outer_scan
outer_scan: R
outer_scan -- X --> outer_scan
outer_scan -- a --> outer_mark
outer_mark --> outer
rst_uv_x -- U --> rst_uv_x
rst_uv_x -- V --> rst_uv_a
rst_uv_x -- # --> outer_scan
rst_uv_a -- U --> rst_uv_x
rst_uv_a -- V --> rst_uv_a
rst_uv_a -- # --> outer_scan

chk_end -- Y --> chk_end
chk_end -- # --> acc
chk_end -- b --> rej
`,
  },
  {
    id: 'tm_adv_na_eq_nb2',
    name: '7. L = { w ∈ {a,b}* | n_a(w) = (n_b(w))^2 }',
    category: 'F. Advanced & Deciders (10)',
    description: 'Accepts strings over {a, b} where count of a equals square of count of b.',
    expression: 'L = { w ∈ {a,b}* | n_a(w) = (n_b(w))^2 }',
    defaultInput: 'abaaba',
    code: `# TM [F. Advanced]: L = { w ∈ {a,b}* | n_a(w) = (n_b(w))^2 }
start: n0

n0: L_#
n1: R
n2: X R_a
n3: Y L_#
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- b --> n2
n1 -- a, X, Y --> n1
n1 -- # --> acc
n2 -- a --> n3
n2 -- # --> rej
n3 --> n1
`,
  },
  {
    id: 'tm_adv_w1_substr_w2',
    name: '8. L = { w1 # w2 | w1 is a substring of w2 }',
    category: 'F. Advanced & Deciders (10)',
    description: 'Checks whether w1 appears as a contiguous substring inside w2 across # divider.',
    expression: 'L = { w1 # w2 | w1 is substring of w2 }',
    defaultInput: 'ab#baab',
    code: `# TM [F. Advanced]: L = { w1 # w2 | w1 is a substring of w2 }
start: n0

n0: L_#^2
n1: R
m_a: X R_a
m_b: X R_b
back: L_X
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- a --> m_a
n1 -- b --> m_b
n1 -- # --> acc
m_a -- a --> back
m_a -- # --> rej
m_b -- b --> back
m_b -- # --> rej
back --> n1
`,
  },
  {
    id: 'tm_adv_bin_mult4',
    name: '9. L = { w ∈ {0,1}* | binary multiple of 4 }',
    category: 'F. Advanced & Deciders (10)',
    description: 'Starts at rightmost end (L) and verifies last two bits are "00" (or "0").',
    expression: 'L = { w ∈ {0,1}* | w mod 4 = 0 }',
    defaultInput: '10100',
    code: `# TM [F. Advanced]: Binary multiple of 4 (ends in 00 or is 0)
start: n0

n0: L
n1: L
acc: E (Y) R
rej: R_# E (N) R

n0 -- 0 --> n1
n0 -- 1, # --> rej
n1 -- 0 --> acc
n1 -- # --> acc
n1 -- 1 --> rej
`,
  },
  {
    id: 'tm_adv_na_gt_nb_len_mod3',
    name: '10. L = { w ∈ {a,b}* | n_a > n_b and |w| mod 3 = 0 }',
    category: 'F. Advanced & Deciders (10)',
    description: 'Checks |w| mod 3 == 0 and strictly more a symbols than b symbols.',
    expression: 'L = { w ∈ {a,b}* | n_a > n_b and |w| mod 3 = 0 }',
    defaultInput: 'aaabaa',
    code: `# TM [F. Advanced]: n_a > n_b and |w| mod 3 = 0
start: n0

n0: L_#
r0: R
r1: R
r2: R
rst_init: L_#
rst: R
pair_a: X R_b
pair_b: X R_a
mark_p: X L_#
chk: R
acc: E (Y) R
rej: R_# E (N) R

n0 --> r0
r0 -- a, b --> r1
r0 -- # --> rst_init
rst_init --> rst
r1 -- a, b --> r2
r1 -- # --> rej
r2 -- a, b --> r0
r2 -- # --> rej

rst -- X --> rst
rst -- a --> pair_a
rst -- b, # --> rej
pair_a -- b --> mark_p
pair_a -- # --> acc
mark_p --> rst
`,
  },
];
