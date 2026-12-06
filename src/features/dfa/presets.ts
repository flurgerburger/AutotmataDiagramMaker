import type { Preset } from '../../types/index.ts';

export const dfaPresets: Preset[] = [
  {
    id: 'dfa_bbb_a_b_star',
    name: 'bbb(a+b)* [Lead Benchmark]',
    description: 'Strings starting with prefix bbb followed by any combination of a and b.',
    expression: 'bbb(a+b)*',
    defaultInput: 'bbba',
    code: `# DFA Auto-Compiled from Regex: bbb(a+b)*
# Algorithm: Thompson -> Subset -> Hopcroft Minimization

states: q0, q1, q2, q3, dead
start: q0
accept: q3

q0 -- b --> q1
q0 -- a --> dead
q1 -- b --> q2
q1 -- a --> dead
q2 -- b --> q3
q2 -- a --> dead
q3 -- a, b --> q3
dead -- a, b --> dead
`,
  },
  {
    id: 'dfa_ends_with_01',
    name: '(0+1)*01 (Ends with 01)',
    description: 'Deterministic automaton recognizing binary strings that terminate with the substring 01.',
    expression: '(0+1)*01',
    defaultInput: '1001',
    code: `# DFA: Strings ending with '01'
states: q0, q1, q2
start: q0
accept: q2

q0 -- 0 --> q1
q0 -- 1 --> q0
q1 -- 0 --> q1
q1 -- 1 --> q2
q2 -- 0 --> q1
q2 -- 1 --> q0
`,
  },
  {
    id: 'dfa_exponent_b3',
    name: 'bbb(a+b)* [Concatenation]',
    description: 'Standard regex notation without power/exponent syntax: bbb followed by (a+b)*.',
    expression: 'bbb(a+b)*',
    defaultInput: 'bbbab',
    code: `# DFA: bbb(a+b)*
states: q0, q1, q2, q3, dead
start: q0
accept: q3

q0 -- b --> q1
q0 -- a --> dead
q1 -- b --> q2
q1 -- a --> dead
q2 -- b --> q3
q2 -- a --> dead
q3 -- a, b --> q3
dead -- a, b --> dead
`,
  },
  {
    id: 'dfa_substring_abb',
    name: '(a+b)*abb (Contains abb)',
    description: 'Recognizes strings in {a, b}* containing the suffix abb.',
    expression: '(a+b)*abb',
    defaultInput: 'ababb',
    code: `# DFA: (a+b)*abb
states: q0, q1, q2, q3
start: q0
accept: q3

q0 -- a --> q1
q0 -- b --> q0
q1 -- a --> q1
q1 -- b --> q2
q2 -- a --> q1
q2 -- b --> q3
    q3 -- a --> q1
q3 -- b --> q0
`,
  },
  {
    id: 'dfa_not_ending_abb',
    name: 'Set-Builder: ¬ ends in abb',
    description: 'Set-builder complement: L = ( w e {a,b}* | such that w does not end in abb ).',
    expression: 'L = ( w e {a,b}* | such that w does not end in abb )',
    defaultInput: 'aba',
    code: `# DFA: L = { w ∈ {a,b}* | w does not end in abb }
states: q0, q1, q2, q3
start: q0
accept: q0, q1, q2

q0 -- a --> q1
q0 -- b --> q0
q1 -- a --> q1
q1 -- b --> q2
q2 -- a --> q1
q2 -- b --> q3
q3 -- a --> q1
q3 -- b --> q0
`,
  },
  {
    id: 'dfa_length_3',
    name: 'L = { w ∈ {a,b}* | |w| = 3 }',
    category: 'Formal Languages',
    description: 'Accepts strings over {a, b} of exact length 3.',
    expression: '(a+b)(a+b)(a+b)',
    defaultInput: 'aba',
    code: `# DFA: L = { w ∈ {a, b}* | |w| = 3 }
states: q0, q1, q2, q3, dead
start: q0
accept: q3

q0 -- a, b --> q1
q1 -- a, b --> q2
q2 -- a, b --> q3
q3 -- a, b --> dead
dead -- a, b --> dead
`,
  },
  {
    id: 'dfa_starts_a_ends_b',
    name: 'L = { w ∈ {a,b}* | starts with a, ends with b }',
    category: 'Formal Languages',
    description: 'Accepts strings over {a, b} that begin with "a" and end with "b".',
    expression: 'a(a+b)*b',
    defaultInput: 'aab',
    code: `# DFA: L = { w ∈ {a, b}* | w starts with 'a' and ends with 'b' }
states: q0, q1, q2, dead
start: q0
accept: q2

q0 -- a --> q1
q0 -- b --> dead
q1 -- a --> q1
q1 -- b --> q2
q2 -- a --> q1
q2 -- b --> q2
dead -- a, b --> dead
`,
  },
  {
    id: 'dfa_contains_101',
    name: 'L = { w ∈ {0,1}* | contains "101" }',
    category: 'Formal Languages',
    description: 'Accepts binary strings containing the substring "101".',
    expression: '(0+1)*101(0+1)*',
    defaultInput: '01011',
    code: `# DFA: L = { w ∈ {0, 1}* | w contains "101" }
states: q0, q1, q2, q3
start: q0
accept: q3

q0 -- 0 --> q0
q0 -- 1 --> q1
q1 -- 0 --> q2
q1 -- 1 --> q1
q2 -- 0 --> q0
q2 -- 1 --> q3
q3 -- 0, 1 --> q3
`,
  },
  {
    id: 'dfa_even_a_odd_b',
    name: 'L = { w ∈ {a,b}* | n_a(w) even, n_b(w) odd }',
    category: 'Formal Languages',
    description: 'Product DFA tracking parity of a-count and b-count.',
    expression: '',
    defaultInput: 'aab',
    code: `# DFA: L = { w ∈ {a, b}* | n_a(w) is even and n_b(w) is odd }
states: q_ee, q_eo, q_oe, q_oo
start: q_ee
accept: q_eo

q_ee -- a --> q_oe
q_ee -- b --> q_eo
q_eo -- a --> q_oo
q_eo -- b --> q_ee
q_oe -- a --> q_ee
q_oe -- b --> q_oo
q_oo -- a --> q_eo
q_oo -- b --> q_oe
`,
  },
];
