import type { GraphPayload, NodeData, TMData, TMTransition, ValidationError } from '../../types/index.ts';

export function parseTM(code: string): { data: TMData; graph: GraphPayload } {
  const lines = code.split('\n');
  const errors: ValidationError[] = [];

  let startState = '';
  let splitStartConfig: { id: string; left: string; right: string } | null = null;
  const declaredStates: string[] = [];
  const transitions: TMTransition[] = [];
  
  const moveNodeMap = new Map<string, { id: string; direction: 'L' | 'R'; label: string }>();
  const terminalMap = new Map<string, { id: string; kind: 'EYR' | 'ENR'; label: string }>();
  const allDiscovered = new Set<string>();

  function registerNode(id: string, explicitDirection?: 'L' | 'R') {
    allDiscovered.add(id);
    const upper = id.toUpperCase();

    // Check if it's the split start node
    if (upper === 'START_SPLIT' || upper.startsWith('START_SPLIT') || id === splitStartConfig?.id) {
      return;
    }

    // Check if terminal node
    if (upper.includes('EYR') || upper === 'ACCEPT') {
      terminalMap.set(id, { id, kind: 'EYR', label: 'E Ⓨ R' });
      return;
    }
    
    if (upper.includes('ENR') || upper === 'REJECT') {
      // Check if prefixed, e.g. R#_ENR, R#ENR, or R#_E_N_R
      const isPrefixed = upper.startsWith('R#') || upper.startsWith('R_#') || upper.includes('R#');
      const label = isPrefixed ? 'R# E Ⓝ R' : 'E Ⓝ R';
      terminalMap.set(id, { id, kind: 'ENR', label });
      return;
    }

    // Direction nodes: L or R
    if (explicitDirection) {
      moveNodeMap.set(id, { id, direction: explicitDirection, label: explicitDirection });
    } else if (upper.startsWith('L')) {
      moveNodeMap.set(id, { id, direction: 'L', label: 'L' });
    } else if (upper.startsWith('R')) {
      moveNodeMap.set(id, { id, direction: 'R', label: 'R' });
    } else {
      // Default to R
      moveNodeMap.set(id, { id, direction: 'R', label: 'R' });
    }
  }

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    let line = lineText.trim();

    // Whole-line comments
    if (!line || line.startsWith('#') || line.startsWith('//')) {
      return;
    }

    // Strip inline comments with //
    const commentIdx = line.indexOf('//');
    if (commentIdx !== -1) {
      line = line.substring(0, commentIdx).trim();
    }

    // 1. Split start node definition:
    // start_split: L# | R
    // or start: L# | R
    const splitMatch = line.match(/^(?:start_split|start)\s*:\s*([a-zA-Z0-9_#]+)\s*\|\s*([a-zA-Z0-9_#]+)$/i);
    if (splitMatch) {
      const id = 'start_split';
      splitStartConfig = { id, left: splitMatch[1].trim(), right: splitMatch[2].trim() };
      startState = id;
      allDiscovered.add(id);
      return;
    }

    // 2. Explicit node type definitions:
    // r1: R
    // l1: L
    // eyr: E Y R / EYR
    // enr: E N R / ENR / R# E N R
    const nodeDefMatch = line.match(/^([a-zA-Z0-9_#]+)\s*:\s*(R|L|EYR|ENR|E\s*Ⓨ\s*R|E\s*Ⓝ\s*R|R#\s*E\s*Ⓝ\s*R|R#\s*ENR)$/i);
    if (nodeDefMatch) {
      const id = nodeDefMatch[1].trim();
      const typeRaw = nodeDefMatch[2].trim().toUpperCase().replace(/\s+/g, '');

      if (typeRaw === 'R') {
        registerNode(id, 'R');
      } else if (typeRaw === 'L') {
        registerNode(id, 'L');
      } else if (typeRaw.includes('EYR') || typeRaw.includes('Ⓨ')) {
        terminalMap.set(id, { id, kind: 'EYR', label: 'E Ⓨ R' });
      } else if (typeRaw.includes('ENR') || typeRaw.includes('Ⓝ')) {
        const isPrefixed = typeRaw.includes('R#');
        terminalMap.set(id, { id, kind: 'ENR', label: isPrefixed ? 'R# E Ⓝ R' : 'E Ⓝ R' });
      }
      return;
    }

    // 3. states: start_split, r1, r2, l1, EYR, ENR
    if (/^states\s*:/i.test(line)) {
      const parts = line.replace(/^states\s*:/i, '').split(',').map(s => s.trim()).filter(Boolean);
      parts.forEach(s => {
        declaredStates.push(s);
        registerNode(s);
      });
      return;
    }

    // 4. start: start_split or start: r1
    if (/^start\s*:/i.test(line)) {
      const val = line.replace(/^start\s*:/i, '').trim();
      if (val.toLowerCase() === 'start_split') {
        startState = 'start_split';
        if (!splitStartConfig) {
          splitStartConfig = { id: 'start_split', left: 'L#', right: 'R' };
        }
        allDiscovered.add('start_split');
      } else {
        startState = val;
        registerNode(startState);
      }
      return;
    }

    // 5. Transitions:
    // Format 1: from -- symbol --> to
    // Format 2: from -- read / write --> to
    // Format 3: from -> symbol -> to
    // Format 4: from -- a, b --> to (multiple symbols)
    const transMatch = line.match(/^([a-zA-Z0-9_#]+)\s*(?:--|->)\s*(.+?)\s*(?:-->|->)\s*([a-zA-Z0-9_#]+)$/);
    if (transMatch) {
      const source = transMatch[1].trim();
      const actionRaw = transMatch[2].trim();
      const target = transMatch[3].trim();

      registerNode(source);
      registerNode(target);

      // Support comma-separated symbols on the same line: e.g. "a, b"
      const actionParts = actionRaw.split(',').map(s => s.trim()).filter(Boolean);

      for (const act of actionParts) {
        const slashMatch = act.match(/^(.+?)\s*(?:\/|->)\s*(.+)$/);
        let read = act;
        let write: string | undefined = undefined;

        if (slashMatch) {
          read = slashMatch[1].trim();
          write = slashMatch[2].trim();
        }

        // Normalize blank representation if written as 'blank', 'B', or '_' or '#'
        if (read.toLowerCase() === 'blank' || read === '_') read = '#';
        if (write && (write.toLowerCase() === 'blank' || write === '_')) write = '#';

        transitions.push({
          source,
          read,
          write: write || read,
          target,
          line: lineNum,
        });
      }
      return;
    }

    errors.push({
      line: lineNum,
      message: `Unrecognized TM syntax: "${lineText.trim()}". Expected format: "r1 -- a --> r2" or "start_split: L# | R".`,
      severity: 'error',
      type: 'syntax',
    });
  });

  // If start_split was referenced or defined
  const currentSplit = splitStartConfig as { id: string; left: string; right: string } | null;
  if (currentSplit) {
    allDiscovered.add(currentSplit.id);
  }

  const finalStates = declaredStates.length > 0 ? declaredStates : Array.from(allDiscovered);

  if (!startState) {
    if (currentSplit) {
      startState = currentSplit.id;
    } else {
      const firstMove = Array.from(moveNodeMap.keys())[0] || finalStates[0];
      if (firstMove) {
        startState = firstMove;
      } else {
        errors.push({
          message: 'No states found. Please define your Turing Machine.',
          severity: 'error',
          type: 'syntax',
        });
      }
    }
  }

  // Cytoscape Nodes
  const nodes: NodeData[] = finalStates.map(id => {
    // 1. Split start node
    if (id === 'start_split' || id === splitStartConfig?.id) {
      const left = splitStartConfig?.left || 'L#';
      const right = splitStartConfig?.right || 'R';
      return {
        id,
        label: `${left}  │  ${right}`,
        isStart: true,
        isAccept: false,
        shape: 'roundrectangle',
        kind: 'start_split',
        splitLeft: left,
        splitRight: right,
      };
    }

    // 2. Terminals
    const term = terminalMap.get(id);
    if (term) {
      return {
        id,
        label: term.label,
        isStart: false,
        isAccept: term.kind === 'EYR',
        shape: 'roundrectangle',
        kind: term.kind,
      };
    }

    // 3. Direction move nodes (L or R)
    const moveInfo = moveNodeMap.get(id);
    const direction = moveInfo?.direction || (id.toUpperCase().startsWith('L') ? 'L' : 'R');

    return {
      id,
      label: direction, // Shows L or R as requested
      subLabel: id,     // Internal ID like r1, r2, l1
      isStart: id === startState,
      isAccept: false,
      shape: 'roundrectangle',
      kind: direction,
    };
  });

  // Start indicator arrow dummy node
  if (startState) {
    nodes.unshift({
      id: '__start_indicator__',
      label: 'start',
      isStart: true,
      isAccept: false,
      shape: 'rectangle',
      kind: 'normal',
    });
  }

  // Edges: Merge parallel transitions between same source and target
  const edgeGroupMap = new Map<string, { source: string; target: string; labels: string[] }>();
  for (const t of transitions) {
    const edgeKey = `${t.source}->${t.target}`;
    const actionLabel = t.write && t.write !== t.read ? `${t.read} / ${t.write}` : t.read;
    if (!edgeGroupMap.has(edgeKey)) {
      edgeGroupMap.set(edgeKey, { source: t.source, target: t.target, labels: [actionLabel] });
    } else {
      const grp = edgeGroupMap.get(edgeKey)!;
      if (!grp.labels.includes(actionLabel)) {
        grp.labels.push(actionLabel);
      }
    }
  }

  const edges = Array.from(edgeGroupMap.entries()).map(([key, grp]) => ({
    id: `edge_${key}`,
    source: grp.source,
    target: grp.target,
    label: grp.labels.join(', '),
  }));

  // Incoming start arrow to start node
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
      moveNodes: Array.from(moveNodeMap.values()),
      terminals: Array.from(terminalMap.values()),
      startState,
      transitions,
      errors,
    },
    graph: {
      nodes,
      edges,
    },
  };
}
