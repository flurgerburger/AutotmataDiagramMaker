import React from 'react';
import { ArrowLeftRight, Sparkles } from 'lucide-react';

interface TapeVisualizerProps {
  tape: { cells: string[]; head: number };
  direction: 'L' | 'R' | null;
  isErased?: boolean;
}

export default function TapeVisualizer({
  tape,
  direction,
  isErased,
}: TapeVisualizerProps) {
  const { cells, head } = tape;

  // Window to display around head position
  const windowRadius = 7;
  const startIdx = Math.max(0, head - windowRadius);
  const endIdx = Math.min(cells.length, head + windowRadius + 1);
  const visibleCells = cells.slice(startIdx, endIdx);

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-lg p-2.5 shadow-md">
      {/* Header with TM info */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300">
          <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-400" />
          <span>TM Infinite Tape</span>
          {direction && (
            <span
              className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                direction === 'L'
                  ? 'bg-sky-950/80 text-sky-300 border-sky-700'
                  : 'bg-indigo-950/80 text-indigo-300 border-indigo-700'
              }`}
            >
              Head Move: {direction === 'L' ? '← Left' : 'Right →'}
            </span>
          )}
        </div>

        {isErased && (
          <span className="flex items-center space-x-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-600 animate-pulse">
            <Sparkles className="w-3 h-3" />
            <span>Operation 'E' Executed: Tape Erased Clean</span>
          </span>
        )}
      </div>

      {/* Tape Ribbon */}
      <div className="flex items-center justify-center space-x-1 overflow-x-auto py-2 bg-slate-950/80 rounded-md border border-slate-800/80">
        <span className="text-slate-600 font-mono text-xs px-1">...</span>

        {visibleCells.map((val, i) => {
          const actualIdx = startIdx + i;
          const isHead = actualIdx === head;

          return (
            <div key={actualIdx} className="flex flex-col items-center">
              {/* Head Pointer Indicator */}
              <div
                className={`text-[10px] h-3 font-bold transition-all ${
                  isHead ? 'text-blue-400 font-extrabold translate-y-0' : 'opacity-0'
                }`}
              >
                ▼
              </div>

              {/* Tape Cell */}
              <div
                className={`w-9 h-9 flex items-center justify-center font-mono text-xs font-bold rounded border transition-all ${
                  isHead
                    ? 'bg-blue-600 text-white border-blue-400 shadow-md ring-2 ring-blue-500/40 scale-105'
                    : isErased
                    ? 'bg-slate-900 text-slate-500 border-slate-800'
                    : 'bg-slate-850 bg-slate-800/90 text-slate-200 border-slate-700'
                }`}
              >
                {val === '_' ? '␣' : val}
              </div>

              {/* Tape Index */}
              <div className="text-[9px] font-mono text-slate-500 mt-1">
                {actualIdx}
              </div>
            </div>
          );
        })}

        <span className="text-slate-600 font-mono text-xs px-1">...</span>
      </div>
    </div>
  );
}
