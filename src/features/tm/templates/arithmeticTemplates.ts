import type { Preset } from '../../../types/index.ts';

export const tmArithmeticTemplates: Preset[] = [
  {
    id: 'tm_arith_addition',
    name: '1. Unary Addition (x + y)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Starts at rightmost end, replaces # divider with 1, trims trailing 1, and halts with x + y on tape.',
    expression: '1^x # 1^y -> 1^(x+y)',
    defaultInput: '111#11',
    code: `# TM [C. Arithmetic & Mod]: Unary Addition (x + y)
# Input format: 1^x#1^y (e.g. 111#11 -> 11111 on tape)
start: n0

n0: L_#
n1: 1 R_# L
n2: # L_# R
halt: HALT

n0 --> n1
n1 --> n2
n2 --> halt
`,
  },
  {
    id: 'tm_arith_doubling',
    name: '2. Unary Doubling (2 * n)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Doubles unary 1^n from rightmost end and halts with 1^(2n) on tape.',
    expression: '1^n -> 1^(2n)',
    defaultInput: '111',
    code: `# TM [C. Arithmetic & Mod]: Unary Doubling (2 * n)
# Input format: 1^n (e.g. 111 -> 111111 on tape)
start: n0

n0: L_#
n1: R
n2: X R_#
n3: Y L_X
n4: R_# L
rst_x: 1 L
rst_y: 1 L
halt: R HALT

n0 --> n1
n1 -- 1 --> n2
n1 -- Y --> n4
n1 -- # --> n4
n2 --> n3
n3 --> n1
n4 -- X --> rst_x
n4 -- Y --> rst_y
n4 -- # --> halt
rst_x -- X --> rst_x
rst_x -- Y --> rst_y
rst_x -- # --> halt
rst_y -- X --> rst_x
rst_y -- Y --> rst_y
rst_y -- # --> halt
`,
  },
  {
    id: 'tm_arith_monus',
    name: '3. Monus / Proper Subtraction (x ∸ y)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Computes max(0, x - y) for 1^x#1^y and halts with the difference on tape.',
    expression: '1^x # 1^y -> 1^(max(0, x-y))',
    defaultInput: '1111#11',
    code: `# TM [C. Arithmetic & Mod]: Monus / Proper Subtraction (x ∸ y)
# Input format: 1^x#1^y (e.g. 1111#11 -> 11 on tape)
start: n0

n0: L_#^2
n1: R
n2: X R_# R
n_skip: R
n3: Y L_X
n_zero: R_# E HALT
n_clean: L_X
n_fix: 1 R_#
n_erase_y: R
n_erase_y1: # R
n_back_mid: L
n_erase_x: L
n_erase_x1: # L
halt: R HALT

n0 --> n1
n1 -- X --> n1
n1 -- 1 --> n2
n1 -- # --> n_zero

n2 -- Y --> n_skip
n2 -- 1 --> n3
n2 -- # --> n_clean

n_skip -- Y --> n_skip
n_skip -- 1 --> n3
n_skip -- # --> n_clean

n3 --> n1

n_clean --> n_fix
n_fix --> n_erase_y
n_erase_y -- Y --> n_erase_y1
n_erase_y -- # --> n_back_mid
n_erase_y1 -- Y --> n_erase_y1
n_erase_y1 -- # --> n_back_mid
n_back_mid -- # --> n_back_mid
n_back_mid -- 1 --> n_erase_x
n_erase_x -- X --> n_erase_x1
n_erase_x -- 1 --> n_erase_x
n_erase_x -- # --> halt
n_erase_x1 -- X --> n_erase_x1
n_erase_x1 -- 1 --> n_erase_x
n_erase_x1 -- # --> halt
`,
  },
  {
    id: 'tm_arith_mod3',
    name: '4. Unary Mod 3 (n mod 3)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Starts at rightmost end (L_#) and accepts iff n mod 3 == 0.',
    expression: 'L = { 1^n | n mod 3 = 0 }',
    defaultInput: '111111',
    code: `# TM [C. Arithmetic & Mod]: Unary Mod 3 (n mod 3 == 0)
start: n0

n0: L_#
r0: R
r1: R
r2: R
acc: R (Y) R
rej: R_# E (N) R

n0 --> r0
r0 -- 1 --> r1
r0 -- # --> acc
r1 -- 1 --> r2
r1 -- # --> rej
r2 -- 1 --> r0
r2 -- # --> rej
`,
  },
  {
    id: 'tm_arith_mod4',
    name: '5. Unary Mod 4 (n mod 4)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Starts at rightmost end (L_#) and accepts iff n mod 4 == 0.',
    expression: 'L = { 1^n | n mod 4 = 0 }',
    defaultInput: '1111',
    code: `# TM [C. Arithmetic & Mod]: Unary Mod 4 (n mod 4 == 0)
start: n0

n0: L_#
r0: R
r1: R
r2: R
r3: R
acc: R (Y) R
rej: R_# E (N) R

n0 --> r0
r0 -- 1 --> r1
r0 -- # --> acc
r1 -- 1 --> r2
r1 -- # --> rej
r2 -- 1 --> r3
r2 -- # --> rej
r3 -- 1 --> r0
r3 -- # --> rej
`,
  },
  {
    id: 'tm_arith_general_mod',
    name: '6. General Unary Modulo (x mod y)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Computes x mod y for 1^x#1^y and halts with the remainder on tape.',
    expression: '1^x # 1^y -> 1^(x mod y)',
    defaultInput: '11111#11',
    code: `# TM [C. Arithmetic & Mod]: General Unary Modulo (x mod y)
# Input format: 1^x#1^y (e.g. 11111#11 -> 1 on tape)
start: n0

n0: L_#
n1: R
n2: R
n3: L_#
n3_scan: L
n4: X R_# R
n4_skip: R
n4_mark: Y
n5: L
n5_rst: 1 L
n_done: R_# R
n_to_x: L_X
n_clr_x: # L
n_clr_x1: # L
n_rem: 1 R
n_clr_y: # R
halt: R HALT

n0 --> n1
n1 -- Y --> n2
n1 -- 1 --> n3
n1 -- # --> n5
n2 -- Y --> n2
n2 -- 1 --> n3
n2 -- # --> n5
n3 -- # --> n3_scan
n3_scan -- X --> n3_scan
n3_scan -- 1 --> n4
n3_scan -- # --> n_done
n4 -- Y --> n4_skip
n4 -- 1 --> n4_mark
n4_skip -- Y --> n4_skip
n4_skip -- 1 --> n4_mark
n4_mark --> n2
n5 -- Y --> n5_rst
n5 -- # --> n1
n5_rst -- Y --> n5_rst
n5_rst -- # --> n1

n_done -- Y --> n_rem
n_done -- 1 --> n_clr_y
n_done -- # --> n_to_x
n_rem -- Y --> n_rem
n_rem -- 1 --> n_clr_y
n_rem -- # --> n_to_x
n_clr_y -- 1 --> n_clr_y
n_clr_y -- # --> n_to_x
n_to_x -- X --> n_clr_x
n_clr_x -- 1 --> n_clr_x1
n_clr_x -- X --> n_clr_x1
n_clr_x -- # --> halt
n_clr_x1 -- 1 --> n_clr_x1
n_clr_x1 -- X --> n_clr_x1
n_clr_x1 -- # --> halt
`,
  },
];
