import type { Preset } from '../../types/index.ts';

export const rgPresets: Preset[] = [
  {
    id: 'rg_bbb_ab_star',
    name: 'RG: bbb(a+b)*',
    description: 'Right-linear grammar for strings starting with "bbb" followed by any mix of a and b.',
    expression: 'bbb(a+b)*',
    defaultInput: 'bbba',
    code: `# Right-Linear Regular Grammar Auto-Compiled from: bbb(a+b)*
# One production per line; terminals on the left of the non-terminal

start: S

S->bA
A->bB
B->bC
C->aC
C->bC
C->e
`,
  },
  {
    id: 'rg_aaA_example',
    name: 'Right-Linear: S->aaA',
    description: 'Right-linear grammar where terminals sit before the non-terminal on the RHS.',
    expression: 'S->aaA\nA->b\nA->e',
    defaultInput: 'aab',
    code: `# Right-Linear Regular Grammar (RLG)
start: S

S->aaA
A->b
A->e
`,
  },
  {
    id: 'rg_identifiers',
    name: 'Right-Linear: Programming Identifiers',
    description: 'Generates valid variable identifiers: begins with letter, followed by letters and digits.',
    expression: 'S->aA\nS->bA\nS->cA\nS->xA\nS->yA',
    defaultInput: 'x12a',
    code: `# Right-Linear Regular Grammar (RLG): Identifiers
start: S

S->aA
S->bA
S->cA
S->xA
S->yA
A->aA
A->bA
A->0A
A->1A
A->2A
A->e
`,
  },
  {
    id: 'rg_divisible_by_3',
    name: 'Right-Linear: Binary Modulo 3',
    description: 'Generates binary numbers whose numeric value modulo 3 equals 0.',
    expression: '(0+(1(01*0)*1))*',
    defaultInput: '110',
    code: `# Right-Linear Regular Grammar: Binary Multiples of 3
# State A (rem 0), B (rem 1), C (rem 2)

start: A

A->0A
A->1B
A->e
B->0C
B->1A
C->0B
C->1C
`,
  },
  {
    id: 'rg_left_linear_ends_with_10',
    name: 'Left-Linear: Strings Ending with 10',
    description: 'Left-linear grammar where non-terminal variables appear at the beginning of each RHS.',
    expression: '(0+1)*10',
    defaultInput: '0010',
    code: `# Left-Linear Regular Grammar (LLG): Strings ending with '10'
start: S

S->A0
A->B1
B->B0
B->B1
B->e
`,
  },
];
