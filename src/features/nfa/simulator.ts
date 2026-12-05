import type { FiniteAutomatonData, SimulationStep } from '../../types/index.ts';

export function simulateNFA(nfa: FiniteAutomatonData, inputString: string): SimulationStep[] {
  const steps: SimulationStep[] = [];

  if (!nfa.startState) {
    return [{
      stepIndex: 0,
      activeStates: [],
      remainingInput: inputString,
      consumedInput: '',
      status: 'rejected',
      message: 'Cannot simulate: Start state is not defined.',
    }];
  }

  // Epsilon-closure helper function: computes reachable states following ε transitions
  function getEpsilonClosure(initialStates: Set<string>): Set<string> {
    const closure = new Set<string>(initialStates);
    const queue = Array.from(initialStates);

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const t of nfa.transitions) {
        if (t.source === current && (t.symbol === 'ε' || t.symbol === 'eps')) {
          if (!closure.has(t.target)) {
            closure.add(t.target);
            queue.push(t.target);
          }
        }
      }
    }
    return closure;
  }

  // Initial step: epsilon-closure of start state
  const initialActive = getEpsilonClosure(new Set([nfa.startState]));
  let currentActiveSet = initialActive;
  let consumed = '';
  let remaining = inputString;

  const initialArray = Array.from(currentActiveSet).sort();
  const initialHasAccept = initialArray.some(s => nfa.acceptStates.includes(s));

  steps.push({
    stepIndex: 0,
    activeStates: initialArray,
    remainingInput: remaining,
    consumedInput: consumed,
    status: inputString.length === 0 ? (initialHasAccept ? 'accepted' : 'rejected') : 'running',
    message: inputString.length === 0
      ? (initialHasAccept
        ? `Empty string ε accepted! Initial ε-closure {${initialArray.join(', ')}} contains an accept state.`
        : `Empty string ε rejected. Active states {${initialArray.join(', ')}} contain no accept state.`)
      : `Initialized at ε-closure({${nfa.startState}}) = {${initialArray.join(', ')}}.`,
  });

  if (inputString.length === 0) {
    return steps;
  }

  // Process each symbol under subset simulation
  for (let i = 0; i < inputString.length; i++) {
    const symbol = inputString[i];
    consumed += symbol;
    remaining = inputString.slice(i + 1);

    // Collect all targets for current active states on this symbol
    const nextStatesDirect = new Set<string>();
    for (const st of currentActiveSet) {
      for (const t of nfa.transitions) {
        if (t.source === st && t.symbol === symbol) {
          nextStatesDirect.add(t.target);
        }
      }
    }

    // Now take epsilon-closure of direct targets
    const nextActiveSet = getEpsilonClosure(nextStatesDirect);
    const nextArray = Array.from(nextActiveSet).sort();
    const isLast = i === inputString.length - 1;
    const hasAccept = nextArray.some(s => nfa.acceptStates.includes(s));

    if (nextArray.length === 0) {
      steps.push({
        stepIndex: i + 1,
        activeStates: [],
        remainingInput: remaining,
        consumedInput: consumed,
        currentSymbol: symbol,
        status: 'rejected',
        message: `All branches died on symbol '${symbol}'! Active state set is now empty ∅. String REJECTED.`,
      });
      return steps;
    }

    steps.push({
      stepIndex: i + 1,
      activeStates: nextArray,
      remainingInput: remaining,
      consumedInput: consumed,
      currentSymbol: symbol,
      status: isLast ? (hasAccept ? 'accepted' : 'rejected') : 'running',
      message: isLast
        ? (hasAccept
          ? `Input exhausted. Active states {${nextArray.join(', ')}} include accept state. STRING ACCEPTED! 🎉`
          : `Input exhausted. Active states {${nextArray.join(', ')}} contain NO accept state. STRING REJECTED.`)
        : `Read '${symbol}' → Active states updated to {${nextArray.join(', ')}}.`,
    });

    currentActiveSet = nextActiveSet;
  }

  return steps;
}
