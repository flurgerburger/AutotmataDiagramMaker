import React, { useMemo, useRef, useState } from 'react';
import { FormalModelType, Preset, ValidationError } from '../../types';
import { formatPDAAsTuples, syncTuplesIntoPDACode } from '../../features/pda/parser';
import {
  BookOpen,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  FileCode,
  ChevronDown,
  ChevronRight,
  Zap,
  ArrowRight,
} from 'lucide-react';

interface CodeEditorProps {
  code: string;
  onChange: (newCode: string) => void;
  errors: ValidationError[];
  presets: Preset[];
  currentPresetId: string;
  onSelectPreset: (preset: Preset) => void;
  onOpenCheatSheet: () => void;
  modelType: FormalModelType;
  isRightLinear?: boolean;
  onConvertToAutomaton?: () => void;
  // Expression-to-diagram props
  expression: string;
  onExpressionChange: (expr: string) => void;
  isCompiling?: boolean;
  expressionError?: string | null;
  expressionInfo?: string | null;
}

interface SetBuilderTemplate {
  label: string;
  expr: string;
}

function getSetBuilderTemplates(modelType: FormalModelType): SetBuilderTemplate[] {
  const regularTemplates: SetBuilderTemplate[] = [
    {
      label: '¬ ends in abb',
      expr: 'L = ( w e {a,b}* | such that w does not end in abb )',
    },
    {
      label: 'starts with ab',
      expr: 'L = { w ∈ {a,b}* | w starts with ab }',
    },
    {
      label: '¬ contains bb',
      expr: 'L = { w ∈ {a,b}* | w does not contain bb }',
    },
    {
      label: 'even # of a',
      expr: 'L = { w ∈ {a,b}* | w has even number of a }',
    },
  ];

  const nonRegularTemplates: SetBuilderTemplate[] = [
    {
      label: 'aⁿbⁿ (n ≥ 0)',
      expr: 'L = ( a^n b^n | n >= 0)',
    },
    {
      label: 'w = wᴿ (palindrome)',
      expr: 'L = { w ∈ {a,b}* | w = w^R }',
    },
    {
      label: '|w|ₐ = |w|_b',
      expr: 'L = { w ∈ {a,b}* | |w|_a = |w|_b }',
    },
  ];

  if (modelType === 'dfa' || modelType === 'nfa' || modelType === 'rg') {
    return regularTemplates;
  }
  return [...nonRegularTemplates, regularTemplates[0]];
}

/** Syntax helper chips per model type */
function getChips(modelType: FormalModelType) {
  switch (modelType) {
    case 'dfa':
      return ['+', '*', '?', '()', 'ε', 'bbb(a+b)*', 'a^n b^n'];
    case 'nfa':
      return ['+', '*', '?', '()', 'ε', 'e', '(a+b)*abb'];
    case 'tm':
      return ['+', '*', '?', '#', 'ε', 'a^n b^n', '#bbb(a+b)*#'];
    case 'rg':
      return ['+', '*', '?', 'e', '(0+1)*', 'S->aaA', 'A->e'];
    case 'cfg':
      return ['e', 'S->aAb', 'S->ab', 'S->e', 'S->(S)S'];
    case 'pda':
      return ['a^n b^n', 'w c w^R', 'S -> (S)S | eps', 'ε'];
  }
}

/** Placeholder text per model */
function getPlaceholder(modelType: FormalModelType) {
  switch (modelType) {
    case 'dfa': return 'e.g.  bbb(a+b)*  or  (0+1)*01  or  (a+b)*abb';
    case 'nfa': return 'e.g.  (a+b)*abb  or  b*a(a+b)*  or  (0+1)*1(0+1)';
    case 'tm':  return 'e.g.  bbb(a+b)*  or  a^n b^n  or  #(a+b)*abb#';
    case 'rg':  return 'e.g.  bbb(a+b)*  or  (0+1)*01  — or write one rule per line (S->aaA)';
    case 'cfg': return 'e.g.  S->aAb and S->ab  (one production per line)';
    case 'pda': return 'e.g.  a^n b^n  or  w c w^R  or  S -> aSb | ε';
  }
}

/** Badge label per model */
function getModelLabel(modelType: FormalModelType) {
  switch (modelType) {
    case 'dfa': return 'Regex → Minimized DFA';
    case 'nfa': return 'Regex → NFA (Thompson\'s)';
    case 'tm':  return 'Pattern → TM Diagram';
    case 'rg':  return 'Regex → Right-Linear Grammar';
    case 'cfg': return 'CFG Rules → Parse Tree';
    case 'pda': return 'CFG / Pattern → PDA';
  }
}

export default function CodeEditor({
  code,
  onChange,
  errors,
  presets,
  currentPresetId,
  onSelectPreset,
  onOpenCheatSheet,
  modelType,
  isRightLinear,
  onConvertToAutomaton,
  expression,
  onExpressionChange,
  isCompiling,
  expressionError,
  expressionInfo,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const exprRef = useRef<HTMLInputElement>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [pdaTupleMode, setPdaTupleMode] = useState(false);
  const isAlwaysOpenGrammar = modelType === 'rg' || modelType === 'cfg';
  const isRulesVisible = isAlwaysOpenGrammar || rulesOpen;

  const pdaTupleText = useMemo(() => {
    if (modelType !== 'pda') return '';
    return formatPDAAsTuples(code);
  }, [modelType, code]);

  const groupedPresets = useMemo(() => {
    const groups: Array<{ category: string | null; items: Preset[] }> = [];
    for (const p of presets) {
      const cat = p.category || null;
      let grp = groups.find(g => g.category === cat);
      if (!grp) {
        grp = { category: cat, items: [] };
        groups.push(grp);
      }
      grp.items.push(p);
    }
    return groups;
  }, [presets]);

  const lines = code.split('\n');
  const lineCount = Math.max(lines.length, 1);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      onChange(newCode);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  /** Insert a chip value into the expression input */
  const insertChip = (chip: string) => {
    const input = exprRef.current;
    if (!input) {
      onExpressionChange(expression + chip);
      return;
    }
    const start = input.selectionStart ?? expression.length;
    const end = input.selectionEnd ?? expression.length;
    const next = expression.substring(0, start) + chip + expression.substring(end);
    onExpressionChange(next);
    setTimeout(() => {
      input.focus();
      input.selectionStart = input.selectionEnd = start + chip.length;
    }, 0);
  };

  /** Insert into the textarea rules editor */
  const insertSymbol = (sym: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newCode = code.substring(0, start) + sym + code.substring(end);
    onChange(newCode);
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + sym.length;
    }, 0);
  };

  const errorItems = errors.filter(e => e.severity === 'error');
  const warningItems = errors.filter(e => e.severity === 'warning');
  const chips = getChips(modelType);

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 select-none overflow-y-auto md:overflow-hidden">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 bg-slate-800/80 border-b border-slate-700/80 shrink-0">
        <div className="flex items-center space-x-2">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            {modelType.toUpperCase()} · AutomataViz
          </span>
        </div>
        <div className="flex items-center space-x-1.5">
          {/* Preset selector */}
          <select
            value={currentPresetId}
            onChange={e => {
              const found = presets.find(p => p.id === e.target.value);
              if (found) onSelectPreset(found);
            }}
            className="max-w-[165px] sm:max-w-[210px] bg-slate-900 text-[11px] text-slate-300 border border-slate-700 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            {groupedPresets.map(grp =>
              grp.category ? (
                <optgroup key={grp.category} label={grp.category}>
                  {grp.items.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              ) : (
                grp.items.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))
              ),
            )}
          </select>

          {/* Cheat Sheet */}
          <button
            onClick={onOpenCheatSheet}
            title="Open Syntax Cheat Sheet"
            className="flex items-center space-x-1 px-2 py-1 text-[11px] text-slate-300 hover:text-white bg-slate-700/60 hover:bg-slate-700 rounded transition border border-slate-600/50"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Syntax</span>
          </button>

          {/* Convert RG → NFA */}
          {onConvertToAutomaton && (
            <button
              onClick={onConvertToAutomaton}
              title="Convert this Regular Grammar to NFA automaton"
              className="flex items-center space-x-1 px-2 py-1 text-[11px] text-emerald-300 hover:text-white bg-emerald-900/40 hover:bg-emerald-800/60 rounded transition border border-emerald-700/50"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>→ NFA</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Expression / Language Spec Input Bar ── */}
      <div className="px-3 pt-3 pb-2 bg-slate-900/90 border-b border-slate-700/60 shrink-0">
        {/* Label + pipeline badge */}
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center space-x-1.5">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wide">
              Expression Input
            </span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-900/50 text-blue-300 border border-blue-700/40 font-mono">
            {getModelLabel(modelType)}
          </span>
        </div>

        {/* Input + Compile indicator */}
        <div className="relative flex items-center">
          <input
            ref={exprRef}
            type="text"
            value={expression}
            onChange={e => onExpressionChange(e.target.value)}
            placeholder={getPlaceholder(modelType)}
            className="w-full bg-slate-800 text-slate-100 font-mono text-xs rounded-lg px-3 py-2 pr-16 border border-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/50 placeholder-slate-500 select-text"
            spellCheck={false}
          />
          {/* Compile status badge */}
          <div className="absolute right-2 flex items-center">
            {isCompiling ? (
              <span className="text-[10px] text-yellow-400 font-mono flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                <span>compiling</span>
              </span>
            ) : expression.trim() ? (
              <span className="text-[10px] text-emerald-400 font-mono flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>live</span>
              </span>
            ) : null}
          </div>
        </div>

        {/* Syntax helper chips */}
        <div className="flex flex-wrap gap-1 mt-2">
          {chips.map(chip => (
            <button
              key={chip}
              onClick={() => insertChip(chip)}
              className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-700/70 hover:bg-blue-700/60 text-slate-300 hover:text-white border border-slate-600/50 hover:border-blue-500/50 transition"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Set-Builder Templates */}
        <div className="mt-2 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Set-Builder Templates
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {getSetBuilderTemplates(modelType).map(tpl => (
              <button
                key={tpl.label}
                onClick={() => onExpressionChange(tpl.expr)}
                title={tpl.expr}
                className="px-2 py-0.5 text-[10px] font-mono rounded bg-indigo-950/70 hover:bg-indigo-700/60 text-indigo-200 hover:text-white border border-indigo-700/50 hover:border-indigo-400/60 transition"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Expression Error / Info feedback */}
        {expressionError && (
          <div className="mt-2 px-2.5 py-1.5 rounded-md bg-rose-950/70 border border-rose-700/60 text-[11px] text-rose-200 flex items-start space-x-1.5 select-text">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span>{expressionError}</span>
          </div>
        )}
        {!expressionError && expressionInfo && (
          <div className="mt-2 px-2.5 py-1.5 rounded-md bg-emerald-950/60 border border-emerald-700/50 text-[11px] text-emerald-200 flex items-start space-x-1.5 select-text">
            <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{expressionInfo}</span>
          </div>
        )}
      </div>

      {/* ── Collapsible "Generated Transition Rules" (always open for RG & CFG) ── */}
      <div className="shrink-0 border-b border-slate-700/60">
        <div className="w-full flex items-center justify-between px-3 py-2 bg-slate-800/60 hover:bg-slate-800 transition group">
          <button
            onClick={() => { if (!isAlwaysOpenGrammar) setRulesOpen(o => !o); }}
            className={`flex items-center space-x-2 text-left flex-1 ${isAlwaysOpenGrammar ? 'cursor-default' : ''}`}
          >
            {!isAlwaysOpenGrammar && (isRulesVisible
              ? <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200" />
              : <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200" />)}
            <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wide group-hover:text-white">
              {modelType === 'pda' && pdaTupleMode
                ? 'Formal PDA Tuples'
                : isAlwaysOpenGrammar
                  ? 'Production Rules'
                  : 'Generated Transition Rules'}
            </span>
          </button>
          <div className="flex items-center space-x-2 text-[10px] font-mono">
            {modelType === 'pda' && (
              <button
                onClick={e => {
                  e.stopPropagation();
                  setPdaTupleMode(m => !m);
                  if (!rulesOpen) setRulesOpen(true);
                }}
                title="Toggle between Arrow syntax and Formal Tuple syntax ((s,e,a),(s,a))"
                className={`px-1.5 py-0.5 rounded border transition ${
                  pdaTupleMode
                    ? 'bg-indigo-700/70 text-indigo-100 border-indigo-500/70'
                    : 'bg-slate-700/60 text-slate-300 border-slate-600/60 hover:text-white'
                }`}
              >
                {pdaTupleMode ? '((s,e,a),(s,a))' : 'Tuple View'}
              </button>
            )}
            {errorItems.length === 0 && warningItems.length === 0 ? (
              <span className="text-emerald-400 flex items-center space-x-0.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>Valid</span>
              </span>
            ) : (
              <>
                {errorItems.length > 0 && (
                  <span className="text-rose-400 flex items-center space-x-0.5">
                    <AlertCircle className="w-3 h-3" />
                    <span>{errorItems.length}E</span>
                  </span>
                )}
                {warningItems.length > 0 && (
                  <span className="text-amber-400 flex items-center space-x-0.5">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{warningItems.length}W</span>
                  </span>
                )}
              </>
            )}
            <span className="text-slate-500">{lineCount} lines</span>
          </div>
        </div>
      </div>

      {/* ── Collapsed: tiny preview strip ── */}
      {!isRulesVisible && (
        <div
          onClick={() => setRulesOpen(true)}
          className="px-3 py-1.5 bg-slate-950/60 cursor-pointer hover:bg-slate-800/60 transition shrink-0"
        >
          <span className="font-mono text-[10px] text-slate-500 truncate block select-none">
            {code.split('\n').find(l => l.trim() && !l.trim().startsWith('#')) || '(empty)'}
          </span>
        </div>
      )}

      {/* ── Expanded: full editor ── */}
      {isRulesVisible && (
        <>
          {/* Editor body */}
          <div className="relative flex-1 flex overflow-hidden min-h-0">
            {/* Line Numbers */}
            <div
              ref={lineNumbersRef}
              className="w-10 bg-slate-950/80 border-r border-slate-800/80 py-3 text-right pr-2 text-xs font-mono text-slate-600 select-none overflow-hidden shrink-0"
              style={{ lineHeight: '1.5rem' }}
            >
              {Array.from({ length: lineCount }).map((_, i) => {
                const lineNum = i + 1;
                const hasError = errors.some(e => e.line === lineNum && e.severity === 'error');
                const hasWarning = errors.some(e => e.line === lineNum && e.severity === 'warning');
                return (
                  <div
                    key={i}
                    className={`relative flex items-center justify-end h-6 ${
                      hasError ? 'text-rose-500 font-bold' : hasWarning ? 'text-amber-500' : ''
                    }`}
                  >
                    {hasError && <span className="absolute -left-1 w-1.5 h-1.5 rounded-full bg-rose-500" />}
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Code Textarea */}
            {modelType === 'pda' && pdaTupleMode ? (
              <textarea
                value={pdaTupleText}
                onChange={e => onChange(syncTuplesIntoPDACode(code, e.target.value))}
                placeholder={'((q0,a,Z0),(q0,AZ0)),\n((q1,e,Z0),(q2,Z0))'}
                className="flex-1 bg-slate-900 text-indigo-100 font-mono text-xs p-3 focus:outline-none resize-none select-text"
                style={{ lineHeight: '1.5rem' }}
                spellCheck={false}
              />
            ) : (
            <textarea
              ref={textareaRef}
              value={code}
              onChange={e => onChange(e.target.value)}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              className="flex-1 p-3 bg-transparent text-slate-100 font-mono text-xs leading-6 resize-none focus:outline-none focus:ring-0 selection:bg-blue-600/40 select-text"
              placeholder="Generated rules will appear here. You can also type manually."
              style={{ lineHeight: '1.5rem' }}
            />
            )}
          </div>

          {/* Validation Tray */}
          <div className="border-t border-slate-800 bg-slate-950/90 max-h-32 overflow-y-auto p-2.5 shrink-0">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                Validation
              </span>
              {errorItems.length === 0 && warningItems.length === 0 ? (
                <span className="text-emerald-400 flex items-center space-x-1 text-[11px] font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Valid Syntax</span>
                </span>
              ) : (
                <div className="flex items-center space-x-2 text-[11px] font-mono">
                  {errorItems.length > 0 && (
                    <span className="text-rose-400 flex items-center space-x-0.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errorItems.length} error{errorItems.length > 1 ? 's' : ''}</span>
                    </span>
                  )}
                  {warningItems.length > 0 && (
                    <span className="text-amber-400 flex items-center space-x-0.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{warningItems.length} warning{warningItems.length > 1 ? 's' : ''}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
            {errors.length > 0 ? (
              <div className="space-y-1">
                {errors.map((err, i) => (
                  <div
                    key={i}
                    className={`flex items-start space-x-1.5 text-xs p-1.5 rounded ${
                      err.severity === 'error'
                        ? 'bg-rose-950/40 border border-rose-800/60 text-rose-300'
                        : err.severity === 'warning'
                        ? 'bg-amber-950/40 border border-amber-800/60 text-amber-300'
                        : 'bg-blue-950/40 border border-blue-800/60 text-blue-300'
                    }`}
                  >
                    {err.severity === 'error' ? (
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 mt-0.5 shrink-0" />
                    ) : err.severity === 'warning' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                    ) : (
                      <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 font-mono text-[11px] leading-tight">
                      {err.line && <span className="font-bold mr-1">[Line {err.line}]</span>}
                      <span>{err.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 font-mono italic">
                No errors detected. Ready to simulate.
              </div>
            )}
          </div>
        </>
      )}

      {/* When rules collapsed, show minimal status at the bottom */}
      {!rulesOpen && errors.length > 0 && (
        <div className="px-3 py-1.5 bg-rose-950/30 border-t border-rose-800/40 shrink-0">
          <div className="flex items-center space-x-1.5 text-[11px] text-rose-300 font-mono">
            <AlertCircle className="w-3 h-3" />
            <span>{errorItems.length} error{errorItems.length > 1 ? 's' : ''} in rules — click "Generated Transition Rules" to view</span>
          </div>
        </div>
      )}
    </div>
  );
}
