import type { CFGProduction, GraphPayload, RGData, ValidationError } from '../../types/index.ts';

export function parseRG(code: string): { data: RGData; dependencyGraph: GraphPayload } {
  const lines = code.split('\n');
  const errors: ValidationError[] = [];
  const productions: CFGProduction[] = [];
  const variablesSet = new Set<string>();
  const terminalsSet = new Set<string>();
  let startVariable = '';

  let hasRightLinearRule = false;
  let hasLeftLinearRule = false;
  let hasNonRegularRule = false;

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

    if (/^start\s*:/i.test(line)) {
      startVariable = line.replace(/^start\s*:/i, '').trim();
      return;
    }

    const prodMatch = line.match(/^([a-zA-Z0-9_']+)\s*(?:->|::=|→)\s*(.+)$/);
    if (prodMatch) {
      const head = prodMatch[1].trim();
      const rhsRaw = prodMatch[2].trim();

      variablesSet.add(head);
      if (!startVariable) {
        startVariable = head;
      }

      const alternatives = rhsRaw.split('|').map(alt => alt.trim()).filter(Boolean);

      for (const alt of alternatives) {
        let tokens: string[] = [];
        if (alt.includes(' ')) {
          tokens = alt.split(/\s+/).filter(Boolean);
        } else {
          if (alt.toLowerCase() === 'eps' || alt === 'ε' || alt === 'e') {
            tokens = ['ε'];
          } else {
            tokens = alt.split('');
          }
        }

        tokens = tokens.map(t => (t.toLowerCase() === 'eps' || t === 'ε' || (alt.includes(' ') && t === 'e') ? 'ε' : t));

        // Analyze linearity of this production:
        // Rule: A -> a B (Right-Linear)
        // Rule: A -> B a (Left-Linear)
        // Rule: A -> a or A -> ε (Compatible with both)
        const nonTerminalIndices: number[] = [];
        tokens.forEach((tok, i) => {
          if (tok !== 'ε') {
            if (/^[A-Z][a-zA-Z0-9_']*$/.test(tok)) {
              variablesSet.add(tok);
              nonTerminalIndices.push(i);
            } else {
              terminalsSet.add(tok);
            }
          }
        });

        if (nonTerminalIndices.length === 0) {
          // Terminal only or ε: compatible with both
        } else if (nonTerminalIndices.length === 1) {
          const varIdx = nonTerminalIndices[0];
          if (varIdx === tokens.length - 1) {
            hasRightLinearRule = true; // Variable is at the very right: A -> w B
          } else if (varIdx === 0) {
            hasLeftLinearRule = true;  // Variable is at the very left: A -> B w
          } else {
            hasNonRegularRule = true;  // Variable in the middle: A -> a B b
            errors.push({
              line: lineNum,
              message: `Rule "${head} -> ${alt}" is neither purely right-linear nor left-linear (non-terminal is in the middle).`,
              severity: 'error',
              type: 'grammar_error',
            });
          }
        } else {
          hasNonRegularRule = true; // Multiple non-terminals on RHS: e.g. A -> B C
          errors.push({
            line: lineNum,
            message: `Rule "${head} -> ${alt}" has multiple non-terminals on RHS (Context-Free, not Regular).`,
            severity: 'error',
            type: 'grammar_error',
          });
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
      message: `Invalid Regular Grammar syntax: "${lineText.trim()}". Expected one production per line, e.g. "S->aaA" or "A->e".`,
      severity: 'error',
      type: 'syntax',
    });
  });

  const variables = Array.from(variablesSet);
  const terminals = Array.from(terminalsSet);

  let grammarType: 'right-linear' | 'left-linear' | 'mixed-invalid' | 'unknown' = 'unknown';

  if (hasNonRegularRule) {
    grammarType = 'mixed-invalid';
  } else if (hasRightLinearRule && hasLeftLinearRule) {
    grammarType = 'mixed-invalid';
    errors.push({
      message: 'Grammar mixes both Right-Linear (A -> a B) and Left-Linear (A -> B a) rules, which can produce non-regular languages.',
      severity: 'warning',
      type: 'grammar_error',
    });
  } else if (hasRightLinearRule) {
    grammarType = 'right-linear';
  } else if (hasLeftLinearRule) {
    grammarType = 'left-linear';
  } else {
    grammarType = 'right-linear'; // default to right linear for terminal-only rules
  }

  // Build Dependency Graph
  const depNodes = variables.map(v => ({
    id: `rg_${v}`,
    label: v,
    isStart: v === startVariable,
    isAccept: false,
    shape: 'ellipse' as const,
    kind: 'nonterminal' as const,
  }));

  const depEdgesSet = new Set<string>();
  const depEdges: any[] = [];

  for (const prod of productions) {
    for (const sym of prod.body) {
      if (variablesSet.has(sym)) {
        const edgeId = `rgedge_${prod.head}_to_${sym}`;
        if (!depEdgesSet.has(edgeId)) {
          depEdgesSet.add(edgeId);
          depEdges.push({
            id: edgeId,
            source: `rg_${prod.head}`,
            target: `rg_${sym}`,
            label: prod.body.filter(s => !variablesSet.has(s) && s !== 'ε').join('') || 'ε',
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
      grammarType,
      errors,
    },
    dependencyGraph: {
      nodes: depNodes,
      edges: depEdges,
    },
  };
}
