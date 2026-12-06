import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, Code2, Workflow } from 'lucide-react';
import { FormalModelType, Preset, GraphPayload, SimulationStep } from './types';

// Feature parsers and simulators
import { parseDFA } from './features/dfa/parser';
import { simulateDFA } from './features/dfa/simulator';
import { dfaPresets } from './features/dfa/presets';
import { dfaCheatSheet } from './features/dfa/cheatsheet';

import { parseNFA } from './features/nfa/parser';
import { simulateNFA } from './features/nfa/simulator';
import { nfaPresets } from './features/nfa/presets';
import { nfaCheatSheet } from './features/nfa/cheatsheet';

import { parsePDA } from './features/pda/parser';
import { simulatePDA } from './features/pda/simulator';
import { pdaPresets } from './features/pda/presets';
import { pdaCheatSheet } from './features/pda/cheatsheet';

import { parseTM } from './features/tm/parser';
import { simulateTM } from './features/tm/simulator';
import { tmPresets } from './features/tm/presets';
import { tmCheatSheet } from './features/tm/cheatsheet';

import { parseCFG } from './features/cfg/parser';
import { parseStringWithCFG, simulateCFG } from './features/cfg/simulator';
import { cfgPresets } from './features/cfg/presets';
import { cfgCheatSheet } from './features/cfg/cheatsheet';

import { parseRG } from './features/rg/parser';
import { convertRGToAutomaton } from './features/rg/converter';
import { rgPresets } from './features/rg/presets';
import { rgCheatSheet } from './features/rg/cheatsheet';

// Expression compilers (auto-generation pipeline)
import { compileRegexToNFA } from './utils/regex/thompson';
import { compileRegexToDFA } from './utils/regex/dfaMinimizer';
import { compilePatternToTM } from './features/tm/compiler';
import { compileExpressionToRG } from './features/rg/compiler';
import { compilePatternToPDA } from './features/pda/compiler';
import {
  looksLikeSetBuilder,
  parseSetBuilder,
  compileSetBuilderToModel,
} from './utils/setBuilderParser';

// UI Components
import Navbar from './components/Navbar';
import SplitPane from './components/SplitPane';
import CodeEditor from './components/Editor/CodeEditor';
import CheatSheetModal from './components/Editor/CheatSheetModal';
import AboutModal from './components/AboutModal';
import DiagramCanvas from './components/Canvas/DiagramCanvas';
import SimulatorBar from './components/Simulator/SimulatorBar';

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Compile an expression string into formal rules code for the given model.
 *  Returns null if compilation fails or expression is empty. */
function compileExpression(
  modelType: FormalModelType,
  expr: string,
): { code: string; defaultInput: string } | null {
  const e = expr.trim();
  if (!e) return null;

  try {
    switch (modelType) {
      case 'dfa': {
        const result = compileRegexToDFA(e, true);
        return { code: result.code, defaultInput: e.includes('bbb') ? 'bbba' : e.includes('01') ? '01' : 'a' };
      }
      case 'nfa': {
        const result = compileRegexToNFA(e);
        return { code: result.code, defaultInput: e.includes('abb') ? 'aabb' : e.includes('bbb') ? 'bbba' : 'a' };
      }
      case 'tm': {
        return compilePatternToTM(e);
      }
      case 'rg': {
        return compileExpressionToRG(e);
      }
      case 'pda': {
        return compilePatternToPDA(e);
      }
      case 'cfg': {
        // For CFG, expression IS the grammar rules — just pass through
        return { code: e, defaultInput: e.includes('(') ? '(())' : e.includes('b') ? 'aabb' : 'a' };
      }
    }
  } catch {
    return null;
  }
}

/** Extract the expression from a preset (use preset.expression if present, else empty) */
function getPresetExpression(preset: Preset): string {
  return (preset as any).expression ?? '';
}

// ── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [currentModel, setCurrentModel] = useState<FormalModelType>('dfa');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<'editor' | 'diagram'>('editor');
  const [showMobileSim, setShowMobileSim] = useState<boolean>(true);

  // Per-model code state initialized with presets
  const [codes, setCodes] = useState<Record<FormalModelType, string>>({
    dfa: dfaPresets[0].code,
    nfa: nfaPresets[0].code,
    pda: pdaPresets[0].code,
    tm: tmPresets[0].code,
    cfg: cfgPresets[0].code,
    rg: rgPresets[0].code,
  });

  // Per-model selected preset IDs
  const [selectedPresetIds, setSelectedPresetIds] = useState<Record<FormalModelType, string>>({
    dfa: dfaPresets[0].id,
    nfa: nfaPresets[0].id,
    pda: pdaPresets[0].id,
    tm: tmPresets[0].id,
    cfg: cfgPresets[0].id,
    rg: rgPresets[0].id,
  });

  // Per-model test input strings
  const [inputStrings, setInputStrings] = useState<Record<FormalModelType, string>>({
    dfa: dfaPresets[0].defaultInput,
    nfa: nfaPresets[0].defaultInput,
    pda: pdaPresets[0].defaultInput,
    tm: tmPresets[0].defaultInput,
    cfg: cfgPresets[0].defaultInput,
    rg: rgPresets[0].defaultInput,
  });

  // Per-model expression strings (the high-level input bar)
  const [expressions, setExpressions] = useState<Record<FormalModelType, string>>({
    dfa: getPresetExpression(dfaPresets[0]),
    nfa: getPresetExpression(nfaPresets[0]),
    pda: getPresetExpression(pdaPresets[0]),
    tm: getPresetExpression(tmPresets[0]),
    cfg: getPresetExpression(cfgPresets[0]),
    rg: getPresetExpression(rgPresets[0]),
  });

  // Compilation loading indicator per model
  const [isCompiling, setIsCompiling] = useState<Record<FormalModelType, boolean>>({
    dfa: false, nfa: false, pda: false, tm: false, cfg: false, rg: false,
  });

  // Expression-level errors / info (e.g. non-regular set-builder on DFA/NFA)
  const [expressionErrors, setExpressionErrors] = useState<Record<FormalModelType, string | null>>({
    dfa: null, nfa: null, pda: null, tm: null, cfg: null, rg: null,
  });
  const [expressionInfos, setExpressionInfos] = useState<Record<FormalModelType, string | null>>({
    dfa: null, nfa: null, pda: null, tm: null, cfg: null, rg: null,
  });

  // Simulation step indices
  const [stepIndex, setStepIndex] = useState<number>(0);

  // Model-specific toggles
  const [pdaAcceptanceMode, setPdaAcceptanceMode] = useState<'final_state' | 'empty_stack'>('final_state');
  const [cfgViewMode, setCfgViewMode] = useState<'tree' | 'dependency'>('tree');

  // Convert notification message
  const [conversionToast, setConversionToast] = useState<string | null>(null);

  // Debounce timer ref for expression auto-compile
  const compileTimerRef = useRef<any>(null);

  // ── Event handlers ──

  const handleInputChange = (newInput: string) => {
    setInputStrings(prev => ({ ...prev, [currentModel]: newInput }));
    setStepIndex(0);
  };

  const handleCodeChange = (newCode: string) => {
    setCodes(prev => ({ ...prev, [currentModel]: newCode }));
    setStepIndex(0);
  };

  const handleSelectPreset = (preset: Preset) => {
    setSelectedPresetIds(prev => ({ ...prev, [currentModel]: preset.id }));
    setCodes(prev => ({ ...prev, [currentModel]: preset.code }));
    setInputStrings(prev => ({ ...prev, [currentModel]: preset.defaultInput }));
    // Also load expression if preset has one
    const expr = getPresetExpression(preset);
    setExpressions(prev => ({ ...prev, [currentModel]: expr }));
    setExpressionErrors(prev => ({ ...prev, [currentModel]: null }));
    setExpressionInfos(prev => ({ ...prev, [currentModel]: null }));
    setStepIndex(0);
  };

  /** Handle expression input change — debounced compile (220ms) */
  const handleExpressionChange = useCallback(
    (expr: string) => {
      const model = currentModel;
      setExpressions(prev => ({ ...prev, [model]: expr }));

      // Clear any pending compile
      if (compileTimerRef.current) clearTimeout(compileTimerRef.current);

      if (!expr.trim()) {
        setExpressionErrors(prev => ({ ...prev, [model]: null }));
        setExpressionInfos(prev => ({ ...prev, [model]: null }));
        return;
      }

      // Show compiling indicator
      setIsCompiling(prev => ({ ...prev, [model]: true }));

      compileTimerRef.current = setTimeout(async () => {
        try {
          if (looksLikeSetBuilder(expr)) {
            const parsed = await parseSetBuilder(expr);
            const sbResult = compileSetBuilderToModel(model, parsed);
            if (sbResult.error) {
              setExpressionErrors(prev => ({ ...prev, [model]: sbResult.error! }));
              setExpressionInfos(prev => ({ ...prev, [model]: null }));
            } else if (sbResult.code) {
              setCodes(prev => ({ ...prev, [model]: sbResult.code! }));
              setInputStrings(prev => ({
                ...prev,
                [model]: sbResult.defaultInput || prev[model],
              }));
              setSelectedPresetIds(prev => ({ ...prev, [model]: 'expr_compiled' }));
              setExpressionErrors(prev => ({ ...prev, [model]: null }));
              setExpressionInfos(prev => ({ ...prev, [model]: sbResult.info || null }));
            }
          } else {
            const result = compileExpression(model, expr);
            if (result) {
              setCodes(prev => ({ ...prev, [model]: result.code }));
              setInputStrings(prev => ({
                ...prev,
                [model]: prev[model] || result.defaultInput,
              }));
              setSelectedPresetIds(prev => ({ ...prev, [model]: 'expr_compiled' }));
              setExpressionErrors(prev => ({ ...prev, [model]: null }));
              setExpressionInfos(prev => ({ ...prev, [model]: null }));
            }
          }
        } catch {
          // Compilation error — keep old code, don't crash
        } finally {
          setIsCompiling(prev => ({ ...prev, [model]: false }));
          setStepIndex(0);
        }
      }, 220);
    },
    [currentModel],
  );

  // Clear compile timer on unmount
  useEffect(() => () => {
    if (compileTimerRef.current) clearTimeout(compileTimerRef.current);
  }, []);

  // Reset step index when model changes
  useEffect(() => {
    setStepIndex(0);
  }, [currentModel]);

  // ── Derived state ──

  const { currentPresets, currentCheatSheet } = useMemo(() => {
    switch (currentModel) {
      case 'dfa': return { currentPresets: dfaPresets, currentCheatSheet: dfaCheatSheet };
      case 'nfa': return { currentPresets: nfaPresets, currentCheatSheet: nfaCheatSheet };
      case 'pda': return { currentPresets: pdaPresets, currentCheatSheet: pdaCheatSheet };
      case 'tm':  return { currentPresets: tmPresets, currentCheatSheet: tmCheatSheet };
      case 'cfg': return { currentPresets: cfgPresets, currentCheatSheet: cfgCheatSheet };
      case 'rg':  return { currentPresets: rgPresets, currentCheatSheet: rgCheatSheet };
    }
  }, [currentModel]);

  const currentCode = codes[currentModel];
  const currentInput = inputStrings[currentModel];
  const currentExpression = expressions[currentModel];

  const parsedModel = useMemo(() => {
    switch (currentModel) {
      case 'dfa': return parseDFA(currentCode);
      case 'nfa': return parseNFA(currentCode);
      case 'pda': return parsePDA(currentCode);
      case 'tm':  return parseTM(currentCode);
      case 'cfg': return parseCFG(currentCode);
      case 'rg':  return parseRG(currentCode);
    }
  }, [currentModel, currentCode]);

  const { simulationSteps, canvasGraph, cfgDerivationSteps } = useMemo(() => {
    let steps: SimulationStep[] = [];
    let graph: GraphPayload = { nodes: [], edges: [] };
    let derivSteps: string[] = [];

    switch (currentModel) {
      case 'dfa': {
        const dfaData = parsedModel.data as any;
        steps = simulateDFA(dfaData, currentInput);
        graph = (parsedModel as any).graph;
        break;
      }
      case 'nfa': {
        const nfaData = parsedModel.data as any;
        steps = simulateNFA(nfaData, currentInput);
        graph = (parsedModel as any).graph;
        break;
      }
      case 'pda': {
        const pdaData = parsedModel.data as any;
        steps = simulatePDA(pdaData, currentInput, { acceptanceMode: pdaAcceptanceMode });
        graph = (parsedModel as any).graph;
        break;
      }
      case 'tm': {
        const tmData = parsedModel.data as any;
        steps = simulateTM(tmData, currentInput);
        graph = (parsedModel as any).graph;
        break;
      }
      case 'cfg': {
        const cfgData = parsedModel.data as any;
        const parseResult = parseStringWithCFG(cfgData, currentInput);
        derivSteps = parseResult.derivationSteps;

        steps = [{
          stepIndex: 0,
          activeStates: [cfgData.startVariable],
          remainingInput: currentInput,
          consumedInput: '',
          status: parseResult.accepted ? 'accepted' : 'rejected',
          message: parseResult.message,
        }];

        if (cfgViewMode === 'tree' && parseResult.graph && parseResult.accepted) {
          graph = parseResult.graph;
        } else {
          graph = (parsedModel as any).dependencyGraph;
        }
        break;
      }
      case 'rg': {
        const rgData = parsedModel.data as any;
        graph = (parsedModel as any).dependencyGraph;
        steps = [{
          stepIndex: 0,
          activeStates: [rgData.startVariable],
          remainingInput: currentInput,
          consumedInput: '',
          status: rgData.grammarType === 'mixed-invalid' ? 'rejected' : 'running',
          message: `Detected grammar type: ${rgData.grammarType.toUpperCase()}. Use 'Convert to NFA/DFA' to synthesize the automaton!`,
        }];
        break;
      }
    }

    return { simulationSteps: steps, canvasGraph: graph, cfgDerivationSteps: derivSteps };
  }, [currentModel, parsedModel, currentInput, pdaAcceptanceMode, cfgViewMode]);

  const safeStepIndex = Math.min(stepIndex, Math.max(0, simulationSteps.length - 1));
  const activeStep = simulationSteps[safeStepIndex] || simulationSteps[0];

  // 1-Click Convert to NFA/DFA from Regular Grammar
  const handleConvertToAutomaton = () => {
    if (currentModel !== 'rg') return;
    const rgData = (parsedModel as any).data;
    const converted = convertRGToAutomaton(rgData);
    setCodes(prev => ({ ...prev, nfa: converted.code }));
    setSelectedPresetIds(prev => ({ ...prev, nfa: 'custom_converted' }));
    setCurrentModel('nfa');
    setStepIndex(0);
    setConversionToast(converted.summary);
    setTimeout(() => setConversionToast(null), 5000);
  };

  const sampleInputs = useMemo(() => {
    return currentPresets.map(p => p.defaultInput).filter(Boolean);
  }, [currentPresets]);

  // ── Render ──

  const editorElement = (
    <CodeEditor
      code={currentCode}
      onChange={handleCodeChange}
      errors={parsedModel.data.errors}
      presets={currentPresets}
      currentPresetId={selectedPresetIds[currentModel]}
      onSelectPreset={handleSelectPreset}
      onOpenCheatSheet={() => setIsCheatSheetOpen(true)}
      modelType={currentModel}
      isRightLinear={currentModel === 'rg' ? (parsedModel.data as any).grammarType === 'right-linear' : undefined}
      onConvertToAutomaton={currentModel === 'rg' ? handleConvertToAutomaton : undefined}
      expression={currentExpression}
      onExpressionChange={handleExpressionChange}
      isCompiling={isCompiling[currentModel]}
      expressionError={expressionErrors[currentModel]}
      expressionInfo={expressionInfos[currentModel]}
    />
  );

  const diagramElement = (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Diagram Canvas */}
      <div className="flex-1 relative overflow-hidden min-h-0">
        <DiagramCanvas
          graph={canvasGraph}
          activeStates={activeStep?.activeStates || []}
          lastTraversedEdgeId={activeStep?.lastTraversedEdgeId}
          isDark={isDark}
          modelType={currentModel}
        />
      </div>

      {/* Mobile Tap Toggle for Bottom Simulator Panel */}
      <div className="md:hidden shrink-0 flex items-center justify-between px-3 py-1.5 bg-slate-900 border-t border-slate-800">
        <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400 truncate">
          <span className="uppercase font-semibold text-slate-300">Simulator</span>
          {activeStep && (
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                activeStep.status === 'accepted'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                  : activeStep.status === 'rejected'
                    ? 'bg-rose-950 text-rose-300 border border-rose-700/60'
                    : activeStep.status === 'halted'
                      ? 'bg-teal-950 text-teal-300 border border-teal-700/60'
                      : 'bg-blue-950 text-blue-300 border border-blue-700/60'
              }`}
            >
              {activeStep.status}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowMobileSim(v => !v)}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 border border-slate-700 transition"
        >
          {showMobileSim ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Sim</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show Sim</span>
            </>
          )}
        </button>
      </div>

      {/* Step-by-Step Simulator Bar (always visible on desktop; tap-toggled on mobile) */}
      <div className={`${showMobileSim ? 'block' : 'hidden'} md:block shrink-0`}>
        <SimulatorBar
          inputString={currentInput}
          onInputChange={handleInputChange}
          steps={simulationSteps}
          currentStepIndex={safeStepIndex}
          onStepChange={setStepIndex}
          modelType={currentModel}
          pdaAcceptanceMode={pdaAcceptanceMode}
          onTogglePdaAcceptanceMode={setPdaAcceptanceMode}
          cfgViewMode={cfgViewMode}
          onToggleCfgViewMode={setCfgViewMode}
          cfgDerivationSteps={cfgDerivationSteps}
          sampleInputs={sampleInputs}
        />
      </div>
    </div>
  );

  return (
    <div className={`h-dvh w-screen flex flex-col ${isDark ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-100 text-slate-900'} overflow-hidden select-none`}>
      {/* Top Navbar */}
      <Navbar
        currentModel={currentModel}
        onSelectModel={m => {
          setCurrentModel(m);
          setStepIndex(0);
        }}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      {/* Conversion Banner Toast */}
      {conversionToast && (
        <div className="bg-emerald-950/90 border-b border-emerald-600 px-4 py-2 flex items-center justify-between text-xs text-emerald-200 z-40">
          <div className="flex items-center space-x-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-semibold">{conversionToast}</span>
          </div>
          <button
            onClick={() => setConversionToast(null)}
            className="text-emerald-400 hover:text-white text-xs px-2 py-0.5 rounded bg-emerald-900/60"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Workspace: Desktop SplitPane / Mobile Tabbed View */}
      <main className="flex-1 w-full h-full overflow-hidden min-h-0">
        {/* Desktop (>= md) */}
        <div className="hidden md:flex w-full h-full">
          <SplitPane
            defaultLeftWidth={38}
            left={editorElement}
            right={diagramElement}
          />
        </div>

        {/* Mobile (< md) */}
        <div className="flex md:hidden flex-col w-full h-full overflow-hidden">
          <div className={`flex-1 w-full overflow-hidden min-h-0 ${mobileTab === 'editor' ? 'flex flex-col' : 'hidden'}`}>
            {editorElement}
          </div>
          <div className={`flex-1 w-full overflow-hidden min-h-0 ${mobileTab === 'diagram' ? 'flex flex-col' : 'hidden'}`}>
            {diagramElement}
          </div>

          {/* Mobile Bottom Switcher */}
          <nav className="shrink-0 flex items-center bg-slate-950 border-t border-slate-800 px-2 py-1.5 gap-2 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
            <button
              onClick={() => setMobileTab('editor')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-semibold transition ${
                mobileTab === 'editor'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-900'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Editor & Templates</span>
            </button>
            <button
              onClick={() => setMobileTab('diagram')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-semibold transition ${
                mobileTab === 'diagram'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-900'
              }`}
            >
              <Workflow className="w-4 h-4" />
              <span>Diagram & Sim</span>
            </button>
          </nav>
        </div>
      </main>

      {/* Syntax Cheat Sheet Modal */}
      <CheatSheetModal
        isOpen={isCheatSheetOpen}
        onClose={() => setIsCheatSheetOpen(false)}
        cheatSheet={currentCheatSheet}
      />

      {/* About Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
