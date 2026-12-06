import type { Preset } from '../../../types/index.ts';

export const tmCfgTemplates: Preset[] = [
  {
    id: 'tm_cfg_an_bn',
    name: '1. a^n b^n — Classic CFL Matcher',
    category: 'A. CFG (6)',
    description: 'Macro-block TM: marks a -> X, scans R_b to match b -> Y, rewinds L_X until blank # -> R (Y) R.',
    expression: 'L = ( a^n b^n | n >= 0)',
    defaultInput: 'aabb',
    code: `# TM [A. CFG]: a^n b^n — Classic CFL Matcher
start: n0

n0: L_#
n1: R
n2: X R_b
n3: Y L_X
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- Y --> n1
n1 -- a --> n2
n1 -- b --> rej
n1 -- # --> acc
n2 -- b --> n3
n2 -- # --> rej
n3 --> n1
`,
  },
  {
    id: 'tm_cfg_an_b2n',
    name: '2. a^n b^(2n) — Double-Tap b',
    category: 'A. CFG (6)',
    description: 'Macro-block TM: marks a -> X, double-taps b -> Y R Y, rewinds L_X.',
    expression: 'S -> a S b b | eps',
    defaultInput: 'aabbbb',
    code: `# TM [A. CFG]: a^n b^(2n) — Double-Tap b
start: n0

n0: L_#
n1: R
n2: X R_b
n3: Y R
n4: Y L_X
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- Y --> n1
n1 -- a --> n2
n1 -- b --> rej
n1 -- # --> acc
n2 -- b --> n3
n2 -- # --> rej
n3 -- b --> n4
n3 -- a --> rej
n3 -- Y --> rej
n3 -- # --> rej
n4 --> n1
`,
  },
  {
    id: 'tm_cfg_an_cm_bn_fixed',
    name: '3. a^n c^m b^n — FIXED Exam Problem #4 [EXAM BUG FIXED]',
    category: 'A. CFG (6)',
    description: 'EXAM BUG FIXED: Uses R_b / L_X macro stops on blank # so scan never runs past the end of input.',
    expression: 'S -> a S b | C ; C -> c C | eps',
    defaultInput: 'aacccbb',
    code: `# TM [A. CFG]: a^n c^m b^n — EXAM BUG FIXED (#4)
start: n0

n0: L_#
n1: R
n2: X R_b
n3: Y L_X
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- c --> n1
n1 -- Y --> n1
n1 -- a --> n2
n1 -- b --> rej
n1 -- # --> acc
n2 -- b --> n3
n2 -- # --> rej
n3 --> n1
`,
  },
  {
    id: 'tm_cfg_palindromes',
    name: '4. Palindromes over {a, b} (w == w^R)',
    category: 'A. CFG (6)',
    description: 'Macro-block TM: erases leftmost symbol, scans R_# L to match rightmost symbol, rewinds L_#.',
    expression: 'L = { w ∈ {a,b}* | w = w^R }',
    defaultInput: 'abbba',
    code: `# TM [A. CFG]: Palindromes over {a, b} (w == w^R)
start: n0

n0: L_#
n1: R
n2: # R_# L
n3: # R_# L
n4: # L_#
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- a --> n2
n1 -- b --> n3
n1 -- # --> acc
n2 -- a --> n4
n2 -- # --> acc
n2 -- b --> rej
n3 -- b --> n4
n3 -- # --> acc
n3 -- a --> rej
n4 --> n1
`,
  },
  {
    id: 'tm_cfg_equal_ab',
    name: '5. Equal a\'s & b\'s (#_a(w) = #_b(w), Any Order)',
    category: 'A. CFG (6)',
    description: 'Macro-block TM: marks first a (or b), scans R_b (or R_a) to match partner, rewinds L_#.',
    expression: 'L = { w ∈ {a,b}* | |w|_a = |w|_b }',
    defaultInput: 'ababba',
    code: `# TM [A. CFG]: Equal a's & b's (#_a(w) = #_b(w), Any Order)
start: n0

n0: L_#
n1: R
n2: X R_b
n3: X R_a
n4: X L_#
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- X --> n1
n1 -- a --> n2
n1 -- b --> n3
n1 -- # --> acc
n2 -- b --> n4
n2 -- # --> rej
n3 -- a --> n4
n3 -- # --> rej
n4 --> n1
`,
  },
  {
    id: 'tm_cfg_an_bm_gt',
    name: '6. a^n b^m (n > m — Strictly More a\'s than b\'s)',
    category: 'A. CFG (6)',
    description: 'Macro-block TM: pairs each b with an a via R_b / L_X, accepts iff extra a remains on #.',
    expression: 'S -> a S b | a A ; A -> a A | eps',
    defaultInput: 'aaab',
    code: `# TM [A. CFG]: a^n b^m (n > m — Strictly More a's than b's)
start: n0

n0: L_#
n1: R
n2: X R_b
n3: Y L_X
acc: E (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- a --> n2
n1 -- Y --> rej
n1 -- b --> rej
n1 -- # --> rej
n2 -- b --> n3
n2 -- # --> acc
n3 --> n1
`,
  },
];
