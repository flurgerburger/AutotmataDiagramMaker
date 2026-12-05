import type { Preset } from '../../types/index.ts';

export const pdaPresets: Preset[] = [
  {
    id: 'pda_an_bn',
    name: 'aⁿ bⁿ (Balanced Counts)',
    description: 'Pushes symbol A for each "a", pops A for each "b", and accepts when stack returns to Z0.',
    expression: 'a^n b^n',
    defaultInput: 'aaabbb',
    code: `# PDA: Language L = { a^n b^n | n >= 0 }
# Transition syntax: state -- input, pop -> push --> target
# Initial stack: Z0

states: q0, q1, q2
start: q0
accept: q2

# Step 1: Read 'a', push 'A' onto stack
q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0

# Step 2: Switch to 'b' reading and pop 'A'
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1

# Step 3: When stack has only Z0 left, transition to accept state
q0 -- eps, Z0 -> Z0 --> q2
q1 -- eps, Z0 -> Z0 --> q2
`,
  },
  {
    id: 'pda_balanced_parentheses',
    name: 'Balanced Parentheses ()',
    description: 'Recognizes properly nested and balanced parentheses using push on "(" and pop on ")".',
    expression: 'S -> ( S ) S | eps',
    defaultInput: '(())()',
    code: `# PDA: Balanced Parentheses (Dyck Language)
# Accepts by Final State or Empty Stack

states: q0, q_acc
start: q0
accept: q_acc

# Read '(' -> push '('
q0 -- (, Z0 -> (Z0 --> q0
q0 -- (, ( -> (( --> q0

# Read ')' -> pop '('
q0 -- ), ( -> eps --> q0

# Complete string and accept
q0 -- eps, Z0 -> Z0 --> q_acc
`,
  },
  {
    id: 'pda_palindrome_odd',
    name: 'Odd Palindrome w c wᴿ',
    description: 'Pushes characters before center marker "c", then matches and pops during the reverse half.',
    expression: 'w c w^R',
    defaultInput: 'abacaba',
    code: `# PDA: Palindromes of form w c w^R
# Alphabet: {a, b, c}

states: q_read, q_match, q_acc
start: q_read
accept: q_acc

# Push a and b
q_read -- a, Z0 -> aZ0 --> q_read
q_read -- a, a -> aa --> q_read
q_read -- a, b -> ab --> q_read
q_read -- b, Z0 -> bZ0 --> q_read
q_read -- b, a -> ba --> q_read
q_read -- b, b -> bb --> q_read

# Center symbol 'c' switches phase without touching stack
q_read -- c, a -> a --> q_match
q_read -- c, b -> b --> q_match
q_read -- c, Z0 -> Z0 --> q_match

# Pop matching characters
q_match -- a, a -> eps --> q_match
q_match -- b, b -> eps --> q_match

# Accept when stack is clear
q_match -- eps, Z0 -> Z0 --> q_acc
`,
  },
];
