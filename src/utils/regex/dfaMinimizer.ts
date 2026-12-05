import { compileRegexToNFA, RawNFA } from './thompson.ts';

export interface MinimizedDFA {
  states: string[];
  startState: string;
  acceptStates: string[];
  deadState?: string;
  transitions: Array<{ source: string; symbol: string; target: string }>;
  alphabet: string[];
  code: string;
}

export function compileRegexToDFA(
  regexStr: string,
  includeDeadState = true,
  complement = false,
): MinimizedDFA {
  const mustIncludeDead = includeDeadState || complement;
  const { nfa } = compileRegexToNFA(regexStr);
  const alphabet = nfa.alphabet;

  // 1. Epsilon Closure helper
  function epsilonClosure(stateSet: Set<number>): Set<number> {
    const closure = new Set<number>(stateSet);
    const stack = Array.from(stateSet);

    while (stack.length > 0) {
      const u = stack.pop()!;
      for (const t of nfa.transitions) {
        if (t.source === u && t.symbol === 'ε') {
          if (!closure.has(t.target)) {
            closure.add(t.target);
            stack.push(t.target);
          }
        }
      }
    }
    return closure;
  }

  // 2. Subset Construction
  function setToKey(s: Set<number>): string {
    return Array.from(s).sort((a, b) => a - b).join(',');
  }

  const initialSet = epsilonClosure(new Set([nfa.startState]));
  const initialKey = setToKey(initialSet);

  const dfaSets = new Map<string, Set<number>>();
  dfaSets.set(initialKey, initialSet);

  const queue: string[] = [initialKey];
  // rawDfaTransitions: sourceKey -> { [sym]: targetKey }
  const rawDfaTransitions = new Map<string, Map<string, string>>();

  while (queue.length > 0) {
    const currentKey = queue.shift()!;
    const currentSet = dfaSets.get(currentKey)!;

    if (!rawDfaTransitions.has(currentKey)) {
      rawDfaTransitions.set(currentKey, new Map());
    }

    for (const sym of alphabet) {
      const nextDirect = new Set<number>();
      for (const state of currentSet) {
        for (const t of nfa.transitions) {
          if (t.source === state && t.symbol === sym) {
            nextDirect.add(t.target);
          }
        }
      }

      if (nextDirect.size > 0) {
        const nextClosure = epsilonClosure(nextDirect);
        const nextKey = setToKey(nextClosure);

        if (!dfaSets.has(nextKey)) {
          dfaSets.set(nextKey, nextClosure);
          queue.push(nextKey);
        }
        rawDfaTransitions.get(currentKey)!.set(sym, nextKey);
      }
    }
  }

  // Check if dead state is needed (when transitions are incomplete)
  const dfaStateKeys = Array.from(dfaSets.keys());
  let deadKey = '__DEAD__';
  let hasDeadState = false;

  if (mustIncludeDead && alphabet.length > 0) {
    for (const k of dfaStateKeys) {
      for (const sym of alphabet) {
        if (!rawDfaTransitions.get(k)?.has(sym)) {
          hasDeadState = true;
          break;
        }
      }
      if (hasDeadState) break;
    }

    if (hasDeadState) {
      dfaStateKeys.push(deadKey);
      rawDfaTransitions.set(deadKey, new Map());
      for (const sym of alphabet) {
        rawDfaTransitions.get(deadKey)!.set(sym, deadKey);
      }
      for (const k of dfaStateKeys) {
        for (const sym of alphabet) {
          if (!rawDfaTransitions.get(k)!.has(sym)) {
            rawDfaTransitions.get(k)!.set(sym, deadKey);
          }
        }
      }
    }
  }

  // 3. Hopcroft's DFA Minimization
  // Accept partition vs non-accept partition
  const acceptKeys = new Set<string>();
  const nonAcceptKeys = new Set<string>();

  for (const k of dfaStateKeys) {
    if (k === deadKey) {
      nonAcceptKeys.add(k);
    } else {
      const nfaStates = dfaSets.get(k)!;
      if (nfaStates.has(nfa.acceptState)) {
        acceptKeys.add(k);
      } else {
        nonAcceptKeys.add(k);
      }
    }
  }

  let P: Array<Set<string>> = [];
  if (acceptKeys.size > 0) P.push(acceptKeys);
  if (nonAcceptKeys.size > 0) P.push(nonAcceptKeys);

  const W: Array<Set<string>> = [...P];

  while (W.length > 0) {
    const A = W.shift()!;
    for (const sym of alphabet) {
      // X = states that lead to A on sym
      const X = new Set<string>();
      for (const k of dfaStateKeys) {
        const dest = rawDfaTransitions.get(k)?.get(sym);
        if (dest && A.has(dest)) {
          X.add(k);
        }
      }

      const newP: Array<Set<string>> = [];
      for (const Y of P) {
        const intersection = new Set<string>();
        const difference = new Set<string>();

        for (const y of Y) {
          if (X.has(y)) intersection.add(y);
          else difference.add(y);
        }

        if (intersection.size > 0 && difference.size > 0) {
          newP.push(intersection);
          newP.push(difference);

          const idxInW = W.findIndex(set => set === Y);
          if (idxInW !== -1) {
            W.splice(idxInW, 1, intersection, difference);
          } else {
            if (intersection.size <= difference.size) {
              W.push(intersection);
            } else {
              W.push(difference);
            }
          }
        } else {
          newP.push(Y);
        }
      }
      P = newP;
    }
  }

  // 4. Construct Final Minimized DFA
  // Map each partition to a clean state name: start state partition is q0
  let startPartitionIdx = P.findIndex(set => set.has(initialKey));
  if (startPartitionIdx === -1) startPartitionIdx = 0;

  // Order partitions so start state is first
  const orderedPartitions = [
    P[startPartitionIdx],
    ...P.filter((_, idx) => idx !== startPartitionIdx),
  ];

  const partitionNameMap = new Map<Set<string>, string>();
  let stateCounter = 0;
  let finalDeadState: string | undefined = undefined;

  for (const part of orderedPartitions) {
    if (!complement && part.has(deadKey) && part.size === 1) {
      partitionNameMap.set(part, 'dead');
      finalDeadState = 'dead';
    } else {
      partitionNameMap.set(part, `q${stateCounter++}`);
    }
  }

  function getPartitionName(key: string): string {
    for (const [part, name] of partitionNameMap.entries()) {
      if (part.has(key)) return name;
    }
    return 'q0';
  }

  const finalStates: string[] = Array.from(partitionNameMap.values());
  const finalStart = getPartitionName(initialKey);
  const finalAcceptStates = new Set<string>();

  for (const [part, name] of partitionNameMap.entries()) {
    let isAccept = false;
    for (const k of part) {
      if (k !== deadKey && dfaSets.get(k)?.has(nfa.acceptState)) {
        isAccept = true;
        break;
      }
    }
    if (complement ? !isAccept : isAccept) {
      finalAcceptStates.add(name);
    }
  }

  // Build transitions with merged edges
  const transitionMap = new Map<string, { source: string; target: string; symbols: string[] }>();

  for (const [part, srcName] of partitionNameMap.entries()) {
    const repKey = Array.from(part)[0];
    const trans = rawDfaTransitions.get(repKey);
    if (!trans) continue;

    for (const sym of alphabet) {
      const destKey = trans.get(sym);
      if (destKey) {
        const destName = getPartitionName(destKey);
        const edgeKey = `${srcName}->${destName}`;
        if (!transitionMap.has(edgeKey)) {
          transitionMap.set(edgeKey, { source: srcName, target: destName, symbols: [sym] });
        } else {
          const group = transitionMap.get(edgeKey)!;
          if (!group.symbols.includes(sym)) {
            group.symbols.push(sym);
          }
        }
      }
    }
  }

  const transitionsList = Array.from(transitionMap.values()).map(grp => ({
    source: grp.source,
    symbol: grp.symbols.sort().join(', '),
    target: grp.target,
  }));

  const statesStr = finalStates.join(', ');
  const acceptStr = Array.from(finalAcceptStates).join(', ');
  const transLines = transitionsList.map(t => `${t.source} -- ${t.symbol} --> ${t.target}`);

  const code = `# DFA Auto-Compiled from Regex: ${regexStr.trim() || 'ε'}
# Algorithm: Thompson's NFA -> Subset Construction -> Hopcroft's Minimization

states: ${statesStr}
start: ${finalStart}
accept: ${acceptStr}

${transLines.join('\n')}
`;

  return {
    states: finalStates,
    startState: finalStart,
    acceptStates: Array.from(finalAcceptStates),
    deadState: finalDeadState,
    transitions: transitionsList,
    alphabet,
    code,
  };
}
