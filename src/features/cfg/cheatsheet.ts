export const cfgCheatSheet = {
  title: 'CFG (Context-Free Grammar) Syntax Guide',
  description: 'A Context-Free Grammar consists of variables (non-terminals) expanded into strings of terminals and variables according to production rules.',
  sections: [
    {
      heading: 'Production Rule Syntax',
      content: `\`\`\`text
# Format: One production per line (terminals and non-terminals in any RHS order)
S->aAb
S->ab
S->e

# Multi-variable example:
E->E+T
E->T
T->T*F
T->F
F->(E)
F->a
\`\`\``,
    },
    {
      heading: 'Epsilon Notation',
      content: `- Use **\`e\`** or **\`ε\`** for the empty string production:
  \`S->aSb\`
  \`S->e\``,
    },
    {
      heading: 'Interactive Views',
      content: `- **Parse Tree View:** Test any input string (e.g. \`aabb\`) to produce a textbook concrete hierarchical derivation tree!
- **Variable Dependency Graph:** Visualizes the non-terminal calling hierarchy and reveals direct or mutual recursion.`,
    },
  ],
};
