import type { PDAData, PDATransition, SimulationStep } from '../../types/index.ts';

export interface PDASimulationOptions {
  acceptanceMode: 'final_state' | 'empty_stack';
  initialStackSymbol?: string;
  maxSteps?: number;
}

interface PDAConfig {
  state: string;
  inputIndex: number;
  stack: string[]; // stack[0] is top of stack
  history: Array<{
    state: string;
    inputIndex: number;
    stack: string[];
    transitionUsed?: PDATransition;
    message: string;
  }>;
}

export function simulatePDA(
  pda: PDAData,
  inputString: string,
  options: PDASimulationOptions = { acceptanceMode: 'final_state', initialStackSymbol: 'Z0' }
): SimulationStep[] {
  const steps: SimulationStep[] = [];
  const maxSteps = options.maxSteps || 100;
  const initialStack = options.initialStackSymbol ? [options.initialStackSymbol] : ['Z0'];

  if (!pda.startState) {
    return [{
      stepIndex: 0,
      activeStates: [],
      remainingInput: inputString,
      consumedInput: '',
      status: 'rejected',
      message: 'Cannot simulate: Start state is not defined.',
      stack: initialStack,
    }];
  }

  // Acceptance tester for a configuration
  function isConfigAccepted(cfg: PDAConfig): boolean {
    const inputExhausted = cfg.inputIndex >= inputString.length;
    if (!inputExhausted) return false;

    if (options.acceptanceMode === 'empty_stack') {
      return cfg.stack.length === 0;
    } else {
      return pda.acceptStates.includes(cfg.state);
    }
  }

  // BFS / Branch exploration to find an accepting path or longest valid trace
  const initialConfig: PDAConfig = {
    state: pda.startState,
    inputIndex: 0,
    stack: [...initialStack],
    history: [{
      state: pda.startState,
      inputIndex: 0,
      stack: [...initialStack],
      message: `Initialized at '${pda.startState}' with stack [${initialStack.join(', ')}]. Acceptance mode: ${options.acceptanceMode === 'empty_stack' ? 'Empty Stack' : 'Final State'}.`,
    }],
  };

  const queue: PDAConfig[] = [initialConfig];
  const visited = new Set<string>();
  let bestTraceConfig: PDAConfig = initialConfig;
  let acceptedConfig: PDAConfig | null = null;
  let iterations = 0;

  while (queue.length > 0 && iterations < 1500) {
    iterations++;
    const current = queue.shift()!;
    const stateKey = `${current.state}::${current.inputIndex}::${current.stack.join(',')}`;
    
    if (visited.has(stateKey)) continue;
    visited.add(stateKey);

    // Keep track of longest progress
    if (current.inputIndex > bestTraceConfig.inputIndex || 
       (current.inputIndex === bestTraceConfig.inputIndex && current.history.length > bestTraceConfig.history.length)) {
      bestTraceConfig = current;
    }

    // Check acceptance
    if (isConfigAccepted(current)) {
      acceptedConfig = current;
      break;
    }

    const currentSymbol = current.inputIndex < inputString.length ? inputString[current.inputIndex] : null;
    const topStack = current.stack.length > 0 ? current.stack[0] : null;

    // Explore valid transitions from current configuration
    for (const t of pda.transitions) {
      if (t.source !== current.state) continue;

      // Check input match: either ε (epsilon) or exact symbol
      const consumesInput = t.input !== 'ε' && t.input !== 'eps';
      if (consumesInput && t.input !== currentSymbol) continue;

      // Check stack pop match: either ε (no pop) or matches top of stack
      const popsStack = t.pop !== 'ε' && t.pop !== 'eps';
      if (popsStack && (!topStack || topStack !== t.pop)) continue;

      // Build new stack:
      const newStack = [...current.stack];
      if (popsStack) {
        newStack.shift(); // remove top
      }

      // Push new symbol(s):
      if (t.push !== 'ε' && t.push !== 'eps' && t.push !== '') {
        // Tokenize push string against known stack symbols (e.g. 'Z0', 'A', etc.)
        const knownSymbols = Array.from(new Set([...pda.stackAlphabet, t.pop, 'Z0'])).filter(s => s && s !== 'ε').sort((a, b) => b.length - a.length);
        const tokens: string[] = [];
        let remainingPush = t.push;

        while (remainingPush.length > 0) {
          let matched = false;
          for (const sym of knownSymbols) {
            if (remainingPush.startsWith(sym)) {
              tokens.push(sym);
              remainingPush = remainingPush.slice(sym.length);
              matched = true;
              break;
            }
          }
          if (!matched) {
            tokens.push(remainingPush[0]);
            remainingPush = remainingPush.slice(1);
          }
        }

        // Push tokens so that tokens[0] becomes top of stack
        newStack.unshift(...tokens);
      }

      const nextInputIndex = consumesInput ? current.inputIndex + 1 : current.inputIndex;
      const consumedCount = nextInputIndex;
      const consumedStr = inputString.slice(0, consumedCount);
      const remainingStr = inputString.slice(consumedCount);

      const actionMsg = `${t.source} → ${t.target} [${t.input}, pop '${t.pop}', push '${t.push}'] | Stack: [${newStack.join(', ')}]`;

      const newConfig: PDAConfig = {
        state: t.target,
        inputIndex: nextInputIndex,
        stack: newStack,
        history: [
          ...current.history,
          {
            state: t.target,
            inputIndex: nextInputIndex,
            stack: newStack,
            transitionUsed: t,
            message: actionMsg,
          },
        ],
      };

      queue.push(newConfig);
    }
  }

  // Convert the chosen path (accepted if found, otherwise best progress trace) to SimulationStep[]
  const finalChosen = acceptedConfig || bestTraceConfig;

  finalChosen.history.forEach((h, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === finalChosen.history.length - 1;
    const consumed = inputString.slice(0, h.inputIndex);
    const remaining = inputString.slice(h.inputIndex);
    const isAcc = acceptedConfig !== null && isLast;

    let stepStatus: 'running' | 'accepted' | 'rejected' = 'running';
    if (isLast) {
      stepStatus = isAcc ? 'accepted' : 'rejected';
    }

    let msg = h.message;
    if (isLast) {
      if (isAcc) {
        msg = `ACCEPTED! String consumed completely. ${
          options.acceptanceMode === 'empty_stack'
            ? 'Stack is completely empty.'
            : `Reached accept state '${h.state}'.`
        } 🎉`;
      } else {
        msg = `REJECTED. ${
          h.inputIndex < inputString.length
            ? `No valid transitions remaining with input "${remaining}".`
            : options.acceptanceMode === 'empty_stack'
            ? `Input consumed, but stack is not empty: [${h.stack.join(', ')}].`
            : `Input consumed, but final state '${h.state}' is not an accept state.`
        }`;
      }
    }

    steps.push({
      stepIndex: idx,
      activeStates: [h.state],
      remainingInput: remaining,
      consumedInput: consumed,
      currentSymbol: h.transitionUsed?.input,
      lastTraversedEdgeId: h.transitionUsed ? `edge_${h.transitionUsed.source}->${h.transitionUsed.target}` : undefined,
      status: stepStatus,
      message: msg,
      stack: h.stack,
    });
  });

  return steps;
}
