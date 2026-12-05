import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Layers,
  Sparkles,
  GitGraph,
  Network,
} from 'lucide-react';
import { FormalModelType, SimulationStep } from '../../types';
import StackVisualizer from './StackVisualizer';
import TapeVisualizer from './TapeVisualizer';

interface SimulatorBarProps {
  inputString: string;
  onInputChange: (val: string) => void;
  steps: SimulationStep[];
  currentStepIndex: number;
  onStepChange: (idx: number) => void;
  modelType: FormalModelType;
  // PDA specific
  pdaAcceptanceMode?: 'final_state' | 'empty_stack';
  onTogglePdaAcceptanceMode?: (mode: 'final_state' | 'empty_stack') => void;
  // CFG specific
  cfgViewMode?: 'tree' | 'dependency';
  onToggleCfgViewMode?: (mode: 'tree' | 'dependency') => void;
  cfgDerivationSteps?: string[];
  // Quick test string suggestions
  sampleInputs?: string[];
}

export default function SimulatorBar({
  inputString,
  onInputChange,
  steps,
  currentStepIndex,
  onStepChange,
  modelType,
  pdaAcceptanceMode = 'final_state',
  onTogglePdaAcceptanceMode,
  cfgViewMode = 'tree',
  onToggleCfgViewMode,
  cfgDerivationSteps = [],
  sampleInputs = [],
}: SimulatorBarProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1000); // ms per step

  const currentStep = steps[currentStepIndex] || steps[0] || {
    stepIndex: 0,
    activeStates: [],
    remainingInput: inputString,
    consumedInput: '',
    status: 'running',
    message: 'Ready to simulate.',
  };

  const isAccepted = currentStep.status === 'accepted';
  const isRejected = currentStep.status === 'rejected';
  const isHalted = currentStep.status === 'halted';

  // Confetti celebration when string is accepted!
  useEffect(() => {
    if (isAccepted) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.85 },
      });
    }
  }, [isAccepted]);

  // Auto-play timer
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      if (currentStepIndex < steps.length - 1) {
        timer = setTimeout(() => {
          onStepChange(currentStepIndex + 1);
        }, playbackSpeed);
      } else {
        setIsPlaying(false);
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isPlaying, currentStepIndex, steps.length, playbackSpeed, onStepChange]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentStepIndex >= steps.length - 1) {
        onStepChange(0);
      }
      setIsPlaying(true);
    }
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    if (currentStepIndex < steps.length - 1) {
      onStepChange(currentStepIndex + 1);
    }
  };

  const handleStepBackward = () => {
    setIsPlaying(false);
    if (currentStepIndex > 0) {
      onStepChange(currentStepIndex - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    onStepChange(0);
  };

  return (
    <div className="flex flex-col bg-slate-900 border-t border-slate-800 p-2.5 sm:p-3 select-none">
      {/* Upper Control Bar: Input String + Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        {/* Left: Input string field */}
        <div className="flex items-center space-x-2 flex-1 min-w-[200px]">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Input:
          </span>
          <div className="relative flex-1">
            <input
              type="text"
              value={inputString}
              onChange={e => {
                setIsPlaying(false);
                onInputChange(e.target.value);
              }}
              placeholder="e.g. 0101 or aabb"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Quick preset buttons */}
          {sampleInputs.length > 0 && (
            <div className="hidden sm:flex items-center space-x-1">
              {sampleInputs.slice(0, 3).map((sample, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setIsPlaying(false);
                    onInputChange(sample);
                  }}
                  className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition"
                  title={`Test sample input "${sample}"`}
                >
                  "{sample || 'ε'}"
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center / Right: Step Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Step Back */}
          <button
            onClick={handleStepBackward}
            disabled={currentStepIndex === 0}
            title="Step Backward"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 rounded-lg border border-slate-700 transition"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause */}
          <button
            onClick={handlePlayPause}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition shadow-sm ${
              isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-blue-600 hover:bg-blue-500'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{currentStepIndex >= steps.length - 1 ? 'Replay' : 'Run'}</span>
              </>
            )}
          </button>

          {/* Step Forward */}
          <button
            onClick={handleStepForward}
            disabled={currentStepIndex >= steps.length - 1}
            title="Step Forward"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 rounded-lg border border-slate-700 transition"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Reset */}
          <button
            onClick={handleReset}
            title="Reset Simulation"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Speed Selector */}
          <div className="flex items-center space-x-1 bg-slate-950 px-1 py-0.5 rounded-lg border border-slate-800 text-[11px] font-mono">
            <span className="text-slate-500 px-1">Speed:</span>
            {[
              { label: '0.5x', ms: 1400 },
              { label: '1x', ms: 800 },
              { label: '2x', ms: 400 },
            ].map(s => (
              <button
                key={s.label}
                onClick={() => setPlaybackSpeed(s.ms)}
                className={`px-1.5 py-0.5 rounded transition ${
                  playbackSpeed === s.ms ? 'bg-slate-800 text-blue-400 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* CFG View Mode Toggle */}
          {modelType === 'cfg' && onToggleCfgViewMode && (
            <div className="flex items-center space-x-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => onToggleCfgViewMode('tree')}
                className={`flex items-center space-x-1 px-2 py-1 rounded transition ${
                  cfgViewMode === 'tree' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <GitGraph className="w-3.5 h-3.5" />
                <span>Parse Tree</span>
              </button>
              <button
                onClick={() => onToggleCfgViewMode('dependency')}
                className={`flex items-center space-x-1 px-2 py-1 rounded transition ${
                  cfgViewMode === 'dependency' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Variables</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Live State & Feedback Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2">
        {/* Step Index & Status Badge */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono font-semibold text-slate-400">
            Step {currentStepIndex} of {Math.max(0, steps.length - 1)}
          </span>

          {/* Status Badge */}
          {isAccepted ? (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-950 border border-emerald-500/80 text-emerald-300 animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>ACCEPTED</span>
            </span>
          ) : isRejected ? (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-bold bg-rose-950 border border-rose-500/80 text-rose-300">
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>REJECTED</span>
            </span>
          ) : isHalted ? (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-bold bg-amber-950 border border-amber-500/80 text-amber-300">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>HALTED</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded text-xs font-semibold bg-blue-950 border border-blue-500/80 text-blue-300">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              <span>RUNNING</span>
            </span>
          )}

          {/* Active States Pill */}
          {currentStep.activeStates.length > 0 && (
            <div className="flex items-center space-x-1 ml-2 text-xs font-mono">
              <span className="text-slate-400">Active:</span>
              <span className="bg-blue-900/60 text-blue-200 border border-blue-700/60 px-2 py-0.5 rounded font-bold">
                {currentStep.activeStates.join(', ')}
              </span>
            </div>
          )}
        </div>

        {/* Remaining / Consumed input string viewer */}
        <div className="flex items-center space-x-1 text-xs font-mono">
          <span className="text-slate-500">Processed:</span>
          <span className="text-slate-400 line-through decoration-slate-600">
            "{currentStep.consumedInput || ''}"
          </span>
          <span className="text-slate-500 mx-1">|</span>
          <span className="text-slate-400">Remaining:</span>
          <span className="text-amber-400 font-bold bg-amber-950/40 px-1 rounded border border-amber-800/40">
            "{currentStep.remainingInput || ''}"
          </span>
        </div>
      </div>

      {/* Step Message Explanation */}
      <div className="mt-1.5 px-2 text-xs font-mono text-slate-300 leading-relaxed">
        {currentStep.message}
      </div>

      {/* Model-Specific Live Visualizers */}
      {modelType === 'pda' && currentStep.stack && (
        <div className="mt-2.5">
          <StackVisualizer
            stack={currentStep.stack}
            acceptanceMode={pdaAcceptanceMode}
            onToggleAcceptanceMode={onTogglePdaAcceptanceMode || (() => {})}
          />
        </div>
      )}

      {modelType === 'tm' && currentStep.tape && (
        <div className="mt-2.5">
          <TapeVisualizer
            tape={currentStep.tape}
            direction={currentStep.tmDirection || null}
            isErased={currentStep.isErased}
          />
        </div>
      )}
    </div>
  );
}
