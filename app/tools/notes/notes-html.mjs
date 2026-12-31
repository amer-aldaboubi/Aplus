/*
  Builds the HTML of the printed "simple notes" from the same data as the site (src/book/*.js).
  node notes-html.mjs <out dir> <practice.json> <font dir>   → one HTML file per part, then print-notes.py turns them into PDF.
*/
import fs from 'node:fs';
import path from 'node:path';
import { tex, TEX_CSS } from '../../src/book/markup.js';
import { EASY } from '../../src/book/easy.js';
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

/* a few ideas are printed a little smaller, so that one line does not go to an empty page */
const SMALL = { sf1: 0.88 };
/* these start on a new page, so that the title is not left alone at the bottom */
const NEWPAGE = new Set(['Q6']);
const PENS = ['#1D3FA0', '#1C6B46', '#6A2C91'];
/** One step = its number, one short sentence and one line of maths. The last line is underlined when it is the answer. */
const steps = (L, answer) => `<ol class="steps">${L.map(([say, m], i) => { const rows = m ? m.split('\n') : []; return `<li style="--p:${PENS[i % 3]}"><b class="n">${i + 1}</b><div>${say ? `<p>${tex(say)}</p>` : ''}${rows.map((r, k) => `<p class="pen${!answer && i === L.length - 1 && k === rows.length - 1 ? ' end' : ''}">${tex(r)}</p>`).join('')}</div></li>`; }).join('')}</ol>`;
const box = (e) => `<div class="eq"><p>${tex(e.q)}</p>${e.fig ? `<div class="fig">${e.fig()}</div>` : ''}</div>`;
const answer = (a) => (a ? `<p class="ans"><b>Answer</b> <span class="pen end">${tex(a)}</span></p>` : '');
const T = {}; for (const [k, L] of [['p1', p1.IDEAS], ['p2', p2.IDEAS2], ['f', fpm.IDEASF], ['s', s1.IDEASS]]) for (const x of L) T[x.id] = x.t;

function idea(x0, n, B) {
  const x = { ...x0, ...EASY[x0.id] }, pp = pick(x.id, 5);
  return `<section class="idea"${SMALL[x.id] ? ` style="zoom:${SMALL[x.id]}"` : ''}${NEWPAGE.has(x.id) ? ' style="break-before:page"' : ''}>
  <div class="keep"><h2><b class="no">${n}</b><span>${tex(x.t)}</span></h2>
  <div class="top${x.before ? ' two' : ''}"><p class="what">${tex(x.what)}</p>${x.before ? `<div class="bef"><h3>You need this first</h3>${x.before.map(([r]) => `<p>${tex(r)}</p>`).join('')}</div>` : ''}</div></div>
  <div class="cols">
  ${x.easy.map((e) => `<div class="card"><h3>${tex(e.t)}</h3>${box(e)}${steps(e.s, e.a)}${answer(e.a)}</div>`).join('\n  ')}
  <div class="rem"><h3>Remember</h3>${x.rule.map((r) => `<p>${tex(r)}</p>`).join('')}</div>
  ${x.bad ? `<div class="xv"><h3>Careful</h3><p class="b">${tex('✗')} <span class="pen">${tex(x.bad)}</span></p><p class="g">${tex('✓')} <span class="pen">${tex(x.good)}</span></p></div>` : ''}${x.tip ? `<p class="tip">${tex(x.tip)}</p>` : ''}
  <div class="try"><h3>Your turn</h3><ol type="a">${(x.own || []).map(([q]) => `<li>${tex(q)}</li>`).join('')}</ol></div>
  <div class="card exam"><h3>Exam example</h3>${box(x.ex)}${steps(x.ex.s, x.ex.a)}${answer(x.ex.a)}</div>
  </div>
  ${pp.length ? `<p class="pp"><b>Past papers on the Hub:</b> ${pp.map((k) => `<a href="${SITE}#c=${k}">${paperName(k)}</a>`).join(' · ')}</p>` : ''}
</section>`;
}
const answers = (list) => `<section class="answers"><h2>Answers to “Your turn”</h2><div>${list.map((x, i) => `<p><b class="no">${i + 1}</b> ${(EASY[x.id].own || []).map(([, a], j) => `<span class="a1"><i class="l">${'abcdef'[j]}</i> ${tex(a)}</span>`).join(' ')}</p>`).join('')}</div></section>`;

const CSS = (t) => `${FONT_CSS}
@page{size:A4;margin:12mm 13mm 15mm}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Lexend,sans-serif;font-size:10.3pt;line-height:1.5;color:#16235A;--cov:${t[0]};--dark:${t[1]};--ff:${t[2]};--fa:#C81E2B;--fi:#16235A}
${TEX_CSS}
i{font-style:italic}.idea i,.answers i{font-family:'STIX Two Text',serif}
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
h3{font:700 10.4pt/1.3 Lexend;color:var(--dark);margin-bottom:.8mm;break-after:avoid}
.top{margin-top:1.6mm}.top.two{display:grid;grid-template-columns:1fr 1.15fr;gap:5mm;align-items:start}.what{font-size:10.8pt}
.bef,.rem p,.eq p,.try li{font-family:'STIX Two Text','STIX Two Math',serif;font-size:12pt;line-height:1.45;color:#0E1638}
.bef{border:1.2pt dashed var(--cov);border-radius:2mm;padding:1.4mm 3mm 1.8mm}.bef h3{font-size:9pt;margin:0 0 .3mm}.bef p+p{margin-top:.6mm}
.cols{columns:2;column-gap:7mm;column-rule:.5pt solid #DCE6F3;margin-top:2.6mm}
.card,.rem,.xv,.try,.tip{break-inside:avoid;margin-bottom:4mm}.card.exam{break-inside:auto}.card.exam .eq,.steps li{break-inside:avoid}
.eq{border:.9pt solid #7F93BF;border-radius:1mm;padding:1.4mm 3mm 1.6mm}.fig{margin-top:1.2mm}.fig svg{display:block;max-width:100%;max-height:48mm;height:auto}
.steps{list-style:none;padding:0;margin-top:2mm;display:block}.steps li{display:grid;grid-template-columns:5.6mm minmax(0,1fr);column-gap:2.4mm;margin-bottom:1.7mm}
.steps .n{width:5.6mm;height:5.6mm;border:1.1pt solid var(--p);border-radius:9mm;display:grid;place-items:center;font:700 8.4pt/1 Lexend;color:var(--p);margin-top:.1mm}
.steps p{font-size:9.6pt;line-height:1.4}.pen,.steps p.pen{font:700 15.6pt/1.32 Caveat,'STIX Two Text','STIX Two Math',serif;color:var(--p,#1D3FA0)}.pen i{font-style:normal;font-family:inherit!important}.pen b{text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.12em}
.end{width:fit-content;border-bottom:2.6pt double var(--p,#1D3FA0);padding:0 1mm .2mm 0}
.ans{margin:1mm 0 0 8mm;font:700 9.6pt/1.4 Lexend}.ans .pen{display:inline-block;margin-left:1mm;vertical-align:middle}
.rem{background:var(--ff);border-left:2.6pt solid var(--cov);border-radius:0 1.4mm 1.4mm 0;padding:1.6mm 3.4mm 2mm}.rem p+p{margin-top:.6mm}
.xv p{display:flex;gap:2mm;align-items:baseline}.xv .b .pen{color:#C81E2B}.xv .g .pen{color:#1C6B46}.xv svg{flex:none;width:4.4mm;height:4mm}
.tip{font:700 14pt/1.25 Caveat,'STIX Two Text','STIX Two Math',serif;color:#C81E2B}.tip i{font-style:normal;font-family:inherit!important}
.try li{margin:.5mm 0}.try li::marker{color:var(--cov);font:700 9pt Lexend}.try ol{padding-left:5.6mm}
.pp{margin-top:.4mm;font-size:8.3pt;color:#4C5985;break-inside:avoid}.pp b{color:var(--cov)}.pp a{color:#1D3FA0;text-decoration:none;white-space:nowrap}
.answers{break-inside:avoid;margin-top:7mm;padding-top:3mm;border-top:2.4pt solid var(--cov)}.answers h2{font-size:12pt;color:var(--dark);margin-bottom:1.4mm}.answers p{break-inside:avoid;padding:1mm 0;border-top:.5pt solid #DCE6F3}.answers .no{min-width:5.6mm;height:5.6mm;font-size:8.6pt;border-radius:1.6mm;margin-right:1.5mm}.a1{margin-right:5mm;font-family:'STIX Two Text','STIX Two Math',serif;font-size:11.4pt}.a1 .l{font:700 9pt Lexend;color:var(--cov);margin-right:.6mm;font-style:normal}
`;
function page(B, part, list) {
  const t = THEME[B.sub];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${B.book} · ${part.n}. ${part.t}</title><style>${CSS(t)}</style></head><body>
<header><div class="ap">A+</div><div><h1>${part.t}</h1><p>${B.book} · part ${part.n} of ${B.parts.length} · simple notes</p></div><div class="r">${B.code}<br>Exam: ${B.when}<br>${list.length} ideas</div></header>
${list.map((x, i) => idea(x, i + 1, B)).join('\n')}
${answers(list)}
<script>
/* an idea never starts at the foot of a page: its title stays with its first example */
window.paginate = async () => {
  await document.fonts.ready; const mm = 96 / 25.4, P = 268 * mm; document.body.style.width = '184mm'; let y = document.querySelector('header').getBoundingClientRect().height, n = 1;
  for (const e of document.querySelectorAll('.idea')) {
    const H = e.getBoundingClientRect().height + 4.2 * mm, c = e.querySelector('.card'), need = e.querySelector('.keep').getBoundingClientRect().height + c.getBoundingClientRect().height + 16 * mm, left = P - y;
    if (y > 20 * mm && H > left && (need > left || left < 0.3 * P)) { e.style.breakBefore = 'page'; e.classList.add('first'); y = 0; n++; }
    const room = P - y; let h = H; if (H > room && H * 0.88 <= room) { e.style.zoom = ((room / H) * 0.975).toFixed(3); h = room; }        // one or two lines too long: a little smaller, so they do not go to an empty page
    y += h; while (y > P) { y -= P - 12 * mm; n++; }        // boxes are not cut, so some room is lost where an idea goes on over the page
  }
  document.body.style.width = ''; return n;
};
</script>
</body></html>`;
}
fs.mkdirSync(OUT, { recursive: true });
const index = [];
for (const B of BOOKS) for (const p of B.parts) {
  const list = B.ideas.filter((x) => B.in(x, p)); const name = `${B.file}_${String(p.n).padStart(2, '0')}_${p.t.replace(/[^A-Za-z0-9]+/g, '_')}`;
  fs.writeFileSync(path.join(OUT, name + '.html'), page(B, p, list)); index.push({ book: B.id, sub: B.sub, n: p.n, id: p.id, t: p.t, file: name, ideas: list.map((x) => x.id) });
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1)); console.log(index.length, 'parts', index.reduce((a, x) => a + x.ideas.length, 0), 'ideas');
