export type FormalModelType = 'dfa' | 'nfa' | 'pda' | 'tm' | 'cfg' | 'rg';

export interface ValidationError {
  line?: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
  type: 'syntax' | 'nondeterministic' | 'missing_transition' | 'undefined_state' | 'grammar_error' | 'other';
}

export interface NodeData {
  id: string;
  label: string;
  isStart?: boolean;
  isAccept?: boolean;
  shape?: 'ellipse' | 'round-rectangle' | 'diamond' | 'rectangle' | 'roundrectangle';
  kind?: 'normal' | 'L' | 'R' | 'EYR' | 'ENR' | 'nonterminal' | 'terminal' | 'start_split' | 'macro' | 'macro_action' | 'macro_accept' | 'macro_reject' | 'macro_halt';
  subLabel?: string;
  splitLeft?: string;
  splitRight?: string;
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  label: string;
  rawTransitions?: any[];
  isEpsilon?: boolean;
  edgeKind?: 'normal' | 'accept' | 'reject' | 'loop';
}

export interface GraphPayload {
  nodes: NodeData[];
  edges: EdgeData[];
}

// DFA / NFA
export interface FiniteAutomatonData {
  states: string[];
  alphabet: string[];
  startState: string;
  acceptStates: string[];
  transitions: Array<{
    source: string;
    symbol: string;
    target: string;
    line?: number;
  }>;
  errors: ValidationError[];
  isDeterministic: boolean;
}

// PDA
export interface PDATransition {
  source: string;
  input: string;       // symbol or 'eps' / 'ε'
  pop: string;         // stack symbol or 'eps'
  push: string;        // stack symbol(s) or 'eps'
  target: string;
  line?: number;
}

export interface PDAData {
  states: string[];
  alphabet: string[];
  stackAlphabet: string[];
  startState: string;
  acceptStates: string[];
  transitions: PDATransition[];
  errors: ValidationError[];
}

// TM (L/R direction nodes, EYR/ENR terminals)
export interface TMTransition {
  source: string;      // e.g. 'L1', 'R1', 'n1'
  read: string;        // tape symbol or '*' for unconditional
  write?: string;      // symbol to write (optional; defaults to read)
  target: string;      // target node (L/R, macro, or EYR/ENR)
  displayLabel?: string; // e.g. '# (n=m)' or '' for unconditional
  isUnconditional?: boolean;
  line?: number;
}

export interface TMData {
  states: string[];    // list of all state IDs
  moveNodes: Array<{ id: string; direction: 'L' | 'R'; label: string }>;
  terminals: Array<{ id: string; kind: 'EYR' | 'ENR'; label: string }>;
  macroNodes?: Array<{ id: string; macro: string; kind: 'macro' | 'macro_action' | 'macro_accept' | 'macro_reject' | 'macro_halt' }>;
  headStart?: 'left' | 'right_end';
  startState: string;
  transitions: TMTransition[];
  errors: ValidationError[];
}

// CFG
export interface CFGProduction {
  head: string;        // e.g. 'S'
  body: string[];      // e.g. ['a', 'S', 'b'] or ['ε']
  rawBody: string;
  line?: number;
}

export interface CFGData {
  variables: string[];
  terminals: string[];
  startVariable: string;
  productions: CFGProduction[];
  errors: ValidationError[];
}

export interface ParseTreeNode {
  id: string;
  symbol: string;
  isTerminal: boolean;
  children: ParseTreeNode[];
}

// Regular Grammar
export interface RGData {
  variables: string[];
  terminals: string[];
  startVariable: string;
  productions: CFGProduction[];
  grammarType: 'right-linear' | 'left-linear' | 'mixed-invalid' | 'unknown';
  errors: ValidationError[];
}

// Simulation Step
export interface SimulationStep {
  stepIndex: number;
  activeStates: string[];
  remainingInput: string;
  consumedInput: string;
  currentSymbol?: string;
  lastTraversedEdgeId?: string;
  status: 'running' | 'accepted' | 'rejected' | 'halted';
  message: string;

  // Model specific state
  stack?: string[];                         // For PDA (top is index 0)
  tape?: { cells: string[]; head: number }; // For TM
  tmDirection?: 'L' | 'R' | null;          // For TM
  isErased?: boolean;                       // For TM terminal erase

  // For branch exploration (PDA/NFA)
  branchCount?: number;
  branchIndex?: number;
}

export interface Preset {
  id: string;
  name: string;
  category?: string;
  description: string;
  expression: string;
  code: string;
  defaultInput: string;
}
