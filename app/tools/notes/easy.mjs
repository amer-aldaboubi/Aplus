/*
  Reads the simple explanations (app/content/ideas/*.txt) and writes src/book/easy.js for the site and the PDF tools.
  node tools/notes/easy.mjs        The format is in content/ideas/README.txt
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(HERE, '../../content/ideas'), OUT = path.join(HERE, '../../src/book/easy.js');
const bad = [], all = {};
for (const f of fs.readdirSync(SRC).filter((x) => /^(p1|p2|f|s)_.*\.txt$/.test(x)).sort()) {
  let x = null, e = null;
  fs.readFileSync(path.join(SRC, f), 'utf8').split('\n').forEach((raw, i) => {
    const l = raw.trimEnd(), at = `${f}:${i + 1}`; if (!l.trim()) return;
    const err = (m) => bad.push(`${at} ${m}: ${l.slice(0, 90)}`), rest = l.replace(/^(@|\*|#|\?|-|=|[a-z]+:)\s*/, '');
    if (l[0] === '@') { if (all[rest]) err('twice'); x = all[rest] = { what: '', easy: [], rule: [], file: f }; e = null; return; }
    if (!x) return err('no idea yet');
    if (l.startsWith('w:')) x.what = rest;
    else if (l.startsWith('* ')) x.easy.push(e = { t: rest, s: [] });
    else if (l[0] === '#') x.ex = e = { s: [] };
    else if (l.startsWith('r:')) x.rule.push(rest);
    else if (l.startsWith('x:')) x.bad = rest;
    else if (l.startsWith('v:')) x.good = rest;
    else if (l.startsWith('t:')) x.tip = rest;
    else if (l.startsWith('o:')) { const p = rest.split(' || '); if (p.length !== 2) err('o: needs a question and an answer'); (x.own = x.own || []).push(p); }
    else if (!e) err('no example yet');
    else if (l.startsWith('fig:')) e.fig = rest;
    else if (l[0] === '?') e.q = rest;
    else if (l[0] === '=') e.a = rest;
    else if (l.startsWith('- ')) { const p = rest.split(' || '); if (p.length > 2) err('two ||'); e.s.push([p[0].trim(), (p[1] || '').split('\\\\').map((v) => v.trim()).join('\n')]); }
    else err('unknown line');
  });
}
/* the rules from before: "ID | rule > idea that teaches it | rule" */
fs.readFileSync(path.join(SRC, 'before.txt'), 'utf8').split('\n').forEach((l, i) => {
  if (!l.trim() || l[0] === '#') return;
  const [id, ...R] = l.split(/ \| (?![A-Z]\))/).map((v) => v.trim()), at = `before.txt:${i + 1}`;
  if (!all[id]) return bad.push(`${at} no idea ${id}`); if (all[id].before) bad.push(`${at} ${id} twice`);
  all[id].before = R.map((r) => { const m = /^(.*\S) > ([A-Za-z]{1,2}\d)$/.exec(r); if (m && !all[m[2]]) bad.push(`${at} no idea ${m[2]}`); if (m && m[2] === id) bad.push(`${at} points to itself`); return m ? [m[1], m[2]] : [r]; });
});
const J = JSON.stringify, ex = (e) => `{ ${e.t ? `t: ${J(e.t)}, ` : ''}${e.fig ? `fig: () => E.${e.fig}, ` : ''}q: ${J(e.q)}, s: ${J(e.s)}${e.a ? `, a: ${J(e.a)}` : ''} }`;
for (const [id, x] of Object.entries(all)) {
  if (!x.what) bad.push(id + ' has no w:'); if (!x.easy.length) bad.push(id + ' has no easy example'); if (!x.rule.length) bad.push(id + ' has no r:');
  [...x.easy, ...(x.ex ? [x.ex] : [])].forEach((e, i) => { if (!e.q) bad.push(`${id} example ${i + 1} has no question`); if (!e.s.length) bad.push(`${id} example ${i + 1} has no steps`); });
  if (x.ex && !x.ex.a) bad.push(id + ' exam example has no answer'); if (!!x.bad !== !!x.good) bad.push(id + ' x: and v: belong together');
}
fs.writeFileSync(OUT, `/* Written by tools/notes/easy.mjs from content/ideas/*.txt. Change the text there, not here. */\nimport * as E from './efigs.js';\nexport const EASY = {\n${Object.entries(all).map(([id, x]) => `  ${id}: { what: ${J(x.what)}${x.before ? `, before: ${J(x.before)}` : ''}, easy: [${x.easy.map(ex).join(', ')}], rule: ${J(x.rule)}${x.ex ? `, ex: ${ex(x.ex)}` : ''}${x.bad ? `, bad: ${J(x.bad)}, good: ${J(x.good)}` : ''}${x.tip ? `, tip: ${J(x.tip)}` : ''}${x.own ? `, own: ${J(x.own)}` : ''} },`).join('\n')}\n};\n`);
fs.writeFileSync(path.join(HERE, '../../src/book/rulelines.js'), `/* Written by tools/notes/easy.mjs: the "Remember" lines of every idea. */\nexport const RULELINES = {\n${Object.entries(all).map(([id, x]) => `  ${id}: ${J(x.rule)},`).join('\n')}\n};\n`);
console.log(Object.keys(all).length, 'ideas,', Object.values(all).reduce((a, x) => a + x.easy.length, 0), 'easy examples,', Object.values(all).filter((x) => x.before).length, 'with rules from before'); if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1; }
