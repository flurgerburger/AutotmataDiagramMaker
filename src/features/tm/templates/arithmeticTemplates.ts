import type { Preset } from '../../../types/index.ts';

export const tmArithmeticTemplates: Preset[] = [
  {
    id: 'tm_arith_addition',
    name: '1. Unary Addition (x + y)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Macro-block TM: scans R_+ to replace + with 1, scans R_# L to trim trailing 1, halts at R (Y) R.',
    expression: '1^x + 1^y -> 1^(x+y)',
    defaultInput: '111+11',
    code: `# TM [C. Arithmetic & Mod]: Unary Addition (x + y)
start: n0

n0: L
n1: R_+
n2: 1 R_# L
acc: R (Y) R

n0 --> n1
n1 -- + --> n2
n1 -- # --> acc
n2 -- 1 --> acc
n2 -- # --> acc
`,
  },
  {
    id: 'tm_arith_doubling',
    name: '2. Unary Doubling (2 * n)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Macro-block TM: marks each 1 -> X, scans R_# to append Y, rewinds L_X, then restores X,Y -> 1.',
    expression: '1^n -> 1^(2n)',
    defaultInput: '111',
    code: `# TM [C. Arithmetic & Mod]: Unary Doubling (2 * n)
start: n0

n0: L
n1: R
n2: X R_#
n3: Y L_X
n4: L
acc: R (Y) R

n0 --> n1
n1 -- 1 --> n2
n1 -- Y --> n4
n1 -- # --> n4
n2 --> n3
n3 --> n1
n4 -- X --> n4
n4 -- Y --> n4
n4 -- # --> acc
`,
  },
  {
    id: 'tm_arith_monus',
    name: '3. Monus / Proper Subtraction (x ∸ y)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Macro-block TM: pairs each y-mark with an x-mark across -, shifts/cleans markers, halts at R (Y) R.',
    expression: '1^x - 1^y -> 1^(max(0, x-y))',
    defaultInput: '1111-11',
    code: `# TM [C. Arithmetic & Mod]: Monus / Proper Subtraction (x ∸ y)
start: n0

n0: L
n1: R_-
n2: R
n3: X L_1
n4: X R_-
n5: # L_#
acc: R (Y) R

n0 --> n1
n1 -- - --> n2
n1 -- # --> acc
n2 -- X --> n2
n2 -- 1 --> n3
n2 -- # --> n5
n3 -- 1 --> n4
n3 -- # --> acc
n4 --> n2
n5 --> acc
`,
  },
  {
    id: 'tm_arith_mod3',
    name: '4. Unary Mod 3 (n mod 3)',
    category: 'C. Arithmetic & Mod (6)',
    description: 'Macro-block TM: steps R through 3 remainder blocks (r0, r1, r2), accepts iff n mod 3 == 0.',
    expression: 'L = { 1^n | n mod 3 = 0 }',
    defaultInput: '111111',
    code: `# TM [C. Arithmetic & Mod]: Unary Mod 3 (n mod 3 == 0)
start: n0

n0: L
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
    description: 'Macro-block TM: steps R through 4 remainder blocks (r0..r3), accepts iff n mod 4 == 0.',
    expression: 'L = { 1^n | n mod 4 = 0 }',
    defaultInput: '1111',
    code: `# TM [C. Arithmetic & Mod]: Unary Mod 4 (n mod 4 == 0)
start: n0

n0: L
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
    description: 'Macro-block TM: subtracts y from x in cycles using R_% / L_X, halts with remainder at R (Y) R.',
    expression: '1^x % 1^y -> 1^(x mod y)',
    defaultInput: '11111%11',
    code: `# TM [C. Arithmetic & Mod]: General Unary Modulo (x mod y)
start: n0

n0: L
n1: R_%
n2: R
n3: Y L_1
n4: X R_%
n5: L
n5_rst: 1 L
acc: R (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- % --> n2
n1 -- # --> rej
n2 -- Y --> n2
n2 -- 1 --> n3
n2 -- # --> n5
n3 -- 1 --> n4
n3 -- # --> acc
n4 --> n2
n5 -- Y --> n5_rst
n5 -- % --> n2
n5_rst -- Y --> n5_rst
n5_rst -- % --> n2
`,
  },
];
