import type { Preset } from '../../../types/index.ts';

function buildUnaryRelationMacroCode(
  title: string,
  outcomes: {
    eq: 'Y' | 'N';
    lt: 'Y' | 'N';
    gt: 'Y' | 'N';
  },
  note?: string,
): string {
  const term = (tag: string, res: 'Y' | 'N', base: string) =>
    res === 'Y' ? `${base} (Y) R` : `${base} (${res}) R`;

  const lines: string[] = [
    `# TM [E. Relational]: ${title}`,
    `# Input format: I^n#I^m or 1^n#1^m (e.g. 111#111)`,
  ];
  if (note) lines.push(`# ${note}`);

  lines.push(
    'head: right_end',
    'start: n1',
    '',
    'n1: L',
    'n2: # L_# L',
    'n3: L_# R # R_#^2',
    'n4: L',
    `out_eq: ${term('n=m', outcomes.eq, outcomes.eq === 'Y' ? 'R' : 'R_# E')}`,
    `out_gt: ${term('n>m', outcomes.gt, outcomes.gt === 'Y' ? 'R_# E' : 'R_# E')}`,
    `out_lt: ${term('n<m', outcomes.lt, outcomes.lt === 'Y' ? 'R_#^2 E L' : 'R_#^2 E L')}`,
    '',
    'n1 -- I --> n2',
    'n1 -- # --> n4',
    'n2 -- I --> n3',
    'n2 -- # (n<m) --> out_lt',
    'n3 --> n1',
    'n4 -- # (n=m) --> out_eq',
    'n4 -- I (n>m) --> out_gt',
  );

  return lines.join('\n') + '\n';
}

export const tmRelationalTemplates: Preset[] = [
  {
    id: 'tm_rel_eq',
    name: '1. n == m (Unary Equality)',
    category: 'E. Relational (7)',
    description: 'Reference macro diagram: L -> # L_# L -> # R_#^2 S_L, branching to R (Y) R on n=m and E (N) R on n<m / n>m.',
    expression: 'L = { 1^n # 1^m | n = m }',
    defaultInput: '111#111',
    code: buildUnaryRelationMacroCode('n == m (Unary Equality)', {
      eq: 'Y',
      lt: 'N',
      gt: 'N',
    }),
  },
  {
    id: 'tm_rel_neq',
    name: '2. n ≠ m (Unary Not Equal)',
    category: 'E. Relational (7)',
    description: 'Macro-block TM: accepts n < m and n > m, rejects n == m.',
    expression: 'L = { 1^n # 1^m | n != m }',
    defaultInput: '111#11',
    code: buildUnaryRelationMacroCode('n ≠ m (Unary Not Equal)', {
      eq: 'N',
      lt: 'Y',
      gt: 'Y',
    }),
  },
  {
    id: 'tm_rel_lt_fixed',
    name: '3. n < m — FIXED Exam Problem #6 [EXAM BUG FIXED]',
    category: 'E. Relational (7)',
    description: 'EXAM BUG FIXED: Distinguishes n == m (N) from n < m (Y) and halts cleanly on blank #.',
    expression: 'L = { 1^n # 1^m | n < m }',
    defaultInput: '11#111',
    code: buildUnaryRelationMacroCode(
      'n < m — EXAM BUG FIXED (#6)',
      { eq: 'N', lt: 'Y', gt: 'N' },
      'Fix: Properly distinguishes n == m (N) from n < m (Y) and halts cleanly.',
    ),
  },
  {
    id: 'tm_rel_le',
    name: '4. n ≤ m (Unary Less or Equal)',
    category: 'E. Relational (7)',
    description: 'Macro-block TM: accepts n == m and n < m, rejects n > m.',
    expression: 'L = { 1^n # 1^m | n <= m }',
    defaultInput: '11#111',
    code: buildUnaryRelationMacroCode('n ≤ m (Unary Less or Equal)', {
      eq: 'Y',
      lt: 'Y',
      gt: 'N',
    }),
  },
  {
    id: 'tm_rel_gt',
    name: '5. n > m (Unary Greater Than)',
    category: 'E. Relational (7)',
    description: 'Macro-block TM: accepts n > m, rejects n == m and n < m.',
    expression: 'L = { 1^n # 1^m | n > m }',
    defaultInput: '111#11',
    code: buildUnaryRelationMacroCode('n > m (Unary Greater Than)', {
      eq: 'N',
      lt: 'N',
      gt: 'Y',
    }),
  },
  {
    id: 'tm_rel_ge',
    name: '6. n ≥ m (Unary Greater or Equal)',
    category: 'E. Relational (7)',
    description: 'Macro-block TM: accepts n == m and n > m, rejects n < m.',
    expression: 'L = { 1^n # 1^m | n >= m }',
    defaultInput: '111#11',
    code: buildUnaryRelationMacroCode('n ≥ m (Unary Greater or Equal)', {
      eq: 'Y',
      lt: 'N',
      gt: 'Y',
    }),
  },
  {
    id: 'tm_rel_string_eq',
    name: '7. String Equality (w1 == w2) over {a, b}',
    category: 'E. Relational (7)',
    description: 'Starts at rightmost end (L_#^2), compares w1#w2 symbol-by-symbol using # divider, halts at R (Y) R.',
    expression: 'L = { w1 # w2 | w1, w2 ∈ {a,b}* and w1 = w2 }',
    defaultInput: 'abba#abba',
    code: `# TM [E. Relational]: String Equality (w1 == w2) over {a, b}
# Input format: w1#w2 (# divider only)
start: n0

n0: L_#^2
n1: R
m_a: X R_# R
m_b: X R_# R
s_a: R
s_b: R
ok_m: Z L_X
chk: R
acc: R (Y) R
rej: R_# E (N) R

n0 --> n1
n1 -- X --> n1
n1 -- a --> m_a
n1 -- b --> m_b
n1 -- # --> chk

m_a -- Z --> s_a
m_a -- a --> ok_m
m_a -- b, # --> rej
s_a -- Z --> s_a
s_a -- a --> ok_m
s_a -- b, # --> rej

m_b -- Z --> s_b
m_b -- b --> ok_m
m_b -- a, # --> rej
s_b -- Z --> s_b
s_b -- b --> ok_m
s_b -- a, # --> rej

ok_m --> n1
chk -- Z --> chk
chk -- # --> acc
chk -- a, b --> rej
`,
  },
];
