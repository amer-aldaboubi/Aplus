/* Adds the simple notes and their worksheets to notes-data.js:  node notes-data.mjs <notes html dir> <sheets.json> <practice.json> <pdf dir> <notes-data.js> */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { IDEAS, EXAM } from '../../src/book/paper1.js';
import { IDEAS2, EXAM2 } from '../../src/book/paper2.js';
import { IDEASF } from '../../src/book/fpm.js';
import { IDEASS, EXAMS } from '../../src/book/s1.js';
const [, , NH, SH, PR, PDF, OUT] = process.argv;
const idx = JSON.parse(fs.readFileSync(NH + '/index.json')), sheets = JSON.parse(fs.readFileSync(SH)), links = JSON.parse(fs.readFileSync(PR));
const plain = (t) => t.replace(/\[([^\]]*?)\/\/([^\]]*?)\]/g, '$1/$2').replace(/\^\{([^}]*)\}/g, (m, a) => ({ 2: '²', x: 'ˣ' })[a] || '^' + a).replace(/_\{([^}]*)\}/g, '$1').replace(/√\{([^}]*)\}/g, '√$1').replace(/\*\*/g, '');
const T = { p1: IDEAS, p2: IDEAS2, f: IDEASF, s: IDEASS };
const pages = (f) => +/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [f]).toString())[1];
const B = [['p1', 'Maths A · Paper 1', EXAM.label, 'MathsA_Paper1'], ['p2', 'Maths A · Paper 2', EXAM2.label, 'MathsA_Paper2'], ['f', 'Further Pure', 'Paper 1: Wednesday 19 May 2027 · Paper 2: Wednesday 9 June 2027', 'FurtherPure'], ['s', 'Statistics 1', EXAMS.label, 'Statistics1']];
const topics = {};
const simple = B.map(([k, name, when, file]) => ({
  k, name, when, all: `notes/simple/${file}_All_simple_notes.pdf`, pages: pages(`${PDF}/${file}_All_simple_notes.pdf`),
  parts: idx.filter((x) => x.book === k).map((x) => {
    const s = sheets.find((y) => y.file === x.file + '_Worksheet'), by = {}; let n = 0;
    for (const i of x.ideas) for (const q of links[i] || []) if (q[0] === 'm') { by[q.slice(1, 3)] = (by[q.slice(1, 3)] || 0) + 1; n++; }
    if (k[0] === 'p') for (const [c, v] of Object.entries(by)) (topics[c] = topics[c] || []).push([v, k, x.n, x.t]);
    return { n: x.n, t: x.t, i: x.ideas.map((id) => plain(T[k].find((y) => y.id === id).t)), f: `notes/simple/${x.file}.pdf`, w: s ? `notes/simple/${s.file}.pdf` : '', q: s?.q, m: s?.marks };
  }),
}));
const map = {}; for (const [c, L] of Object.entries(topics)) { const all = L.reduce((a, x) => a + x[0], 0); map['m' + c] = L.sort((a, b) => b[0] - a[0]).filter((x) => x[0] >= all * 0.18).slice(0, 4).map((x) => [x[1], x[2]]); }
let old = fs.readFileSync(OUT, 'utf8').split('\n').filter((l) => !/^window\.APSIMPLE/.test(l)).join('\n').trimEnd();
fs.writeFileSync(OUT, old + `\nwindow.APSIMPLE=${JSON.stringify(simple)};\nwindow.APSIMPLE_TOPIC=${JSON.stringify(map)};\n`);
for (const [c, v] of Object.entries(map).sort()) console.log(c, v.map(([k, n]) => k + '-' + n + ' ' + simple.find((x) => x.k === k).parts[n - 1].t).join(' | '));
