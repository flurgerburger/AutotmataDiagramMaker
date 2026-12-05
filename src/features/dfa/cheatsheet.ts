export const dfaCheatSheet = {
  title: 'DFA (Deterministic Finite Automaton) Syntax Guide',
  description: 'In a DFA, every state has exactly one outgoing transition for each symbol in the alphabet.',
  sections: [
    {
      heading: 'Structure & Declarations',
      content: `\`\`\`text
states: q0, q1, q2         # Optional list of state names
start: q0                  # The designated initial state
accept: q2, q3             # One or more accepting / final states
\`\`\``,
    },
    {
      heading: 'Transition Syntax',
      content: `\`\`\`text
# Single symbol transition
q0 -- a --> q1

# Multiple merged symbols
q0 -- 0, 1 --> q1

# Alternative shorthand syntax
q0 -> a -> q1
\`\`\``,
    },
    {
      heading: 'Key DFA Rules & Inline Feedback',
      content: `- **No Epsilon (ε):** Epsilon transitions are not deterministic; use NFA mode for ε transitions.
- **Single Deterministic Branch:** If a state has conflicting outgoing transitions for the same symbol (e.g. \`q0 -- a --> q1\` and \`q0 -- a --> q2\`), an inline non-determinism error is flagged.
- **Completeness Check:** If any state is missing an alphabet transition, a warning is displayed.`,
    },
  ],
};
