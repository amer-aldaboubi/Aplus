/*
  Turns the short markup of the notes into HTML.
    [a//b] fraction   ^{..} power   _{..} small number below   √{..} ∛{..} root   vec{AB} arrow   col{a//b} column vector
    sum{r = 1//30} sigma with limits   int{0//2} integral with limits   ~3 recurring dot (X ~ N stays as it is)   **a** bold   three spaces = a gap
  The text is our own, so the result is safe to put in the page.
*/
const UP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', '⁽': '(', '⁾': ')', 'ᐟ': '/', 'ⁿ': 'n', 'ˣ': 'x', 'ʸ': 'y', 'ᵃ': 'a', 'ᵇ': 'b', 'ᵏ': 'k', 'ᵐ': 'm', 'ᵖ': 'p', 'ᵗ': 't' };
const DN = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', 'ₓ': 'x', 'ₐ': 'a' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function close(s, i) {
  const o = s[i], c = o === '[' ? ']' : '}';
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === o) d++;
    else if (s[j] === c && --d === 0) return j;
  }
  return -1;
}
/** The bracket that closes the "(" at place i, or -1. */
function pair(s, i) { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && --d === 0) return j; } return -1; }
/** The text without what stands in inner (…) and in powers {…}. */
function flat(s) { let o = '', d = 0; for (const c of s) { if (c === '(' || c === '{') d++; if (!d) o += c; if (c === ')' || c === '}') d--; } return o; }
/** About what the reader sees: of a fraction only its longer half. */
function shown(s) { let o = s, b; do { b = o; o = o.replace(/\[([^[\]]*)\/\/([^[\]]*)\]/g, (m, x, y) => (x.length > y.length ? x : y)); } while (o !== b); return o.replace(/[{}^_*~]/g, ''); }
/** Split at the first "//" that is not inside another bracket. */
function two(s) {
  let d = 0;
  for (let j = 0; j < s.length - 1; j++) {
    if (s[j] === '[' || s[j] === '{') d++;
    else if (s[j] === ']' || s[j] === '}') d--;
    else if (!d && s[j] === '/' && s[j + 1] === '/') return [s.slice(0, j), s.slice(j + 2)];
  }
  return null;
}

/** The parts of a line that stand next to each other with a gap (three spaces) between them. */
function parts(s) {
  const o = []; let d = 0, t = '';
  for (let j = 0; j < s.length; j++) {
    if (s[j] === '[' || s[j] === '{') d++; else if (s[j] === ']' || s[j] === '}') d--;
    if (d <= 0 && s.startsWith('   ', j)) { while (s[j + 1] === ' ') j++; if (t.trim()) o.push(t); t = ''; } else t += s[j];
  }
  if (t.trim()) o.push(t);
  return o;
}

const WORD2 = new Set('th st nd rd he co re or so is to of in by at as no cm mm km kg ml do we it on up be if go an ln am pm me my us vs'.split(' '));
/* capital words that are English, not points of a diagram */
const CAPS = new Set('LQ UQ HCF LCM SSS SAS ASA RHS IQR OK TV BOTH NOT EVERY ALL ONE TWO THREE ADD SUM NEW OLD TOP WHOLE LINE CURVE SAME LEAST FIRST SUBTRACT MULTIPLY DIVIDE PRODUCT DIFFERENT END MINUS PLUS GREATEST BEFORE AFTER ONLY RADIAN MIDPOINT MINIMUM MAXIMUM UP DOWN EDGE FACE VARIANCE GIVEN BETWEEN FROM EVERYTHING EQUAL OPPOSITE HALF NUMBER OR NONE ALWAYS IN OUT LEFT RIGHT SLANTED LENGTH SHORTEST SMALL VALUE AREA AND ALONG CAUSES ALSO SHARE BIG LONG TOTAL SMALLER BIGGER ON OUTSIDE INSIDE HOW WANT PER NEGATIVE POSITIVE'.split(' '));
/** Letters that stand for numbers, points or lines are set in italics, like in the exam papers. */
function word(w, before, after) {
  const b = before.replace(/\s+$/, ''), prev = b.slice(-1), next = after.replace(/^\s+/, ''), n0 = next[0] || '';
  const op = /[=+−×÷<>≤≥≈(,|∩∪∈∉⊂→±√^/]/, opn = /[=+−×÷<>≤≥≈),|∩∪∈∉⊂′→±^_/([]/;
  if (w.length === 1) {
    // names of functions stand upright, like in the exam papers: f(x), g⁻¹(x), P(A), E(X), N(40, 16), F(3). The point P(2, 5) stays in italics
    if (/^[fgF]$/.test(w) && /^(?:[⁻¹′″'²]|\^\{[^}]*\})*\(/.test(after)) return false;
    if (w === 'h' && /^[⁻¹′″]*\((x|t|−?\d+)\)/.test(after)) return false;
    if (/^[PEN]$/.test(w) && /^\([^()]*([A-Z]|[a-z]{3,}|μ)/.test(after)) return false;
    if (w === 'N' && /~\s*$/.test(before)) return false;
    if (w === 'd' && /^θ/.test(after)) return false;
    // units after a number stay upright: 6.4 m, 9 s, 20°C, 15 m/s, 90 km/h
    if (w === 'D' && /\d$/.test(before)) return false;
    if (/[mgshlCF]/.test(w) && (/\d\s$/.test(before) || (/°$/.test(before)) || /(\d\s(m|km|g|kg)|cm|km|kg|\bm|\bg)\/$/.test(before)) && !/^\s*[=<>≤≥]/.test(after)) return false;
    if (/[mg]/.test(w) && /^\/(s|cm|m|km|h|litre)/.test(after)) return false;
    if (w === 'm' && /(\]|(^|[^A-Za-z])[a-z])\s$/.test(before)) return false;                // x m, 8/3 m
    if (w === 's' && /[’']$/.test(before)) return false;                                    // Sara's
    if (/[mgsh]/.test(w) && /(^|[^A-Za-z])(cm|km|mm|ml|kg|m|[a-z]{4,})([²³]|\^\{[23]\})?\/$/.test(before)) return false;                      // newtons/m², cm²/s
    if (/[mg]/.test(w) && (/(^|[^\d.])1\s$/.test(before) || /\b(cm|km|mm|kg)([²³]|\^\{[23]\})?\s(to|or|into)\s$/.test(before) || /^([²³]|\^\{[23]\})?\s(to|into)\s(km|cm|mm|kg|litres?)\b/.test(after) || /^\s÷\scm/.test(after))) return false;
    if (/^[CFSUVXZ]$/.test(w) && /^\s(shape|angles)\b/.test(after)) return false;
    if (w === 'a' && (/∫\s*$/.test(before) || (/\b[Mm]ake\s$/.test(before) && /^\sthe subject/.test(after)))) return true;
    if (w === 'a') {   // the letter a, or the English word: "a and d", "the a cancels", but "a number"
      const x = /^\s([a-z]+)/.exec(after);
      if (x && /^(and|or|is|to|in|when|cancels|gives|are|means|must|moves|slides|shifts|stretches|has|can|cannot|goes|stays|makes|tells|becomes|was|if|as|on|from|with|by|into|first|again|here|twice|disappears|takes)$/.test(x[1])) return true;
      if (x && x[1].length > 1 && !/^(sin|cos|tan)$/.test(x[1])) return false;
    }
    if (w === 'a') return /^\*\*[a-z]\*\*/.test(after) || /^([.,;:!?]|$| :|[⁰-⁹¹²³⁺⁻ⁿˣᵐ₁₂₃])/.test(after) || op.test(prev) || opn.test(n0) || /[0-9)}\]]$/.test(before) || /^[(0-9^_{]/.test(after) || (n0 === '' && op.test(prev)) || (/^(and|or|is the|in front)/.test(next) && /[=(,]|(^|find|of)$/.test(b.slice(-4))) || (/\b[Ss]ides? $/.test(before) && /^( is| and|,)/.test(after));
    if (w === 'A' && /[a-z0-9,)′∉∈⊂]\s*$/.test(before) && !/\(([a-z]|i{2,3}|iv|vi?)\)\s*$/.test(before) && !/^\sU\b/.test(after)) return true;   // a capital A inside a sentence is a letter, never the article
    if (w === 'A' && /^\sU\b/.test(after)) return false;
    if (w === 'A') return !/^ (?!is\b|and\b|to\b|or\b|gets\b|happens\b|only\b|then\b|on\b|with\b|by\b|has mass\b)[a-z]/.test(after) || op.test(prev);
    return w !== 'I' && w !== 'U';
  }
  if (/^[A-Z]{2,5}$/.test(w)) return !CAPS.has(w);
  if (/^(fg|gf|ff|gg|hg|gh|fh|hf)$/.test(w) && /^\(/.test(after)) return false;
  if (/^d[a-zA-Z]$/.test(w)) return w !== 'do';
  if (/^[a-k][XYEZ]$/.test(w)) return true;
  if (/^[a-z]{2}$/.test(w)) return !WORD2.has(w) || ((w === 'at' || w === 'by') && /[+−=]$/.test(b));
  if (/^(abc|bcd|xyz|nab|ghk|nax)$/.test(w)) return true;
  return false;
}

/* the root sign is drawn, so that it always joins its line and grows with a fraction. The letter √ stays in the text for copying */
const ROOT = Object.fromEntries(['√', '∛'].map((c) => [c, `${c === '∛' ? '<span class="ri">3</span>' : ''}<svg class="rs" viewBox="0 0 12 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 12.2 3 10.8 6.300 19 11.700 0"/></svg><span class="rx">${c}</span>`]));
/** 1 000 000, 12 cm, sin A, log 5 and (x − 3) are never cut at the end of a line. */
const glue = (s) => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(?:cm|mm|km|kg|ml|m|g|s)(?![A-Za-z]))/g, '$1\u00a0')
  .replace(/ ([∪∩|]) (?=\S)/g, '\u00a0$1\u2060\u00a0').replace(/\(([CFZ]) shape\)/g, '($1\u00a0shape)')
  .replace(/(^|[^A-Za-z0-9α-ω])([A-Za-zα-ω]{1,2}) = (?=−?\d[\d.]*(?![\d/^]))/g, '$1$2\u00a0=\u00a0').replace(/\((−?[A-Za-z\d.]+), (−?[A-Za-z\d.]+)\)/g, '($1,\u00a0$2)').replace(/\((−?[\w.²³]+) ([+−×]) (−?[\w.²³]+)\)/g, '($1\u00a0$2\u00a0$3)')
  .replace(/\b(sin|cos|tan|log|ln)((?:\^\{[^}]*\}|_\{[^}]*\}|[⁻¹²]+)?) (?=\(|\d|[A-Za-zα-ω](?![a-z]))/g, '$1$2\u00a0')
  .replace(/(^|[\s(])([^\s()[\]{}]{1,6}) ([+−×÷]) ((?:[^\s()[\]{}√]{0,4}√(?:\{[^{}\s]{1,5}\}|[\da-z]{1,3})|[^\s()[\]{}√]{1,6}))(?=[\s.,;:)]|$)/g, '$1$2\u00a0$3\u00a0$4')        // 5 + 2√3 inside a sentence
  .replace(/([\dA-Za-zπ)])(√(?:\{[^{}\s]{1,5}\}|[\da-z]{1,3}))(?![\dA-Za-z{])/g, '$1\u2060$2').replace(/ ([=≈]) (?=\S)/g, ' $1\u00a0');
export function tex(src) {
  const s = glue(src);
  const P = / {3}/.test(s) ? parts(s) : null;
  if (P && P.length > 1) return P.map((p) => `<span class="pc">${tex(p)}</span>`).join(' ');   // parts with a gap between them go to the next line as a whole
  let out = '', i = 0, bold = false;
  const tall = new Map();
  const N = s.length;
  const arg = (k) => { const j = close(s, k); return j < 0 ? null : [s.slice(k + 1, j), j + 1]; };
  while (i < N) {
    const c = s[i];
    if (s.startsWith('**', i)) { out += bold ? '</b>' : '<b>'; bold = !bold; i += 2; continue; }
    if (c === '−' && s[i + 1] === '[') {   // the sign of a fraction stays with it
      const a = arg(i + 1), p = a && two(a[0]);
      if (p) { out += `<span class="nb">−<span class="fr"><span>${tex(p[0])}</span><span>${tex(p[1])}</span></span></span>`; i = a[1]; continue; }
    }
    if (c === '[') {
      const a = arg(i), p = a && two(a[0]);
      if (p) { out += `<span class="fr"><span>${tex(p[0])}</span><span>${tex(p[1])}</span></span>`; i = a[1]; continue; }
      if (a && a[0].includes('//')) { out += '<span class="bp">[</span>'; tall.set(a[1] - 1, false); i++; continue; }        // [x²/2 − x] with a tall fraction inside
    }
    if (c === ']' && tall.has(i)) { out += '<span class="bp">]</span>'; i++; continue; }
    if (c === '(') {
      const lab = /^\((a|b|c|d|e|i|ii|iii|iv)\)(?=\s|$|[.,;:)]|\((?:i|ii|iii|iv|a|b|c)\))/.exec(s.slice(i));
      if (lab && (!/[A-Za-z0-9)\]′¹]$/.test(s.slice(0, i)) || /(^|\s)\((?:[a-h]|i{1,3}|iv)\)$/.test(s.slice(0, i)))) { out += lab[0]; i += lab[0].length; continue; }   // part labels (a), (b) stand upright
      const e = pair(s, i); if (e > 0 && /\[[^\]]*\/\//.test(flat(s.slice(i + 1, e)))) { const inner = s.slice(i + 1, e), short = shown(inner).length + 2 * inner.split('//').length < 27; out += `${short ? '<span class="nb">' : ''}<span class="bp">(</span>`; tall.set(e, short); i++; continue; }
    }
    if (c === ')' && tall.has(i)) {
      const short = tall.get(i); out += '<span class="bp">)</span>'; i++;
      if (short) {
        const p = s[i] === '^' && s[i + 1] === '{' ? arg(i + 1) : null; let t = '';
        if (p) { t = p[0]; i = p[1]; } else while (i < N && UP[s[i]]) t += UP[s[i++]];
        out += `${t ? `<sup>${tex(t)}</sup>` : ''}</span>`;
      }
      continue;
    }
    if ((c === '^' || c === '_') && s[i + 1] === '{') { const a = arg(i + 1); if (a) { out += c === '^' ? `<sup>${tex(a[0])}</sup>` : `<sub>${tex(a[0])}</sub>`; i = a[1]; continue; } }
    if (c === '√' || c === '∛') { const r = /^(\d+(?:\.\d+)?|[a-z](?![a-z]))/.exec(s.slice(i + 1)); if (r) { out += `<span class="rt${c === '∛' ? ' r3' : ''}">${ROOT[c]}<span class="rb">${tex(r[1])}</span></span>`; i += 1 + r[1].length; continue; } }
    if ((c === '√' || c === '∛') && s[i + 1] === '{') { const a = arg(i + 1); if (a) { out += `<span class="rt${c === '∛' ? ' r3' : ''}">${ROOT[c]}<span class="rb">${tex(a[0])}</span></span>`; i = a[1]; continue; } }
    const f = /^(vec|col|sum|int|lim)\{/.exec(s.slice(i, i + 4));
    if (f) {
      const a = arg(i + 3);
      if (a) {
        const p = two(a[0]);
        if (f[1] === 'vec') out += `<span class="vec">${esc(a[0])}</span>`;
        else if (f[1] === 'col') out += `<span class="col"><span>${tex(p[0])}</span><span>${tex(p[1])}</span></span>`;
        else if (f[1] === 'sum') out += `<span class="sum"><small>${tex(p[1])}</small><span>Σ</span><small>${tex(p[0])}</small></span>`;
        else if (f[1] === 'lim') out += `<span class="int lm"><span class="lim"><small>${tex(p[1])}</small><small>${tex(p[0])}</small></span></span>`;
        else out += `<span class="int"><span>∫</span><span class="lim"><small>${tex(p[1])}</small><small>${tex(p[0])}</small></span></span>`;
        i = a[1]; continue;
      }
    }
    if (c === '~' && /[0-9a-z]/.test(s[i + 1] || '')) { out += `<span class="rec">${s[i + 1]}</span>`; i += 2; continue; }   // 0.4~3. In X ~ N(40, 16) the sign stays
    if (UP[c] || DN[c]) {
      const M = UP[c] ? UP : DN; let t = '';
      while (i < N && M[s[i]]) t += M[s[i++]];
      out += M === UP ? `<sup>${tex(t)}</sup>` : `<sub>${tex(t)}</sub>`; continue;
    }
    const g = /^ {3,}/.exec(s.slice(i));
    if (g) { out += '<span class="gap"></span> '; i += g[0].length; continue; }
    const w = /^[A-Za-z]+/.exec(s.slice(i));
    if (w && w[0].length === 1 && bold && s.slice(i - 2, i) === '**' && s.slice(i + 1, i + 3) === '**') { out += w[0]; i++; continue; }   // vectors **a**, **i** are bold and upright, like in the exam
    if (w) { out += word(w[0], s.slice(0, i), s.slice(i + w[0].length)) ? (/^d[a-zA-Z]$/.test(w[0]) && w[0] !== 'dn' ? `d<i>${w[0][1]}</i>` : /^[a-k]E$/.test(w[0]) && s[i + 2] === '(' ? `<i>${w[0][0]}</i>E` : `<i>${w[0]}</i>`) : w[0]; i += w[0].length; continue; }
    if (c === '✓') { out += '<svg class="yes" viewBox="0 0 20 18" role="img" aria-label="right"><path d="M2 10c3 1.500 4 3.500 5 6C9.500 9.500 13 5 18.500 2"/></svg>'; i++; continue; }
    if (c === '✗') { out += '<svg class="nope" viewBox="0 0 20 18" role="img" aria-label="wrong"><path d="M3 2.500 17 16M16.500 2 4 16"/></svg>'; i++; continue; }
    if (c === '′') { out += '<span class="pm">\'</span>'; i++; continue; }        // f′(x): the handwriting font has no ′
    if (/[αβθλμσδξ]/.test(c)) { out += `<i>${c}</i>`; i++; continue; }
    out += esc(c); i++;
  }
  return out + (bold ? '</b>' : '');
}

export const TEX_CSS = `
.yes,.nope{display:inline-block;width:.95em;height:.85em;vertical-align:-.05em;fill:none;stroke:#1C7C46;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}.nope{stroke:#C81E2B}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.12;margin:0 .14em;font-size:.88em}
.fr>span{padding:0 .22em .06em;display:block;white-space:nowrap}.fr>span+span{border-top:.075em solid currentColor;padding-top:.1em}
.fr .fr{font-size:.86em}
.nb{white-space:nowrap}.bp{font-size:1.75em;vertical-align:middle;font-weight:300;line-height:.6;margin:0 -.03em}
sup,sub{font-size:.7em;line-height:0}sup{vertical-align:.46em}sub{vertical-align:-.24em}sup .fr{font-size:.8em}.bp+sup{vertical-align:1.3em}
.rt{display:inline-block;position:relative;white-space:nowrap;margin:0 .03em}.rs{position:absolute;left:0;top:0;width:.58em;height:calc(100% - .06em);overflow:visible;fill:none;stroke:currentColor;stroke-width:.07em}.rs path{vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}.rb{display:inline-block;margin-left:.57em;border-top:.07em solid currentColor;padding:.09em .1em 0 .06em;line-height:1.1}.rx{font-size:0}.r3{padding-left:.16em}.r3 .rs{left:.16em}.ri{position:absolute;left:0;top:-.1em;font-size:.55em;line-height:1}
.vec{position:relative;font-style:italic;display:inline-block;padding-top:.02em}.vec::before{content:'';position:absolute;left:.04em;right:.02em;top:.02em;border-top:.065em solid currentColor}.vec::after{content:'';position:absolute;right:.02em;top:-.055em;width:.17em;height:.17em;border-top:.065em solid currentColor;border-right:.065em solid currentColor;transform:rotate(45deg)}
.col{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.16;padding:0 .3em;margin:0 .1em;position:relative;font-size:.92em}
.col::before,.col::after{content:'';position:absolute;top:0;bottom:0;width:.28em;border:.075em solid currentColor}.col::before{left:0;border-right:0;border-radius:.4em 0 0 .4em/1em 0 0 1em;border-top-width:0;border-bottom-width:0}.col::after{right:0;border-left:0;border-radius:0 .4em .4em 0/0 1em 1em 0;border-top-width:0;border-bottom-width:0}
.sum{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1;margin:0 .12em}.sum>span{font-size:1.5em;line-height:.95}.sum small,.lim small{font-size:.62em;line-height:1.1;white-space:nowrap}
.int{display:inline-flex;align-items:center;vertical-align:middle;margin:0 .1em 0 0}.int>span:first-child{font-size:1.75em;line-height:1;font-weight:300}.lim{display:inline-flex;flex-direction:column;justify-content:space-between;height:2.1em;margin-left:.02em}.int.lm>.lim{font-size:1em;height:1.9em}
.rec{position:relative;display:inline-block}.rec::before{content:'';position:absolute;left:50%;top:.02em;width:.14em;height:.14em;border-radius:9px;background:currentColor;transform:translateX(-40%)}
.tg{display:inline-block;max-width:100%;baseline-source:first;text-indent:0}.gap{display:inline-block;width:1.7em}.pc{display:inline-block;baseline-source:first;margin-right:1.7em}.pc:last-child{margin-right:0}
`;
