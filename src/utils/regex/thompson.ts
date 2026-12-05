import type { RegexNode } from './ast.ts';
import { parseRegex } from './regexParser.ts';

export interface RawNFA {
  startState: number;
  acceptState: number;
  transitions: Array<{ source: number; symbol: string; target: number }>;
  stateCount: number;
  alphabet: string[];
}

export function compileRegexToNFA(regexStr: string): {
  nfa: RawNFA;
  code: string;
} {
  const { root, alphabet } = parseRegex(regexStr);
  let nextStateId = 0;

  function createState(): number {
    return nextStateId++;
  }

  interface Fragment {
    start: number;
    accept: number;
    transitions: Array<{ source: number; symbol: string; target: number }>;
  }

  function buildFragment(node: RegexNode): Fragment {
    switch (node.type) {
      case 'literal': {
        const start = createState();
        const accept = createState();
        return {
          start,
          accept,
          transitions: [{ source: start, symbol: node.char, target: accept }],
        };
      }

      case 'epsilon': {
        const start = createState();
        const accept = createState();
        return {
          start,
          accept,
          transitions: [{ source: start, symbol: 'ε', target: accept }],
        };
      }

      case 'empty': {
        const start = createState();
        const accept = createState();
        return { start, accept, transitions: [] };
      }

      case 'concat': {
        const left = buildFragment(node.left);
        const right = buildFragment(node.right);
        return {
          start: left.start,
          accept: right.accept,
          transitions: [
            ...left.transitions,
            { source: left.accept, symbol: 'ε', target: right.start },
            ...right.transitions,
          ],
        };
      }

      case 'union': {
        const start = createState();
        const accept = createState();
        const left = buildFragment(node.left);
        const right = buildFragment(node.right);
        return {
          start,
          accept,
          transitions: [
            ...left.transitions,
            ...right.transitions,
            { source: start, symbol: 'ε', target: left.start },
            { source: start, symbol: 'ε', target: right.start },
            { source: left.accept, symbol: 'ε', target: accept },
            { source: right.accept, symbol: 'ε', target: accept },
          ],
        };
      }

      case 'star': {
        const start = createState();
        const accept = createState();
        const child = buildFragment(node.child);
        return {
          start,
          accept,
          transitions: [
            ...child.transitions,
            { source: start, symbol: 'ε', target: child.start },
            { source: start, symbol: 'ε', target: accept },
            { source: child.accept, symbol: 'ε', target: child.start },
            { source: child.accept, symbol: 'ε', target: accept },
          ],
        };
      }

      case 'plus': {
        // A+ = A . A*
        return buildFragment({
          type: 'concat',
          left: node.child,
          right: { type: 'star', child: node.child },
        });
      }

      case 'optional': {
        // A? = A | ε
        return buildFragment({
          type: 'union',
          left: node.child,
          right: { type: 'epsilon' },
        });
      }
    }
  }

  const fragment = buildFragment(root);
  const nfa: RawNFA = {
    startState: fragment.start,
    acceptState: fragment.accept,
    transitions: fragment.transitions,
    stateCount: nextStateId,
    alphabet,
  };

  // Convert to AutomataViz text specification
  const statesList = Array.from({ length: nfa.stateCount }, (_, i) => `q${i}`).join(', ');
  const transitionLines = nfa.transitions.map(t => {
    const sym = t.symbol === 'ε' ? 'eps' : t.symbol;
    return `q${t.source} -- ${sym} --> q${t.target}`;
  });

  const code = `# NFA Auto-Compiled from Regex: ${regexStr.trim() || 'ε'}
# Construction: Thompson's Algorithm

states: ${statesList}
start: q${nfa.startState}
accept: q${nfa.acceptState}

${transitionLines.join('\n')}
`;

  return { nfa, code };
}
