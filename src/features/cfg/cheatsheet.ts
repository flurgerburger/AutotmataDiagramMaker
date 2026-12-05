export const cfgCheatSheet = {
  title: 'CFG (Context-Free Grammar) Syntax Guide',
  description: 'A Context-Free Grammar consists of variables (non-terminals) expanded into strings of terminals and variables according to production rules.',
  sections: [
    {
      heading: 'Production Rule Syntax',
      content: `\`\`\`text
# Format: Variable -> Alternatives separated by |
S -> a S b | eps

# Multi-variable example:
E -> E + T | T
T -> T * F | F
F -> a | ( E )
\`\`\``,
    },
    {
      heading: 'Epsilon Notation',
      content: `- Use **\`eps\`** or **\`ε\`** for the empty string production:
  \`S -> a S b | eps\``,
    },
    {
      heading: 'Interactive Views',
      content: `- **Parse Tree View:** Test any input string (e.g. \`aabb\`) to produce a textbook concrete hierarchical derivation tree!
- **Variable Dependency Graph:** Visualizes the non-terminal calling hierarchy and reveals direct or mutual recursion.`,
    },
  ],
};
