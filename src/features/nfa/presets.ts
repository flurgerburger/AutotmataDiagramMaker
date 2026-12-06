import type { Preset } from '../../types/index.ts';

export const nfaPresets: Preset[] = [
  {
    id: 'nfa_bbb_a_b_star',
    name: 'bbb(a+b)* [Lead Benchmark]',
    description: 'Regex compiled via Thompson’s algorithm into an ε-NFA for comparison with DFA and TM.',
    expression: 'bbb(a+b)*',
    defaultInput: 'bbba',
    code: `# NFA Auto-Compiled from Regex: bbb(a+b)*
# Algorithm: Thompson's Construction
states: q0, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14
start: q0
accept: q14

q0 -- b --> q1
q1 -- eps --> q2
q2 -- b --> q3
q3 -- eps --> q4
q4 -- b --> q5
q5 -- eps --> q6
q6 -- eps --> q7
q6 -- eps --> q14
q7 -- eps --> q8
q7 -- eps --> q10
q8 -- a --> q9
q10 -- b --> q11
q9 -- eps --> q12
q11 -- eps --> q12
q12 -- eps --> q7
q12 -- eps --> q14
`,
  },
  {
    id: 'nfa_substring_abb',
    name: '(a+b)*abb (Thompson NFA)',
    description: 'Classic textbook Thompson NFA construction with branching ε-transitions.',
    expression: '(a+b)*abb',
    defaultInput: 'ababb',
    code: `# NFA: (a+b)*abb
states: q0, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10
start: q0
accept: q10

q0 -- eps --> q1
q0 -- eps --> q6
q1 -- eps --> q2
q1 -- eps --> q4
q2 -- a --> q3
q4 -- b --> q5
q3 -- eps --> q1
q5 -- eps --> q1
q3 -- eps --> q6
q5 -- eps --> q6
q6 -- a --> q7
q7 -- eps --> q8
q8 -- b --> q9
q9 -- eps --> q10
`,
  },
  {
    id: 'nfa_3rd_from_end',
    name: '(0+1)*1(0+1)(0+1) (3rd from end)',
    description: 'Nondeterministic automaton that guesses when it is 3 symbols away from the end.',
    expression: '(0+1)*1(0+1)(0+1)',
    defaultInput: '0101',
    code: `# NFA: 3rd symbol from end is '1'
states: q0, q1, q2, q3
start: q0
accept: q3

q0 -- 0, 1 --> q0
q0 -- 1 --> q1
q1 -- 0, 1 --> q2
q2 -- 0, 1 --> q3
`,
  },
  {
    id: 'nfa_epsilon_choice',
    name: 'a*b + b*a (Union of Stars)',
    description: 'Uses epsilon transitions to jump between branches: a*b or b*a.',
    expression: 'a*b + b*a',
    defaultInput: 'aaab',
    code: `# ε-NFA: Language (a*b) + (b*a)
states: q_start, q_a, q_a_acc, q_b, q_b_acc
start: q_start
accept: q_a_acc, q_b_acc

q_start -- eps --> q_a
q_start -- eps --> q_b
q_a -- a --> q_a
q_a -- b --> q_a_acc
q_b -- b --> q_b
q_b -- a --> q_b_acc
`,
  },
  {
    id: 'nfa_second_to_last_a',
    name: 'L = { w ∈ {a,b}* | 2nd-to-last is a }',
    category: 'Formal Languages',
    description: 'NFA guessing when it is 2 symbols from the end with "a" followed by a/b.',
    expression: '(a+b)*a(a+b)',
    defaultInput: 'bab',
    code: `# NFA: Second-to-last symbol is 'a'
states: q0, q1, q2
start: q0
accept: q2

q0 -- a, b --> q0
q0 -- a --> q1
q1 -- a, b --> q2
`,
  },
  {
    id: 'nfa_ends_00_or_11',
    name: 'L = { w ∈ {0,1}* | ends with 00 or 11 }',
    category: 'Formal Languages',
    description: 'NFA branching nondeterministically to match suffix "00" or "11".',
    expression: '(0+1)*(00+11)',
    defaultInput: '0100',
    code: `# NFA: Ends with "00" or "11"
states: q0, q_0a, q_1a, q_acc
start: q0
accept: q_acc

q0 -- 0, 1 --> q0
q0 -- 0 --> q_0a
q_0a -- 0 --> q_acc
q0 -- 1 --> q_1a
q_1a -- 1 --> q_acc
`,
  },
  {
    id: 'nfa_symbol_not_at_end',
    name: 'L = { w ∈ {a,b,c}* | symbol not at end }',
    category: 'Formal Languages',
    description: 'Accepts strings containing at least one symbol that differs from the final symbol.',
    expression: '',
    defaultInput: 'abbc',
    code: `# NFA: Contains at least one symbol not appearing at the end of w
states: q0, qa, qb, qc, q_acc
start: q0
accept: q_acc

q0 -- a, b, c --> q0
q0 -- a --> qa
q0 -- b --> qb
q0 -- c --> qc

qa -- a, b, c --> qa
qa -- b, c --> q_acc

qb -- a, b, c --> qb
qb -- a, c --> q_acc

qc -- a, b, c --> qc
qc -- a, b --> q_acc
`,
  },
  {
    id: 'nfa_ab_n_union_aba_n',
    name: 'L = { (ab)^n ∪ (aba)^n | n ≥ 1 }',
    category: 'Formal Languages',
    description: 'Union of repeated "ab" blocks or repeated "aba" blocks (n >= 1).',
    expression: 'ab(ab)* + aba(aba)*',
    defaultInput: 'abaaba',
    code: `# ε-NFA: L = { (ab)^n ∪ (aba)^n | n >= 1 }
states: q0, q_ab1, q_ab2, q_aba1, q_aba2, q_aba3
start: q0
accept: q_ab2, q_aba3

q0 -- eps --> q_ab1
q0 -- eps --> q_aba1

q_ab1 -- a --> q_ab2_mid
q_ab2_mid -- b --> q_ab2
q_ab2 -- a --> q_ab2_mid

q_aba1 -- a --> q_aba2
q_aba2 -- b --> q_aba3_mid
q_aba3_mid -- a --> q_aba3
q_aba3 -- a --> q_aba2
`,
  },
];
