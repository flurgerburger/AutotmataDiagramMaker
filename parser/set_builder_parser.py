"""
Set-Builder Notation Parser for AutomataViz.

Supports:
1. Regular languages in set-builder notation, e.g.:
   L = ( w e {a,b}* | such that w does not end in abb )
   L = { w ∈ {0,1}* | w starts with 01 }
   L = { w in {a,b}* | w has even number of a }
2. Non-regular languages (for PDA / CFG / TM only, rejected for DFA / NFA), e.g.:
   L = ( a^n b^n | n >= 0 )
   L = { 0^n 1^n | n >= 1 }
   L = { w ∈ {a,b}* | w = w^R }
   L = { w ∈ {a,b}* | |w|_a = |w|_b }
"""

from __future__ import annotations
import re
from typing import Any, Dict, List, Optional, Tuple


def _strip_outer_delimiters(text: str) -> str:
    s = text.strip()
    # Strip optional "L =" or "L1 =" prefix
    s = re.sub(r"^[A-Za-z][A-Za-z0-9_]*\s*=\s*", "", s)
    s = s.strip()
    if (s.startswith("{") and s.endswith("}")) or (s.startswith("(") and s.endswith(")")):
        s = s[1:-1].strip()
    return s


def _parse_alphabet(header: str) -> List[str]:
    # Match {a, b}* or {a,b}+ or {0, 1}
    m = re.search(r"\{([^}]+)\}\s*[*+]?", header)
    if m:
        items = [x.strip() for x in m.group(1).split(",") if x.strip()]
        if items:
            return items
    # Fallback: if binary mentioned
    if "0" in header and "1" in header:
        return ["0", "1"]
    return ["a", "b"]


def _alpha_union(alphabet: List[str]) -> str:
    if not alphabet:
        return "(a|b)"
    if len(alphabet) == 1:
        return alphabet[0]
    return f"({'|'.join(alphabet)})"


def _infer_alphabet_from_pattern(pattern: str, current: List[str]) -> List[str]:
    chars = [c for c in pattern if c.isalnum()]
    merged = list(dict.fromkeys([*current, *chars]))
    return merged if merged else ["a", "b"]


def _split_set_builder(inner: str) -> Optional[Tuple[str, str]]:
    # Split on | or : or ;
    for sep in ("|", ":", ";"):
        if sep in inner:
            left, right = inner.split(sep, 1)
            return left.strip(), right.strip()
    return None


def _clean_condition(cond: str) -> str:
    c = cond.strip()
    c = re.sub(r"^(?:such\s+that|s\.t\.|where)\s+", "", c, flags=re.IGNORECASE)
    return c.strip()


def _build_even_odd_regex(alphabet: List[str], target: str, want_odd: bool) -> str:
    others = [s for s in alphabet if s != target]
    if not others:
        base = f"({target}{target})*"
        return f"{target}{base}" if want_odd else base
    other_union = _alpha_union(others)
    other_star = f"{other_union}*"
    even_part = f"{other_star}({target}{other_star}{target}{other_star})*"
    if want_odd:
        return f"{other_star}{target}{even_part}"
    return even_part


def _try_parse_non_regular(head: str, cond: str) -> Optional[Dict[str, Any]]:
    # Pattern 1: x^n y^n  (e.g. a^n b^n | n >= 0)
    m = re.match(
        r"^([a-zA-Z0-9])\^([a-zA-Z])\s*([a-zA-Z0-9])\^([a-zA-Z])$",
        head.replace(" ", ""),
    )
    if m and m.group(2) == m.group(4):
        sym1, var, sym2 = m.group(1), m.group(2), m.group(3)
        if sym1 != sym2:
            ge1 = bool(
                re.search(rf"{var}\s*(?:>=|≥)\s*1", cond)
                or re.search(rf"{var}\s*>\s*0", cond)
            )
            min_n = 1 if ge1 else 0
            cfg_code = (
                f"S -> {sym1} S {sym2} | {sym1} {sym2}"
                if min_n == 1
                else f"S -> {sym1} S {sym2} | eps"
            )
            return {
                "isSetBuilder": True,
                "kind": "non_regular",
                "title": f"{sym1}^n {sym2}^n | n >= {min_n}",
                "alphabet": [sym1, sym2],
                "supportedModels": ["pda", "cfg", "tm"],
                "cfgCode": cfg_code,
                "pdaPattern": "a^n b^n" if (sym1 == "a" and sym2 == "b" and min_n == 0) else cfg_code,
                "tmPattern": "a^n b^n" if (sym1 == "a" and sym2 == "b" and min_n == 0) else None,
                "sym1": sym1,
                "sym2": sym2,
                "minN": min_n,
                "defaultInput": f"{sym1 * 2}{sym2 * 2}",
                "description": f"Context-free non-regular language {{ {sym1}^n {sym2}^n | n >= {min_n} }}.",
            }

    # Pattern 2: x^n y^n z^n (Context-Sensitive, TM only)
    m3 = re.match(
        r"^([a-zA-Z0-9])\^([a-zA-Z])\s*([a-zA-Z0-9])\^([a-zA-Z])\s*([a-zA-Z0-9])\^([a-zA-Z])$",
        head.replace(" ", ""),
    )
    if m3 and m3.group(2) == m3.group(4) == m3.group(6):
        s1, s2, s3 = m3.group(1), m3.group(3), m3.group(5)
        return {
            "isSetBuilder": True,
            "kind": "non_regular",
            "title": f"{s1}^n {s2}^n {s3}^n",
            "alphabet": [s1, s2, s3],
            "supportedModels": ["tm"],
            "defaultInput": f"{s1 * 2}{s2 * 2}{s3 * 2}",
            "description": f"Context-sensitive language {{ {s1}^n {s2}^n {s3}^n | n >= 0 }} (requires a Turing Machine).",
        }

    # Pattern 3: Marked palindrome w c w^R
    if re.search(r"w\s*c\s*w\^?R", head, re.IGNORECASE) or re.search(
        r"w\s*c\s*w\^?R", cond, re.IGNORECASE
    ):
        return {
            "isSetBuilder": True,
            "kind": "non_regular",
            "title": "w c w^R (Odd Palindrome)",
            "alphabet": ["a", "b", "c"],
            "supportedModels": ["pda", "cfg", "tm"],
            "cfgCode": "S -> a S a | b S b | c",
            "pdaPattern": "w c w^R",
            "defaultInput": "abcba",
            "description": "Marked palindrome language { w c w^R | w ∈ {a,b}* }.",
        }

    # Pattern 4: Palindrome w = w^R
    cond_norm = cond.lower()
    if (
        re.search(r"w\s*=\s*w\^?r", cond_norm)
        or "palindrome" in cond_norm
        or re.search(r"w\s*w\^?r", head, re.IGNORECASE)
    ):
        alphabet = _parse_alphabet(head)
        prods = [f"{s} S {s}" for s in alphabet] + alphabet + ["eps"]
        return {
            "isSetBuilder": True,
            "kind": "non_regular",
            "title": "Palindromes (w = w^R)",
            "alphabet": alphabet,
            "supportedModels": ["cfg", "pda"],
            "cfgCode": f"S -> {' | '.join(prods)}",
            "pdaPattern": f"S -> {' | '.join(prods)}",
            "defaultInput": f"{alphabet[0]}{alphabet[-1]}{alphabet[0]}",
            "description": f"Palindrome language over {{{', '.join(alphabet)}}}*.",
        }

    # Pattern 5: Equal number of two symbols (|w|_a = |w|_b or equal number of a and b)
    eq_match = re.search(
        r"(?:equal\s+number\s+of\s+([a-zA-Z0-9])\s+and\s+([a-zA-Z0-9]))"
        r"|(?:\|w\|_([a-zA-Z0-9])\s*=\s*\|w\|_([a-zA-Z0-9]))",
        cond,
        re.IGNORECASE,
    )
    if eq_match:
        s1 = eq_match.group(1) or eq_match.group(3)
        s2 = eq_match.group(2) or eq_match.group(4)
        cfg_code = f"S -> {s1} S {s2} S | {s2} S {s1} S | eps"
        return {
            "isSetBuilder": True,
            "kind": "non_regular",
            "title": f"Equal {s1} and {s2}",
            "alphabet": [s1, s2],
            "supportedModels": ["cfg", "pda"],
            "cfgCode": cfg_code,
            "pdaPattern": cfg_code,
            "defaultInput": f"{s1}{s2}{s2}{s1}",
            "description": f"Context-free language with equal counts of '{s1}' and '{s2}'.",
        }

    return None


def _try_parse_regular(head: str, cond: str) -> Optional[Dict[str, Any]]:
    alphabet = _parse_alphabet(head)
    cond_clean = _clean_condition(cond)
    # Strip optional variable prefix like "w "
    var_match = re.match(r"^([a-zA-Z])\s+(?:e|∈|in|\\in)\s+", head)
    var_name = var_match.group(1) if var_match else "w"

    # Remove leading "<var> " if followed by verb
    body = re.sub(rf"^{re.escape(var_name)}\s+", "", cond_clean).strip()

    # 1. End / Does not end in <pattern>
    m_end = re.match(
        r"^(does\s+not\s+end|doesn't\s+end|not\s+ending|ends?)\s+(?:in|with)\s+(.+)$",
        body,
        re.IGNORECASE,
    )
    if m_end:
        is_neg = m_end.group(1).lower().startswith(("does", "not"))
        pat = m_end.group(2).strip().strip("'\"")
        alphabet = _infer_alphabet_from_pattern(pat, alphabet)
        star = f"{_alpha_union(alphabet)}*"
        regex = f"{star}{pat}"
        return {
            "isSetBuilder": True,
            "kind": "regular",
            "complement": is_neg,
            "regex": regex,
            "alphabet": alphabet,
            "defaultInput": pat if not is_neg else alphabet[0] * 2,
            "description": f"Strings over {{{','.join(alphabet)}}}* that {'do not ' if is_neg else ''}end in '{pat}'.",
        }

    # 2. Start / Does not start with <pattern>
    m_start = re.match(
        r"^(does\s+not\s+(?:start|begin)|doesn't\s+(?:start|begin)|not\s+(?:starting|beginning)|(?:starts?|begins?))\s+(?:with|in)\s+(.+)$",
        body,
        re.IGNORECASE,
    )
    if m_start:
        is_neg = m_start.group(1).lower().startswith(("does", "not"))
        pat = m_start.group(2).strip().strip("'\"")
        alphabet = _infer_alphabet_from_pattern(pat, alphabet)
        star = f"{_alpha_union(alphabet)}*"
        regex = f"{pat}{star}"
        return {
            "isSetBuilder": True,
            "kind": "regular",
            "complement": is_neg,
            "regex": regex,
            "alphabet": alphabet,
            "defaultInput": f"{pat}{alphabet[0]}" if not is_neg else alphabet[-1] * 2,
            "description": f"Strings over {{{','.join(alphabet)}}}* that {'do not ' if is_neg else ''}start with '{pat}'.",
        }

    # 3. Contain / Does not contain <pattern>
    m_contain = re.match(
        r"^(does\s+not\s+contain|doesn't\s+contain|not\s+containing|has\s+no|contains?)\s+(?:substring\s+)?(.+)$",
        body,
        re.IGNORECASE,
    )
    if m_contain:
        is_neg = m_contain.group(1).lower().startswith(("does", "not", "has no"))
        pat = m_contain.group(2).strip().strip("'\"")
        alphabet = _infer_alphabet_from_pattern(pat, alphabet)
        star = f"{_alpha_union(alphabet)}*"
        regex = f"{star}{pat}{star}"
        return {
            "isSetBuilder": True,
            "kind": "regular",
            "complement": is_neg,
            "regex": regex,
            "alphabet": alphabet,
            "defaultInput": f"{alphabet[0]}{pat}" if not is_neg else alphabet[0] * 2,
            "description": f"Strings over {{{','.join(alphabet)}}}* that {'do not ' if is_neg else ''}contain '{pat}'.",
        }

    # 4. Even / Odd number of symbol
    m_parity = re.search(
        r"(even|odd)\s+(?:number\s+of|count\s+of)\s+([a-zA-Z0-9])(?:'?s)?",
        cond_clean,
        re.IGNORECASE,
    )
    if m_parity:
        want_odd = m_parity.group(1).lower() == "odd"
        sym = m_parity.group(2)
        if sym not in alphabet:
            alphabet.append(sym)
        regex = _build_even_odd_regex(alphabet, sym, want_odd)
        return {
            "isSetBuilder": True,
            "kind": "regular",
            "complement": False,
            "regex": regex,
            "alphabet": alphabet,
            "defaultInput": sym * (1 if want_odd else 2),
            "description": f"Strings with an {'odd' if want_odd else 'even'} number of '{sym}'.",
        }

    # 5. Even / Odd length
    m_len_parity = re.search(
        r"(?:\|w\||length(?:\s+of\s+w)?)\s+(?:is\s+)?(even|odd)|(even|odd)\s+length",
        cond_clean,
        re.IGNORECASE,
    )
    if m_len_parity:
        parity = (m_len_parity.group(1) or m_len_parity.group(2)).lower()
        u = _alpha_union(alphabet)
        regex = f"{u}({u}{u})*" if parity == "odd" else f"({u}{u})*"
        return {
            "isSetBuilder": True,
            "kind": "regular",
            "complement": False,
            "regex": regex,
            "alphabet": alphabet,
            "defaultInput": alphabet[0] * (3 if parity == "odd" else 2),
            "description": f"Strings of {parity} length over {{{','.join(alphabet)}}}*.",
        }

    # 6. Length comparisons: |w| >= k, |w| = k, |w| <= k
    m_len_cmp = re.search(
        r"(?:\|w\||length(?:\s+of\s+w)?)\s*(>=|<=|=|>|<)\s*(\d+)",
        cond_clean,
        re.IGNORECASE,
    )
    if m_len_cmp:
        op, num_str = m_len_cmp.group(1), m_len_cmp.group(2)
        k = int(num_str)
        if op == ">":
            op, k = ">=", k + 1
        elif op == "<":
            op, k = "<=", max(0, k - 1)
        u = _alpha_union(alphabet)
        if k > 12:
            return None
        if op == ">=":
            regex = f"{u * k}{u}*"
            default_in = alphabet[0] * k
        elif op == "=":
            regex = u * k if k > 0 else "ε"
            default_in = alphabet[0] * k
        else:  # <=
            parts = ["ε" if i == 0 else (u * i) for i in range(k + 1)]
            regex = f"({'|'.join(parts)})"
            default_in = alphabet[0] * min(k, 1)
        return {
            "isSetBuilder": True,
            "kind": "regular",
            "complement": False,
            "regex": regex,
            "alphabet": alphabet,
            "defaultInput": default_in,
            "description": f"Strings with length {op} {k}.",
        }

    return None


def parse_set_builder(raw: str) -> Dict[str, Any]:
    """
    Parse a set-builder notation expression.
    Returns a dict with:
      - isSetBuilder: bool
      - kind: 'regular' | 'non_regular' | 'unsupported'
      - ...
    """
    s = raw.strip()
    if not s:
        return {"isSetBuilder": False}

    # Heuristic: detect set-builder notation (avoid matching plain regexes like (a|b)*abb)
    has_set_braces = s.startswith("{") and s.endswith("}")
    has_l_prefix = bool(re.match(r"^[A-Za-z][A-Za-z0-9_]*\s*=\s*[{(]", s))
    has_sb_keywords = bool(
        re.search(r"(such\s+that|s\.t\.|∈|\be\b|\bin\b|>=|<=|≥|≤|\^[a-zA-Z]\b)", s, re.IGNORECASE)
    )
    looks_like_set_builder = has_l_prefix or (
        "|" in s and (has_set_braces or (s.startswith("(") and s.endswith(")") and has_sb_keywords) or has_sb_keywords)
    )
    if not looks_like_set_builder:
        return {"isSetBuilder": False}

    inner = _strip_outer_delimiters(s)
    split = _split_set_builder(inner)
    if not split:
        return {
            "isSetBuilder": True,
            "kind": "unsupported",
            "error": "Expected set-builder separator '|' (e.g. L = { w ∈ {a,b}* | w ends in ab }).",
        }

    head, raw_cond = split
    cond = _clean_condition(raw_cond)

    non_reg = _try_parse_non_regular(head, cond)
    if non_reg is not None:
        return non_reg

    reg = _try_parse_regular(head, cond)
    if reg is not None:
        return reg

    return {
        "isSetBuilder": True,
        "kind": "unsupported",
        "error": f"Could not interpret set-builder condition: '{cond}'. Try patterns like 'w does not end in abb', 'w starts with ab', 'w has even number of a', or 'a^n b^n | n >= 0'.",
    }
