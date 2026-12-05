import type { RegexNode } from './ast.ts';

// Preprocess regex: expand exponents like b^3 -> bbb, normalize union operators
export function preprocessRegex(input: string): string {
  let s = input.trim();

  // Strip leading and trailing quotation marks if present
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }

  // Remove whitespace
  s = s.replace(/\s+/g, '');

  // Normalize epsilon representations
  s = s.replace(/\\eps|\\epsilon|eps|EPS|ε|λ|lambda/g, 'ε');

  // Expand exponents like [a-zA-Z0-9]^N or (...)^N
  // 1. Grouped exponent: (a|b)^3 -> (a|b)(a|b)(a|b)
  s = s.replace(/\(([^()]+)\)\^(\d+)/g, (_, inner, countStr) => {
    const count = parseInt(countStr, 10);
    if (isNaN(count) || count <= 0) return 'ε';
    if (count > 20) return `(${inner})*`; // clamp large exponents
    return `(${inner})`.repeat(count);
  });

  // 2. Single token exponent: b^3 -> bbb
  s = s.replace(/([a-zA-Z0-9#ε])\^(\d+)/g, (_, char, countStr) => {
    const count = parseInt(countStr, 10);
    if (isNaN(count) || count <= 0) return 'ε';
    if (count > 20) return `${char}*`;
    return char.repeat(count);
  });

  // Normalize binary union '+' (like in '(0+1)*' or 'a+b') to '|'
  // A '+' is binary union if it is preceded by a valid atom/group and followed by a valid atom/group,
  // NOT at the start and not already an operator.
  let normalized = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '+') {
      const prev = i > 0 ? s[i - 1] : '';
      const next = i + 1 < s.length ? s[i + 1] : '';
      // If preceded by a token or ')' or '*' and followed by a token or '(', treat as union
      const isPrevAtom = /[a-zA-Z0-9#ε)*+?]/.test(prev);
      const isNextAtom = /[a-zA-Z0-9#ε(]/.test(next);

      if (isPrevAtom && isNextAtom) {
        normalized += '|';
      } else {
        // Postfix plus
        normalized += '+';
      }
    } else {
      normalized += c;
    }
  }

  return normalized;
}

export function parseRegex(rawInput: string): { root: RegexNode; alphabet: string[] } {
  const input = preprocessRegex(rawInput);
  if (!input || input === 'ε') {
    return { root: { type: 'epsilon' }, alphabet: [] };
  }

  const alphabetSet = new Set<string>();
  let pos = 0;

  function peek(): string {
    return pos < input.length ? input[pos] : '';
  }

  function consume(): string {
    return pos < input.length ? input[pos++] : '';
  }

  // 1. Expression: Term ('|' Term)*
  function parseExpression(): RegexNode {
    let node = parseConcat();
    while (peek() === '|') {
      consume(); // eat '|'
      const right = parseConcat();
      node = { type: 'union', left: node, right };
    }
    return node;
  }

  // 2. Concat: Postfix*
  function parseConcat(): RegexNode {
    const nodes: RegexNode[] = [];
    while (pos < input.length && peek() !== '|' && peek() !== ')') {
      nodes.push(parsePostfix());
    }

    if (nodes.length === 0) {
      return { type: 'epsilon' };
    }

    let result = nodes[0];
    for (let i = 1; i < nodes.length; i++) {
      result = { type: 'concat', left: result, right: nodes[i] };
    }
    return result;
  }

  // 3. Postfix: Atom followed by *, +, ?
  function parsePostfix(): RegexNode {
    let node = parseAtom();
    while (pos < input.length) {
      const c = peek();
      if (c === '*') {
        consume();
        node = { type: 'star', child: node };
      } else if (c === '+') {
        consume();
        node = { type: 'plus', child: node };
      } else if (c === '?') {
        consume();
        node = { type: 'optional', child: node };
      } else {
        break;
      }
    }
    return node;
  }

  // 4. Atom: literal, 'ε', or '(' expression ')'
  function parseAtom(): RegexNode {
    const c = peek();
    if (!c) {
      return { type: 'empty' };
    }

    if (c === '(') {
      consume(); // eat '('
      const node = parseExpression();
      if (peek() === ')') {
        consume(); // eat ')'
      }
      return node;
    }

    if (c === 'ε') {
      consume();
      return { type: 'epsilon' };
    }

    if (c === '|' || c === ')' || c === '*' || c === '+' || c === '?') {
      // Stray operator, treat as empty
      return { type: 'empty' };
    }

    const char = consume();
    if (char !== 'ε') {
      alphabetSet.add(char);
    }
    return { type: 'literal', char };
  }

  const root = parseExpression();
  const alphabet = Array.from(alphabetSet).sort();

  return { root, alphabet };
}
