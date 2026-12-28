/* Writes the open pages that search engines can read without running the app:
   public/maths-a/, public/further-pure-maths/, public/statistics-1/ (one page for the subject and one for each chapter) and public/sitemap.xml.
   The text comes from the same data as the chapter pages of the Hub. Run in app/ after the lessons change: npm run seo */
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';

globalThis.window = globalThis; vm.runInThisContext(fs.readFileSync('../pack-index.js', 'utf8'));
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { allChapters } = await vite.ssrLoadModule('/src/data/subjects.js'), { ideasOf } = await vite.ssrLoadModule('/src/features/chapter/map.js'), { tex, TEX_CSS } = await vite.ssrLoadModule('/src/book/markup.js');

const B = 'https://amer-aldaboubi.github.io/Aplus/', OUT = 'public/', day = new Date().toISOString().slice(0, 10);
const S = {
  m: { dir: 'maths-a', name: 'Maths A', full: 'Edexcel IGCSE Maths A (4MA1)', c: '#1D56B0', who: 'Year 10 and Year 11, Higher tier' },
  f: { dir: 'further-pure-maths', name: 'Further Pure Maths', full: 'Edexcel IGCSE Further Pure Maths (4PM1)', c: '#A3213A', who: 'Year 10 and Year 11' },
  s: { dir: 'statistics-1', name: 'Statistics 1', full: 'Edexcel IAL Statistics 1 (WST01)', c: '#1C6B46', who: 'Year 12 and Year 13' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '');
const slug = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const lines = (t) => t.split('\n').map((l) => `<span class="ln">${tex(l)}</span>`).join('');
const cut = (t, n) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[,;:]$/, '') + '.');

fs.mkdirSync(OUT + 'open', { recursive: true });
fs.writeFileSync(OUT + 'open/pages.css', `*{box-sizing:border-box}body{margin:0;background:#fff;color:#16213E;font:400 17px/1.65 Inter,'Segoe UI',Arial,sans-serif}a{color:inherit}.w{max-width:820px;margin:0 auto;padding:0 18px}
.bar{background:#1B2F5E;color:#fff}.bar .w{display:flex;align-items:center;justify-content:space-between;min-height:60px}.bar a{color:#fff;text-decoration:none;font-weight:800;font-size:19px}.bar .in,.go{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border-radius:12px;font-size:16px;font-weight:700;text-decoration:none}.bar .in{background:#fff;color:#1B2F5E;min-height:44px}
.top{background:var(--c);color:#fff;padding:22px 0 34px}.top nav{font-size:15px;margin-bottom:12px}h1{margin:0 0 10px;font-size:clamp(27px,6vw,40px);line-height:1.2}.top p{margin:0 0 20px;max-width:62ch}.go{background:#fff;color:var(--c)}
h2{font-size:25px;line-height:1.3;margin:40px 0 6px;color:var(--c)}h3{font-size:16px;margin:18px 0 4px}.rule{background:#EFF4FC;border-radius:14px;padding:12px 18px;margin:12px 0}.rule p{margin:4px 0;font-weight:600}.ex{border:1px solid #D5DDEB;border-radius:14px;padding:12px 18px 16px;margin:12px 0}.ex ol{margin:8px 0 0;padding-left:22px}.ex li{margin:8px 0}.ln{display:block;font-weight:600;margin-top:2px;overflow-x:auto;overflow-y:hidden;padding:3px 0}.ans{margin:12px 0 0;font-weight:700}
.list{padding:0;list-style:none}.list li{border-top:1px solid #D5DDEB;padding:14px 0}.list a{font-weight:700;font-size:18px;color:var(--c);display:inline-flex;align-items:center;min-height:32px}.list span{display:block;color:#4B5780;font-size:15.500px}
.nx{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;margin:40px 0}.nx a{min-height:44px;display:inline-flex;align-items:center;color:var(--c);font-weight:700}footer{border-top:1px solid #D5DDEB;margin-top:40px;padding:22px 0 34px;color:#4B5780;font-size:15px}a:focus-visible{outline:3px solid #E8B923;outline-offset:3px}
${TEX_CSS}`.replace('15.500px', '15.5px'));
const GF = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap';
const page = (path, up, s, title, desc, ld, top, body) => {
  fs.mkdirSync(OUT + path, { recursive: true });
  fs.writeFileSync(OUT + path + 'index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${B + path}"><link rel="icon" href="${up}icon-192.png"><meta name="theme-color" content="#1B2F5E">
<meta property="og:type" content="website"><meta property="og:site_name" content="A+ Maths Hub"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${B + path}"><meta property="og:image" content="${B}app-card.jpg">
<link rel="stylesheet" href="${up}open/pages.css"><link rel="stylesheet" href="${GF}" media="print" onload="this.media='all'"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', inLanguage: 'en', isAccessibleForFree: true, url: B + path, author: { '@type': 'Person', name: 'Dr. Amer Al-Daboubi' }, ...ld }).replace(/</g, '\\u003c')}</script></head>
<body style="--c:${s.c}"><header class="bar"><div class="w"><a href="${up}">A+ Maths Hub</a><a class="in" href="${up}">Open the Hub</a></div></header>
<main><div class="top"><div class="w">${top}</div></div><div class="w">${body}</div></main>
<footer><div class="w">Created by Dr. Amer Al-Daboubi. A+ Maths Hub is an independent site and is not run or endorsed by Pearson.</div></footer></body></html>
`);
};

const urls = [B];
for (const [sid, s] of Object.entries(S)) {
  const list = allChapters(sid).map((t) => ({ ...t, path: `${s.dir}/${slug(t.n)}/`, ideas: ideasOf(sid, t.c) })).filter((t) => t.ideas.length), total = list.reduce((a, t) => a + t.q.length, 0);
  urls.push(B + s.dir + '/');
  page(s.dir + '/', '../', s, `${s.full}: notes and questions by topic | A+ Maths Hub`, `${s.full}: ${list.length} chapters with simple rules, worked examples and ${total} questions by topic with mark schemes. Free for ${s.who}.`,
    { '@type': 'Course', name: s.full, description: `Simple rules, worked examples and questions by topic for ${s.full}.`, provider: { '@type': 'Organization', name: 'A+ Maths Hub', url: B } },
    `<h1>${s.full}</h1><p>${list.length} chapters for ${s.who}. Each one has short rules, worked examples, a mind map and questions by topic with mark schemes: ${total} questions in all. It is free and you can start as a guest.</p><a class="go" href="../">Start practising</a>`,
    `<h2>Chapters</h2><ol class="list">${list.map((t) => `<li><a href="../${t.path}">${esc(t.n)}</a><span>${t.ideas.map((x) => plain(tex(x.t))).join(' · ')}</span></li>`).join('')}</ol><h2>Other subjects</h2><ul class="list">${Object.values(S).filter((x) => x !== s).map((x) => `<li><a href="../${x.dir}/">${x.full}</a></li>`).join('')}</ul>`);
  list.forEach((t, i) => {
    urls.push(B + t.path); const names = t.ideas.map((x) => plain(tex(x.t)));
    const idea = (x) => {
      const ex = x.ex && !x.ex.fig && x.ex.q ? x.ex : (x.easy || []).find((y) => !y.fig && y.q);
      return `<section><h2>${tex(x.t)}</h2>${x.what ? `<p>${tex(x.what)}</p>` : ''}${(x.rule || []).length ? `<div class="rule">${x.rule.map((r) => `<p>${tex(r)}</p>`).join('')}</div>` : ''}${ex ? `<div class="ex"><h3>Worked example</h3><div>${lines(ex.q)}</div><ol>${ex.s.map(([a, b]) => `<li>${tex(a)}${b ? lines(b) : ''}</li>`).join('')}</ol>${ex.a ? `<p class="ans">Answer: ${tex(ex.a)}</p>` : ''}</div>` : ''}</section>`;
    };
    const p = list[i - 1], n = list[i + 1];
    page(t.path, '../../', s, `${t.n} | ${s.name} (${s.full.match(/\((\w+)\)/)[1]}) notes and questions`, cut(`${t.n} for ${s.full}: ${names.join(', ')}`, 105) .replace(/\.?$/, '.') + ` Rules, worked examples and ${t.q.length} questions.`,
      { '@type': 'LearningResource', name: t.n, learningResourceType: 'Notes and practice questions', about: names, isPartOf: { '@type': 'Course', name: s.full, description: `Notes and questions by topic for ${s.full}.`, url: B + s.dir + '/' } },
      `<nav><a href="../">${s.full}</a></nav><h1>${esc(t.n)}</h1><p>The rules in simple words, with worked examples. Then practise ${t.q.length} questions on this chapter with mark schemes in the Hub.</p><a class="go" href="../../#ch=${sid + t.c}">Practise this chapter</a>`,
      t.ideas.map(idea).join('') + `<div class="nx">${p ? `<a href="../../${p.path}">← ${esc(p.n)}</a>` : '<span></span>'}${n ? `<a href="../../${n.path}">${esc(n.n)} →</a>` : ''}</div>`);
  });
}
urls.push(...['notes.html', 'pworksheets.html', 'learn/', 'play/', 'install.html', 'privacy.html'].map((x) => B + x));
fs.writeFileSync(OUT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(urls.length, 'addresses');
await vite.close();
