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
];
