import type { GraphPayload, PDAData, PDATransition, ValidationError } from '../../types/index.ts';

export function parsePDA(code: string): { data: PDAData; graph: GraphPayload } {
  const lines = code.split('\n');
  const errors: ValidationError[] = [];
  
  let declaredStates: string[] = [];
  let startState = '';
  let acceptStates: string[] = [];
  const transitions: PDATransition[] = [];
  const alphabetSet = new Set<string>();
  const stackAlphabetSet = new Set<string>();
  const discoveredStates = new Set<string>();

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    let line = lineText.trim();
    
    if (!line || line.startsWith('#') || line.startsWith('//')) {
      return;
    }

    const commentIdx = line.search(/(#|\/\/)/);
    if (commentIdx !== -1) {
      line = line.substring(0, commentIdx).trim();
    }

    // 1. states: q0, q1, q2
    if (/^states\s*:/i.test(line)) {
      const parts = line.replace(/^states\s*:/i, '').split(',').map(s => s.trim()).filter(Boolean);
      declaredStates = parts;
      parts.forEach(s => discoveredStates.add(s));
      return;
    }

    // 2. start: q0
    if (/^start\s*:/i.test(line)) {
      startState = line.replace(/^start\s*:/i, '').trim();
      if (startState) discoveredStates.add(startState);
      return;
    }

    // 3. accept: q1, q2
    if (/^accept\s*:/i.test(line)) {
      const parts = line.replace(/^accept\s*:/i, '').split(',').map(s => s.trim()).filter(Boolean);
      acceptStates = parts;
      parts.forEach(s => discoveredStates.add(s));
      return;
    }

    // 4a. Formal Tuple Syntax: ((state, input, pop), (next_state, push)),
    const tupleBody = line.replace(/,\s*$/, '').trim();
    if (tupleBody.startsWith('((') && tupleBody.endsWith('))')) {
      const inner = tupleBody.slice(1, -1).trim(); // "(s,in,pop),(next,push)"
      const midMatch = inner.match(/^\((.+)\)\s*,\s*\((.+)\)$/);
      if (midMatch) {
        const leftParts = midMatch[1].split(',').map(s => s.trim());
        const rightParts = midMatch[2].split(',').map(s => s.trim());
        if (leftParts.length === 3 && rightParts.length === 2) {
          const source = leftParts[0];
          let input = leftParts[1];
          let pop = leftParts[2];
          const target = rightParts[0];
          let push = rightParts[1];

          discoveredStates.add(source);
          discoveredStates.add(target);

          if (input.toLowerCase() === 'eps' || input === 'ε' || input === 'e') input = 'ε';
          else alphabetSet.add(input);

          if (pop.toLowerCase() === 'eps' || pop === 'ε' || pop === 'e') pop = 'ε';
          else stackAlphabetSet.add(pop);

          if (push.toLowerCase() === 'eps' || push === 'ε' || push === 'e') {
            push = 'ε';
          } else if (push.includes(pop)) {
            stackAlphabetSet.add(pop);
            const remainder = push.replace(pop, '').trim();
            if (remainder) stackAlphabetSet.add(remainder);
          } else {
            stackAlphabetSet.add(push);
          }

          transitions.push({ source, input, pop, push, target, line: lineNum });
          return;
        }
      }
    }

    // 4b. Arrow Transitions:
    // Format A: q0 -- input, pop -> push --> q1
    // Format B: q0 -- input, pop / push --> q1
    const pdaMatch = line.match(/^([a-zA-Z0-9_]+)\s*(?:--|->)\s*(.+?)\s*,\s*(.+?)\s*(?:->|\/)\s*(.+?)\s*(?:-->|->)\s*([a-zA-Z0-9_]+)$/);
    if (pdaMatch) {
      const source = pdaMatch[1].trim();
      let input = pdaMatch[2].trim();
      let pop = pdaMatch[3].trim();
      let push = pdaMatch[4].trim();
      const target = pdaMatch[5].trim();

      discoveredStates.add(source);
      discoveredStates.add(target);

      if (input.toLowerCase() === 'eps' || input === 'ε' || input === 'e') {
        input = 'ε';
      } else {
        alphabetSet.add(input);
      }

      if (pop.toLowerCase() === 'eps' || pop === 'ε' || pop === 'e') {
        pop = 'ε';
      } else {
        stackAlphabetSet.add(pop);
      }

      if (push.toLowerCase() === 'eps' || push === 'ε' || push === 'e') {
        push = 'ε';
      } else {
        // Add push tokens or pop token
        if (push.includes(pop)) {
          stackAlphabetSet.add(pop);
          const remainder = push.replace(pop, '').trim();
          if (remainder) stackAlphabetSet.add(remainder);
        } else {
          stackAlphabetSet.add(push);
        }
      }

      transitions.push({
        source,
        input,
        pop,
        push,
        target,
        line: lineNum,
      });
      return;
    }

    errors.push({
      line: lineNum,
      message: `Unrecognized PDA transition: "${lineText.trim()}". Expected "q0 -- input, pop -> push --> q1" or "((q0,input,pop),(q1,push))".`,
      severity: 'error',
      type: 'syntax',
    });
  });

  const finalStates = declaredStates.length > 0 ? declaredStates : Array.from(discoveredStates);
  if (!startState) {
    if (finalStates.length > 0) {
      startState = finalStates[0];
      errors.push({
        message: `No "start: <state>" declared. Defaulted to first state '${startState}'.`,
        severity: 'info',
        type: 'other',
      });
    } else {
      errors.push({
        message: 'No states or transitions found. Please define your PDA.',
        severity: 'error',
        type: 'syntax',
      });
    }
  }

  if (acceptStates.length === 0) {
    const inferredAccept = finalStates.filter(s => /^(f|acc|accept|q_acc|q_accept)$/i.test(s));
    if (inferredAccept.length > 0) {
      acceptStates = inferredAccept;
    }
  }

  // Cytoscape Nodes
  const nodes: import('../../types/index.ts').NodeData[] = finalStates.map(stateId => ({
    id: stateId,
    label: stateId,
    isStart: stateId === startState,
    isAccept: acceptStates.includes(stateId),
    shape: 'ellipse',
    kind: 'normal',
  }));

  if (startState) {
    nodes.unshift({
      id: '__start_indicator__',
      label: 'start',
      isStart: true,
      isAccept: false,
      shape: 'rectangle' as const,
      kind: 'normal' as const,
    });
  }

  // Edges: Merge parallel transitions between same source and target
  const edgeGroupMap = new Map<string, { source: string; target: string; labels: string[] }>();
  for (const t of transitions) {
    const edgeKey = `${t.source}->${t.target}`;
    const labelStr = `${t.input}, ${t.pop} → ${t.push}`;
    if (!edgeGroupMap.has(edgeKey)) {
      edgeGroupMap.set(edgeKey, { source: t.source, target: t.target, labels: [labelStr] });
    } else {
      const group = edgeGroupMap.get(edgeKey)!;
      if (!group.labels.includes(labelStr)) {
        group.labels.push(labelStr);
      }
    }
  }

  const edges = Array.from(edgeGroupMap.entries()).map(([key, group]) => ({
    id: `edge_${key}`,
    source: group.source,
    target: group.target,
    label: group.labels.join('\n'),
  }));

  if (startState) {
    edges.unshift({
      id: 'edge__start_arrow',
      source: '__start_indicator__',
      target: startState,
      label: '',
    });
  }

  return {
    data: {
      states: finalStates,
      alphabet: Array.from(alphabetSet).sort(),
      stackAlphabet: Array.from(stackAlphabetSet).sort(),
      startState,
      acceptStates,
      transitions,
      errors,
    },
    graph: {
      nodes,
      edges,
    },
  };
}

/** Convert 0-based index to A, B, ..., Z, AA, AB, ... */
function indexToAlpha(idx: number): string {
  let n = idx;
  let out = '';
  do {
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return out;
}

/** Build state rename map (q0 -> A, q1 -> B, ...) in order of appearance in transitions */
function buildPDAStateAliasMap(transitions: PDATransition[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const t of transitions) {
    if (!map.has(t.source)) map.set(t.source, indexToAlpha(map.size));
    if (!map.has(t.target)) map.set(t.target, indexToAlpha(map.size));
  }
  return map;
}

/** Format PDA transitions in formal tuple syntax with A, B, C... state names */
export function formatPDAAsTuples(code: string): string {
  const { data } = parsePDA(code);
  const stateMap = buildPDAStateAliasMap(data.transitions);
  const norm = (sym: string) => (sym === 'ε' || sym.toLowerCase() === 'eps' ? 'e' : sym);
  return data.transitions
    .map((t, idx) => {
      const comma = idx < data.transitions.length - 1 ? ',' : '';
      const src = stateMap.get(t.source) || t.source;
      const tgt = stateMap.get(t.target) || t.target;
      return `((${src},${norm(t.input)},${norm(t.pop)}),(${tgt},${norm(t.push)}))${comma}`;
    })
    .join('\n');
}

/** Sync edited formal tuple text back into the full PDA code (updating state headers to match A, B, C...) */
export function syncTuplesIntoPDACode(existingCode: string, tupleText: string): string {
  const { data } = parsePDA(existingCode);
  const stateMap = buildPDAStateAliasMap(data.transitions);
  const mapState = (s: string) => stateMap.get(s) || s;

  const headerLines = existingCode
    .split('\n')
    .filter(l => {
      const t = l.trim();
      return t.startsWith('#') || t.startsWith('//') || /^(states|start|accept)\s*:/i.test(t);
    })
    .map(l => {
      const t = l.trim();
      if (/^states\s*:/i.test(t)) {
        const mapped = t.replace(/^states\s*:/i, '').split(',').map(s => mapState(s.trim())).filter(Boolean);
        return `states: ${Array.from(new Set(mapped)).join(', ')}`;
      }
      if (/^start\s*:/i.test(t)) {
        return `start: ${mapState(t.replace(/^start\s*:/i, '').trim())}`;
      }
      if (/^accept\s*:/i.test(t)) {
        const mapped = t.replace(/^accept\s*:/i, '').split(',').map(s => mapState(s.trim())).filter(Boolean);
        return `accept: ${Array.from(new Set(mapped)).join(', ')}`;
      }
      return l;
    });

  const tupleLines = tupleText
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  if (headerLines.length === 0) {
    return tupleLines.join('\n');
  }
  return [...headerLines, '', ...tupleLines].join('\n');
}
