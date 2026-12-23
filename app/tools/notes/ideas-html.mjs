/* The rule and the worked example of every idea as ready HTML, for sheets.py:  node ideas-html.mjs <out.json> */
import fs from 'node:fs';
import { tex, TEX_CSS } from '../../src/book/markup.js';
import { IDEAS } from '../../src/book/paper1.js';
import { IDEAS2 } from '../../src/book/paper2.js';
import { IDEASF } from '../../src/book/fpm.js';
import { IDEASS } from '../../src/book/s1.js';
import { say } from '../../src/book/say.js';
import { PRACTICE } from '../../src/book/practice.js';
const rule = (x) => { const f = x.how.filter((h) => /[=<>÷≥≤]/.test(h.replace(/\{[^}]*\}/g, ''))); return (f.length > 1 ? f.slice(0, 4) : f.length && x.how.length > 1 ? x.how.filter((h, i) => h === f[0] || i < 2).slice(0, 3) : x.how.slice(0, 3)).map(tex); };
const o = {}; for (const [b, L] of [['p1', IDEAS], ['p2', IDEAS2], ['f', IDEASF], ['s', IDEASS]]) for (const x of L) o[b + ':' + x.id] = { t: tex(x.t), what: tex(x.what), rule: rule(x), q: tex(x.ex.q), s: x.ex.s.map(([w, m]) => [tex(w), tex(m)]), a: tex(x.ex.a) };
/* the short answers of all practice questions, with real fractions and roots */
globalThis.window = globalThis; (0, eval)(fs.readFileSync(new URL('../../../qhelp.js', import.meta.url), 'utf8'));
const ans = {};
for (const k of new Set(Object.values(PRACTICE).join(' ').split(' '))) {
  const l = ((globalThis.APQH[k] || {}).e || []).find((x) => /^Answers?:/i.test(x)); if (!l) continue;
  ans[k] = l.replace(/^Answers?:\s*/i, '').split(/;\s+(?=\([a-z]+\))/).map((x) => { const m = /^(\([a-z]+\)(?:\([ivx]+\))?)\s*(.*)$/.exec(x); return m ? `${m[1]} ${say(m[2])}` : say(x); }).join('; &nbsp;');
}
fs.writeFileSync(process.argv[2], JSON.stringify({ css: TEX_CSS, ideas: o, ans })); console.log(Object.keys(ans).length, 'answers'); console.log(Object.keys(o).length, 'ideas');
