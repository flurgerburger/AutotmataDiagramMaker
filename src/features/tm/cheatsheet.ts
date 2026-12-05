export const tmCheatSheet = {
  title: 'Turing Machine (Target Style: Split Start, L/R Boxes, EYR/ENR Terminals)',
  description: 'Formal DFA-style Turing Machine diagram with split start block, rounded dark-gray direction nodes, and colored Erase terminals.',
  sections: [
    {
      heading: '1. Split Start Block [ L# | R ]',
      content: `\`\`\`text
# Define rectangular start block divided into two halves:
start_split: L# | R
start: start_split

# Left half (L#) receives the incoming start arrow (->)
# Right half (R) transitions out on input symbols
start_split -- a --> r1
start_split -- b --> ENR
start_split -- # --> EYR
\`\`\``,
    },
    {
      heading: '2. Direction Move Nodes (L and R)',
      content: `- Head-movement states render as **clean rounded dark-gray rectangular boxes showing L or R**.
- Unique internal IDs like \`r1\`, \`r2\`, \`l1\`, \`l2\` identify nodes while displaying \`L\` or \`R\` as the node label.
- Supports self-loops (e.g. \`r1 -- a --> r1\` or \`r1 -- b --> r1\`).
- Directed edges specify symbol reads and optional writes:
\`\`\`text
r1 -- a --> r1         # Self-loop on 'a'
r1 -- b --> r2         # Transition to r2 on 'b'
r1 -- a / X --> r2     # Optional write symbol
\`\`\``,
    },
    {
      heading: '3. Terminal Boxes (EYR and ENR)',
      content: `- **Accepting (\`EYR\` / \`E Ⓨ R\`):** Renders as an emerald-green rectangular box. Represents Erase + Yes/Accept + R.
- **Non-accepting (\`ENR\` / \`E Ⓝ R\`):** Renders as a dark red/brown rectangular box.
- **Prefixed Non-accepting (\`R# E Ⓝ R\`):** Use ID \`R#_ENR\` or write \`R# E Ⓝ R\` to render the prefixed terminal box.
- **Operation 'E' (Erase):** Upon entering any terminal state, operation **E** executes and erases all tape values to blank (\`#\`).`,
    },
  ],
};
