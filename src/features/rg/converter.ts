import type { RGData } from '../../types/index.ts';

export function convertRGToAutomaton(rg: RGData): {
  code: string;
  targetMode: 'nfa' | 'dfa';
  summary: string;
} {
  const isRightLinear = rg.grammarType !== 'left-linear';
  const startState = rg.startVariable;
  const statesSet = new Set<string>(rg.variables);
  const acceptStates = new Set<string>();
  const transitions: string[] = [];

  if (isRightLinear) {
    // Right-Linear Grammar:
    // A -> a B => A -- a --> B
    // A -> a   => A -- a --> F_acc (new accept state)
    // A -> ε   => A is accept state
    let hasTerminalOnly = false;
    const finalTrap = 'F_acc';

    for (const prod of rg.productions) {
      const head = prod.head;
      const nonTerminal = prod.body.find(s => rg.variables.includes(s));
      const terminalChars = prod.body.filter(s => s !== nonTerminal && s !== 'ε');
      const terminalStr = terminalChars.join('') || 'eps';

      if (prod.body.length === 1 && prod.body[0] === 'ε') {
        acceptStates.add(head);
      } else if (nonTerminal) {
        transitions.push(`${head} -- ${terminalStr} --> ${nonTerminal}`);
      } else {
        // Only terminals: A -> a
        hasTerminalOnly = true;
        transitions.push(`${head} -- ${terminalStr} --> ${finalTrap}`);
      }
    }

    if (hasTerminalOnly) {
      statesSet.add(finalTrap);
      acceptStates.add(finalTrap);
    }

    const statesList = Array.from(statesSet).join(', ');
    const acceptList = Array.from(acceptStates).join(', ');

    const code = `# Converted from Right-Linear Regular Grammar
# Original Non-terminals: ${rg.variables.join(', ')}

states: ${statesList}
start: ${startState}
accept: ${acceptList || finalTrap}

${transitions.join('\n')}
`;

    return {
      code,
      targetMode: 'nfa',
      summary: `Successfully synthesized equivalent NFA from Right-Linear Grammar with ${statesSet.size} states and ${transitions.length} transitions!`,
    };
  } else {
    // Left-Linear Grammar:
    // A -> B a => B -- a --> A
    // A -> a   => S0 -- a --> A (new start state S0)
    // A -> ε   => S0 -- eps --> A
    // Accept state is the original grammar start variable!
    const newStart = 'S0';
    statesSet.add(newStart);
    acceptStates.add(startState);

    for (const prod of rg.productions) {
      const head = prod.head;
      const nonTerminal = prod.body.find(s => rg.variables.includes(s));
      const terminalChars = prod.body.filter(s => s !== nonTerminal && s !== 'ε');
      const terminalStr = terminalChars.join('') || 'eps';

      if (nonTerminal) {
        // A -> B a
        transitions.push(`${nonTerminal} -- ${terminalStr} --> ${head}`);
      } else {
        // A -> a or A -> ε
        transitions.push(`${newStart} -- ${terminalStr} --> ${head}`);
      }
    }

    const statesList = Array.from(statesSet).join(', ');
    const acceptList = Array.from(acceptStates).join(', ');

    const code = `# Converted from Left-Linear Regular Grammar
# Canonical construction with new initial state '${newStart}'

states: ${statesList}
start: ${newStart}
accept: ${acceptList}

${transitions.join('\n')}
`;

    return {
      code,
      targetMode: 'nfa',
      summary: `Successfully synthesized equivalent NFA from Left-Linear Grammar with initial state '${newStart}' and accept state '${startState}'!`,
    };
  }
}
