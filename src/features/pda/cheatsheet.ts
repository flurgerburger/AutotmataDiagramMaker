export const pdaCheatSheet = {
  title: 'PDA (Pushdown Automaton) Syntax Guide',
  description: 'A PDA is a finite automaton equipped with an unbounded LIFO (Last-In-First-Out) stack memory.',
  sections: [
    {
      heading: 'Structure & Declarations',
      content: `\`\`\`text
states: q0, q1, q2
start: q0
accept: q2
\`\`\``,
    },
    {
      heading: 'Transition Format',
      content: `\`\`\`text
# Format: source -- input, pop -> push --> target
q0 -- a, eps -> A --> q0    # read 'a', pop nothing, push 'A'
q0 -- b, A -> eps --> q1    # read 'b', pop 'A', push nothing
q1 -- eps, Z0 -> Z0 --> q2  # empty transition checking stack bottom

# Equivalent slash notation:
q0 -- a, eps / A --> q0
\`\`\``,
    },
    {
      heading: 'Acceptance Criteria',
      content: `- **Final State:** Automaton halts in one of the states listed in \`accept:\` after exhausting the input string.
- **Empty Stack:** Automaton clears the stack completely (including $Z_0$) when input is exhausted.
- Use the simulator toggle switch to switch between **Final State** and **Empty Stack** acceptance!`,
    },
  ],
};
