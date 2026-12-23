/* The worked steps are typed as plain text ("x^(1/2)", "4x²/3", "√(4 − x)"). This turns one line into clear maths. */
import { tex } from './markup.js';

const POW = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ᐟⁿˣʸᵃᵇᵏᵐᵖᵗ₀₁₂₃₄₅₆₇₈₉ₙₓₐ°′!', GREEK = 'πθαβλμσφω';
const UNIT = /^(km|m|cm|mm|g|kg|N|l|L|ml|miles?|s|h|hours?|min|minutes?|litres?|day|year|person|£|p)$/;
const WORD = /^(and|or|he|she|yes|no|up|down|his|her|it|in|on|at|of|to|is|if|by|as|us|we|the|per|not|for|via|ft)$/;
const FN = '(?:sin|cos|tan|ln|lg|log)';
/* a finished fraction is kept between private signs until the end, so it is never mixed up with typed brackets */
const A = '\ue001', M = '\ue002', Z = '\ue003', STAY = '\ue004', OVER = '\ue005';
const PAIR = { ')': '(', ']': '[', '}': '{', [Z]: A }, OPEN = { '(': ')', '[': ']', '{': '}', [A]: Z };
const opens = (s, i) => { const c = s[i], o = PAIR[c]; let d = 0; for (let j = i; j >= 0; j--) { if (s[j] === c) d++; else if (s[j] === o && --d === 0) return j; } return -1; };
const closes = (s, i) => { const o = s[i], c = OPEN[o]; let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === o) d++; else if (s[j] === c && --d === 0) return j; } return -1; };
const letter = (c) => !!c && (/[A-Za-z]/.test(c) || GREEK.includes(c));
/** Letters next to each other stand for a product (ab, πrl) or a line (AB, BCD). Words and units do not. */
const product = (w) => (/^[A-Z]{1,4}$/.test(w) || (w.length <= 3 && !WORD.test(w) && !/^(cm|mm|km|kg|ml|min)$/.test(w)) || (w[0] === 'π' && w.length <= 4));

/** Where the top of a fraction starts, when it ends just before place i. Without spaces: 5, 2x², n(n − 1), √{3}, a(rⁿ − 1). */
function top(s, i) {
  let j = i, any = false;
  for (;;) {
    let k = j;
    while (k > 0 && POW.includes(s[k - 1])) k--;
    const c = s[k - 1];
    if (!c) break;
    if (c === '}') {
      const o = opens(s, k - 1); if (o < 1) return -1;
      const p = s[o - 1];
      if (p === '^' || p === '_') { j = o - 1; continue; }
      if (p === '√' || p === '∛') { j = o - 1; any = true; continue; }
      const f = /(vec|col|sum|int|lim)$/.exec(s.slice(0, o)); if (!f) return -1;
      j = o - 3; any = true; continue;
    }
    if (c === ')' || c === ']' || c === Z) { const o = opens(s, k - 1); if (o < 0) return -1; j = o; any = true; continue; }
    if (/[0-9.…]/.test(c)) {
      let b = k; while (b > 0 && /[0-9.…]/.test(s[b - 1])) b--;
      while (k - b >= 3 && /\d \d{3}/.test(s.slice(Math.max(0, b - 2), b + 3))) { b -= 1; while (b > 0 && /\d/.test(s[b - 1])) b--; }   // 610 000
      j = b; any = true; continue;
    }
    if (letter(c)) { let b = k; while (b > 0 && letter(s[b - 1])) b--; if (!product(s.slice(b, k))) return -1; j = b; any = true; continue; }
    break;
  }
  if (!any) return -1;
  // sin 5x, 2 tan θ, sin θ cos θ
  for (;;) {
    const f = new RegExp(FN + '[' + POW + ']* $').exec(s.slice(0, j));
    if (!f) break;
    j -= f[0].length;
    const co = new RegExp(`(?:^|[=+−×(\\[≈${A}${M}] ?)((?:\\d+(?:\\.\\d+)?|[a-z]|√\\{\\d+\\}) ?)$`).exec(s.slice(0, j));
    if (co) { j -= co[1].length; break; }
    while (j > 0 && /[0-9a-zπ]/.test(s[j - 1]) && !/[A-Za-z]{2}$/.test(s.slice(0, j))) j--;
    const more = new RegExp(FN + '[' + POW + ']* [0-9.]*[A-Za-zθαβφ]{1,2}°? $').exec(s.slice(0, j));
    if (!more) break;
    j -= 1; while (j > 0 && s[j - 1] !== ' ') j--;
  }
  return j;
}
/** Where the bottom of a fraction ends, when it starts at place i. */
function bottom(s, i, num) {
  let j = i;
  if (s[j] === '−' && /[\d(]/.test(s[j + 1] || '')) j++;
  const pow = (k) => { for (;;) { if (POW.includes(s[k] || ' ')) k++; else if ((s[k] === '^' || s[k] === '_') && s[k + 1] === '{') k = closes(s, k + 1) + 1; else return k; } };
  const third = /^\d$/.test(num) && /^3(?=π[a-z])/.exec(s.slice(j)); if (third) return j + 1;   // 4/3πr³ = 4/3 of πr³
  const f = new RegExp('^(?:' + FN + '|[fghPE]|Var' + (/^n\([A-Z]/.test(num) ? '|n' : '') + ')[' + POW + ']*(?=\\(| (?![=+−×÷<>≤≥≈,.]))').exec(s.slice(j));
  let k;
  if (f) {
    k = j + f[0].length;
    if (s[k] === ' ') k++;
    if (s[k] === '(') { const c = closes(s, k); if (c < 0) return -1; k = pow(c + 1); }
    else { const a = /^[0-9.]*[A-Za-zθαβφ]{0,3}/.exec(s.slice(k)); if (!a[0]) return -1; k = pow(k + a[0].length); }
  } else if (s[j] === '(' || s[j] === '[' || s[j] === A) { const c = closes(s, j); if (c < 0) return -1; k = pow(c + 1); }
  else {
    k = j; let any = false;
    const n = /^\d+(?:\.\d+)?(?: \d{3}(?!\d))*/.exec(s.slice(k)); if (n) { k = pow(k + n[0].length); any = true; }
    for (;;) {
      if (letter(s[k])) { let b = k; while (letter(s[b])) b++; if (!product(s.slice(k, b))) return -1; k = pow(b); any = true; continue; }
      if ((s[k] === '√' || s[k] === '∛') && s[k + 1] === '{') { k = pow(closes(s, k + 1) + 1); any = true; continue; }
      break;
    }
    if (!any) return -1;
  }
  const x = s[k] || '';
  if (x === '(' && /^\d+$/.test(num) && /^\d+$/.test(s.slice(i, k))) return k;          // 3/4(4b − 2a) = ¾ of the bracket
  return letter(x) || /[0-9([√/]/.test(x) || (x === '.' && /\d/.test(s[k + 1] || '')) || x === '…' ? -1 : k;   // 1/(2)(3) and 1/2/3 can be read in two ways
}
const bare = (x) => { const c = x[0] === '(' || x[0] === '[' ? closes(x, 0) : -1; return c === x.length - 1 ? x.slice(1, -1) : x; };
function fractions(s) {
  let t = s, at = 0;
  for (;;) {
    const i = t.indexOf('/', at); if (i < 0) break;
    const a = top(t, i), num = a < 0 ? '' : t.slice(a, i), b = a < 0 ? -1 : bottom(t, i + 1, num), den = b < 0 ? '' : t.slice(i + 1, b);
    const p = num.replace(new RegExp('[' + POW + ']+$'), ''), q = den.replace(new RegExp('[' + POW + ']+$'), '');
    const no = b < 0 || t[a - 1] === '/' || t[a - 1] === STAY || t[a - 1] === '^' || (UNIT.test(p) && UNIT.test(q)) || /^[MAB]\d$/.test(num) || (/^\d+$/.test(num) && /^\d+(\.\d+)?[a-zπθ]/.test(den)) || (letter(t[a - 1]) && letter(t[a]));
    if (no) {
      const w = /([a-z]{4,})\/([a-z]{4,})(?![a-z/])/.exec(t.slice(Math.max(0, i - 14)));                // speed = distance/time
      if (w && new RegExp('(^|[=:] )' + w[1] + '/' + w[2] + '(?![a-z/])').test(t)) { const y = i - w[1].length; t = t.slice(0, y) + A + w[1] + M + w[2] + Z + t.slice(i + 1 + w[2].length); at = i + 1; continue; }
      t = t.slice(0, i) + STAY + t.slice(i + 1); at = i + 1; continue;
    }
    t = t.slice(0, a) + A + bare(num) + M + bare(den) + Z + t.slice(b); at = t.indexOf(M, a) + 1;
  }
  return t.replaceAll(STAY, '/');
}
/** (13 + 15) ÷ (2 × 4) is easier to read as a fraction. Short ones like 12 ÷ 4 stay. */
function divisions(s) {
  let t = s, at = 0;
  for (;;) {
    const i = t.indexOf(' ÷ ', at); if (i < 0) break;
    at = i + 3;
    let a = top(t, i); if (a < 0) continue;
    for (;;) { if (t.slice(0, a).endsWith(' × ')) { const c = top(t, a - 3); if (c < 0) break; a = c; } else break; }
    const b = bottom(t, i + 3, 'x'); if (b < 0) continue;
    const num = t.slice(a, i), den = t.slice(i + 3, b), before = t.slice(0, a), next = t.slice(b);
    if (/÷ $/.test(before) || /× $/.test(before) || /^ ÷/.test(next) || /[A-Za-z0-9)\]]$/.test(before)) continue;
    if (!/[([][^()[\]]* [^()[\]]*[)\]]/.test(num) && !/^[([].* /.test(den) && !(num.includes(A) || den.includes(A)) && !/ × .* × /.test(den)) continue;
    if (num.includes(M) && den.includes(M)) continue;                                                       // ½ ÷ ¾ stays, because it is easier to work with
    if (num.length > 46 || den.length > 46 || new RegExp(`^${A}[^ ]{1,9}${Z}$`).test(num) || new RegExp(`^${A}[^ ]{1,9}${Z}$`).test(den)) continue;
    t = t.slice(0, a) + A + bare(num) + OVER + bare(den) + Z + next; at = a + 1;
  }
  return t.replaceAll(OVER, M);
}
export function toMarkup(src) {
  let t = src;
  // x^(…) → x^{…}
  for (let i = 0; i < 6; i++) t = t.replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g, '^{$1}');
  t = t.replace(/\^(−?\d+(?:\.\d+)?|[a-z])(?![\w}])/g, '^{$1}');
  for (let i = 0; i < 3; i++) t = t.replace(/([√∛])\(((?:[^()]|\([^()]*\))*)\)/g, '$1{$2}');
  t = t.replace(/([√∛])(\d+(?:\.\d+)?|[a-z])/g, '$1{$2}');
  t = t.replace(/\bd(²?)([A-Za-zθ]?)\/d([A-Za-zθ])(²?)(?![\w])/g, (m, a, x, y, b) => (x || a ? `${A}d${a}${x}${M}d${y}${b}${Z}` : m));
  t = t.replace(/([)\]}\w²³¹]) \/ (?=[(\[√]|[A-Z]{1,3}(?![a-z])|\d)/g, '$1/');
  t = divisions(fractions(t));
  // (½)(…) → ½(…). After a number the brackets stay: 3(½) is not 3½
  t = t.replace(new RegExp(`(^|[^\\w)\\]}…${Z}${POW}])\\((${A}[^${A}${Z}]*${Z})\\)(?![${POW}^\\d])`, 'g'), '$1$2');
  return t.replaceAll(A, '[').replaceAll(M, '//').replaceAll(Z, ']');
}
export const say = (s) => tex(toMarkup(s));
