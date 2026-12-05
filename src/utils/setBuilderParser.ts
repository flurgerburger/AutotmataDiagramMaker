import type { FormalModelType } from '../types';
import { compileRegexToDFA } from './regex/dfaMinimizer';
import { compileRegexToNFA } from './regex/thompson';
import { compilePatternToTM } from '../features/tm/compiler';
import { compileExpressionToRG } from '../features/rg/compiler';
import { compilePatternToPDA } from '../features/pda/compiler';

export interface SetBuilderResult {
  isSetBuilder: boolean;
  kind?: 'regular' | 'non_regular' | 'unsupported';
  complement?: boolean;
  regex?: string;
  alphabet?: string[];
  defaultInput?: string;
  description?: string;
  title?: string;
  supportedModels?: FormalModelType[];
  cfgCode?: string;
  pdaPattern?: string;
  tmPattern?: string;
  sym1?: string;
  sym2?: string;
  minN?: number;
  error?: string;
}

export interface SetBuilderCompileOutput {
  code?: string;
  defaultInput?: string;
  error?: string;
  info?: string;
}

/** Quick heuristic to avoid unnecessary network calls for plain regexes */
export function looksLikeSetBuilder(raw: string): boolean {
  const s = raw.trim();
  if (!s) return false;
  const hasSetBraces = s.startsWith('{') && s.endsWith('}');
  const hasLPrefix = /^[A-Za-z][A-Za-z0-9_]*\s*=\s*[{(]/.test(s);
  const hasKeywords = /(such\s+that|s\.t\.|∈|\be\b|\bin\b|>=|<=|≥|≤|\^[a-zA-Z]\b)/i.test(s);
  return hasLPrefix || (s.includes('|') && (hasSetBraces || (s.startsWith('(') && s.endsWith(')') && hasKeywords) || hasKeywords));
}

function stripOuterDelimiters(text: string): string {
  let s = text.trim().replace(/^[A-Za-z][A-Za-z0-9_]*\s*=\s*/, '').trim();
  if ((s.startsWith('{') && s.endsWith('}')) || (s.startsWith('(') && s.endsWith(')'))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function parseAlphabet(header: string): string[] {
  const m = header.match(/\{([^}]+)\}\s*[*+]?/);
  if (m) {
    const items = m[1].split(',').map(x => x.trim()).filter(Boolean);
    if (items.length > 0) return items;
  }
  if (header.includes('0') && header.includes('1')) return ['0', '1'];
  return ['a', 'b'];
}

function alphaUnion(alphabet: string[]): string {
  if (alphabet.length === 0) return '(a|b)';
  if (alphabet.length === 1) return alphabet[0];
  return `(${alphabet.join('|')})`;
}

function inferAlphabet(pattern: string, current: string[]): string[] {
  const chars = Array.from(pattern).filter(c => /[a-zA-Z0-9]/.test(c));
  const merged = Array.from(new Set([...current, ...chars]));
  return merged.length > 0 ? merged : ['a', 'b'];
}

function buildEvenOddRegex(alphabet: string[], target: string, wantOdd: boolean): string {
  const others = alphabet.filter(s => s !== target);
  if (others.length === 0) {
    const base = `(${target}${target})*`;
    return wantOdd ? `${target}${base}` : base;
  }
  const otherStar = `${alphaUnion(others)}*`;
  const evenPart = `${otherStar}(${target}${otherStar}${target}${otherStar})*`;
  return wantOdd ? `${otherStar}${target}${evenPart}` : evenPart;
}

/** Local TypeScript fallback mirroring parser/set_builder_parser.py */
export function parseSetBuilderLocal(raw: string): SetBuilderResult {
  const s = raw.trim();
  if (!looksLikeSetBuilder(s)) return { isSetBuilder: false };

  const inner = stripOuterDelimiters(s);
  const sepIdx = ['|', ':', ';'].map(sep => inner.indexOf(sep)).find(i => i !== -1) ?? -1;
  if (sepIdx === -1) {
    return {
      isSetBuilder: true,
      kind: 'unsupported',
      error: "Expected set-builder separator '|' (e.g. L = { w ∈ {a,b}* | w ends in ab }).",
    };
  }

  const head = inner.slice(0, sepIdx).trim();
  const cond = inner.slice(sepIdx + 1).trim().replace(/^(?:such\s+that|s\.t\.|where)\s+/i, '').trim();

  // Non-regular: x^n y^n
  const mAnBn = head.replace(/\s+/g, '').match(/^([a-zA-Z0-9])\^([a-zA-Z])([a-zA-Z0-9])\^([a-zA-Z])$/);
  if (mAnBn && mAnBn[2] === mAnBn[4] && mAnBn[1] !== mAnBn[3]) {
    const [, sym1, v, sym2] = mAnBn;
    const ge1 = new RegExp(`${v}\\s*(?:>=|≥)\\s*1`).test(cond) || new RegExp(`${v}\\s*>\\s*0`).test(cond);
    const minN = ge1 ? 1 : 0;
    const cfgCode = minN === 1 ? `S -> ${sym1} S ${sym2} | ${sym1} ${sym2}` : `S -> ${sym1} S ${sym2} | eps`;
    return {
      isSetBuilder: true,
      kind: 'non_regular',
      title: `${sym1}^n ${sym2}^n | n >= ${minN}`,
      alphabet: [sym1, sym2],
      supportedModels: ['pda', 'cfg', 'tm'],
      cfgCode,
      pdaPattern: sym1 === 'a' && sym2 === 'b' && minN === 0 ? 'a^n b^n' : cfgCode,
      tmPattern: sym1 === 'a' && sym2 === 'b' && minN === 0 ? 'a^n b^n' : undefined,
      sym1,
      sym2,
      minN,
      defaultInput: `${sym1.repeat(2)}${sym2.repeat(2)}`,
      description: `Context-free non-regular language { ${sym1}^n ${sym2}^n | n >= ${minN} }.`,
    };
  }

  // Non-regular: x^n y^n z^n
  const m3 = head.replace(/\s+/g, '').match(/^([a-zA-Z0-9])\^([a-zA-Z])([a-zA-Z0-9])\^([a-zA-Z])([a-zA-Z0-9])\^([a-zA-Z])$/);
  if (m3 && m3[2] === m3[4] && m3[4] === m3[6]) {
    const [, s1, , s2, , s3] = m3;
    return {
      isSetBuilder: true,
      kind: 'non_regular',
      title: `${s1}^n ${s2}^n ${s3}^n`,
      alphabet: [s1, s2, s3],
      supportedModels: ['tm'],
      defaultInput: `${s1}${s1}${s2}${s2}${s3}${s3}`,
      description: `Context-sensitive language { ${s1}^n ${s2}^n ${s3}^n | n >= 0 } (requires a Turing Machine).`,
    };
  }

  // Marked palindrome w c w^R
  if (/w\s*c\s*w\^?R/i.test(head) || /w\s*c\s*w\^?R/i.test(cond)) {
    return {
      isSetBuilder: true,
      kind: 'non_regular',
      title: 'w c w^R (Odd Palindrome)',
      alphabet: ['a', 'b', 'c'],
      supportedModels: ['pda', 'cfg', 'tm'],
      cfgCode: 'S -> a S a | b S b | c',
      pdaPattern: 'w c w^R',
      defaultInput: 'abcba',
      description: 'Marked palindrome language { w c w^R | w ∈ {a,b}* }.',
    };
  }

  // Palindrome w = w^R
  if (/w\s*=\s*w\^?r/i.test(cond) || /palindrome/i.test(cond) || /w\s*w\^?r/i.test(head)) {
    const alphabet = parseAlphabet(head);
    const prods = [...alphabet.map(a => `${a} S ${a}`), ...alphabet, 'eps'];
    return {
      isSetBuilder: true,
      kind: 'non_regular',
      title: 'Palindromes (w = w^R)',
      alphabet,
      supportedModels: ['cfg', 'pda'],
      cfgCode: `S -> ${prods.join(' | ')}`,
      pdaPattern: `S -> ${prods.join(' | ')}`,
      defaultInput: `${alphabet[0]}${alphabet[alphabet.length - 1]}${alphabet[0]}`,
      description: `Palindrome language over {${alphabet.join(', ')}}*.`,
    };
  }

  // Equal counts
  const eqMatch = cond.match(/(?:equal\s+number\s+of\s+([a-zA-Z0-9])\s+and\s+([a-zA-Z0-9]))|(?:\|w\|_([a-zA-Z0-9])\s*=\s*\|w\|_([a-zA-Z0-9]))/i);
  if (eqMatch) {
    const s1 = eqMatch[1] || eqMatch[3];
    const s2 = eqMatch[2] || eqMatch[4];
    const cfgCode = `S -> ${s1} S ${s2} S | ${s2} S ${s1} S | eps`;
    return {
      isSetBuilder: true,
      kind: 'non_regular',
      title: `Equal ${s1} and ${s2}`,
      alphabet: [s1, s2],
      supportedModels: ['cfg', 'pda'],
      cfgCode,
      pdaPattern: cfgCode,
      defaultInput: `${s1}${s2}${s2}${s1}`,
      description: `Context-free language with equal counts of '${s1}' and '${s2}'.`,
    };
  }

  // Regular conditions
  let alphabet = parseAlphabet(head);
  const varMatch = head.match(/^([a-zA-Z])\s+(?:e|∈|in|\\in)\s+/);
  const varName = varMatch ? varMatch[1] : 'w';
  const body = cond.replace(new RegExp(`^${varName}\\s+`), '').trim();

  const mEnd = body.match(/^(does\s+not\s+end|doesn't\s+end|not\s+ending|ends?)\s+(?:in|with)\s+(.+)$/i);
  if (mEnd) {
    const isNeg = /^(does|not)/i.test(mEnd[1]);
    const pat = mEnd[2].trim().replace(/^['"]|['"]$/g, '');
    alphabet = inferAlphabet(pat, alphabet);
    return {
      isSetBuilder: true,
      kind: 'regular',
      complement: isNeg,
      regex: `${alphaUnion(alphabet)}*${pat}`,
      alphabet,
      defaultInput: isNeg ? alphabet[0].repeat(2) : pat,
      description: `Strings over {${alphabet.join(',')}}* that ${isNeg ? 'do not ' : ''}end in '${pat}'.`,
    };
  }

  const mStart = body.match(/^(does\s+not\s+(?:start|begin)|doesn't\s+(?:start|begin)|not\s+(?:starting|beginning)|(?:starts?|begins?))\s+(?:with|in)\s+(.+)$/i);
  if (mStart) {
    const isNeg = /^(does|not)/i.test(mStart[1]);
    const pat = mStart[2].trim().replace(/^['"]|['"]$/g, '');
    alphabet = inferAlphabet(pat, alphabet);
    return {
      isSetBuilder: true,
      kind: 'regular',
      complement: isNeg,
      regex: `${pat}${alphaUnion(alphabet)}*`,
      alphabet,
      defaultInput: isNeg ? alphabet[alphabet.length - 1].repeat(2) : `${pat}${alphabet[0]}`,
      description: `Strings over {${alphabet.join(',')}}* that ${isNeg ? 'do not ' : ''}start with '${pat}'.`,
    };
  }

  const mContain = body.match(/^(does\s+not\s+contain|doesn't\s+contain|not\s+containing|has\s+no|contains?)\s+(?:substring\s+)?(.+)$/i);
  if (mContain) {
    const isNeg = /^(does|not|has\s+no)/i.test(mContain[1]);
    const pat = mContain[2].trim().replace(/^['"]|['"]$/g, '');
    alphabet = inferAlphabet(pat, alphabet);
    const star = `${alphaUnion(alphabet)}*`;
    return {
      isSetBuilder: true,
      kind: 'regular',
      complement: isNeg,
      regex: `${star}${pat}${star}`,
      alphabet,
      defaultInput: isNeg ? alphabet[0].repeat(2) : `${alphabet[0]}${pat}`,
      description: `Strings over {${alphabet.join(',')}}* that ${isNeg ? 'do not ' : ''}contain '${pat}'.`,
    };
  }

  const mParity = cond.match(/(even|odd)\s+(?:number\s+of|count\s+of)\s+([a-zA-Z0-9])(?:'?s)?/i);
  if (mParity) {
    const wantOdd = mParity[1].toLowerCase() === 'odd';
    const sym = mParity[2];
    if (!alphabet.includes(sym)) alphabet.push(sym);
    return {
      isSetBuilder: true,
      kind: 'regular',
      complement: false,
      regex: buildEvenOddRegex(alphabet, sym, wantOdd),
      alphabet,
      defaultInput: sym.repeat(wantOdd ? 1 : 2),
      description: `Strings with an ${wantOdd ? 'odd' : 'even'} number of '${sym}'.`,
    };
  }

  const mLenParity = cond.match(/(?:\|w\||length(?:\s+of\s+w)?)\s+(?:is\s+)?(even|odd)|(even|odd)\s+length/i);
  if (mLenParity) {
    const parity = (mLenParity[1] || mLenParity[2]).toLowerCase();
    const u = alphaUnion(alphabet);
    return {
      isSetBuilder: true,
      kind: 'regular',
      complement: false,
      regex: parity === 'odd' ? `${u}(${u}${u})*` : `(${u}${u})*`,
      alphabet,
      defaultInput: alphabet[0].repeat(parity === 'odd' ? 3 : 2),
      description: `Strings of ${parity} length over {${alphabet.join(',')}}*.`,
    };
  }

  const mLenCmp = cond.match(/(?:\|w\||length(?:\s+of\s+w)?)\s*(>=|<=|=|>|<)\s*(\d+)/i);
  if (mLenCmp) {
    let op = mLenCmp[1];
    let k = parseInt(mLenCmp[2], 10);
    if (op === '>') { op = '>='; k += 1; }
    else if (op === '<') { op = '<='; k = Math.max(0, k - 1); }
    if (k <= 12) {
      const u = alphaUnion(alphabet);
      let regex = 'ε';
      let defaultInput = '';
      if (op === '>=') {
        regex = `${u.repeat(k)}${u}*`;
        defaultInput = alphabet[0].repeat(k);
      } else if (op === '=') {
        regex = k > 0 ? u.repeat(k) : 'ε';
        defaultInput = alphabet[0].repeat(k);
      } else {
        const parts = Array.from({ length: k + 1 }, (_, i) => (i === 0 ? 'ε' : u.repeat(i)));
        regex = `(${parts.join('|')})`;
        defaultInput = alphabet[0].repeat(Math.min(k, 1));
      }
      return {
        isSetBuilder: true,
        kind: 'regular',
        complement: false,
        regex,
        alphabet,
        defaultInput,
        description: `Strings with length ${op} ${k}.`,
      };
    }
  }

  return {
    isSetBuilder: true,
    kind: 'unsupported',
    error: `Could not interpret set-builder condition: '${cond}'.`,
  };
}

/** Calls the Python parser server via Vite proxy, falling back to local TS parser if offline */
export async function parseSetBuilder(expr: string): Promise<SetBuilderResult> {
  if (!looksLikeSetBuilder(expr)) {
    return { isSetBuilder: false };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 800);
    const res = await fetch('/api/parse-set-builder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expression: expr }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      return (await res.json()) as SetBuilderResult;
    }
  } catch {
    // Python parser server not running — use local fallback
  }

  return parseSetBuilderLocal(expr);
}

/** Convert a complemented DFA into Right-Linear Regular Grammar code */
function dfaToRightLinearRG(dfa: ReturnType<typeof compileRegexToDFA>, desc: string): string {
  const varNames = ['S', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
  const stateToVar = new Map<string, string>();
  dfa.states.forEach((st, idx) => stateToVar.set(st, varNames[idx] || `V${idx}`));

  const lines: string[] = [
    `# Right-Linear Regular Grammar: ${desc}`,
    `start: ${stateToVar.get(dfa.startState) || 'S'}`,
    '',
  ];

  const prodGroups = new Map<string, string[]>();
  dfa.states.forEach(st => prodGroups.set(stateToVar.get(st)!, []));

  if (dfa.acceptStates.includes(dfa.startState)) {
    prodGroups.get(stateToVar.get(dfa.startState)!)!.push('eps');
  }

  for (const t of dfa.transitions) {
    const head = stateToVar.get(t.source)!;
    const targetVar = stateToVar.get(t.target)!;
    const isTargetAccept = dfa.acceptStates.includes(t.target);
    for (const sym of t.symbol.split(',').map(s => s.trim())) {
      prodGroups.get(head)!.push(`${sym} ${targetVar}`);
      if (isTargetAccept) prodGroups.get(head)!.push(sym);
    }
  }

  for (const [head, bodies] of prodGroups.entries()) {
    const unique = Array.from(new Set(bodies));
    if (unique.length > 0) lines.push(`${head} -> ${unique.join(' | ')}`);
  }
  return lines.join('\n');
}

/** Compile a parsed SetBuilderResult into target model code, enforcing regular vs non-regular rules */
export function compileSetBuilderToModel(
  modelType: FormalModelType,
  parsed: SetBuilderResult,
): SetBuilderCompileOutput {
  if (!parsed.isSetBuilder) return {};

  if (parsed.kind === 'unsupported') {
    return { error: parsed.error || 'Unsupported set-builder notation.' };
  }

  if (parsed.kind === 'non_regular') {
    const supported = parsed.supportedModels || ['pda', 'cfg', 'tm'];
    if (!supported.includes(modelType)) {
      const modelLabels = supported.map(m => m.toUpperCase()).join(', ');
      return {
        error: `Non-regular language (${parsed.title}) is not applicable for ${modelType.toUpperCase()}. Switch to ${modelLabels}.`,
      };
    }

    if (modelType === 'cfg' && parsed.cfgCode) {
      return {
        code: parsed.cfgCode,
        defaultInput: parsed.defaultInput || 'aabb',
        info: parsed.description,
      };
    }

    if (modelType === 'pda') {
      const pdaRes = compilePatternToPDA(parsed.pdaPattern || parsed.cfgCode || 'a^n b^n');
      return {
        code: pdaRes.code,
        defaultInput: parsed.defaultInput || pdaRes.defaultInput,
        info: parsed.description,
      };
    }

    if (modelType === 'tm') {
      if (parsed.tmPattern) {
        const tmRes = compilePatternToTM(parsed.tmPattern);
        return {
          code: tmRes.code,
          defaultInput: parsed.defaultInput || tmRes.defaultInput,
          info: parsed.description,
        };
      }
      return {
        error: `Auto-compilation for ${parsed.title} on TM is not yet available as a template; use a^n b^n or edit TM rules directly.`,
      };
    }

    return { error: `Model ${modelType.toUpperCase()} cannot represent ${parsed.title}.` };
  }

  // Regular language
  const regex = parsed.regex || 'ε';
  const complement = Boolean(parsed.complement);
  const defaultInput = parsed.defaultInput || 'a';

  if (modelType === 'dfa') {
    const dfa = compileRegexToDFA(regex, true, complement);
    return { code: dfa.code, defaultInput, info: parsed.description };
  }

  if (modelType === 'nfa') {
    if (complement) {
      const dfa = compileRegexToDFA(regex, true, true);
      const code = dfa.code.replace('# DFA Auto-Compiled', '# NFA (Complemented) Auto-Compiled');
      return { code, defaultInput, info: parsed.description };
    }
    const nfa = compileRegexToNFA(regex);
    return { code: nfa.code, defaultInput, info: parsed.description };
  }

  if (modelType === 'rg') {
    if (complement) {
      const dfa = compileRegexToDFA(regex, true, true);
      return {
        code: dfaToRightLinearRG(dfa, parsed.description || regex),
        defaultInput,
        info: parsed.description,
      };
    }
    const rg = compileExpressionToRG(regex);
    return { code: rg.code, defaultInput, info: parsed.description };
  }

  if (modelType === 'tm') {
    if (!complement) {
      const tm = compilePatternToTM(regex);
      return { code: tm.code, defaultInput, info: parsed.description };
    }
    // For complemented regular language on TM, compile DFA first then map states
    const dfa = compileRegexToDFA(regex, true, true);
    const stateToTM = new Map<string, string>();
    dfa.states.forEach((st, idx) => stateToTM.set(st, `r${idx}`));
    const lines: string[] = [
      `# Turing Machine Auto-Compiled from Set-Builder: ${parsed.description || regex}`,
      '',
      'start_split: L# | R',
      '',
    ];
    const startAcc = dfa.acceptStates.includes(dfa.startState);
    for (const t of dfa.transitions.filter(tr => tr.source === dfa.startState)) {
      lines.push(`start_split -- ${t.symbol} --> ${stateToTM.get(t.target)}`);
    }
    lines.push(`start_split -- # --> ${startAcc ? 'EYR' : 'ENR'}`);
    lines.push('');
    for (const st of dfa.states) {
      const rId = stateToTM.get(st)!;
      const isAcc = dfa.acceptStates.includes(st);
      for (const t of dfa.transitions.filter(tr => tr.source === st)) {
        lines.push(`${rId} -- ${t.symbol} --> ${stateToTM.get(t.target)}`);
      }
      lines.push(`${rId} -- # --> ${isAcc ? 'EYR' : 'ENR'}`);
      lines.push('');
    }
    return { code: lines.join('\n'), defaultInput, info: parsed.description };
  }

  if (modelType === 'pda') {
    const dfa = compileRegexToDFA(regex, true, complement);
    const rgCode = dfaToRightLinearRG(dfa, parsed.description || regex);
    const pda = compilePatternToPDA(rgCode);
    return { code: pda.code, defaultInput, info: parsed.description };
  }

  if (modelType === 'cfg') {
    const dfa = compileRegexToDFA(regex, true, complement);
    const rgCode = dfaToRightLinearRG(dfa, parsed.description || regex);
    return { code: rgCode, defaultInput, info: parsed.description };
  }

  return {};
}
