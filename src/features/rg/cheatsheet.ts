export const rgCheatSheet = {
  title: 'Regular Grammar (RG / RFG) Syntax & Conversion Guide',
  description: 'Regular grammars correspond to Type-3 in the Chomsky hierarchy and generate exactly the regular languages (equivalent to DFAs and NFAs).',
  sections: [
    {
      heading: 'Right-Linear vs Left-Linear',
      content: `- **Right-Linear (RLG):** Rules have the form \`A -> a B | a | eps\` (variable is on the far right).
- **Left-Linear (LLG):** Rules have the form \`A -> B a | a | eps\` (variable is on the far left).
- **Automatic Detection:** AutomataViz automatically analyzes your production rules and detects whether the grammar is Right-Linear or Left-Linear!`,
    },
    {
      heading: '1-Click Convert to Equivalent NFA/DFA',
      content: `- Click the **"Convert to Equivalent NFA/DFA"** button on the toolbar.
- The app synthesizes the formal automaton construction, auto-generating the state set, transition functions, start state, and accept states, and opens it directly in the interactive visualizer!`,
    },
  ],
};
