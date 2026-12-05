import type { FiniteAutomatonData, GraphPayload, ValidationError } from '../../types/index.ts';

export function parseNFA(code: string): { data: FiniteAutomatonData; graph: GraphPayload } {
  const lines = code.split('\n');
  const errors: ValidationError[] = [];
  
  let declaredStates: string[] = [];
  let startState = '';
  let acceptStates: string[] = [];
  const rawTransitions: Array<{ source: string; symbol: string; target: string; line: number }> = [];
  const alphabetSet = new Set<string>();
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

    // 4. Transitions: q0 -- a --> q1, q0 -- eps --> q1, q0 -- ε --> q1
    const arrowMatch = line.match(/^([a-zA-Z0-9_]+)\s*(?:--|->)\s*(.+?)\s*(?:-->|->)\s*([a-zA-Z0-9_]+)$/);
    if (arrowMatch) {
      const source = arrowMatch[1].trim();
      const rawSymbols = arrowMatch[2].trim();
      const target = arrowMatch[3].trim();

      discoveredStates.add(source);
      discoveredStates.add(target);

      const symbols = rawSymbols.split(',').map(s => s.trim()).filter(Boolean);
      for (let sym of symbols) {
        if (sym.toLowerCase() === 'eps' || sym === 'ε') {
          sym = 'ε';
        } else {
          alphabetSet.add(sym);
        }
        rawTransitions.push({ source, symbol: sym, target, line: lineNum });
      }
      return;
    }

    errors.push({
      line: lineNum,
      message: `Unrecognized NFA syntax: "${lineText.trim()}". Expected: "q0 -- a --> q1", "q0 -- eps --> q1", or declarations.`,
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
        message: `No states or transitions found. Please define your NFA.`,
        severity: 'error',
        type: 'syntax',
      });
    }
  }

  // Acceptance validation
  for (const acc of acceptStates) {
    if (!finalStates.includes(acc)) {
      errors.push({
        message: `Accept state '${acc}' is not declared in states list.`,
        severity: 'warning',
        type: 'undefined_state',
      });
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

  // Edges: Merge parallel transitions
  const edgeGroupMap = new Map<string, { source: string; target: string; symbols: string[] }>();
  for (const t of rawTransitions) {
    const edgeKey = `${t.source}->${t.target}`;
    if (!edgeGroupMap.has(edgeKey)) {
      edgeGroupMap.set(edgeKey, { source: t.source, target: t.target, symbols: [t.symbol] });
    } else {
      const group = edgeGroupMap.get(edgeKey)!;
      if (!group.symbols.includes(t.symbol)) {
        group.symbols.push(t.symbol);
      }
    }
  }

  const edges = Array.from(edgeGroupMap.entries()).map(([key, group]) => ({
    id: `edge_${key}`,
    source: group.source,
    target: group.target,
    label: group.symbols.sort().join(', '),
    isEpsilon: group.symbols.includes('ε'),
  }));

  if (startState) {
    edges.unshift({
      id: 'edge__start_arrow',
      source: '__start_indicator__',
      target: startState,
      label: '',
      isEpsilon: false,
    });
  }

  return {
    data: {
      states: finalStates,
      alphabet: Array.from(alphabetSet).sort(),
      startState,
      acceptStates,
      transitions: rawTransitions,
      errors,
      isDeterministic: false,
    },
    graph: {
      nodes,
      edges,
    },
  };
}
