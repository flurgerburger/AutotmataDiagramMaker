/**
 * Extensible Macro Block Engine for Turing Machines.
 *
 * Supports high-level macro sequences inside TM nodes:
 *   L, R             - single step left / right
 *   L_#, L#, R_#, R# - scan left / right until '#' (blank delimiter)
 *   L_#^k, R_#^k     - repeat scan k times (e.g. R_#^2 scans to 2nd '#')
 *   L_<sym>, R_<sym> - scan left / right until <sym> (stops safely at '#')
 *   S_L, S_R         - shift tape block left / right
 *   C                - copy symbol/segment at head to next '#'
 *   E                - erase all tape contents
 *   (Y), (N)         - accept / reject macro terminal
 *   <sym>            - write literal symbol (e.g. '#', 'I', '0', '1', 'X', 'Y')
 */

export type MacroNodeKind = 'macro' | 'macro_action' | 'macro_accept' | 'macro_reject' | 'macro_halt';

export interface TapeState {
  cells: string[];
  head: number;
}

export interface MacroExecResult {
  tape: TapeState;
  direction: 'L' | 'R' | null;
  outcome: 'accepted' | 'rejected' | 'halted' | null;
  erased: boolean;
  summary: string;
}

export type CustomMacroHandler = (tape: TapeState, blank: string) => void;
const customMacros = new Map<string, CustomMacroHandler>();

/** Register a custom macro token handler for future extensibility */
export function registerMacroHandler(token: string, handler: CustomMacroHandler): void {
  customMacros.set(token, handler);
}

/** Classify macro sequence into visual node kind matching the reference diagram */
export function classifyMacroNode(macro: string): MacroNodeKind {
  if (/\(Y\)/i.test(macro)) return 'macro_accept';
  if (/\(N\)/i.test(macro)) return 'macro_reject';
  if (/\bHALT\b/i.test(macro)) return 'macro_halt';
  if (/\b(S_L|S_R|C|E)\b/.test(macro)) return 'macro_action';
  return 'macro';
}

/** Tokenize a macro string like "# R_#^2 S_L" or "R (Y) R" */
export function tokenizeMacro(macro: string): string[] {
  return macro
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function ensureBounds(tape: TapeState, blank: string): void {
  while (tape.head < 0) {
    tape.cells.unshift(blank);
    tape.head++;
  }
  while (tape.head >= tape.cells.length) {
    tape.cells.push(blank);
  }
}

function stepLeft(tape: TapeState, blank: string): void {
  if (tape.head === 0) {
    tape.cells.unshift(blank);
  } else {
    tape.head--;
  }
}

function stepRight(tape: TapeState, blank: string): void {
  tape.head++;
  if (tape.head >= tape.cells.length) {
    tape.cells.push(blank);
  }
}

function scanUntil(
  tape: TapeState,
  dir: 'L' | 'R',
  target: string,
  count: number,
  blank: string,
): void {
  const maxScan = Math.max(tape.cells.length + 10, 64);
  for (let c = 0; c < count; c++) {
    let steps = 0;
    let prevBlank = false;
    do {
      if (dir === 'L') stepLeft(tape, blank);
      else stepRight(tape, blank);
      steps++;
      const cur = tape.cells[tape.head] ?? blank;
      if (cur === target) break;
      // Safety stop only on outer double-blank '##' boundary so single '#' dividers can be crossed
      if (target !== blank && cur === blank && prevBlank && steps > 1) break;
      prevBlank = cur === blank;
    } while (steps < maxScan);
  }
}

function shiftLeft(tape: TapeState, blank: string): void {
  ensureBounds(tape, blank);
  // Shift non-blank cells to the right of head one cell left
  let i = tape.head;
  if (tape.cells[i] === blank && i + 1 < tape.cells.length && tape.cells[i + 1] !== blank) {
    while (i + 1 < tape.cells.length && tape.cells[i + 1] !== blank) {
      tape.cells[i] = tape.cells[i + 1];
      i++;
    }
    tape.cells[i] = blank;
    return;
  }
  // Otherwise shift current block left by 1
  while (i + 1 < tape.cells.length && tape.cells[i + 1] !== blank) {
    tape.cells[i] = tape.cells[i + 1];
    i++;
  }
  tape.cells[i] = blank;
}

function shiftRight(tape: TapeState, blank: string): void {
  ensureBounds(tape, blank);
  let end = tape.head;
  while (end < tape.cells.length && tape.cells[end] !== blank) {
    end++;
  }
  if (end >= tape.cells.length) tape.cells.push(blank);
  for (let i = end; i > tape.head; i--) {
    tape.cells[i] = tape.cells[i - 1];
  }
  tape.cells[tape.head] = blank;
}

function copySegment(tape: TapeState, blank: string): void {
  ensureBounds(tape, blank);
  const sym = tape.cells[tape.head];
  if (!sym || sym === blank) return;
  let dest = tape.head + 1;
  while (dest < tape.cells.length && tape.cells[dest] !== blank) dest++;
  while (dest < tape.cells.length && tape.cells[dest] === blank) dest++;
  // Append copy at next blank after separator
  let writePos = tape.head + 1;
  while (writePos < tape.cells.length && tape.cells[writePos] !== blank) writePos++;
  if (writePos >= tape.cells.length) tape.cells.push(blank);
  writePos++;
  while (writePos < tape.cells.length && tape.cells[writePos] !== blank) writePos++;
  if (writePos >= tape.cells.length) tape.cells.push(blank);
  tape.cells[writePos] = sym;
}

/** Execute a full macro sequence on a copy of the tape */
export function executeMacroSequence(
  macro: string,
  initialTape: TapeState,
  blank = '#',
): MacroExecResult {
  const tape: TapeState = {
    cells: [...initialTape.cells],
    head: initialTape.head,
  };
  ensureBounds(tape, blank);

  const tokens = tokenizeMacro(macro);
  let lastDir: 'L' | 'R' | null = null;
  let outcome: 'accepted' | 'rejected' | 'halted' | null = null;
  let erased = false;

  for (const tok of tokens) {
    if (customMacros.has(tok)) {
      customMacros.get(tok)!(tape, blank);
      continue;
    }

    if (tok === '(Y)' || tok === 'Y_TERM') {
      outcome = 'accepted';
      if (erased) {
        if (tape.head === 0) tape.head = 1;
        ensureBounds(tape, blank);
        tape.cells[tape.head] = 'Y';
      }
      continue;
    }
    if (tok === '(N)' || tok === 'N_TERM') {
      outcome = 'rejected';
      if (erased) {
        if (tape.head === 0) tape.head = 1;
        ensureBounds(tape, blank);
        tape.cells[tape.head] = 'N';
      }
      continue;
    }
    if (tok.toUpperCase() === 'HALT') {
      outcome = 'halted';
      continue;
    }
    if (tok === 'E') {
      const len = Math.max(tape.cells.length, 7);
      tape.cells = Array.from({ length: len }, () => blank);
      // Position head at cell 1 (immediately after leading '#' at cell 0) so Y/N is never written at cell 0
      tape.head = 1;
      erased = true;
      continue;
    }
    if (tok === 'L') {
      stepLeft(tape, blank);
      lastDir = 'L';
      continue;
    }
    if (tok === 'R') {
      stepRight(tape, blank);
      lastDir = 'R';
      continue;
    }
    if (tok === 'S_L') {
      shiftLeft(tape, blank);
      continue;
    }
    if (tok === 'S_R') {
      shiftRight(tape, blank);
      continue;
    }
    if (tok === 'C') {
      copySegment(tape, blank);
      continue;
    }

    // Scan macros: L_#, L#, R_#, R#, R_#^2, L_#^2, R_a, L_1, etc.
    const scanMatch = tok.match(/^([LR])_?(.+?)(?:\^(\d+))?$/);
    if (scanMatch) {
      const dir = scanMatch[1] as 'L' | 'R';
      const target = scanMatch[2];
      const count = scanMatch[3] ? parseInt(scanMatch[3], 10) : 1;
      scanUntil(tape, dir, target, Math.max(1, count), blank);
      lastDir = dir;
      continue;
    }

    // Literal write symbol (e.g. '#', 'I', '0', '1', 'a', 'b', 'X', 'Y', 'Z')
    ensureBounds(tape, blank);
    tape.cells[tape.head] = tok;
  }

  ensureBounds(tape, blank);
  return {
    tape,
    direction: lastDir,
    outcome,
    erased,
    summary: `Executed macro [${macro}] -> head at ${tape.head} ('${tape.cells[tape.head]}')`,
  };
}

export interface MacroDefinitionItem {
  token: string;
  description: string;
}

const SKIP_STANDARD_MACROS = new Set(['L', 'R', 'L_#', 'L#', 'R_#', 'R#', 'E', '(Y)', '(N)', 'HALT', 'Y_TERM', 'N_TERM']);

/**
 * Extract human-readable definitions for custom/specific shorthand macros
 * (e.g. R_c, L_X, S_L, S_R, C) while skipping E and ALL variants of R_# / L_# / L / R.
 */
export function extractCustomMacroDefinitions(macroStrings: string[]): MacroDefinitionItem[] {
  const seen = new Set<string>();
  const defs: MacroDefinitionItem[] = [];

  for (const raw of macroStrings) {
    for (const tok of tokenizeMacro(raw)) {
      if (seen.has(tok) || SKIP_STANDARD_MACROS.has(tok)) continue;

      if (tok === 'S_L') {
        seen.add(tok);
        defs.push({ token: tok, description: 'Shift tape block 1 cell left' });
        continue;
      }
      if (tok === 'S_R') {
        seen.add(tok);
        defs.push({ token: tok, description: 'Shift tape block 1 cell right' });
        continue;
      }
      if (tok === 'C') {
        seen.add(tok);
        defs.push({ token: tok, description: "Copy symbol/segment to next blank '#'" });
        continue;
      }

      const scanMatch = tok.match(/^([LR])_?(.+?)(?:\^(\d+))?$/);
      if (scanMatch) {
        const dirWord = scanMatch[1] === 'L' ? 'left' : 'right';
        const target = scanMatch[2];

        // Skip ALL variants of L_# and R_# (e.g. R_#, L_#, R_#^2, L_#^2)
        if (target === '#') continue;

        seen.add(tok);
        defs.push({
          token: tok,
          description: `Scan ${dirWord} until '${target}' (stops safely at '#')`,
        });
      }
    }
  }

  return defs;
}

/** Build an inspectable Turing Machine sub-diagram for a custom shorthand macro */
export function buildMacroSubDiagram(
  token: string,
  options?: { blankIsValid?: boolean },
): {
  title: string;
  description: string;
  code: string;
} {
  if (token === 'S_L') {
    return {
      title: 'Macro Definition: S_L (Shift Left)',
      description: 'Reads the block to the right of the head; shifts non-blank symbols 1 cell left until blank # is reached (valid boundary stop), then halts.',
      code: `# Sub-TM: S_L (Shift Left)
start: scan
scan: R
write_blank: # L
halt: HALT

scan -- # --> write_blank
scan --> scan
write_blank --> halt
`,
    };
  }

  if (token === 'S_R') {
    return {
      title: 'Macro Definition: S_R (Shift Right)',
      description: 'Shifts non-blank symbols starting at the head 1 cell right until blank # is reached (valid boundary stop), inserting #, then halts.',
      code: `# Sub-TM: S_R (Shift Right)
start: scan
scan: R
insert_blank: # L
halt: HALT

scan -- # --> insert_blank
scan --> scan
insert_blank --> halt
`,
    };
  }

  if (token === 'C') {
    return {
      title: 'Macro Definition: C (Copy)',
      description: 'Copies the current non-blank symbol/segment past the # delimiter to the next blank #, or halts cleanly if already on #.',
      code: `# Sub-TM: C (Copy)
start: check
check: R
copy_out: R_# R
back: L_#
halt: HALT

check -- # --> halt
check --> copy_out
copy_out --> back
back --> halt
`,
    };
  }

  const scanMatch = token.match(/^([LR])_?(.+?)(?:\^(\d+))?$/);
  if (scanMatch) {
    const dir = scanMatch[1] as 'L' | 'R';
    const target = scanMatch[2];
    const dirWord = dir === 'L' ? 'Left' : 'Right';
    const blankValid = options?.blankIsValid ?? false;

    if (blankValid) {
      return {
        title: `Macro Definition: ${token} (Scan ${dirWord} for '${target}' or '#')`,
        description: `Moves ${dirWord.toLowerCase()} cell-by-cell until '${target}' or valid boundary '#' is reached, then halts (HALT).`,
        code: `# Sub-TM: ${token} (context: '#' is a valid stop/boundary)
start: step
step: ${dir}
halt: HALT

step -- ${target}, # --> halt
step --> step
`,
      };
    }

    return {
      title: `Macro Definition: ${token} (Scan ${dirWord} for '${target}')`,
      description: `Moves ${dirWord.toLowerCase()} cell-by-cell until '${target}' is found (HALT). In this machine, hitting blank '#' before '${target}' is premature and rejects via E (N) R.`,
      code: `# Sub-TM: ${token} (context: '#' before '${target}' is premature)
start: step
step: ${dir}
halt: HALT
rej: E (N) R

step -- ${target} --> halt
step -- # --> rej
step --> step
`,
    };
  }

  return {
    title: `Macro Definition: ${token}`,
    description: 'Custom macro operation.',
    code: `start: run
run: ${token}
halt: HALT

run --> halt
`,
  };
}
