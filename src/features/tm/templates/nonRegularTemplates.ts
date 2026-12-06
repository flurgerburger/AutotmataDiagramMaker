import type { Preset } from '../../../types/index.ts';

function buildThreeBlockMacroCode(
  title: string,
  aMult: 0 | 1 | 2,
  bMult: 0 | 1 | 2,
  cMult: 0 | 1 | 2,
  note?: string,
): string {
  const lines: string[] = [`# TM [B. Non-Regular & 3-Block]: ${title}`];
  if (note) lines.push(`# ${note}`);

  lines.push('start: n0', '', 'n0: L_#', 'n1: R');

  // Case 1: Skip a (a^m b^p c^q)
  if (aMult === 0) {
    if (bMult === 2) {
      lines.push('n2: Y R', 'n3: Y R_c');
    } else {
      lines.push('n3: Y R_c');
    }
    if (cMult === 2) {
      lines.push('n4: Z R', 'n5: Z L_#');
    } else {
      lines.push('n5: Z L_#');
    }
    lines.push('acc: E (Y) R', 'rej: R_# E (N) R', '');
    lines.push('n0 --> n1');
    lines.push('n1 -- a, Y, Z --> n1');
    lines.push(`n1 -- b --> ${bMult === 2 ? 'n2' : 'n3'}`);
    lines.push('n1 -- c --> rej');
    lines.push('n1 -- # --> acc');
    if (bMult === 2) {
      lines.push('n2 -- b --> n3');
      lines.push('n2 -- a, c, Y, Z, # --> rej');
    }
    lines.push(`n3 -- c --> ${cMult === 2 ? 'n4' : 'n5'}`);
    lines.push('n3 -- # --> rej');
    if (cMult === 2) {
      lines.push('n4 -- c --> n5');
      lines.push('n4 -- a, b, Z, # --> rej');
    }
    lines.push('n5 --> n1');
    return lines.join('\n') + '\n';
  }

  // Case 2: Skip c (a^p b^q c^m)
  if (cMult === 0) {
    if (aMult === 2) {
      lines.push('n2a: X R', 'n2: X R_b');
    } else {
      lines.push('n2: X R_b');
    }
    if (bMult === 2) {
      lines.push('n3a: Y R', 'n3: Y L_X');
    } else {
      lines.push('n3: Y L_X');
    }
    lines.push('acc: E (Y) R', 'rej: R_# E (N) R', '');
    lines.push('n0 --> n1');
    lines.push('n1 -- Y, c --> n1');
    lines.push(`n1 -- a --> ${aMult === 2 ? 'n2a' : 'n2'}`);
    lines.push('n1 -- b --> rej');
    lines.push('n1 -- # --> acc');
    if (aMult === 2) {
      lines.push('n2a -- a --> n2');
      lines.push('n2a -- b, c, # --> rej');
    }
    lines.push(`n2 -- b --> ${bMult === 2 ? 'n3a' : 'n3'}`);
    lines.push('n2 -- # --> rej');
    if (bMult === 2) {
      lines.push('n3a -- b --> n3');
      lines.push('n3a -- a, c, Y, # --> rej');
    }
    lines.push('n3 --> n1');
    return lines.join('\n') + '\n';
  }

  // Case 3: Skip b (a^p b^m c^q)
  if (bMult === 0) {
    if (aMult === 2) {
      lines.push('n2a: X R', 'n2: X R_c');
    } else {
      lines.push('n2: X R_c');
    }
    if (cMult === 2) {
      lines.push('n3a: Z R', 'n3: Z L_X');
    } else {
      lines.push('n3: Z L_X');
    }
    lines.push('acc: E (Y) R', 'rej: R_# E (N) R', '');
    lines.push('n0 --> n1');
    lines.push('n1 -- b, Z --> n1');
    lines.push(`n1 -- a --> ${aMult === 2 ? 'n2a' : 'n2'}`);
    lines.push('n1 -- c --> rej');
    lines.push('n1 -- # --> acc');
    if (aMult === 2) {
      lines.push('n2a -- a --> n2');
      lines.push('n2a -- b, c, # --> rej');
    }
    lines.push(`n2 -- c --> ${cMult === 2 ? 'n3a' : 'n3'}`);
    lines.push('n2 -- # --> rej');
    if (cMult === 2) {
      lines.push('n3a -- c --> n3');
      lines.push('n3a -- a, b, Z, # --> rej');
    }
    lines.push('n3 --> n1');
    return lines.join('\n') + '\n';
  }

  // Case 4: Full 3-block (a^p b^q c^r)
  if (aMult === 2) lines.push('n2a: X R');
  lines.push('n2: X R_b');
  if (bMult === 2) lines.push('n3a: Y R');
  lines.push('n3: Y R_c');
  if (cMult === 2) lines.push('n4a: Z R');
  lines.push('n4: Z L_X');
  lines.push('acc: E (Y) R', 'rej: R_# E (N) R', '');

  lines.push('n0 --> n1');
  lines.push('n1 -- Y, Z --> n1');
  lines.push(`n1 -- a --> ${aMult === 2 ? 'n2a' : 'n2'}`);
  lines.push('n1 -- b, c --> rej');
  lines.push('n1 -- # --> acc');

  if (aMult === 2) {
    lines.push('n2a -- a --> n2');
    lines.push('n2a -- b, c, # --> rej');
  }
  lines.push(`n2 -- b --> ${bMult === 2 ? 'n3a' : 'n3'}`);
  lines.push('n2 -- # --> rej');

  if (bMult === 2) {
    lines.push('n3a -- b --> n3');
    lines.push('n3a -- a, c, Y, # --> rej');
  }
  lines.push(`n3 -- c --> ${cMult === 2 ? 'n4a' : 'n4'}`);
  lines.push('n3 -- # --> rej');

  if (cMult === 2) {
    lines.push('n4a -- c --> n4');
    lines.push('n4a -- a, b, Z, # --> rej');
  }
  lines.push('n4 --> n1');

  return lines.join('\n') + '\n';
}

export const tmNonRegularTemplates: Preset[] = [
  {
    id: 'tm_nr_an_bn_cn_fixed',
    name: '1. a^n b^n c^n — FIXED Exam Problem [EXAM BUG FIXED]',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'EXAM BUG FIXED: Compact macro-block decider halting cleanly on blank # without running past input.',
    expression: 'L = { a^n b^n c^n | n >= 0 }',
    defaultInput: 'aabbcc',
    code: buildThreeBlockMacroCode('a^n b^n c^n — EXAM BUG FIXED', 1, 1, 1, 'Fix: R_b / R_c / L_X macros stop cleanly on blank #.'),
  },
  {
    id: 'tm_nr_a2n_bn_cn',
    name: '2. a^(2n) b^n c^n — Double-Tap a',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: marks two a symbols per single b and single c.',
    expression: 'L = { a^(2n) b^n c^n | n >= 0 }',
    defaultInput: 'aaaabbcc',
    code: buildThreeBlockMacroCode('a^(2n) b^n c^n — Double-Tap a', 2, 1, 1),
  },
  {
    id: 'tm_nr_an_bn_c2n',
    name: '3. a^n b^n c^(2n) — Double-Tap c',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: marks one a, one b, and two c symbols per cycle.',
    expression: 'L = { a^n b^n c^(2n) | n >= 0 }',
    defaultInput: 'aabbcccc',
    code: buildThreeBlockMacroCode('a^n b^n c^(2n) — Double-Tap c', 1, 1, 2),
  },
  {
    id: 'tm_nr_an_bn_cm',
    name: '4. a^n b^n c^m (≡ a^m b^m c^n) — Skip c',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: matches a^n b^n and skips trailing c^m.',
    expression: 'L = { a^n b^n c^m | n, m >= 0 }',
    defaultInput: 'aabbccc',
    code: buildThreeBlockMacroCode('a^n b^n c^m — Skip c', 1, 1, 0),
  },
  {
    id: 'tm_nr_a2n_bn_cm',
    name: '5. a^(2n) b^n c^m — Skip c + Double-Tap a',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: matches two a per b and skips trailing c^m.',
    expression: 'L = { a^(2n) b^n c^m | n, m >= 0 }',
    defaultInput: 'aaaabbccc',
    code: buildThreeBlockMacroCode('a^(2n) b^n c^m — Skip c + Double-Tap a', 2, 1, 0),
  },
  {
    id: 'tm_nr_an_b2n_cm',
    name: '6. a^n b^(2n) c^m — Skip c + Double-Tap b',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: matches one a per two b and skips trailing c^m.',
    expression: 'L = { a^n b^(2n) c^m | n, m >= 0 }',
    defaultInput: 'aabbbbccc',
    code: buildThreeBlockMacroCode('a^n b^(2n) c^m — Skip c + Double-Tap b', 1, 2, 0),
  },
  {
    id: 'tm_nr_an_bm_cn',
    name: '7. a^n b^m c^n — Skip b',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: matches a^n with c^n while skipping middle b^m.',
    expression: 'L = { a^n b^m c^n | n, m >= 0 }',
    defaultInput: 'aabbbcc',
    code: buildThreeBlockMacroCode('a^n b^m c^n — Skip b', 1, 0, 1),
  },
  {
    id: 'tm_nr_a2n_bm_cn',
    name: '8. a^(2n) b^m c^n — Skip b + Double-Tap a',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: matches two a per c while skipping middle b^m.',
    expression: 'L = { a^(2n) b^m c^n | n, m >= 0 }',
    defaultInput: 'aaaabbbcc',
    code: buildThreeBlockMacroCode('a^(2n) b^m c^n — Skip b + Double-Tap a', 2, 0, 1),
  },
  {
    id: 'tm_nr_an_bm_c2n',
    name: '9. a^n b^m c^(2n) — Skip b + Double-Tap c',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: matches one a per two c while skipping middle b^m.',
    expression: 'L = { a^n b^m c^(2n) | n, m >= 0 }',
    defaultInput: 'aabbbcccc',
    code: buildThreeBlockMacroCode('a^n b^m c^(2n) — Skip b + Double-Tap c', 1, 0, 2),
  },
  {
    id: 'tm_nr_am_bn_cn',
    name: '10. a^m b^n c^n — Skip a',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: skips leading a^m and matches b^n with c^n.',
    expression: 'L = { a^m b^n c^n | n, m >= 0 }',
    defaultInput: 'aaabbcc',
    code: buildThreeBlockMacroCode('a^m b^n c^n — Skip a', 0, 1, 1),
  },
  {
    id: 'tm_nr_am_b2n_cn',
    name: '11. a^m b^(2n) c^n — Skip a + Double-Tap b',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: skips leading a^m and matches two b per c.',
    expression: 'L = { a^m b^(2n) c^n | n, m >= 0 }',
    defaultInput: 'aaabbbbcc',
    code: buildThreeBlockMacroCode('a^m b^(2n) c^n — Skip a + Double-Tap b', 0, 2, 1),
  },
  {
    id: 'tm_nr_am_bn_c2n',
    name: '12. a^m b^n c^(2n) — Skip a + Double-Tap c',
    category: 'B. Non-Regular & 3-Block (12)',
    description: 'Macro-block TM: skips leading a^m and matches one b per two c.',
    expression: 'L = { a^m b^n c^(2n) | n, m >= 0 }',
    defaultInput: 'aaabbcccc',
    code: buildThreeBlockMacroCode('a^m b^n c^(2n) — Skip a + Double-Tap c', 0, 1, 2),
  },
];
