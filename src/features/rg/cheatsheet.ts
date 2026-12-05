export const rgCheatSheet = {
  title: 'Regular Grammar (RG / RFG) Syntax & Conversion Guide',
  description: 'Regular grammars correspond to Type-3 in the Chomsky hierarchy and generate exactly the regular languages (equivalent to DFAs and NFAs).',
  sections: [
    {
      heading: 'Right-Linear vs Left-Linear (One Production Per Line)',
      content: `- **Right-Linear (RLG):** Terminals sit on the left of the non-terminal (e.g. \`S->aaA\`, \`A->b\`, \`A->e\`).
- **Left-Linear (LLG):** Non-terminal sits on the far left (e.g. \`S->A0\`, \`A->e\`).
- **Automatic Detection:** AutomataViz analyzes each line and detects Right-Linear vs. Left-Linear form!`,
    },
    {
      heading: '1-Click Convert to Equivalent NFA/DFA',
      content: `- Click the **"Convert to Equivalent NFA/DFA"** button on the toolbar.
- The app synthesizes the formal automaton construction, auto-generating the state set, transition functions, start state, and accept states, and opens it directly in the interactive visualizer!`,
    },
  ],
};
