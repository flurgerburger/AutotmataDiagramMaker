import type { Preset } from '../../types/index.ts';

export const pdaPresets: Preset[] = [
  {
    id: 'pda_an_bn',
    name: '1. a^n b^n',
    category: 'PDA Templates (13)',
    description: 'Pushes A for each "a", pops A for each "b", and accepts when stack returns to Z0.',
    expression: 'a^n b^n',
    defaultInput: 'aaabbb',
    code: `# PDA: Language L = { a^n b^n | n >= 0 }
states: q0, q1, q2
start: q0
accept: q2

q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1
q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
`,
  },
  {
    id: 'pda_balanced_parens',
    name: '2. Balanced ()',
    category: 'PDA Templates (13)',
    description: 'Recognizes properly nested and balanced parentheses using push on "(" and pop on ")".',
    expression: 'S -> ( S ) S | eps',
    defaultInput: '(())()',
    code: `# PDA: Balanced Parentheses ()
states: q0, q_acc
start: q0
accept: q_acc

q0 -- (, Z0 -> (Z0 --> q0
q0 -- (, ( -> (( --> q0
q0 -- ), ( -> eps --> q0
q0 -- eps, Z0 -> Z0 --> q_acc
`,
  },
  {
    id: 'pda_a_star_b_star',
    name: '3. L(a* b*)',
    category: 'PDA Templates (13)',
    description: 'Regular language a*b* implemented on a PDA (does not require stack growth).',
    expression: 'a*b*',
    defaultInput: 'aaabb',
    code: `# PDA: L(a* b*)
states: q0, q1, q2
start: q0
accept: q2

q0 -- a, Z0 -> Z0 --> q0
q0 -- b, Z0 -> Z0 --> q1
q1 -- b, Z0 -> Z0 --> q1
q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
`,
  },
  {
    id: 'pda_palindrome_wcwr',
    name: '4. w c w^R',
    category: 'PDA Templates (13)',
    description: 'Pushes characters before center marker "c", then matches and pops during the reverse half.',
    expression: 'w c w^R',
    defaultInput: 'abacaba',
    code: `# PDA: Palindromes of form w c w^R
states: q_read, q_match, q_acc
start: q_read
accept: q_acc

q_read -- a, Z0 -> aZ0 --> q_read
q_read -- a, a -> aa --> q_read
q_read -- a, b -> ab --> q_read
q_read -- b, Z0 -> bZ0 --> q_read
q_read -- b, a -> ba --> q_read
q_read -- b, b -> bb --> q_read

q_read -- c, a -> a --> q_match
q_read -- c, b -> b --> q_match
q_read -- c, Z0 -> Z0 --> q_match

q_match -- a, a -> eps --> q_match
q_match -- b, b -> eps --> q_match
q_match -- eps, Z0 -> Z0 --> q_acc
`,
  },
  {
    id: 'pda_palindromes',
    name: '5. Palindromes',
    category: 'PDA Templates (13)',
    description: 'Nondeterministic PDA for all palindromes (even and odd length) over {a, b}*.',
    expression: 'L = { w ∈ {a,b}* | w = w^R }',
    defaultInput: 'abba',
    code: `# PDA: Palindromes over {a, b} (even & odd length)
states: q_push, q_pop, q_acc
start: q_push
accept: q_acc

# Push first half
q_push -- a, Z0 -> aZ0 --> q_push
q_push -- a, a -> aa --> q_push
q_push -- a, b -> ab --> q_push
q_push -- b, Z0 -> bZ0 --> q_push
q_push -- b, a -> ba --> q_push
q_push -- b, b -> bb --> q_push

# Guess midpoint (even length)
q_push -- eps, Z0 -> Z0 --> q_pop
q_push -- eps, a -> a --> q_pop
q_push -- eps, b -> b --> q_pop

# Guess midpoint (odd length, skip middle symbol)
q_push -- a, Z0 -> Z0 --> q_pop
q_push -- a, a -> a --> q_pop
q_push -- a, b -> b --> q_pop
q_push -- b, Z0 -> Z0 --> q_pop
q_push -- b, a -> a --> q_pop
q_push -- b, b -> b --> q_pop

# Match second half
q_pop -- a, a -> eps --> q_pop
q_pop -- b, b -> eps --> q_pop
q_pop -- eps, Z0 -> Z0 --> q_acc
`,
  },
  {
    id: 'pda_an_b2n',
    name: '6. a^n b^(2n)',
    category: 'PDA Templates (13)',
    description: 'Pushes two A symbols for each "a", then pops one A for each "b".',
    expression: 'S -> a S b b | eps',
    defaultInput: 'aabbbb',
    code: `# PDA: L = { a^n b^(2n) | n >= 0 }
states: q0, q_push2, q1, q2
start: q0
accept: q2

# Push 2 A's per 'a' (via intermediate epsilon push)
q0 -- a, Z0 -> AZ0 --> q_push2
q0 -- a, A -> AA --> q_push2
q_push2 -- eps, A -> AA --> q0

# Pop 1 A per 'b'
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1

# Accept on Z0
q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
`,
  },
  {
    id: 'pda_a2n_bn',
    name: '7. a^(2n) b^n',
    category: 'PDA Templates (13)',
    description: 'Pushes one A for every two "a" symbols read, then pops one A per "b".',
    expression: 'S -> a a S b | eps',
    defaultInput: 'aaaabb',
    code: `# PDA: L = { a^(2n) b^n | n >= 0 }
states: q0, q1, q2, q3
start: q0
accept: q3

# Alternate q0 -> q1 -> q0 to push 1 A per 2 a's
q0 -- a, Z0 -> Z0 --> q1
q0 -- a, A -> A --> q1
q1 -- a, Z0 -> AZ0 --> q0
q1 -- a, A -> AA --> q0

# Read b's and pop A
q0 -- b, A -> eps --> q2
q2 -- b, A -> eps --> q2

# Accept on Z0
q0 -- eps, Z0 -> Z0 --> q3
q2 -- eps, Z0 -> Z0 --> q3
`,
  },
  {
    id: 'pda_an_bn_cm',
    name: '8. a^n b^n c^m',
    category: 'PDA Templates (13)',
    description: 'Matches a^n b^n via stack, then consumes trailing c^m. (Note: 3-block; related a^n b^n c^n is non-context-free.)',
    expression: 'S -> A C ; A -> a A b | eps ; C -> c C | eps',
    defaultInput: 'aabbccc',
    code: `# PDA: L = { a^n b^n c^m | n, m >= 0 }
# Note: Matching two counts (a^n b^n) with independent c^m is CFL;
# requiring all three equal (a^n b^n c^n) is non-context-free (requires a TM).
states: q0, q1, q2, q3
start: q0
accept: q3

q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1

q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
q2 -- c, Z0 -> Z0 --> q2
q2 -- eps, Z0 -> Z0 --> q3
`,
  },
  {
    id: 'pda_an_bm_cm',
    name: '9. a^n b^m c^m',
    category: 'PDA Templates (13)',
    description: 'Consumes leading a^n without stack growth, then matches b^m c^m using the stack.',
    expression: 'S -> A B ; A -> a A | eps ; B -> b B c | eps',
    defaultInput: 'aaabbcc',
    code: `# PDA: L = { a^n b^m c^m | n, m >= 0 }
states: q0, q1, q2, q3
start: q0
accept: q3

q0 -- a, Z0 -> Z0 --> q0
q0 -- eps, Z0 -> Z0 --> q1

q1 -- b, Z0 -> BZ0 --> q1
q1 -- b, B -> BB --> q1
q1 -- c, B -> eps --> q2
q2 -- c, B -> eps --> q2

q1 -- eps, Z0 -> Z0 --> q3
q2 -- eps, Z0 -> Z0 --> q3
`,
  },
  {
    id: 'pda_an_bm_cn',
    name: '10. a^n b^m c^n',
    category: 'PDA Templates (13)',
    description: 'Pushes A for a^n, skips independent b^m, pops A for c^n. (Note: 3-block; related a^n b^n c^n is non-context-free.)',
    expression: 'S -> a S c | B ; B -> b B | eps',
    defaultInput: 'aabbbcc',
    code: `# PDA: L = { a^n b^m c^n | n, m >= 0 }
# Note: Outer-pair matching (a^n ... c^n) with independent middle b^m is CFL;
# matching all three (a^n b^n c^n) is non-context-free (requires a TM).
states: q0, q1, q2, q3
start: q0
accept: q3

q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0
q0 -- eps, Z0 -> Z0 --> q1
q0 -- eps, A -> A --> q1

q1 -- b, Z0 -> Z0 --> q1
q1 -- b, A -> A --> q1
q1 -- eps, Z0 -> Z0 --> q2
q1 -- eps, A -> A --> q2

q2 -- c, A -> eps --> q2
q2 -- eps, Z0 -> Z0 --> q3
`,
  },
  {
    id: 'pda_equal_a_b',
    name: '11. #a = #b',
    category: 'PDA Templates (13)',
    description: 'Accepts strings in {a, b}* with equal numbers of a and b in any order.',
    expression: 'L = { w ∈ {a,b}* | |w|_a = |w|_b }',
    defaultInput: 'aababb',
    code: `# PDA: Equal number of a's and b's (#a = #b)
states: q0, q1
start: q0
accept: q1

q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0
q0 -- a, B -> eps --> q0

q0 -- b, Z0 -> BZ0 --> q0
q0 -- b, B -> BB --> q0
q0 -- b, A -> eps --> q0

q0 -- eps, Z0 -> Z0 --> q1
`,
  },
  {
    id: 'pda_an_bm_n_gt_m',
    name: '12. a^n b^m (n>m)',
    category: 'PDA Templates (13)',
    description: 'Accepts a^n b^m where n > m >= 0 by verifying at least one A remains on the stack.',
    expression: 'S -> a S b | a A ; A -> a A | eps',
    defaultInput: 'aaab',
    code: `# PDA: L = { a^n b^m | n > m >= 0 }
states: q0, q1, q2
start: q0
accept: q2

q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0

q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1

# Accept only if at least one 'A' remains on stack
q0 -- eps, A -> A --> q2
q1 -- eps, A -> A --> q2
`,
  },
  {
    id: 'pda_parens_and_brackets',
    name: '13. () and []',
    category: 'PDA Templates (13)',
    description: 'Balanced parentheses () and square brackets [] with proper nesting.',
    expression: 'S -> ( S ) S | [ S ] S | eps',
    defaultInput: '([()])[]',
    code: `# PDA: Balanced () and []
states: q0, q_acc
start: q0
accept: q_acc

q0 -- (, Z0 -> (Z0 --> q0
q0 -- (, ( -> (( --> q0
q0 -- (, [ -> ([ --> q0

q0 -- [, Z0 -> [Z0 --> q0
q0 -- [, ( -> [( --> q0
q0 -- [, [ -> [[ --> q0

q0 -- ), ( -> eps --> q0
q0 -- ], [ -> eps --> q0

q0 -- eps, Z0 -> Z0 --> q_acc
`,
  },
  {
    id: 'pda_set_builder_an_bn',
    name: 'Set-Builder: L = ( a^n b^n | n >= 0 )',
    category: 'Set-Builder',
    description: 'Non-regular context-free language in set-builder notation.',
    expression: 'L = ( a^n b^n | n >= 0)',
    defaultInput: 'aabb',
    code: `# PDA: Language L = { a^n b^n | n >= 0 }
states: q0, q1, q2
start: q0
accept: q2

q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1
q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
`,
  },
];
