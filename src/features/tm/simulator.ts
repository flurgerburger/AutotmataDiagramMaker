import type { SimulationStep, TMData } from '../../types/index.ts';

export function simulateTM(tm: TMData, inputString: string, maxSteps = 250): SimulationStep[] {
  const steps: SimulationStep[] = [];

  if (!tm.startState) {
    return [{
      stepIndex: 0,
      activeStates: [],
      remainingInput: inputString,
      consumedInput: '',
      status: 'rejected',
      message: 'Cannot simulate: Start state is not defined.',
      tape: { cells: ['#'], head: 0 },
    }];
  }

  // Blank symbol is '#' (or '_')
  const blankSym = '#';

  // Initial tape: padded with blanks on both sides
  const inputChars = inputString.length > 0 ? inputString.split('') : [blankSym];
  const tapeCells = [blankSym, ...inputChars, blankSym, blankSym];
  let head = 1; // start at first input character
  let currentState = tm.startState;

  // Move node direction map: state -> 'L' | 'R'
  const directionMap = new Map<string, 'L' | 'R'>();
  for (const m of tm.moveNodes) {
    directionMap.set(m.id, m.direction);
  }

  // Transition lookup: "source" -> TMTransition[]
  const transMap = new Map<string, Array<{ read: string; write?: string; target: string }>>();
  for (const t of tm.transitions) {
    if (!transMap.has(t.source)) {
      transMap.set(t.source, []);
    }
    transMap.get(t.source)!.push(t);
  }

  function getTapeSymbol(idx: number): string {
    if (idx < 0 || idx >= tapeCells.length) return blankSym;
    return tapeCells[idx] || blankSym;
  }

  function setTapeSymbol(idx: number, sym: string) {
    while (idx < 0) {
      tapeCells.unshift(blankSym);
      head++;
      idx++;
    }
    while (idx >= tapeCells.length) {
      tapeCells.push(blankSym);
    }
    tapeCells[idx] = sym;
  }

  // Helper to test if a state is EYR
  function isTerminalEYR(st: string): boolean {
    const u = st.toUpperCase();
    return u.includes('EYR') || u.includes('ACCEPT') || u.includes('Ⓨ');
  }

  // Helper to test if a state is ENR
  function isTerminalENR(st: string): boolean {
    const u = st.toUpperCase();
    return u.includes('ENR') || u.includes('REJECT') || u.includes('Ⓝ');
  }

  // Initial Step 0
  const isStartSplit = currentState === 'start_split';
  const initialDir = isStartSplit ? 'R' : directionMap.get(currentState) || (currentState.toUpperCase().startsWith('L') ? 'L' : 'R');

  steps.push({
    stepIndex: 0,
    activeStates: [currentState],
    remainingInput: inputString,
    consumedInput: '',
    currentSymbol: getTapeSymbol(head),
    status: 'running',
    message: isStartSplit
      ? `Started at split start block [L# | R]. Tape head scanning first character '${getTapeSymbol(head)}'.`
      : `Initialized at move node '${currentState}' (${initialDir}). Head at position ${head}.`,
    tape: { cells: [...tapeCells], head },
    tmDirection: initialDir,
  });

  let stepCount = 0;

  while (stepCount < maxSteps) {
    stepCount++;
    const currentSymbol = getTapeSymbol(head);

    // If current state is EYR
    if (isTerminalEYR(currentState)) {
      const erasedCells = tapeCells.map(() => blankSym);
      steps.push({
        stepIndex: stepCount,
        activeStates: [currentState],
        remainingInput: '',
        consumedInput: inputString,
        status: 'accepted',
        message: `HALTED AT E Ⓨ R (Accepting)! Operation 'E' executes: all tape cells erased. STRING ACCEPTED! 🎉`,
        tape: { cells: erasedCells, head },
        isErased: true,
      });
      return steps;
    }

    // If current state is ENR
    if (isTerminalENR(currentState)) {
      const erasedCells = tapeCells.map(() => blankSym);
      steps.push({
        stepIndex: stepCount,
        activeStates: [currentState],
        remainingInput: '',
        consumedInput: inputString,
        status: 'rejected',
        message: `HALTED AT E Ⓝ R (Non-accepting)! Operation 'E' executes: tape values erased. STRING REJECTED.`,
        tape: { cells: erasedCells, head },
        isErased: true,
      });
      return steps;
    }

    // Find transition from currentState
    const candidates = transMap.get(currentState) || [];
    const match = candidates.find(t => {
      if (t.read === currentSymbol) return true;
      if ((t.read === '_' || t.read === '#') && (currentSymbol === '_' || currentSymbol === '#')) return true;
      if (t.read === '*' && currentSymbol !== blankSym) return true;
      return false;
    });

    if (!match) {
      steps.push({
        stepIndex: stepCount,
        activeStates: [currentState],
        remainingInput: '',
        consumedInput: '',
        currentSymbol,
        status: 'rejected',
        message: `HALTED (No transition): Node '${currentState}' has no transition for symbol '${currentSymbol}'.`,
        tape: { cells: [...tapeCells], head },
      });
      return steps;
    }

    // 1. Write symbol to tape
    const writeSym = match.write !== undefined ? match.write : currentSymbol;
    setTapeSymbol(head, writeSym);

    // 2. Advance to target state and determine movement direction
    const nextState = match.target;
    const isTargetEYR = isTerminalEYR(nextState);
    const isTargetENR = isTerminalENR(nextState);

    // Moving into target node moves the tape head according to the target node's direction (L or R)
    const upperNext = nextState.toUpperCase();
    let targetDir: 'L' | 'R' | null = null;

    if (upperNext === 'START_SPLIT') {
      targetDir = 'L'; // rewinds back to start
    } else if (directionMap.has(nextState)) {
      targetDir = directionMap.get(nextState)!;
    } else if (upperNext.startsWith('L')) {
      targetDir = 'L';
    } else if (upperNext.startsWith('R')) {
      targetDir = 'R';
    }

    if (targetDir === 'L') {
      head = Math.max(0, head - 1);
    } else if (targetDir === 'R') {
      head = head + 1;
      if (head >= tapeCells.length) tapeCells.push(blankSym);
    }

    if (isTargetEYR) {
      const erasedCells = tapeCells.map(() => blankSym);
      steps.push({
        stepIndex: stepCount,
        activeStates: [nextState],
        remainingInput: '',
        consumedInput: inputString,
        currentSymbol: blankSym,
        lastTraversedEdgeId: `edge_${currentState}->${nextState}`,
        status: 'accepted',
        message: `Transitioned to E Ⓨ R! Operation 'E' executes: all tape cells erased clean. STRING ACCEPTED! 🎉`,
        tape: { cells: erasedCells, head },
        isErased: true,
      });
      return steps;
    }

    if (isTargetENR) {
      const erasedCells = tapeCells.map(() => blankSym);
      steps.push({
        stepIndex: stepCount,
        activeStates: [nextState],
        remainingInput: '',
        consumedInput: inputString,
        currentSymbol: blankSym,
        lastTraversedEdgeId: `edge_${currentState}->${nextState}`,
        status: 'rejected',
        message: `Transitioned to ${upperNext.includes('R#') ? 'R# E Ⓝ R' : 'E Ⓝ R'}! Operation 'E' executes: tape values erased. STRING REJECTED.`,
        tape: { cells: erasedCells, head },
        isErased: true,
      });
      return steps;
    }

    steps.push({
      stepIndex: stepCount,
      activeStates: [nextState],
      remainingInput: '',
      consumedInput: '',
      currentSymbol: getTapeSymbol(head),
      lastTraversedEdgeId: `edge_${currentState}->${nextState}`,
      status: 'running',
      message: `Read '${currentSymbol}', wrote '${writeSym}', moved ${targetDir === 'L' ? '← Left' : 'Right →'} to node '${nextState}'.`,
      tape: { cells: [...tapeCells], head },
      tmDirection: targetDir,
    });

    currentState = nextState;
  }

  // Exceeded step limit
  steps.push({
    stepIndex: maxSteps,
    activeStates: [currentState],
    remainingInput: '',
    consumedInput: '',
    status: 'halted',
    message: `Halted: Exceeded ${maxSteps} steps limit.`,
    tape: { cells: [...tapeCells], head },
  });

  return steps;
}
