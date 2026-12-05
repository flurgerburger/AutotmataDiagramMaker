import type { FiniteAutomatonData, SimulationStep } from '../../types/index.ts';

export function simulateDFA(dfa: FiniteAutomatonData, inputString: string): SimulationStep[] {
  const steps: SimulationStep[] = [];
  
  if (!dfa.startState) {
    return [{
      stepIndex: 0,
      activeStates: [],
      remainingInput: inputString,
      consumedInput: '',
      status: 'rejected',
      message: 'Cannot simulate: Start state is not defined.',
    }];
  }

  // Transition lookup: "source::symbol" -> target
  const delta = new Map<string, string>();
  for (const t of dfa.transitions) {
    delta.set(`${t.source}::${t.symbol}`, t.target);
  }

  let currentState = dfa.startState;
  let consumed = '';
  let remaining = inputString;

  // Initial step 0
  steps.push({
    stepIndex: 0,
    activeStates: [currentState],
    remainingInput: remaining,
    consumedInput: consumed,
    status: 'running',
    message: `Initialized at start state '${currentState}'. Ready to process input "${inputString}".`,
  });

  // If input string is empty (epsilon)
  if (inputString.length === 0) {
    const isAcc = dfa.acceptStates.includes(currentState);
    steps[0].status = isAcc ? 'accepted' : 'rejected';
    steps[0].message = isAcc
      ? `Empty string ε accepted! Start state '${currentState}' is an accept state.`
      : `Empty string ε rejected. Start state '${currentState}' is not an accept state.`;
    return steps;
  }

  // Process symbol by symbol
  for (let i = 0; i < inputString.length; i++) {
    const symbol = inputString[i];
    const nextState = delta.get(`${currentState}::${symbol}`);
    consumed += symbol;
    remaining = inputString.slice(i + 1);

    if (!nextState) {
      steps.push({
        stepIndex: i + 1,
        activeStates: [],
        remainingInput: remaining,
        consumedInput: consumed,
        currentSymbol: symbol,
        status: 'rejected',
        message: `Dead state / Trap: No transition from state '${currentState}' on symbol '${symbol}'. String rejected.`,
      });
      return steps;
    }

    const isLast = i === inputString.length - 1;
    const isAcc = isLast && dfa.acceptStates.includes(nextState);

    steps.push({
      stepIndex: i + 1,
      activeStates: [nextState],
      remainingInput: remaining,
      consumedInput: consumed,
      currentSymbol: symbol,
      lastTraversedEdgeId: `edge_${currentState}->${nextState}`,
      status: isLast ? (isAcc ? 'accepted' : 'rejected') : 'running',
      message: isLast
        ? (isAcc
          ? `Input exhausted. Reached accept state '${nextState}'. STRING ACCEPTED! 🎉`
          : `Input exhausted. State '${nextState}' is NOT an accept state. STRING REJECTED.`)
        : `Read '${symbol}' → Transitioned from '${currentState}' to '${nextState}'.`,
    });

    currentState = nextState;
  }

  return steps;
}
