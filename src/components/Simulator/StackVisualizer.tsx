import React from 'react';
import { Layers, ArrowDown } from 'lucide-react';

interface StackVisualizerProps {
  stack: string[]; // stack[0] is top of stack
  acceptanceMode: 'final_state' | 'empty_stack';
  onToggleAcceptanceMode: (mode: 'final_state' | 'empty_stack') => void;
}

export default function StackVisualizer({
  stack,
  acceptanceMode,
  onToggleAcceptanceMode,
}: StackVisualizerProps) {
  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-lg p-2.5 shadow-md">
      {/* Header with Acceptance Mode Toggle */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-300">
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          <span>PDA Live Stack</span>
          <span className="text-[11px] text-slate-500 font-mono">({stack.length} items)</span>
        </div>

        {/* Acceptance Mode Toggle */}
        <div className="flex items-center space-x-1 bg-slate-950 p-0.5 rounded-md border border-slate-800 text-[11px]">
          <button
            onClick={() => onToggleAcceptanceMode('final_state')}
            className={`px-2 py-0.5 rounded transition font-medium ${
              acceptanceMode === 'final_state'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Final State
          </button>
          <button
            onClick={() => onToggleAcceptanceMode('empty_stack')}
            className={`px-2 py-0.5 rounded transition font-medium ${
              acceptanceMode === 'empty_stack'
                ? 'bg-purple-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Empty Stack
          </button>
        </div>
      </div>

      {/* Stack Items (Horizontal / Vertical pill list) */}
      <div className="flex items-center space-x-1.5 overflow-x-auto py-1 px-1 bg-slate-950/70 rounded-md border border-slate-800/80 min-h-[46px]">
        {stack.length === 0 ? (
          <div className="flex items-center justify-center w-full text-xs font-mono text-purple-400 italic">
            [ Stack is Empty ∅ ]
          </div>
        ) : (
          stack.map((item, idx) => {
            const isTop = idx === 0;
            return (
              <div
                key={idx}
                className={`relative flex items-center justify-center px-3 py-1.5 rounded-md font-mono text-xs font-bold transition-all shrink-0 ${
                  isTop
                    ? 'bg-blue-600 text-white shadow-lg ring-2 ring-blue-400/50 scale-105'
                    : 'bg-slate-800 text-slate-200 border border-slate-700'
                }`}
              >
                {isTop && (
                  <span className="absolute -top-3 text-[9px] font-sans font-bold text-blue-400 tracking-wider uppercase">
                    TOP
                  </span>
                )}
                <span>{item}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
