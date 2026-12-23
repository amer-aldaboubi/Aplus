/* The rules and the worked examples of every idea as ready HTML, for sheets.py:  node ideas-html.mjs <out.json> */
import fs from 'node:fs';
import { tex, TEX_CSS } from '../../src/book/markup.js';
import { IDEAS } from '../../src/book/paper1.js';
import { IDEAS2 } from '../../src/book/paper2.js';
import { IDEASF } from '../../src/book/fpm.js';
import { IDEASS } from '../../src/book/s1.js';
import { EASY } from '../../src/book/easy.js';
import { say } from '../../src/book/say.js';
import { PRACTICE } from '../../src/book/practice.js';
/* the easy example (first idea) and the exam example (second idea) of a worksheet */
const lines = (m) => m.split('\n').map(tex).join('<br>');
const example = (e) => ({ q: tex(e.q) + (e.fig ? `<span class="fg">${e.fig()}</span>` : ''), s: e.s.map(([w, m]) => [tex(w), lines(m)]), a: e.a ? tex(e.a) : lines(e.s[e.s.length - 1][1]) });
const o = {}; for (const [b, L] of [['p1', IDEAS], ['p2', IDEAS2], ['f', IDEASF], ['s', IDEASS]]) for (const x of L) { const e = EASY[x.id]; o[b + ':' + x.id] = { t: tex(x.t), what: tex(e.what), rule: e.rule.map(tex), before: (e.before || []).map(([r]) => tex(r)), easy: example(e.easy[0]), exam: example(e.ex) }; }
/* the short answers of all practice questions, with real fractions and roots */
globalThis.window = globalThis; (0, eval)(fs.readFileSync(new URL('../../../qhelp.js', import.meta.url), 'utf8'));
const ans = {};
for (const k of new Set(Object.values(PRACTICE).join(' ').split(' '))) {
  const l = ((globalThis.APQH[k] || {}).e || []).find((x) => /^Answers?:/i.test(x)); if (!l) continue;
  ans[k] = l.replace(/^Answers?:\s*/i, '').split(/;\s+(?=\([a-z]+\))/).map((x) => { const m = /^(\([a-z]+\)(?:\([ivx]+\))?)\s*(.*)$/.exec(x); return m ? `${m[1]} ${say(m[2])}` : say(x); }).join('; &nbsp;');
}
fs.writeFileSync(process.argv[2], JSON.stringify({ css: TEX_CSS, ideas: o, ans })); console.log(Object.keys(ans).length, 'answers'); console.log(Object.keys(o).length, 'ideas');
