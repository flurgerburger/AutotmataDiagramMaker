import type { Preset } from '../../types/index.ts';

export const tmPresets: Preset[] = [
  {
    id: 'tm_bbb_a_b_star',
    name: 'bbb(a|b)* [Side-by-Side Benchmark]',
    description: 'Regex compiled into Turing Machine state-flow: Split Start [L# | R], R move nodes, E Ⓨ R accept, and R# E Ⓝ R reject.',
    expression: 'bbb(a|b)*',
    defaultInput: 'bbba',
    code: `# Turing Machine Auto-Compiled from Regex: bbb(a|b)*
# Split Start [L# | R], Rounded R/L Nodes, E Ⓨ R / E Ⓝ R Terminals

start_split: L# | R

# 1. Start on blank #, step right to scan first character
start_split -- b --> r1
start_split -- a --> R#_ENR
start_split -- # --> ENR

# 2. State r1 (R): expects second 'b'
r1 -- b --> r2
r1 -- a --> R#_ENR
r1 -- # --> ENR

# 3. State r2 (R): expects third 'b'
r2 -- b --> r3
r2 -- a --> R#_ENR
r2 -- # --> ENR

# 4. State r3 (R): accepting loop on any mix of 'a' and 'b'
r3 -- a, b --> r3
r3 -- # --> EYR

# 5. Prefixed Reject Terminal: scans unread symbols to # and erases
R#_ENR -- a, b --> R#_ENR
R#_ENR -- # --> ENR
`,
  },
  {
    id: 'tm_an_bn_split_start',
    name: 'aⁿ bⁿ Decider (Split Start [L# | R] & E Ⓨ R / E Ⓝ R)',
    description: 'Textbook TM with rectangular split start block [L# | R], rounded dark-gray R/L nodes, emerald E Ⓨ R, and dark red E Ⓝ R.',
    expression: 'a^n b^n',
    defaultInput: 'aabb',
    code: `# Turing Machine: a^n b^n Decider
# 1. Split Start Block [L# | R]
start_split: L# | R

# 2. From split start block
start_split -- a --> r1
start_split -- b --> ENR
start_split -- # --> EYR

# 3. State r1 (R): scans right over 'a's, marks first 'a'
r1 -- a --> r1
r1 -- b --> r2
r1 -- # --> ENR

# 4. State r2 (R): scans right over 'b's to matching pair
r2 -- b --> r2
r2 -- # --> l1
r2 -- a --> ENR

# 5. State l1 (L): rewinds left back towards start
l1 -- b --> l1
l1 -- a --> l2
l1 -- # --> EYR

# 6. State l2 (L): rewinds across 'a's to blank #
l2 -- a --> l2
l2 -- # --> start_split
`,
  },
  {
    id: 'tm_hash_wrapped',
    name: '#bbb(a+b)*# [Tape Syntax]',
    description: 'Explicit tape delimiter format #...# auto-compiled into recognizer flow.',
    expression: '#bbb(a+b)*#',
    defaultInput: 'bbbab',
    code: `# Turing Machine: #bbb(a+b)*#
start_split: L# | R

start_split -- b --> r1
start_split -- a --> R#_ENR
start_split -- # --> ENR

r1 -- b --> r2
r1 -- a --> R#_ENR
r1 -- # --> ENR

r2 -- b --> r3
r2 -- a --> R#_ENR
r2 -- # --> ENR

r3 -- a, b --> r3
r3 -- # --> EYR

R#_ENR -- a, b --> R#_ENR
R#_ENR -- # --> ENR
`,
  },
];
