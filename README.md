# AutomataViz — Formal Languages & Automata Simulator

**AutomataViz** is a fast, lightweight, client-side web application built with **React**, **Vite**, **Tailwind CSS**, and **Cytoscape.js**. It parses formal language definitions and renders clean, textbook-grade interactive state diagrams, derivation parse trees, dependency graphs, and step-by-step execution simulators.

---

## 🚀 Key Features

### 1. Vertically Sliced Modular Architecture
- `src/features/dfa/` — Deterministic Finite Automaton parser, determinism/completeness validator, simulator, presets, and cheat sheet.
- `src/features/nfa/` — Nondeterministic Finite Automaton with $\varepsilon$-closure and subset / powerset simulation.
- `src/features/pda/` — Pushdown Automaton with live stack visualizer and Final State vs. Empty Stack acceptance toggles.
- `src/features/tm/` — Turing Machine in DFA-style with **L/R movement direction nodes** and **EYR / ENR halting terminals** (with operation **E** erase sequence).
- `src/features/cfg/` — Context-Free Grammar with concrete Hierarchical Parse Tree generator and Variable Dependency Graph.
- `src/features/rg/` — Regular Grammar with linearity auto-detection (Right-Linear vs. Left-Linear) and **1-Click "Convert to Equivalent NFA/DFA"**.

---

## 📐 Formal Language Syntax Quick Reference

### 1. DFA (Deterministic Finite Automaton)
```text
states: q0, q1, q2
start: q0
accept: q2

# Transitions (parallel transitions are automatically merged into comma-separated labels)
q0 -- 0 --> q1
q0 -- 1 --> q0
q1 -- 0 --> q1
q1 -- 1 --> q2
q2 -- 0 --> q1
q2 -- 1 --> q0
```
- **Validation**: Flags conflicting transitions for the same symbol inline as non-deterministic errors. Completeness check reports missing transitions.

### 2. NFA (Nondeterministic Finite Automaton)
```text
states: q0, q1, q2, q3
start: q0
accept: q3

# Epsilon (write 'eps' or 'ε') and multi-way branch transitions
q0 -- 0, 1 --> q0
q0 -- 1 --> q1
q1 -- 0, 1 --> q2
q2 -- eps --> q3
```
- **Simulator**: Real-time powerset construction highlights **all active branch states simultaneously**.

### 3. PDA (Pushdown Automaton)
```text
states: q0, q1, q2
start: q0
accept: q2

# Format: source -- input, pop -> push --> target
q0 -- a, Z0 -> AZ0 --> q0
q0 -- a, A -> AA --> q0
q0 -- b, A -> eps --> q1
q1 -- b, A -> eps --> q1
q1 -- eps, Z0 -> Z0 --> q2
```
- **Stack Visualizer**: Displays live stack frames with top-of-stack indicator.
- **Acceptance Mode**: Switch between **Final State** and **Empty Stack** in 1 click.

### 4. TM (Turing Machine — DFA-Style L/R Nodes & EYR/ENR Terminals)
```text
states: R_start, R_scan_b, L_rewind, R_check, EYR, ENR
start: R_start

# Move nodes: R_* moves Right (→), L_* moves Left (←)
# Format: source -- read / write --> target
R_start -- a / X --> R_scan_b
R_start -- Y / Y --> R_check
R_start -- _ / _ --> EYR

R_scan_b -- a / a --> R_scan_b
R_scan_b -- Y / Y --> R_scan_b
R_scan_b -- b / Y --> L_rewind
R_scan_b -- _ / _ --> ENR

L_rewind -- a / a --> L_rewind
L_rewind -- Y / Y --> L_rewind
L_rewind -- X / X --> R_start

R_check -- Y / Y --> R_check
R_check -- _ / _ --> EYR
R_check -- b / b --> ENR
```
- **Terminals**: `EYR` (Accepting) and `ENR` (Rejecting) trigger operation **E (Erase)** to wipe tape cells clean upon halting.
- **Tape Visualizer**: Interactive tape ribbon displays cell values, tape head pointer `[▼]`, and head direction indicator.

### 5. CFG (Context-Free Grammar)
```text
S -> a S b | eps
```
- **Interactive Views**:
  - **Parse Tree View**: Generates a concrete hierarchical top-down derivation tree for test strings (e.g., `aabb`).
  - **Variable Dependency View**: Visualizes caller relationships and detects mutual/direct recursion.

### 6. RG (Regular Grammar)
```text
start: S

S -> a A | b A | eps
A -> a A | b A | 0 | 1 | eps
```
- **Auto-Detection**: Automatically detects Right-Linear ($A \to w B \mid w$) vs. Left-Linear ($A \to B w \mid w$).
- **1-Click Convert**: Synthesizes the equivalent NFA and opens it directly in the visualizer.

---

## 🎨 Diagram Controls & Coursework Export

- **Auto Layout**: Automatically calculates clean, non-overlapping hierarchical positioning using Dagre.
- **High-Res PNG Export**: Exports crisp 300 DPI PNGs suitable for coursework reports, LaTeX documents, and presentations.
- **Vector SVG Export**: Exports pure vector SVG with curved Bézier edges, arrowheads, and textbook double-circles.
- **Transparent / White Background**: One-click toggle switch for diagram exports.

---

## 💻 Running the App Locally

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Build for production
npm run build
```
Access the application at `http://127.0.0.1:5173/`.
