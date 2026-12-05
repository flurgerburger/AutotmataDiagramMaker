import type { CFGData, CFGProduction, GraphPayload, ValidationError } from '../../types/index.ts';

export function parseCFG(code: string): { data: CFGData; dependencyGraph: GraphPayload } {
  const lines = code.split('\n');
  const errors: ValidationError[] = [];
  const productions: CFGProduction[] = [];
  const variablesSet = new Set<string>();
  const terminalsSet = new Set<string>();
  let startVariable = '';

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

    // Check for optional start: S declaration
    if (/^start\s*:/i.test(line)) {
      startVariable = line.replace(/^start\s*:/i, '').trim();
      return;
    }

    // Production rule format: A -> a B | c | eps
    const prodMatch = line.match(/^([a-zA-Z0-9_']+)\s*(?:->|::=|→)\s*(.+)$/);
    if (prodMatch) {
      const head = prodMatch[1].trim();
      const rhsRaw = prodMatch[2].trim();

      variablesSet.add(head);
      if (!startVariable) {
        startVariable = head;
      }

      // Split RHS by '|'
      const alternatives = rhsRaw.split('|').map(alt => alt.trim()).filter(Boolean);

      for (const alt of alternatives) {
        // Tokenize body into symbols:
        // Handles spaced tokens "a S b" or grouped / single tokens
        let tokens: string[] = [];
        if (alt.includes(' ')) {
          tokens = alt.split(/\s+/).filter(Boolean);
        } else {
          // Single word or concatenation: if "e", "eps", or "ε", treated as single epsilon
          if (alt.toLowerCase() === 'eps' || alt === 'ε' || alt === 'e' || alt === "''" || alt === '""') {
            tokens = ['ε'];
          } else {
            // Split into characters, keeping multichar non-terminals if needed
            tokens = alt.split('');
          }
        }

        // Normalize epsilon tokens
        tokens = tokens.map(t => (t.toLowerCase() === 'eps' || t === 'ε' || (alt.includes(' ') && t === 'e') ? 'ε' : t));

        // Register terminals and non-terminals
        for (const tok of tokens) {
          if (tok === 'ε') continue;
          if (/^[A-Z][a-zA-Z0-9_']*$/.test(tok)) {
            variablesSet.add(tok);
          } else {
            terminalsSet.add(tok);
          }
        }

        productions.push({
          head,
          body: tokens,
          rawBody: alt,
          line: lineNum,
        });
      }
      return;
    }

    errors.push({
      line: lineNum,
      message: `Invalid CFG production: "${lineText.trim()}". Expected format: "S->aSb" or "S->e" (one production per line).`,
      severity: 'error',
      type: 'syntax',
    });
  });

  const variables = Array.from(variablesSet);
  const terminals = Array.from(terminalsSet);

  if (variables.length === 0) {
    errors.push({
      message: 'No grammar productions defined. Enter one production per line, e.g. "S->aSb" and "S->e".',
      severity: 'error',
      type: 'grammar_error',
    });
  }

  // Build Variable Dependency Graph
  const depNodes = variables.map(v => ({
    id: `var_${v}`,
    label: v,
    isStart: v === startVariable,
    isAccept: false,
    shape: 'ellipse' as const,
    kind: 'nonterminal' as const,
  }));

  // Edge from A to B if A has a production containing variable B
  const depEdgesSet = new Set<string>();
  const depEdges: any[] = [];

  for (const prod of productions) {
    for (const sym of prod.body) {
      if (variablesSet.has(sym)) {
        const edgeId = `dep_${prod.head}_to_${sym}`;
        if (!depEdgesSet.has(edgeId)) {
          depEdgesSet.add(edgeId);
          depEdges.push({
            id: edgeId,
            source: `var_${prod.head}`,
            target: `var_${sym}`,
            label: 'calls',
          });
        }
      }
    }
  }

  return {
    data: {
      variables,
      terminals,
      startVariable,
      productions,
      errors,
    },
    dependencyGraph: {
      nodes: depNodes,
      edges: depEdges,
    },
  };
}
