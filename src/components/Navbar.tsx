import React from 'react';
import {
  Sun,
  Moon,
  Info,
  CircleDot,
  Network,
  Binary,
  Layers,
  Cpu,
  GitBranch,
} from 'lucide-react';
import { FormalModelType } from '../types';

interface NavbarProps {
  currentModel: FormalModelType;
  onSelectModel: (model: FormalModelType) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAbout: () => void;
}

export default function Navbar({
  currentModel,
  onSelectModel,
  isDark,
  onToggleTheme,
  onOpenAbout,
}: NavbarProps) {
  const tabs: Array<{ id: FormalModelType; label: string; icon: React.ReactNode; desc: string }> = [
    { id: 'dfa', label: 'DFA', icon: <CircleDot className="w-3.5 h-3.5" />, desc: 'Deterministic Finite Automaton' },
    { id: 'nfa', label: 'NFA', icon: <Network className="w-3.5 h-3.5" />, desc: 'Nondeterministic (ε-transitions & subset sim)' },
    { id: 'pda', label: 'PDA', icon: <Layers className="w-3.5 h-3.5" />, desc: 'Pushdown Automaton (live stack)' },
    { id: 'tm', label: 'TM', icon: <Cpu className="w-3.5 h-3.5" />, desc: 'Turing Machine (L/R nodes & EYR/ENR)' },
    { id: 'cfg', label: 'CFG', icon: <GitBranch className="w-3.5 h-3.5" />, desc: 'Context-Free Grammar (Parse tree)' },
    { id: 'rg', label: 'RG', icon: <Binary className="w-3.5 h-3.5" />, desc: 'Regular Grammar (NFA converter)' },
  ];

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 select-none z-30">
      {/* Brand & Logo */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center shadow-md">
            <span className="text-white font-mono font-black text-sm">AV</span>
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-white flex items-center space-x-1.5">
              <span>AutomataViz</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 bg-blue-500/20 text-blue-400 rounded border border-blue-500/30 font-semibold">
                v2.0
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Formal Languages & Automata Simulator
            </p>
          </div>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <nav className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 shadow-inner">
        {tabs.map(tab => {
          const isActive = currentModel === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectModel(tab.id)}
              title={tab.desc}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-slate-400'}>
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Utility Actions */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onOpenAbout}
          title="About & Guide"
          className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition"
        >
          <Info className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleTheme}
          title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-300" />}
        </button>
      </div>
    </header>
  );
}
