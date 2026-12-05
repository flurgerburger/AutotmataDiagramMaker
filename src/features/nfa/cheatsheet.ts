export const nfaCheatSheet = {
  title: 'NFA (Nondeterministic Finite Automaton) Syntax Guide',
  description: 'In an NFA, a state can have multiple outgoing transitions on the same symbol, or make free jumps via epsilon (ε).',
  sections: [
    {
      heading: 'Structure & Declarations',
      content: `\`\`\`text
states: q0, q1, q2, q3     # List of states
start: q0                  # Start state
accept: q3                 # Accepting / final state(s)
\`\`\``,
    },
    {
      heading: 'Epsilon & Branching Transitions',
      content: `\`\`\`text
# Standard transition
q0 -- a --> q1

# Epsilon transition (write 'eps' or 'ε')
q0 -- eps --> q1
q0 -- ε --> q2

# Multiple transitions from same state
q0 -- 0 --> q0
q0 -- 0 --> q1
\`\`\``,
    },
    {
      heading: 'Subset Simulation',
      content: `- The simulator executes a **subset / powerset construction** in real time.
- All concurrently active states are highlighted simultaneously on the diagram canvas!
- The simulator tracks the $\\varepsilon$-closure at each step and accepts if any active state is an accept state when input ends.`,
    },
  ],
};
