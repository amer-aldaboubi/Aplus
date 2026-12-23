/*
  Builds the HTML of the printed "simple notes" from the same data as the site (src/book/*.js).
  node notes-html.mjs <out dir> <practice.json> <font dir>   → one HTML file per part, then print-notes.py turns them into PDF.
*/
import fs from 'node:fs';
import path from 'node:path';
import { tex, TEX_CSS } from '../../src/book/markup.js';
import { figOf } from '../../src/book/figs.js';
import * as p1 from '../../src/book/paper1.js';
import * as p2 from '../../src/book/paper2.js';
import * as fpm from '../../src/book/fpm.js';
import * as s1 from '../../src/book/s1.js';

const [, , OUT, PRACTICE, FONTS] = process.argv;
const LINKS = JSON.parse(fs.readFileSync(PRACTICE, 'utf8'));
const SITE = 'https://amer-aldaboubi.github.io/Aplus/';
const b64 = (f) => fs.readFileSync(path.join(FONTS, f)).toString('base64');
const face = (fam, w, st, f, range) => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64(f)}) format('woff2');${range ? `unicode-range:${range};` : ''}}`;
const GREEK = 'U+0370-03FF';
const FONT_CSS = [
  ...[400, 500, 700, 800].map((w) => face('Lexend', w, 'normal', `lexend/files/lexend-latin-${w}-normal.woff2`)),
  face('Caveat', 700, 'normal', 'caveat/files/caveat-latin-700-normal.woff2'),
  ...[[400, 'normal'], [400, 'italic'], [700, 'normal'], [700, 'italic']].flatMap(([w, s]) => [face('STIX Two Text', w, s, `stix-two-text/files/stix-two-text-latin-${w}-${s}.woff2`), face('STIX Two Text', w, s, `stix-two-text/files/stix-two-text-greek-${w}-${s}.woff2`, GREEK)]),
  face('STIX Two Math', 400, 'normal', 'stix-two-math/files/stix-two-math-latin-400-normal.woff2'),
].join('\n');

const THEME = { m: ['#1D56B0', '#143F85', '#DCE8F8'], f: ['#A3213A', '#7A162A', '#F8E3E6'], s: ['#1C6B46', '#124C31', '#DDF0E5'] };
export const BOOKS = [
  { id: 'p1', sub: 'm', file: 'MathsA_Paper1', book: 'Maths A · Paper 1', code: 'Unit 1H (4WM1H)', when: p1.EXAM.label, parts: p1.PARTS, ideas: p1.IDEAS, in: (x, p) => x.id[0] === p.id },
  { id: 'p2', sub: 'm', file: 'MathsA_Paper2', book: 'Maths A · Paper 2', code: 'Unit 2H (4WM2H)', when: p2.EXAM2.label, parts: p2.PARTS2, ideas: p2.IDEAS2, in: (x, p) => x.id[0] === p.id },
  { id: 'f', sub: 'f', file: 'FurtherPure', book: 'Further Pure', code: '4PM1', when: '19 May and 9 June 2027', parts: fpm.PARTSF, ideas: fpm.IDEASF, in: (x, p) => x.c === p.id },
  { id: 's', sub: 's', file: 'Statistics1', book: 'Statistics 1', code: 'WST01', when: s1.EXAMS.label, parts: s1.PARTSS, ideas: s1.IDEASS, in: (x, p) => x.c === p.id },
];

const paperName = (k) => { const m = /^[mfs]\d\d-([A-Za-z]+)(\d{4})-(Paper)?(\w+)-(\d+)$/.exec(k); return m ? `${m[1].slice(0, 3)} ${m[2]}${m[4].startsWith('WST') ? '' : ' ' + (m[3] ? (/^\d$/.test(m[4]) ? 'P' : '') : '') + m[4]} Q${m[5]}` : 'Extra Q' + k.split('-').pop(); };
const pick = (id, n) => { const L = LINKS[id] || []; if (L.length <= n) return L; const o = []; for (let i = 0; i < n; i++) o.push(L[Math.round((i * (L.length - 1)) / (n - 1))]); return [...new Set(o)]; };

function idea(x, n, B) {
  const fig = figOf(x), pp = pick(x.id, 5);
  return `<section class="idea">
  <div class="keep"><h2><b class="no">${n}</b><span>${tex(x.t)}</span>${B.id === 'p1' && x.f ? `<em>in ${x.f} of the 4 real papers we checked</em>` : ''}</h2>
  <p class="what">${tex(x.what)}</p>
  <div class="how${fig ? ' two' : ''}"><div><h3>How to do it</h3><ol>${x.how.map((h) => `<li>${tex(h)}</li>`).join('')}</ol></div>${fig ? `<div class="pic">${fig}</div>` : ''}</div></div>
  <div class="ex"><h3>Example</h3><p class="q">${tex(x.ex.q)}</p>
    <div class="steps">${x.ex.s.map(([w, m]) => `<div class="w">${tex(w)}</div><div class="m">${tex(m)}</div>`).join('')}</div>
    <p class="ans"><span class="lab">Answer</span> <b>${tex(x.ex.a)}</b></p></div>
  <div class="tail"><p class="trap"><span class="lab">Common mistake</span> ${tex(x.trap)}</p>
  <div class="try"><h3>Your turn</h3><ol type="a">${(x.own || []).map(([q]) => `<li>${tex(q)}</li>`).join('')}</ol></div>
  ${pp.length ? `<p class="pp"><b>Past papers on the Hub:</b> ${pp.map((k) => `<a href="${SITE}#c=${k}">${paperName(k)}</a>`).join(' · ')}</p>` : ''}</div>
</section>`;
}
const answers = (list) => `<section class="answers"><h2>Answers to “Your turn”</h2><div>${list.map((x, i) => `<p><b class="no">${i + 1}</b> ${(x.own || []).map(([, a], j) => `<span class="a1"><i class="l">${'abcdef'[j]}</i> ${tex(a)}</span>`).join(' ')}</p>`).join('')}</div></section>`;

const CSS = (t) => `${FONT_CSS}
@page{size:A4;margin:12mm 13mm 15mm}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Lexend,sans-serif;font-size:10.3pt;line-height:1.5;color:#16235A;--cov:${t[0]};--dark:${t[1]};--ff:${t[2]};--fa:#C81E2B;--fi:#16235A}
${TEX_CSS}
i{font-style:italic}.idea i,.answers i,.ex i{font-family:'STIX Two Text',serif}
h1,h2,h3,p,ol{margin:0;padding:0}
header{display:flex;align-items:center;gap:5mm;border-bottom:2.4pt solid var(--cov);padding-bottom:3.5mm;margin-bottom:1mm}
.ap{width:15mm;height:15mm;border:1.5pt solid #C81E2B;border-radius:52% 48% 55% 45%/50% 55% 45% 50%;display:grid;place-items:center;font:700 21pt/1 Caveat;color:#C81E2B;transform:rotate(-7deg);flex:none}
header h1{font-size:19pt;font-weight:800;line-height:1.15;color:var(--dark)}header p{font-size:9.3pt;color:#4C5985}
header .r{margin-left:auto;text-align:right;white-space:nowrap;font-size:8.6pt;color:#4C5985;line-height:1.45}
.idea{padding-top:4.2mm;margin-top:4.2mm;border-top:.8pt solid #B9C6DE}header+.idea,.first{border-top:0;margin-top:0}
.keep{break-inside:avoid}
.idea h2{display:flex;align-items:center;gap:2.6mm;font-size:13.2pt;font-weight:700;line-height:1.25;color:var(--dark);break-after:avoid}
.idea h2 em{margin-left:auto;font-size:7.8pt;font-weight:500;font-style:normal;color:#4C5985;white-space:nowrap}
.no{display:inline-grid;place-items:center;min-width:7mm;height:7mm;border-radius:2mm;background:var(--cov);color:#fff;font:700 10.4pt/1 Lexend;flex:none}
.what{margin-top:1.6mm}
h3{font:700 9.2pt/1.3 Lexend;color:var(--cov);margin-bottom:.6mm}
.how{margin-top:1.8mm}.how.two{display:grid;grid-template-columns:1fr 62mm;gap:5mm;align-items:center}.pic svg{width:100%;height:auto;display:block;max-height:46mm}
ol{padding-left:5mm}.how li{margin:.35mm 0}.how li::marker{color:var(--cov);font-weight:700}
.ex{margin-top:2.4mm;border:.8pt solid #C9D6EA;border-radius:2.4mm;padding:2.2mm 4mm 2.4mm 11mm;position:relative;break-inside:avoid;background:#fff linear-gradient(90deg,#fff 7.6mm,#EFA3A9 7.6mm,#EFA3A9 7.95mm,#fff 7.95mm)}
.ex h3{font:700 15pt/1 Caveat;color:#C81E2B;margin:0 0 .6mm}
.ex .q{font-weight:500}
.steps{display:grid;grid-template-columns:minmax(0,41%) minmax(0,1fr);margin-top:1.4mm}
.steps>div{padding:1mm 0;border-top:.5pt solid #DCE6F3}.steps .w{color:#4C5985;font-size:9.6pt;padding-right:4mm;align-self:stretch;display:flex;align-items:center}.steps .w{display:block;padding-top:1.35mm}
.steps .m{font:400 12.6pt/1.42 'STIX Two Text','STIX Two Math',serif;color:#1D3FA0}
.what,.how,.q,.trap,.try,.steps .w{--x:0}
.what sup,.how sup{line-height:0}
.ans{margin-top:1.2mm;border-top:.5pt solid #DCE6F3;padding-top:1.4mm;font:700 12pt/1.4 'STIX Two Text','STIX Two Math',serif;color:#16235A}.ans .lab{font:700 9.2pt/1 Lexend;color:#C81E2B;margin-right:1.6mm}.ans b{display:inline-block;vertical-align:middle;border-bottom:1.2pt solid #C81E2B;padding-bottom:.5mm}.tail{break-inside:avoid}
.trap{margin-top:2.2mm;padding-left:4mm;border-left:2.2pt solid #C81E2B;break-inside:avoid}.trap .lab{font:700 13.5pt/1 Caveat;color:#C81E2B;margin-right:1mm}
.try{margin-top:2.2mm;break-inside:avoid}.try li{margin:.5mm 0}.try li::marker{color:var(--cov);font-weight:700}
.pp{margin-top:1.6mm;font-size:8.3pt;color:#4C5985;break-inside:avoid}.pp b{color:var(--cov)}.pp a{color:#1D3FA0;text-decoration:none;white-space:nowrap}
.answers{break-inside:avoid;margin-top:7mm;padding-top:3mm;border-top:2.4pt solid var(--cov)}.answers h2{font-size:12pt;color:var(--dark);margin-bottom:1.4mm}.answers p{break-inside:avoid;padding:1mm 0;border-top:.5pt solid #DCE6F3}.answers .no{min-width:5.6mm;height:5.6mm;font-size:8.6pt;border-radius:1.6mm;margin-right:1.5mm}.a1{margin-right:5mm;font-family:'STIX Two Text','STIX Two Math',serif;font-size:11.4pt}.a1 .l{font:700 9pt Lexend;color:var(--cov);margin-right:.6mm;font-style:normal}
`;
function page(B, part, list) {
  const t = THEME[B.sub];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${B.book} · ${part.n}. ${part.t}</title><style>${CSS(t)}</style></head><body>
<header><div class="ap">A+</div><div><h1>${part.t}</h1><p>${B.book} · part ${part.n} of ${B.parts.length} · simple notes</p></div><div class="r">${B.code}<br>Exam: ${B.when}<br>${list.length} ideas</div></header>
${list.map((x, i) => idea(x, i + 1, B)).join('\n')}
${answers(list)}
</body></html>`;
}
fs.mkdirSync(OUT, { recursive: true });
const index = [];
for (const B of BOOKS) for (const p of B.parts) {
  const list = B.ideas.filter((x) => B.in(x, p)); const name = `${B.file}_${String(p.n).padStart(2, '0')}_${p.t.replace(/[^A-Za-z0-9]+/g, '_')}`;
  fs.writeFileSync(path.join(OUT, name + '.html'), page(B, p, list)); index.push({ book: B.id, sub: B.sub, n: p.n, id: p.id, t: p.t, file: name, ideas: list.map((x) => x.id) });
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1)); console.log(index.length, 'parts', index.reduce((a, x) => a + x.ideas.length, 0), 'ideas');
