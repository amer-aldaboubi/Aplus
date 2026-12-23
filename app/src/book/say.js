/* The worked steps are typed as plain text ("x^(1/2)", "4x²/3", "√(4 − x)"). This turns one line into clear maths. */
import { tex } from './markup.js';

const UNIT = /^(km|m|cm|mm|g|kg|N|l|L|ml|miles?|s|h|hours?|min|minutes?|and|or|he|she|yes|no|up|down)$/;
/** "why: maths" → [why, maths]. A line without a clear split stays whole. */
export function split(line) {
  const m = /^([^:=]{3,110}):\s+(.*\d.*|.*=.*)$/.exec(line);
  return m && !/^(so|then|and)$/i.test(m[1]) ? [m[1], m[2]] : [line, ''];
}
export function toMarkup(s) {
  let t = s;
  // x^(…) → x^{…}
  for (let i = 0; i < 6; i++) t = t.replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g, '^{$1}');
  t = t.replace(/\^(−?\d+(?:\.\d+)?|[a-z])(?![\w}])/g, '^{$1}');
  t = t.replace(/([√∛])\(((?:[^()]|\([^()]*\))*)\)/g, '$1{$2}').replace(/([√∛])(\d+(?:\.\d+)?|[a-z])/g, '$1{$2}');
  t = t.replace(/\bd(²?)([A-Za-zθ])\/d([A-Za-zθ])(²?)(?![\w])/g, '[d$1$2//d$3$4]');
  // simple fractions: 3/4, x/2, 5π/6, AB/2, (x + 1)/2, 3/(x − 1). "sin 2x/2" and "1/2x" stay on one line, because they could be read in two ways.
  const S = '[²³¹⁰⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᐟ]', trig = '(?:sin|cos|tan)[²³]?\\s?(?:[0-9.]*(?:[A-Z]{1,3}|[xyθαβ])°?|[0-9.]+°|\\([^()]*\\))';
  const pow = `(?:${S}+|\\^\\{[^{}]*\\})?`;
  const side = `(?:${trig}|\\((?:[^()\\[\\]]|\\([^()]*\\))*\\)${pow}|[0-9.]*(?:[√∛]\\{[^{}]*\\})|[A-Z]{2,3}|[0-9.]*(?:[a-zπθαβ]${pow}){1,3}(?![a-z])|[0-9]+(?:\\.[0-9]+)?${pow})`;
  const re = new RegExp('(^|[^\\w./)}\\]²³¹⁰⁴⁵⁶⁷⁸⁹ⁿˣ])(' + side + ')\\/(' + side + ')(?![\\w/(²³¹⁰⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᐟ^√θαβπ…]|\\.\\d)', 'g'), T = /^(sin|cos|tan)/;
  const bare = (x) => (/^\(.*\)$/.test(x) ? x.slice(1, -1) : x);
  for (let i = 0; i < 2; i++) {
    t = t.replace(re, (m, pre, x, y, at, all) => (/^(sin|cos|tan|log|ln)[²³]?$/.test(x) || /^(sin|cos|tan|log|ln)[²³]?$/.test(y) || (T.test(x) && !T.test(y) && !/^[a-z]$/.test(y)) || UNIT.test(x) || UNIT.test(y) || (x.length > 24 && y.length > 24) || /(sin|cos|tan|ln|log[₀-₉]*|√)\s?$/.test(all.slice(0, at) + pre) || (/^\d+$/.test(x) && /^\d+[a-zπθ]/.test(y)) ? m : `${pre}[${bare(x)}//${bare(y)}]`));
  }
  return t;
}
export const say = (s) => tex(toMarkup(s));
