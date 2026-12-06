import type { Preset } from '../../../types/index.ts';

type Bit = '0' | '1';

function buildBitwiseMacroCode(
  title: string,
  table: Record<'00' | '01' | '10' | '11', Bit>,
  note?: string,
): string {
  const out = (b: Bit) => (b === '0' ? 'O' : 'I');
  const lines: string[] = [
    `# TM [D. Boolean]: ${title}`,
    `# Input format: <bits1>#<bits2> (equal length, # divider only, output remains on tape)`,
  ];
  if (note) lines.push(`# ${note}`);

  lines.push(
    'start: n0',
    '',
    'n0: L_#^2',
    'n1: R',
    'n_r0: X R_# R',
    'n_r1: Y R_# R',
    'n_skip0: R',
    'n_skip1: R',
    `w00: Z L_X ${out(table['00'])}`,
    `w01: Z L_X ${out(table['01'])}`,
    `w10: Z L_Y ${out(table['10'])}`,
    `w11: Z L_Y ${out(table['11'])}`,
    'chk: R',
    'clr: L',
    'clr_z: # L',
    'out_0: 0 L',
    'out_1: 1 L',
    'halt: R HALT',
    'rej: R_# E (N) R',
    '',
    'n0 --> n1',
    'n1 -- O, I --> n1',
    'n1 -- 0 --> n_r0',
    'n1 -- 1 --> n_r1',
    'n1 -- # --> chk',
    '',
    'n_r0 -- Z --> n_skip0',
    'n_r0 -- 0 --> w00',
    'n_r0 -- 1 --> w01',
    'n_r0 -- # --> rej',
    'n_skip0 -- Z --> n_skip0',
    'n_skip0 -- 0 --> w00',
    'n_skip0 -- 1 --> w01',
    'n_skip0 -- # --> rej',
    '',
    'n_r1 -- Z --> n_skip1',
    'n_r1 -- 0 --> w10',
    'n_r1 -- 1 --> w11',
    'n_r1 -- # --> rej',
    'n_skip1 -- Z --> n_skip1',
    'n_skip1 -- 0 --> w10',
    'n_skip1 -- 1 --> w11',
    'n_skip1 -- # --> rej',
    '',
    'w00 --> n1',
    'w01 --> n1',
    'w10 --> n1',
    'w11 --> n1',
    '',
    'chk -- Z --> chk',
    'chk -- # --> clr',
    'chk -- 0, 1 --> rej',
    '',
    'clr -- Z --> clr_z',
    'clr -- # --> clr',
    'clr -- O --> out_0',
    'clr -- I --> out_1',
    'clr_z -- Z --> clr_z',
    'clr_z -- # --> clr',
    'clr_z -- O --> out_0',
    'clr_z -- I --> out_1',
    'out_0 -- O --> out_0',
    'out_0 -- I --> out_1',
    'out_0 -- # --> halt',
    'out_1 -- O --> out_0',
    'out_1 -- I --> out_1',
    'out_1 -- # --> halt',
  );

  return lines.join('\n') + '\n';
}

export const tmBooleanTemplates: Preset[] = [
  {
    id: 'tm_bool_not',
    name: '1. Bitwise NOT (Multi-Bit Complement)',
    category: 'D. Boolean (8)',
    description: 'Starts at rightmost end, flips 0 <-> 1, and halts with complemented bits on tape (no Y/N).',
    expression: '~w (Bitwise Complement)',
    defaultInput: '10110',
    code: `# TM [D. Boolean]: Bitwise NOT (Multi-Bit Complement)
# Output remains on tape at HALT (no Y/N)
start: n0

n0: L
w0: 0
w1: 1
halt: R HALT

n0 -- 0 --> w1
n0 -- 1 --> w0
n0 -- # --> halt
w0 --> n0
w1 --> n0
`,
  },
  {
    id: 'tm_bool_and',
    name: '2. Bitwise AND (Multi-Bit Equal Length)',
    category: 'D. Boolean (8)',
    description: 'Computes bitwise AND across # divider and halts with result on tape.',
    expression: 'w1 # w2 (Bitwise AND)',
    defaultInput: '1010#1100',
    code: buildBitwiseMacroCode('Bitwise AND', {
      '00': '0',
      '01': '0',
      '10': '0',
      '11': '1',
    }),
  },
  {
    id: 'tm_bool_xor_fixed',
    name: '3. Bitwise XOR — FIXED Exam Problem #7 [EXAM BUG FIXED]',
    category: 'D. Boolean (8)',
    description: 'EXAM BUG FIXED: Uses # divider, leaves XOR result on tape at HALT, rejects unequal lengths.',
    expression: 'w1 # w2 (Bitwise XOR — Exam Bug Fixed)',
    defaultInput: '1010#1100',
    code: buildBitwiseMacroCode(
      'Bitwise XOR — EXAM BUG FIXED (#7)',
      { '00': '0', '01': '1', '10': '1', '11': '0' },
      'Fix: Rejects unequal lengths cleanly; valid input halts with XOR bits on tape.',
    ),
  },
  {
    id: 'tm_bool_or',
    name: '4. Bitwise OR (Multi-Bit Equal Length)',
    category: 'D. Boolean (8)',
    description: 'Computes bitwise OR across # divider and halts with result on tape.',
    expression: 'w1 # w2 (Bitwise OR)',
    defaultInput: '1010#1100',
    code: buildBitwiseMacroCode('Bitwise OR', {
      '00': '0',
      '01': '1',
      '10': '1',
      '11': '1',
    }),
  },
  {
    id: 'tm_bool_xor',
    name: '5. Bitwise XOR (Multi-Bit Equal Length)',
    category: 'D. Boolean (8)',
    description: 'Canonical multi-bit bitwise XOR over # divider, leaving result on tape.',
    expression: 'w1 # w2 (Bitwise XOR)',
    defaultInput: '1101#1011',
    code: buildBitwiseMacroCode('Bitwise XOR (Canonical)', {
      '00': '0',
      '01': '1',
      '10': '1',
      '11': '0',
    }),
  },
  {
    id: 'tm_bool_nand',
    name: '6. Bitwise NAND (Multi-Bit Equal Length)',
    category: 'D. Boolean (8)',
    description: 'Computes bitwise NAND across # divider and halts with result on tape.',
    expression: '~(w1 & w2) (Bitwise NAND)',
    defaultInput: '1010#1100',
    code: buildBitwiseMacroCode('Bitwise NAND', {
      '00': '1',
      '01': '1',
      '10': '1',
      '11': '0',
    }),
  },
  {
    id: 'tm_bool_nor',
    name: '7. Bitwise NOR (Multi-Bit Equal Length)',
    category: 'D. Boolean (8)',
    description: 'Computes bitwise NOR across # divider and halts with result on tape.',
    expression: '~(w1 | w2) (Bitwise NOR)',
    defaultInput: '1010#1100',
    code: buildBitwiseMacroCode('Bitwise NOR', {
      '00': '1',
      '01': '0',
      '10': '0',
      '11': '0',
    }),
  },
  {
    id: 'tm_bool_xnor',
    name: '8. Bitwise XNOR (Multi-Bit Equal Length)',
    category: 'D. Boolean (8)',
    description: 'Computes bitwise XNOR across # divider and halts with result on tape.',
    expression: '~(w1 ^ w2) (Bitwise XNOR)',
    defaultInput: '1010#1100',
    code: buildBitwiseMacroCode('Bitwise XNOR', {
      '00': '1',
      '01': '0',
      '10': '0',
      '11': '1',
    }),
  },
];
