/* Is the typed answer worth the same as the right one? 2(x + 1) and 2x + 2 are. It puts numbers in place of the letters and compares.
   It works only when the right answer is one number or one expression. For words, points and inequalities there is no box. */
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', 'ⁿ': 'n' };
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, sqrt: Math.sqrt };
const UNIT = /\s*(?:cm|mm|km|ml|m|kg|g|s|hours?|minutes?|seconds?|litres?|newtons?|cubic units?|square units?|units?|dirhams?|years?|days?|people|km\/h|m\/s|m\/s²|g\/cm³|kg\/m³|newtons?\/(?:c?m)²|N\/m²)[²³]?$/;

/** The markup of the lessons ([a//b], √{…}, x^{…}) and what students type (1/2, sqrt(3), x^2) become one plain form. */
function plain(src) {
  let s = String(src).trim();
  s = s.replace(/(\d)\[(\d+)\/\/(\d+)\]/g, '($1 + $2/$3)'); // a mixed number: 3[11//12]
  for (let i = 0; i < 8; i++) s = s.replace(/\[([^[\]]*?)\/\/([^[\]]*?)\]/g, '(($1)/($2))');
  s = s.replace(/[−–]/g, '-').replace(/×|·|\*/g, '*').replace(/÷/g, '/').replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/√\{([^{}]*)\}/g, 'sqrt($1)').replace(/√\s*(\d+(?:\.\d+)?|[a-zA-Z])/g, 'sqrt($1)').replace(/√/g, 'sqrt')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+/g, (m) => '^(' + [...m].map((c) => SUP[c]).join('') + ')').replace(/(^|[^a-z])pi(?![a-z])/gi, '$1π').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/[$£€]/g, '').replace(/[°%]\s*$/, '');
  return s.trim();
}
const unitOff = (s) => { const t = s.replace(UNIT, ''); return t && /[\d)πa-z²³⁴]$/i.test(t) && t !== s && /\d|π|\)/.test(t) ? t : s; };

/** Returns a function of the letters, or null when it cannot be read. */
function read(s) {
  if ((s.match(/[a-zA-Z]+/g) || []).some((w) => w.replace(/sqrt|sin|cos|tan|ln/g, ' ').split(' ').some((x) => x.length > 2)) || /^(?:no|so|is|it)$/i.test(s)) return null; // a word, not letters of algebra
  const tk = s.match(/\d+(?:\.\d+)?|\.\d+|sqrt|sin|cos|tan|ln|[a-zA-Zπθαβλμσ]|[-+*/^()]|\S/g) || [];
  let i = 0; const letters = new Set();
  const fail = () => { throw new Error('?'); };
  const sum = () => { let a = term(); while (tk[i] === '+' || tk[i] === '-') { const o = tk[i++], l = a, r = term(); a = o === '+' ? (v) => l(v) + r(v) : (v) => l(v) - r(v); } return a; };
  const starts = (t) => t !== undefined && /^(?:[\d.]|sqrt|sin|cos|tan|ln|[a-zA-Zπθαβλμσ(])/.test(t);
  const term = () => {
    let a = sign();
    for (;;) {
      const l = a;
      if (tk[i] === '*') { i++; const r = sign(); a = (v) => l(v) * r(v); } else if (tk[i] === '/') { i++; const r = sign(); a = (v) => l(v) / r(v); } else if (starts(tk[i])) { if (/^[\d.]/.test(tk[i]) && /^[\d.]/.test(tk[i - 1])) fail(); const r = power(); a = (v) => l(v) * r(v); } else return a;
    }
  };
  const sign = () => { if (tk[i] === '-') { i++; const r = sign(); return (v) => -r(v); } if (tk[i] === '+') i++; return power(); };
  const power = () => { const b = atom(); if (tk[i] === '^') { i++; const e = sign(); return (v) => b(v) ** e(v); } return b; };
  const atom = () => {
    const t = tk[i++];
    if (t === undefined) fail();
    if (/^[\d.]/.test(t)) return () => parseFloat(t);
    if (t === '(') { const a = sum(); if (tk[i++] !== ')') fail(); return a; }
    if (FN[t]) { const p = tk[i] === '^' && t !== 'sqrt' ? (i++, atom()) : null; const a = tk[i] === '(' ? atom() : arg(); return p ? (v) => FN[t](a(v)) ** p(v) : (v) => FN[t](a(v)); }
    if (t === 'π') return () => Math.PI;
    if (t === 'e') return () => Math.E;
    if (/^[a-zA-Zθαβλμσ]$/.test(t)) { letters.add(t); return (v) => v[t]; }
    return fail();
  };
  const arg = () => { let a = power(); while (starts(tk[i]) && !FN[tk[i]]) { const l = a, r = power(); a = (v) => l(v) * r(v); } return a; }; // sin 3x
  try { if (!tk.length) return null; const f = sum(); return i === tk.length ? { f, letters } : null; } catch (e) { return null; }
}

const last = (a) => a.split('\n').pop().split(/, so /).pop();
/** What the box has to check: { f, letters, left, number, tol }, or null when this answer has no box. */
export function spec(question, answer) {
  if (/^(?:Show|Name|What shape|Is |Does |Describe)/.test(question)) return null;
  let a = last(answer); let left = '';
  if (/ (?:and|or|to|because|so|no|yes) |[<>≤≥±~|:∪∩…,]|vec|col|int|sum|\*\*|(?:^|\s)[a-z]\s*=.*=\s*0$/.test(a.replace(/(\d),(\d{3})/g, '$1$2'))) return null;
  const eq = a.split(/\s=\s/);
  if (eq.length > 1) { if (/^0$/.test(eq[eq.length - 1].trim())) return null; if (/^[a-zA-Z](?:\(x\))?$/.test(eq[0].trim())) left = eq[0].trim(); a = eq[eq.length - 1]; }
  const p = read(plain(a)) || read(plain(unitOff(a.trim())));
  const u = unitOff(a.trim()) !== a.trim() ? read(plain(unitOff(a.trim()))) : null, r = u || p;
  if (!r) return null;
  const num = /^-?[\d.]+$/.test(plain(unitOff(a.trim())).replace(/ /g, '')), dp = num ? ((/\.(\d+)/.exec(plain(unitOff(a.trim()))) || [, ''])[1].length) : 0;
  const round = num && /to (?:\d+ (?:significant|decimal)|the nearest)[^.]*\.?\s*$/.test(question) && !/bound/.test(question);
  return { ...r, text: a, left, number: num, tol: round ? 0.5 * 10 ** -dp + 1e-9 : 0 };
}

/** 'same', 'no', 'unread', or 'c' when only the + c of an integral is missing */
export function compare(sp, typed) {
  let t = String(typed).trim(); if (!t) return 'unread';
  const eq = t.split('='); if (eq.length > 2) return 'unread';
  if (eq.length === 2) { if (!/^\s*[a-zA-Zθ](?:\(x\)|⁻¹\(x\))?\s*$/.test(eq[0])) return 'unread'; t = eq[1]; }
  const cut = unitOff(t.trim()), r = (cut !== t.trim() && !sp.letters.size && read(plain(cut))) || read(plain(t)) || read(plain(cut));
  if (!r) return 'unread';
  if ([...r.letters].some((l) => !sp.letters.has(l))) return 'no';
  if (sp.letters.has('c') && !r.letters.has('c') && /\+ c$/.test(sp.text) && compare({ ...sp, text: '' }, t + ' + c') === 'same') return 'c';
  let seen = 0;
  for (let k = 0; k < 12 && seen < 5; k++) {
    const v = {}; [...sp.letters].forEach((l, i) => { v[l] = 0.37 + ((k * 0.731 + i * 0.419) % 1) * 2.1 + (k > 5 ? 3 : 0); });
    const a = sp.f(v), b = r.f(v);
    if (!Number.isFinite(a)) continue;
    if (!Number.isFinite(b) || Math.abs(a - b) > Math.max(sp.tol, 1e-7 * Math.max(1, Math.abs(a)))) return 'no';
    seen++;
  }
  return seen ? 'same' : 'unread';
}
