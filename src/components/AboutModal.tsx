import React from 'react';
import { X, Sparkles, BookOpen, Download, Cpu, Network, CheckCircle2 } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm select-none">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/90 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center font-mono font-bold text-white text-sm shadow">
              AV
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                About AutomataViz
              </h2>
              <p className="text-xs text-slate-400">
                Interactive Formal Languages & Automata Theory Suite
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs text-slate-300 overflow-y-auto max-h-[70vh]">
          <p className="leading-relaxed">
            <strong className="text-white font-semibold">AutomataViz</strong> is a high-performance, strictly client-side educational application engineered for computer science students, educators, and theoretical computing researchers.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center space-x-1.5 font-semibold text-blue-400 mb-1">
                <Network className="w-4 h-4" />
                <span>Textbook Diagrams</span>
              </div>
              <p className="text-slate-400 leading-normal">
                Academic-grade layout using Cytoscape.js and Dagre. Merged parallel transitions, start arrows, and double circles.
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center space-x-1.5 font-semibold text-emerald-400 mb-1">
                <Download className="w-4 h-4" />
                <span>Vector & 300 DPI Export</span>
              </div>
              <p className="text-slate-400 leading-normal">
                One-click export to standalone vector SVG or high-res 300 DPI PNG with white or transparent background for coursework reports and LaTeX slides.
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center space-x-1.5 font-semibold text-indigo-400 mb-1">
                <Cpu className="w-4 h-4" />
                <span>DFA-Style L/R TM</span>
              </div>
              <p className="text-slate-400 leading-normal">
                Features Turing Machines with directional move nodes (L/R) and EYR / ENR terminals that trigger the 'E' erase sequence upon halting.
              </p>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center space-x-1.5 font-semibold text-purple-400 mb-1">
                <BookOpen className="w-4 h-4" />
                <span>PDA & Grammar Engines</span>
              </div>
              <p className="text-slate-400 leading-normal">
                Live PDA stack visualizer with Final State vs Empty Stack toggle, CFG Parse Trees, and 1-click Regular Grammar to NFA conversion.
              </p>
            </div>
          </div>

          <div className="p-3 bg-blue-950/30 border border-blue-800/40 rounded-lg text-blue-200">
            <span className="font-semibold block mb-0.5">Zero Backend / 100% Client-Side:</span>
            All parsing, graph layout, and multi-step automata executions run natively inside your browser. No data leaves your computer.
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-800/70 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] font-mono text-slate-500">
            AutomataViz • Coursework & Presentation Grade
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
