"""
Checks the arithmetic and the algebra in the simple explanations (src/book/easy.js).
  python3 tools/notes/check.py [ID ...]      prints every line that is not true, and how many lines it could not read
A line is right when all its sides are equal. In an equation the letters get the values of the answer first.
"""
import json, re, subprocess, sys, math, os
import sympy as sp
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {EASY} from '%s/../../src/book/easy.js';console.log(JSON.stringify(EASY,(k,v)=>typeof v==='function'?undefined:v))" % HERE], capture_output=True, text=True).stdout)
SUP = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵏᵐᵃᵇ', '0123456789+-nxkmab')); SUB = dict(zip('₀₁₂₃₄₅₆₇₈₉ₙ', '0123456789n'))
def close(s, i, o, c):
    d = 0
    for j in range(i, len(s)):
        if s[j] == o: d += 1
        elif s[j] == c:
            d -= 1
            if d == 0: return j
    return -1
def conv(s):
    while True:                                   # [a//b]
        i = -1
        for m in re.finditer(r'\[', s):
            j = close(s, m.start(), '[', ']')
            if j > 0 and '//' in s[m.start():j]: i = m.start(); break
        if i < 0: break
        inner, d, k = s[i + 1:j], 0, -1
        for q in range(len(inner) - 1):
            if inner[q] in '[{': d += 1
            elif inner[q] in ']}': d -= 1
            elif d == 0 and inner[q:q + 2] == '//': k = q; break
        f = '((%s)/(%s))' % (inner[:k], inner[k + 2:])
        if re.search(r'(?<![\d.)a-z^{])\d+$', s[:i]) and re.fullmatch(r'\d+//\d+', inner): m = re.search(r'\d+$', s[:i]); s = s[:m.start()] + '(' + m.group() + '+' + f + ')' + s[j + 1:]      # mixed number
        else: s = s[:i] + f + s[j + 1:]
    s = re.sub('([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵏᵐᵃᵇ]+)', lambda m: '**(' + ''.join(SUP[c] for c in m.group(1)) + ')', s)
    s = re.sub('([₀₁₂₃₄₅₆₇₈₉ₙ]+)', lambda m: ''.join(SUB[c] for c in m.group(1)), s)
    s = re.sub(r'(sin|cos|tan)\^\{−1\}\s*\(', r'a\1d(', s).replace('sin**(-1)', 'asind').replace('cos**(-1)', 'acosd').replace('tan**(-1)', 'atand')
    s = s.replace('∛', 'cbrt').replace('√', 'sqrt').replace('^{', '**{').replace('{', '(').replace('}', ')')
    s = re.sub(r'(sqrt|cbrt)(\d+(?:\.\d+)?|[a-z])', r'\1(\2)', s)
    s = s.replace('×', '*').replace('÷', '/').replace('−', '-').replace('π', ' pi ').replace('θ', ' theta ').replace('°', '').replace('**bold', '')
    s = re.sub(r'(\d) (?=\d{3}(?!\d))', r'\1', s)
    s = re.sub(r'\b(sin|cos|tan)\*\*\(2\)\s*(\([^()]*\)|[\d.]+|[a-z]+)', r'(\1d(\2))**2', s)
    s = re.sub(r'\b(sin|cos|tan)\s*(?=\()', r'\1d', s); s = re.sub(r'\b(sin|cos|tan)\s+([\d.]+|theta|[A-Za-z])', r'\1d(\2)', s)
    return s
UNITS = r'(?<=[\d)…π])\s*(km/h|m/s\^\{2\}|m/s²|m/s|cm²|cm³|m²|m³|mm²|km²|g/cm³|kg/m³|N/m²|N/cm²|cm|mm|km|ml|kg|dirhams|years?|hours?|minutes|seconds|litres?|marks?|people|students?|m|g|s|h|N|°C|%)(?![A-Za-z0-9(])'
dg = sp.pi / 180
FN = {'sind': lambda x: sp.sin(x * dg), 'cosd': lambda x: sp.cos(x * dg), 'tand': lambda x: sp.tan(x * dg), 'asind': lambda x: sp.asin(x) / dg, 'acosd': lambda x: sp.acos(x) / dg, 'atand': lambda x: sp.atan(x) / dg, 'cbrt': sp.cbrt, 'sqrt': sp.sqrt, 'pi': sp.pi, 'theta': sp.Symbol('theta', positive=True)}
TR = standard_transformations + (implicit_multiplication_application,)
PAIR = {}                                         # lengths such as AB and PD get one letter of their own
def pair(s): return re.sub(r'(?<![A-Za-z])[A-Z]{2}(?![A-Za-z])', lambda m: PAIR.setdefault(m.group(), 'ΓΔΘΛΞΠΣΦΨΩабвгдежзийклмнопр'[len(PAIR) % 26]), s)
def P(s):
    s = re.sub(UNITS, '', s.strip()); s = s.replace('£', '').replace('$', '').replace('…', '')
    t = conv(s).strip().rstrip('.')
    t = re.sub(r'(?<![A-Za-z\d.])(\d+(?:\.\d+)?)(?=[A-Za-z(])', r'\1*', t)
    if not t or re.search(r'[A-Za-z]{3,}', re.sub(r'\b(sqrt|cbrt|a?(sin|cos|tan)d|pi|theta)\b', '', t)): raise ValueError('words')
    syms = {c: sp.Symbol(c, positive=True) for c in re.findall(r'(?<![A-Za-z])[A-Za-zΓ-Ωа-я]\d?(?![A-Za-z])', t)}
    v = parse_expr(t, local_dict={**syms, **FN}, transformations=TR)
    if isinstance(v, (tuple, list, bool)) or not hasattr(v, 'free_symbols'): raise ValueError('a list')
    return v
def tol(sides):
    t = 1e-9
    for s in sides:
        for m in re.finditer(r'(?<![\d.])\d+(?:\.(\d+))?(…?)', s):
            if m.group(2) or (m.group(1) and len(m.group(1)) >= 1): t = max(t, 1.01 * 10 ** -len(m.group(1) or ''))
    return t
def nums(x): return not x.free_symbols
skipped, wrong, ok = [], [], 0
for id_, x in D.items():
    if len(sys.argv) > 1 and id_ not in sys.argv[1:]: continue
    for ei, e in enumerate(x['easy'] + ([x['ex']] if 'ex' in x else []) + [{'s': [['', a.replace(', so ', '\n')]]} for _, a in x.get('own', [])]):
        PAIR.clear(); lines = [pair(l) for l in [l for _, m in e['s'] for l in m.split('\n') if l] + ([e['a']] if e.get('a') else [])]
        vals = {}
        for l in lines:
            for p in re.split(r' {3,}|,? or | and |, ', l):
                m = re.fullmatch(r'\s*(?:\([a-z]\)\s*)?([a-zA-Zθ])\s*=\s*(.+)', p)
                if m:
                    for q in m.group(2).split('='):
                        for w in ([q.replace('±', '+'), q.replace('±', '−')] if '±' in q else [q]):
                            try: v = P(w)
                            except Exception: continue
                            if nums(v): vals.setdefault('theta' if m.group(1) == 'θ' else m.group(1), []).append(v)
        lit = {}                                  # the last line "x = something with letters" solves all the lines before it
        for l in lines:
            m = re.fullmatch(r'\s*([a-zA-Zθ])\s*=\s*([^=]+)', l)
            if m:
                try: v = P(m.group(2))
                except Exception: continue
                k = sp.Symbol('theta' if m.group(1) == 'θ' else m.group(1), positive=True)
                if not nums(v) and k not in v.free_symbols: lit = {k: v}
        for l in lines:
            for p in re.split(r' {3,}|,? or | and |, (?=[a-zA-Z] = )', l):
                p = re.sub(r'^\([a-z]\)\s*', '', p.strip()).replace('✓', '').replace('✗', '')
                if '=' not in p and '≈' not in p: continue
                if re.fullmatch(r'[a-z]( : [a-z])+ = [\d.]+( : [\d.]+)+', p): ok += 1; continue
                m = re.fullmatch(r'([a-z] = [^:=]+): ([a-z] = [^:=]+)', p); p = m.group(2) if m else p
                if re.fullmatch(r'y = [^=]*x[^=]*|[SDTMVPFA] = [SDTMVPFA] [÷×] [SDTMVPFA]', p): ok += 1; continue      # the equation of a line or a curve
                if '±' in p: p = p.replace('±', '+')
                sides = [q for q in re.split(r'[=≈]', p) if q.strip()]
                if re.fullmatch(r'\s*(\[d\w?//d\w\]|[fgh]{1,2}(⁻¹)?\([^()]*\)|S|v|a|A|V)\s*', sides[0]):
                    sides = sides[1:]
                    if len(sides) < 2: ok += 1; continue
                if len(sides) < 2: continue
                try: X = [P(q) for q in sides]
                except Exception as er: skipped.append((id_, p + ('   <' + str(er)[:60] + '>' if os.environ.get('SKIP') == '2' else ''))); continue
                good = False; t = tol(sides)
                try:
                    if all(nums(v) for v in X):
                        F = [complex(v.evalf()) for v in X]; good = all(abs(F[0] - v) <= max(t, abs(F[0]) * (6e-3 if t > 1e-9 else 1e-9)) for v in F[1:])
                    else:
                        good = all(sp.simplify(X[0] - v) == 0 for v in X[1:])
                        if not good and lit: good = all(sp.simplify((X[0] - v).subs(lit)) == 0 for v in X[1:])
                        if not good and vals:
                            S = sorted(set().union(*[v.free_symbols for v in X]), key=str); names = [str(s) for s in S]
                            if all(n in vals for n in names):
                                import itertools
                                for combo in itertools.product(*[vals[n] for n in names]):
                                    F = [complex(v.subs(dict(zip(S, combo))).evalf()) for v in X]
                                    if all(abs(F[0] - v) <= max(t, abs(F[0]) * 6e-3) for v in F[1:]): good = True; break
                except Exception as er: skipped.append((id_, p)); continue
                if not good and '%' in p:
                    try: F = [complex(P(re.sub(r'([\d.]+)%', r'(\1 ÷ 100)', q)).evalf()) for q in sides]; good = all(abs(F[0] - v) <= 1e-6 for v in F[1:])
                    except Exception: pass
                if good: ok += 1
                else: wrong.append((id_, p))
print(ok, 'lines are right,', len(skipped), 'not read,', len(wrong), 'to look at')
for w in wrong: print('  ?', *w, sep='  ')
if os.environ.get('SKIP'): 
    for w in skipped: print('  -', *w, sep='  ')
