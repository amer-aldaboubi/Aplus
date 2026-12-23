/*
  One worked step → short lines, so that a student reads one small thing at a time.
    { t }                       a sentence
    { t, pen: true }            one line of maths
    { l, r: [..], pen: true }   the same thing worked out: the left side once, then one "=" on each line
*/
import { tex } from '../book/markup';
import { toMarkup } from '../book/say';

export const cap = (t) => (/^(?!(?:sin|cos|tan|log|ln|lg)\b)(?:[a-z]{3,}|if|we|to|in|at|on|so|by|do|it|is|of|no|as|an|or|go|be|up|a(?= [a-z]{3,}))\b(?! ?=|[(²³{])/.test(t) ? t[0].toUpperCase() + t.slice(1) : t);
const REL = /[=≈<>≤≥≠]/, EQ = /[=≈]/;
/* words that may stand inside a line of maths */
const MATHS = /^(sin|cos|tan|log|ln|lg|cosec|sec|cot|cm|mm|km|kg|ml|cl|of|angle|half|hcf|lcm|let|or|and|to|miles?|hours?|minutes?|seconds?|litres?|units?|marks?|people|degrees?|years?|days?|rupees|pounds|dollars|euros|cubic|square|significant|figures?|decimal|places?|max|min|pence|cents|tonnes?|metres?|grams?|rem|nth|triangle|sector)$/i;
const SHORT = new Set('is at to in on if by as it or so do no up us we be he the for has was are but not can get got put use set its two six ten one per any all out off who how why now new old big low top bar sum row end add did see say try red has had his her she you our and too run way far odd yet own few'.split(' '));
/* a name in front of "=" may have words, but none of these: they show that it is a sentence */
const VERB = /\b(when|where|has|have|gives?|is|are|was|were|^at|so|if|because|which|that|then|put|set|cross(?:es)?|means|we|it|this|there|gets?|got|must|be|both|since|using|with|find|choose|use|needs?|can|cannot|as|makes?|write|written|says?|passes|meets?|goes|touches|lies|also|but|from|take|try|look|draw|read|add|subtract|multiply|divide|does|by|see|starts?|ends?|same|told|know|want|check|here|equals?|becomes|into|until|after|before|while|its|they|these|those|either)\b/i;
const badWords = (t) => (t.replace(/\b(?:int|lim)\{[^{}]*\}/g, ' ').replace(/(?<=\S )\([^()=]*\)$/, (x) => (/[a-z]{3}/.test(x) ? ' ' : x)).match(/[A-Za-z]{2,}/g) || []).filter((w) => !MATHS.test(w) && !/^[A-Z]{2,4}$/.test(w) && (w.length > 3 || SHORT.has(w.toLowerCase())));
const pure = (t) => badWords(t).length === 0;
const sum = (t) => REL.test(t) || /[\d)²³a-z]\s*[+−×÷]\s*[\d(√a-z]/.test(t);
/** a line of maths, or a list of points or numbers */
const mathsy = (t) => pure(t) && (sum(t) || /^\(?−?[\d.]/.test(t) || /→/.test(t));

/** the places that are not inside brackets */
function free(s) { const o = []; let d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d = Math.max(0, d - 1); else if (!d) o.push(i); } return o; }
const equals = (t) => free(t).filter((i) => EQ.test(t[i]));
/** Cut at a separator that is not inside brackets → [[separator, text], …] */
function cut(s, re) {
  const ok = new Set(free(s)), o = []; let from = 0, sep = '';
  for (const m of s.matchAll(re)) { if (!ok.has(m.index)) continue; o.push([sep, s.slice(from, m.index).trim()]); sep = m[0].trim(); from = m.index + m[0].length; }
  o.push([sep, s.slice(from).trim()]); return o.filter((x) => x[1]);
}
const close = (m, o) => { let d = 0; for (let j = o; j < m.length; j++) { if ('([{'.includes(m[j])) d++; else if (')]}'.includes(m[j]) && --d === 0) return j; } return m.length; };
const over = (t) => { let d = 0; for (let i = 0; i < t.length - 1; i++) { if ('([{'.includes(t[i])) d++; else if (')]}'.includes(t[i])) d--; else if (!d && t[i] === '/' && t[i + 1] === '/') return [t.slice(0, i), t.slice(i + 2)]; } return null; };
/** How long the line looks on the page, in letters: a fraction is as long as its longer half, powers count less. */
function long(m) {
  let w = 0;
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c === '[') { const j = close(m, i), p = over(m.slice(i + 1, j)); if (p) { w += 0.88 * Math.max(long(p[0]), long(p[1])) + 1.4; i = j; continue; } }
    if (c === '{') { const j = close(m, i), x = m.slice(i + 1, j), a = m[i - 1], p = over(x); w += a === '^' || a === '_' ? 0.65 * long(x) : a === '√' || a === '∛' ? long(x) + 0.4 : p ? 0.62 * Math.max(long(p[0]), long(p[1])) - 1.5 : long(x) - 2; i = j; continue; }
    if (c === '(' || c === ')') { w += c === '(' ? (/\/\//.test(m.slice(i, close(m, i))) ? 2.2 : 1.1) : 0; continue; }
    w += /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣʸᵃᵇᵏᵐᵖᵗ₀₁₂₃₄₅₆₇₈₉ₙₓₐ°′.,:;il^_]/.test(c) ? 0.6 : c === ' ' ? 0.62 : /[mwMWQO=+−×÷<>≤≥≈]/.test(c) ? 1.25 : 1;
  }
  return w;
}
export const width = (t) => long(toMarkup(t));
const WIDE = 25;
const drop = (t) => t.replace(/^(?:So|Then|Therefore|Hence|And|Now|Also|This gives|That gives|We get|so|then|and|also)[,:]?\s+(?=\S)/, '');
const end = (t) => t.replace(/…\.$/, '…').replace(/(?<![.…])\.$/, '').replace(/\. ✓$/, ' ✓').trim();
const full = (t) => { const x = cap(t.trim()); return /[.!?:…”✓]$/.test(x) || /^\(.*\)$/.test(x) ? x : x + '.'; };
const text = (t) => shorter(t).map((x) => ({ t: full(x) }));
export const count = (t) => t.split(/\s+/).filter((w) => /[A-Za-z]{2,}|\d/.test(w)).length;
/* where a long sentence may be cut: [the cut, the start of the new sentence, not in these sentences] */
const CUTS = [
  [/;\s+(?=\S)/g, ''],
  [/,\s+so\s+(?!that\b|on\b|far\b)(?=\S)/g, 'So '],
  [/,\s+but\s+(?=\S)/g, 'But '],
  [/,\s+(?:and\s+)?then\s+(?=\S)/g, 'Then ', /^(If|When|Once)\b/],
  [/,\s+which\s+(?=(?:is|are|means|gives|has|makes|cannot|does|must|adds?|goes|also)\b)/g, 'This '],
  [/,?\s+because\s+(?=(?:the|a|an|it|they|there|this|that|all|both|each|every|we|you|no|one|two|its|[A-Zα-ωa-z]\s?(?:=|is|are|has)|[A-Z]{1,4}\b|\d|[a-z]+ (?:is|are|has|have|cannot|can|goes|do|does|means))\b)/g, ''],
  [/,\s+where\s+(?=[A-Za-zα-ω][₀-₉²]?\s(?:is|=|means|stands)\b)/g, ''],
  [/,\s+and\s+(?=(?:the|it|this|that|they|there|we|you|its|each|both|then|use|find|draw|write|read|divide|multiply|add|subtract|put|take|check|choose|make|solve|join|keep|set|try|look|go|angle|[A-Z]{1,3}|[a-zα-ω])\s(?!.{0,18}(?:, |$)))/g, ''],
];
/** A long sentence → two or three short ones. */
export function shorter(src) {
  const t = src.trim();
  if (count(t) <= 12) return [t];
  const b = /^(.{20,}?)\s\(([^()]*(?:\([^()]*\)[^()]*)*)\)\.?$/.exec(t);                                         // a remark in brackets at the end
  if (b && count(b[2]) > 3 && !/[(]/.test(b[1].replace(/\([^()]*\)/g, '')) && !/^(or|and|not|in|on|at|to|with|for|like|say)\b/.test(b[2])) return [...shorter(b[1]), ...shorter(b[2])];
  for (const [re, start, no] of CUTS) {
    if (no && no.test(t)) continue;
    const P = cut(t, re).map((x) => x[1]);
    if (P.length < 2 || P.some((x) => count(x) < 2 && !REL.test(x)) || (/^(If|When|Because|Since|As)\b/.test(P[0]) && !/,/.test(P[0]))) continue;
    return P.flatMap((x, i) => shorter(i ? start + (start && !/^[A-Z][a-z]/.test(x) ? x : start ? x[0].toLowerCase() + x.slice(1) : x) : x));
  }
  return [t];
}

/** The left side of "=": maths, or a short name such as "Total area". */
const name = (l) => { if (/;|:(?= )/.test(l)) return false; if (pure(l)) return true; const o = l.replace(/\([^()]*\)/g, '()'); return !VERB.test(o) && (!/ [+−×÷] /.test(o) || /^[A-Za-z ]+(?: [+−×÷] [A-Za-z ]+)+$/.test(o)) && !/[,:;=<>≤≥]/.test(o) && o.split(/\s+/).length <= 8; };
const isChain = (t) => { const e = equals(t); if (!e.length) return false; const l = t.slice(0, e[0]).trim(), r = e.map((p, i) => t.slice(p + 1, e[i + 1]).trim()); return name(l) && r.every((x, i) => x && !/;|: /.test(x) && (pure(x) || /^\d+(st|nd|rd|th) \w+$|^\S+ of [A-Z]\w+$/.test(x) || (/ [+−×÷] /.test(x) && !VERB.test(x) && badWords(x).length < 8 && !/[,;:]\s/.test(x)) || (i === r.length - 1 && !VERB.test(x) && badWords(x).length < 5 && !/[,;:]\s/.test(x)))); };

/** A remark in brackets at the end: "125 ÷ 5 = 25 (because 5 × 25 = 125)" → [maths, remark] */
function remark(t) {
  if (!/\)$/.test(t)) return null;
  let d = 0, i = t.length - 1; for (; i > 0; i--) { if (t[i] === ')') d++; else if (t[i] === '(' && --d === 0) break; }
  const a = t.slice(0, i).trim(), b = t.slice(i + 1, -1).trim();
  if (i < 3 || t[i - 1] !== ' ' || /[=+−×÷<>≤≥,]$/.test(a)) return null;
  if (/^(\d|to|correct to) ?.*(s\.f|d\.p|significant|decimal)/.test(b)) return width(t.slice(equals(t).pop() || 0)) > WIDE + 2 ? [a, b] : null;
  return /=/.test(b) || (b.match(/[A-Za-z]{2,}/g) || []).filter((w) => !/^(sin|cos|tan)$/.test(w)).length > 1 ? [a, b] : null;
}
/** One piece of maths → its lines. */
function chain(src) {
  const t = end(drop(src)), eq = equals(t), k = remark(t);
  if (k && (mathsy(k[0]) || isChain(k[0]))) return [...chain(k[0]), ...pieces(k[1])];
  if ((t.match(/→/g) || []).length > 1) { const L = cut(t, /(?:,|;|\s+and)\s+(?=(?:\([^()]*\)|[^\s,()]+)\s→)/g); if (L.length > 1) return L.flatMap((x) => chain(x[1])); }
  if (width(t) <= WIDE + 1 && !(eq.length > 2 && isChain(t))) return [{ t, pen: true }];
  for (const re of [/,\s+(?:and\s+)?(?=[^,]{1,40}?\s?[=<>≤≥])|\s+(?:and|gives)\s+(?=[^,]{1,40}?\s?[=<>≤≥])/g, /,?\s+or\s+(?=[^,]{1,40}?\s?[=<>≤≥])/g]) {
    const L = cut(t, re);                                              // x = 2 and y = 5 − 7 × 2 = −9: two facts
    if (L.length > 1 && L.every((x) => REL.test(x[1]))) return L.flatMap(([sep, x]) => { const o = chain(x); if (/or$/.test(sep) && o[0].t) o[0].t = 'or ' + o[0].t; return o; });
  }
  if (!eq.length || !isChain(t) || (eq.length === 1 && width(t) <= WIDE + 2) || (eq.length <= 2 && width(t) <= WIDE)) return [{ t, pen: true }];
  const l = t.slice(0, eq[0]).trim(), r = eq.map((p, i) => t.slice(p, eq[i + 1]).trim());
  if (!l) return r.map((x) => ({ t: x, pen: true }));
  return [{ l: l.replace(/^The (?=[a-z])/, '').replace(/^[a-z](?=[a-z]{3,})(?!int\{)/, (c) => c.toUpperCase()), r, pen: true }];
}
/** Sentences. A point inside 0.5, "3 s.f." or "e.g." does not end one. */
export function sentences(t) {
  const o = []; let from = 0;
  for (const m of t.matchAll(/([.!?]|…(?=[")✓]* [A-Z][a-z]))(["”)✓]*)\s+(?=\S)/g)) {
    const till = m.index + m[1].length + m[2].length, s = t.slice(from, till), next = t.slice(m.index + m[0].length);
    if (/\b(e\.g|i\.e|s\.f|d\.p|approx|vs|etc|Q|no)\.$/i.test(s) && !/^[A-Z]/.test(next)) continue;
    if (/^[=+×÷<>≤≥≈,)✓]/.test(next) || (/\.\.\.$/.test(s) && !/^[A-Z]/.test(next))) continue;
    o.push(s); from = m.index + m[0].length;
  }
  o.push(t.slice(from)); return o.map((x) => x.trim()).filter(Boolean);
}

/** "why: maths" → two lines. */
export function pieces(s) {
  if (/^\(.*\)\.?$/.test(s) && free(s.replace(/\.$/, '')).length === 0) { const x = s.replace(/^\(|\)\.?$/g, ''); if (REL.test(x)) return pieces(x); }      // (Check: 3 × 4 = 12.)
  const at = free(s).find((i) => s[i] === ':' && s[i + 1] === ' ' && s[i - 1] !== ' ' && !/^ ?\d+(?: : \d+)*[.,]?$/.test(s.slice(i + 1)));
  if (at > 0 && at < 130) {
    const why = s.slice(0, at).trim(), rest = s.slice(at + 2).trim();
    if (/^(so|then|and)$/i.test(why)) return pieces(rest);
    {
      const eq = equals(rest).length;
      if (why.length <= 15 && eq <= 2 && width(s) <= WIDE + 1 && pure(rest) && REL.test(rest) && pure(why)) return [{ t: end(cap(s)), pen: true }];     // 10 to 15: 4 × 5 = 20
      const B = body(rest);
      if (/^(?:\d+|[A-Z]{1,3}\d?|[a-z]|[A-Z][₁₂₃]|\(\w+\))$/.test(why) && B[0].pen) { if (B[0].l) B[0].l = `${why}: ${B[0].l}`; else B[0].t = `${why}: ${B[0].t}`; return B; }     // a label: "C: y² = x − 1"
      const W = pure(why) && REL.test(why) && width(why) < 20 ? [{ t: why + ':', pen: true }] : text(why);
      if (B.some((x) => x.pen) && (sum(rest) || B.length > 1)) return [...W, ...B];
      return B.length > 1 ? [...W, ...B] : text(s);
    }
  }
  return body(s);
}
const has = (x) => { const t = end(drop(x)), k = remark(t); return mathsy(t) || isChain(t) || (!!k && (mathsy(k[0]) || isChain(k[0]))); };
function body(s) {
  // 1. clauses
  const w = /^(.*[=<>≤≥].*), (?:which|this) is ([^=]+)$/.exec(end(s));                                        // …= −19, which is less than 0
  if (w && has(w[1])) return [...body(w[1]), ...text(`This is ${w[2]}`)];
  const z = cut(end(s), /,\s+(?=(?:by|because|since|as|from|using|with|about|taking|where|for|to|but|not|as)\b)/g).map((x) => x[1]);        // …= 9, because 3 × 3 = 9
  if (z.length > 1 && !z[0].includes(';') && equals(z[0]).length && has(z[0])) return [...body(z[0]), ...text(z.slice(1).join(', '))];
  const P = cut(s, /;\s+(?=\S)|,?\s+so\s+(?:that\s+)?(?=\S)|,\s+then\s+(?=\S)|,\s+(?:which|this)\s+(?:gives|means|is)\s+(?=\S)|,\s+giving\s+(?=\S)/g).map((x) => x[1]);
  if (P.length > 1 && P.some(has) && P.every((x) => x.length > 2 || /^\d/.test(x))) return P.flatMap((x) => (P.length > 1 ? clause(x) : []));
  return clause(s);
}
function clause(s) {
  const t = end(s).replace(/^(So |Then |so |then )?(?:its|Its|his|His|her|Her) (?=[A-Za-z ]{2,24} = )/, 'The '), d = end(drop(t));
  if (has(t)) return chain(cap(d));
  // 2. "The gradient is (5 − 1)/2 = 2" → Gradient = (5 − 1)/2 = 2.  "The curve is y = x² − 4" → The curve is / y = x² − 4
  const y = /^(?:So |Then |so |then )?[Tt]he ([a-z][a-z0-9 ]{2,34}?) (?:is|are|=) ([^,]*[=≈][^,]*)$/.exec(t);
  if (y && !VERB.test(y[1])) {
    if (/^[^=≈]*[a-zA-Zθ][^=≈]*[=≈]/.test(y[2]) && !/^[^=≈]*\d\s*[°%]?\s*[+−×÷][^=≈]*[=≈]/.test(y[2])) { if (pure(y[2]) && width(t) > 44) return [{ t: cap(`the ${y[1]} is`) }, ...chain(y[2])]; }
    else if (isChain(`A = ${y[2]}`)) return chain(`${cap(y[1])} = ${y[2]}`);
  }
  const g = cut(t, /\s+gives\s+/g).map((x) => x[1]);
  if (g.length > 1 && g.every((x) => REL.test(x) && mathsy(x))) return width(t) <= WIDE + 1 ? [{ t, pen: true }] : g.flatMap(chain);
  // 3. "For x > 2, y = 3x − 1 = 5" → For x > 2: / y = …
  const p = /^(For|At|When|If|With|From|In|By|As|On|Using|After|Since|Because) ([^,]{1,60}), (.+)$/.exec(d);
  if (p && has(p[3]) && width(t) > 27) return [{ t: `${p[1]} ${p[2]}:` }, ...chain(cap(p[3]))];
  // 4. words, then a longer calculation: "The tangent there has 4y − 7x = −2 − 7 = −9"
  const e = equals(t);
  if (e.length > 1 || (e.length === 1 && width(t) > 48)) {
    const l = t.slice(0, e[0]).trimEnd(), w = [...l.matchAll(/\s+/g)].map((m) => m.index + m[0].length).filter((i) => free(l).includes(i - 1));
    for (const i of w) { const tail = l.slice(i), rest = t.slice(i); if (pure(tail) && !/^(of|to|and|or)\b|,/.test(tail) && !/^[+−×÷]/.test(tail) && isChain(rest) && l.slice(0, i).split(/\s+/).length > 2 && (e.length > 1 || width(rest) > 20)) return [{ t: cap(l.slice(0, i).trim()) }, ...chain(rest)]; }
  }
  return text(s);
}
/** "∫ from 0 to 3 of" and "[ … ] from 0 to 3" → limits beside the sign, as in a textbook */
const LIM = '(−?(?:(?:\\d+(?:\\.\\d+)?π?|π)(?:√\\d+)?(?:/\\d+)?|√\\d+|\\d*[a-z](?![a-z])))';
const limits = (t) => t.replace(new RegExp(`∫ ?from (?:x = |t = |θ = )?${LIM} to ${LIM}(?: of)?`, 'g'), 'int{$1//$2}').replace(new RegExp(`\\] from (?:x = |t = |θ = )?${LIM} to ${LIM}`, 'g'), ']lim{$1//$2}');
/** A long fraction or root cannot go on to the next line, so it is written smaller: 1 = normal size */
export function fit(t, room = 26) {
  const m = toMarkup(t); let big = 0;
  for (let i = 0; i < m.length; i++) if (m[i] === '[' || (m[i] === '√' && m[i + 1] === '{')) { const j = close(m, m[i] === '[' ? i : i + 1), x = m.slice(i, j + 1); if (m[i] !== '[' || over(x.slice(1, -1))) { big = Math.max(big, long(x)); i = j; } }
  return big > room ? Math.max(0.6, room / big) : 1;
}
/** One line of maths as HTML. When it is too long for the page it goes on below in front of a "+" or "−", and each term stays whole. */
export function lineHTML(m) {
  const at = free(m).filter((i) => (m[i] === '+' || m[i] === '−') && m[i - 1] === ' ' && m[i + 1] === ' ' && i > 1 && !/[=≈<>≤≥×÷(,]$/.test(m.slice(0, i - 1)));
  if (!at.length || / {3}/.test(m) || long(m) < 18) return tex(m);
  return [0, ...at].map((a, k, A) => m.slice(a, A[k + 1]).trim()).map((x) => `<span class="tg">${tex(x.replace(/ ([+−×÷=≈]) (?=\S)/g, ' $1\u00a0').replace(/^([+−=≈]) /, '$1\u00a0'))}</span>`).join(' ');
}
/** Side by side only when it fits on a phone: tan 2θ = … / = … */
export const beside = (x, room = 26) => { const l = width(x.l), r = Math.max(...x.r.map(width)); return l + r <= room || (l <= 3 && r <= room + 4); };
/** The hint: one short line for each part or sentence. */
export function hintOf(idea) {
  const t = limits(idea.replace(/\s*\(?\d+ marks?(?: in total)?(?: \([^)]*\))?\)?\.?\s*$/, ''));
  const P = t.split(/(?:^|(?<=[.;:!?])\s+)(?=\((?:[a-h]|i{1,3}|iv|v)\)(?:\s?\((?:[ivx]+|[a-h])\))?\s)/).filter(Boolean);
  return P.flatMap((p) => { const m = /^(\((?:[a-h]|i{1,3}|iv|v)\)(?:\s?\((?:[ivx]+|[a-h])\))?)\s+(.*)$/.exec(p); return m ? [{ part: m[1].replace(/\s/g, ''), t: sentences(m[2]).flatMap(shorter).map(full) }] : [{ part: '', t: sentences(p).flatMap(shorter).map(full) }]; });
}
export function linesOf(step, n) {
  const t = limits(step.replace(new RegExp('^Step ' + n + ':\\s*', 'i'), '').replace(/^Step \d+:\s*/, '').replace(/\s+/g, ' ').trim());
  const S = sentences(t);
  for (let i = 0; i < S.length - 1; i++) if (S[i][0] === '(' && !S[i].includes(')')) { const j = S.findIndex((x, n) => n > i && /\)[.]?$/.test(x)); if (j > 0) { S[i] = S[i].slice(1); S[j] = S[j].replace(/\)(\.?)$/, '$1'); } }    // (Two sentences in brackets.)
  return S.flatMap(pieces).map((x) => (x.t && !(x.pen && /^or /.test(x.t)) ? { ...x, t: cap(x.t) } : x));
}
