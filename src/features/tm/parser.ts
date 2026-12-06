import type { GraphPayload, NodeData, TMData, TMTransition, ValidationError } from '../../types/index.ts';
import { classifyMacroNode, type MacroNodeKind } from './macros.ts';

export function parseTM(
  code: string,
  options?: { allowHalt?: boolean },
): { data: TMData; graph: GraphPayload } {
  const lines = code.split('\n');
  const errors: ValidationError[] = [];

  let startState = '';
  let headStart: 'left' | 'right_end' | undefined = undefined;
  let splitStartConfig: { id: string; left: string; right: string } | null = null;
  const declaredStates: string[] = [];
  const transitions: TMTransition[] = [];
  
  const moveNodeMap = new Map<string, { id: string; direction: 'L' | 'R'; label: string }>();
  const terminalMap = new Map<string, { id: string; kind: 'EYR' | 'ENR'; label: string }>();
  const macroNodeMap = new Map<string, { id: string; macro: string; kind: MacroNodeKind }>();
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

    // 2. Head start position: head: right_end | left
    if (/^head\s*:/i.test(line)) {
      const val = line.replace(/^head\s*:/i, '').trim().toLowerCase();
      headStart = val === 'right_end' || val === 'right' ? 'right_end' : 'left';
      return;
    }

    // 3. Explicit node type or macro definitions:
    // Legacy: r1: R | l1: L | eyr: EYR | enr: ENR
    // Macro:  n1: L | n2: # L_# L | n3: # R_#^2 S_L | acc: R (Y) R | rej: R_# E (N) R
    const nodeDefMatch = line.match(/^([a-zA-Z0-9_#]+)\s*:\s*(.+)$/);
    if (
      nodeDefMatch &&
      !/^(states|start|start_split|head)$/i.test(nodeDefMatch[1].trim())
    ) {
      const id = nodeDefMatch[1].trim();
      const rawVal = nodeDefMatch[2].trim();
      const typeUpper = rawVal.toUpperCase().replace(/\s+/g, '');

      if (typeUpper === 'EYR' || typeUpper === 'EⓎR') {
        terminalMap.set(id, { id, kind: 'EYR', label: 'E Ⓨ R' });
        allDiscovered.add(id);
        return;
      }
      if (typeUpper === 'ENR' || typeUpper === 'EⓃR' || typeUpper === 'R#EⓃR' || typeUpper === 'R#ENR') {
        const isPrefixed = typeUpper.includes('R#');
        terminalMap.set(id, { id, kind: 'ENR', label: isPrefixed ? 'R# E Ⓝ R' : 'E Ⓝ R' });
        allDiscovered.add(id);
        return;
      }

      // If it's a macro expression (contains spaces, _, ^, (, ), S_, C, E, or is L/R)
      const isLegacySingleMove = typeUpper === 'R' || typeUpper === 'L';
      if (isLegacySingleMove) {
        registerNode(id, typeUpper as 'R' | 'L');
      }
      // Register as macro node (supports single-symbol writes like '0'/'1' and L/R blocks like r0/n1)
      const macroKind = classifyMacroNode(rawVal);
      if (macroKind === 'macro_halt' && !options?.allowHalt) {
        errors.push({
          line: lineNum,
          message: `'HALT' is reserved for macro sub-TMs only; use a terminal move (e.g. 'R') or 'R_# E (Y) R' / 'R_# E (N) R' in main diagrams.`,
          severity: 'error',
          type: 'syntax',
        });
      }
      macroNodeMap.set(id, { id, macro: rawVal, kind: macroKind });
      allDiscovered.add(id);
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

    // 5a. Unconditional transition: source --> target
    const uncondMatch = line.match(/^([a-zA-Z0-9_#]+)\s*-->\s*([a-zA-Z0-9_#]+)$/);
    if (uncondMatch) {
      const source = uncondMatch[1].trim();
      const target = uncondMatch[2].trim();
      registerNode(source);
      registerNode(target);
      transitions.push({
        source,
        read: '*',
        target,
        displayLabel: '',
        isUnconditional: true,
        line: lineNum,
      });
      return;
    }

    // 5b. Conditional / Action Transitions:
    // Format 1: from -- symbol --> to
    // Format 2: from -- read / write --> to
    // Format 3: from -- symbol (tag) --> to   (e.g. n4 -- # (n=m) --> acc)
    // Format 4: from -- a, b --> to (multiple symbols)
    const transMatch = line.match(/^([a-zA-Z0-9_#]+)\s*(?:--|->)\s*(.+?)\s*(?:-->|->)\s*([a-zA-Z0-9_#]+)$/);
    if (transMatch) {
      const source = transMatch[1].trim();
      const actionRaw = transMatch[2].trim();
      const target = transMatch[3].trim();

      registerNode(source);
      registerNode(target);

      // Unconditional via -- -> --> or -- * --> or -- always -->
      if (actionRaw === '->' || actionRaw === '*' || actionRaw.toLowerCase() === 'always') {
        transitions.push({
          source,
          read: '*',
          target,
          displayLabel: '',
          isUnconditional: true,
          line: lineNum,
        });
        return;
      }

      // Support comma-separated symbols on the same line: e.g. "a, b"
      const actionParts = actionRaw.split(',').map(s => s.trim()).filter(Boolean);

      for (const act of actionParts) {
        const slashMatch = act.match(/^(.+?)\s*(?:\/|->)\s*(.+)$/);
        let read = act;
        let write: string | undefined = undefined;
        let displayLabel: string | undefined = undefined;

        if (slashMatch) {
          read = slashMatch[1].trim();
          write = slashMatch[2].trim();
        } else {
          // Check for tagged label like "# (n=m)" or "I (n>m)"
          const tagMatch = act.match(/^(\S+)\s+(\(.+\))$/);
          if (tagMatch) {
            read = tagMatch[1].trim();
            displayLabel = act;
          }
        }

        // Normalize blank representation if written as 'blank' or '_'
        if (read.toLowerCase() === 'blank' || read === '_') read = '#';
        if (write && (write.toLowerCase() === 'blank' || write === '_')) write = '#';

        transitions.push({
          source,
          read,
          write: write || read,
          target,
          displayLabel,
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

    // 2. Macro block nodes (reference diagram style)
    const macroInfo = macroNodeMap.get(id);
    if (macroInfo) {
      return {
        id,
        label: macroInfo.macro,
        subLabel: id,
        isStart: id === startState,
        isAccept: macroInfo.kind === 'macro_accept',
        shape: 'roundrectangle',
        kind: macroInfo.kind,
      };
    }

    // 3. Terminals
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
  const edgeGroupMap = new Map<
    string,
    { source: string; target: string; labels: string[]; edgeKind: 'normal' | 'accept' | 'reject' | 'loop' }
  >();
  for (const t of transitions) {
    const edgeKey = `${t.source}->${t.target}`;
    const actionLabel =
      t.displayLabel !== undefined
        ? t.displayLabel
        : t.write && t.write !== t.read
          ? `${t.read} / ${t.write}`
          : t.read === '*'
            ? ''
            : t.read;

    const targetMacro = macroNodeMap.get(t.target);
    const targetTerm = terminalMap.get(t.target);
    let edgeKind: 'normal' | 'accept' | 'reject' | 'loop' = 'normal';
    if (targetMacro?.kind === 'macro_accept' || targetTerm?.kind === 'EYR') {
      edgeKind = 'accept';
    } else if (targetMacro?.kind === 'macro_reject' || targetTerm?.kind === 'ENR') {
      edgeKind = 'reject';
    } else if (t.isUnconditional) {
      edgeKind = 'loop';
    }

    if (!edgeGroupMap.has(edgeKey)) {
      edgeGroupMap.set(edgeKey, {
        source: t.source,
        target: t.target,
        labels: actionLabel ? [actionLabel] : [],
        edgeKind,
      });
    } else {
      const grp = edgeGroupMap.get(edgeKey)!;
      if (actionLabel && !grp.labels.includes(actionLabel)) {
        grp.labels.push(actionLabel);
      }
    }
  }

  const edges = Array.from(edgeGroupMap.entries()).map(([key, grp]) => ({
    id: `edge_${key}`,
    source: grp.source,
    target: grp.target,
    label: grp.labels.join(', '),
    edgeKind: grp.edgeKind,
  }));

  // Incoming start arrow to start node
  if (startState) {
    edges.unshift({
      id: 'edge__start_arrow',
      source: '__start_indicator__',
      target: startState,
      label: '',
      edgeKind: 'normal',
    });
  }

  return {
    data: {
      states: finalStates,
      moveNodes: Array.from(moveNodeMap.values()),
      terminals: Array.from(terminalMap.values()),
      macroNodes: Array.from(macroNodeMap.values()),
      headStart: headStart ?? (macroNodeMap.size > 0 ? 'right_end' : 'left'),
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
