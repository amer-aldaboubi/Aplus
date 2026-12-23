/* The rule and the worked example of every idea as ready HTML, for sheets.py:  node ideas-html.mjs <out.json> */
import fs from 'node:fs';
import { tex, TEX_CSS } from '../../src/book/markup.js';
import { IDEAS } from '../../src/book/paper1.js';
import { IDEAS2 } from '../../src/book/paper2.js';
import { IDEASF } from '../../src/book/fpm.js';
import { IDEASS } from '../../src/book/s1.js';
import { say } from '../../src/book/say.js';
import { PRACTICE } from '../../src/book/practice.js';
/* The "Remember" box of a worksheet shows every rule of the idea. Only steps that say nothing new ("Solve", "Simplify") are left out: idea → numbers of these lines */
const LEFT_OUT = Object.fromEntries(`N0:4 N1:3 N2:3 N3:3 P3:3 P4:3 P5:3 S2:3 A2:3 A4:3 E1:3 E2:3 E3:3 E5:3 G3:3 G4:3 T3:3 T5:3 T7:2 R1:3 C2:0,1 C3:3 H9:3
F2:3 V2:3 V3:3 Q2:3 Q3:2 Q5:3 Q6:3 L1:3 L4:2 D1:2 D2:2 D3:2 B3:2 O3:3 O4:2 O5:1 W1:3 M2:3 M4:0 Y1:3
fa1:4 fa5:1 fb1:3 fb2:4 fb4:4 fc1:3 fc2:3 fc4:2 fc5:2 fd2:3,5 fd3:0 fe1:3 fe3:3 fe4:2 fe5:0 fg1:3 fg3:2 fg4:1 fh4:4 fh5:4 fi2:3 fj2:3 fj5:4 fj6:0 fj7:3 fj8:4 fk3:3 fk5:3 fn4:2,3
sb6:2 sb8:3 sc2:1 sd3:3 se6:3 sf1:0`.split(/\s+/).map((x) => { const [id, n] = x.split(':'); return [id, n.split(',').map(Number)]; }));
const rule = (x) => x.how.filter((h, i) => !(LEFT_OUT[x.id] || []).includes(i)).map(tex);
const o = {}; for (const [b, L] of [['p1', IDEAS], ['p2', IDEAS2], ['f', IDEASF], ['s', IDEASS]]) for (const x of L) o[b + ':' + x.id] = { t: tex(x.t), what: tex(x.what), rule: rule(x), q: tex(x.ex.q), s: x.ex.s.map(([w, m]) => [tex(w), tex(m)]), a: tex(x.ex.a) };
/* the short answers of all practice questions, with real fractions and roots */
globalThis.window = globalThis; (0, eval)(fs.readFileSync(new URL('../../../qhelp.js', import.meta.url), 'utf8'));
const ans = {};
for (const k of new Set(Object.values(PRACTICE).join(' ').split(' '))) {
  const l = ((globalThis.APQH[k] || {}).e || []).find((x) => /^Answers?:/i.test(x)); if (!l) continue;
  ans[k] = l.replace(/^Answers?:\s*/i, '').split(/;\s+(?=\([a-z]+\))/).map((x) => { const m = /^(\([a-z]+\)(?:\([ivx]+\))?)\s*(.*)$/.exec(x); return m ? `${m[1]} ${say(m[2])}` : say(x); }).join('; &nbsp;');
}
fs.writeFileSync(process.argv[2], JSON.stringify({ css: TEX_CSS, ideas: o, ans })); console.log(Object.keys(ans).length, 'answers'); console.log(Object.keys(o).length, 'ideas');
