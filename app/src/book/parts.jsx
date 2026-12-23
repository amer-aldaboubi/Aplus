/* The contents page, the notes of one idea, and the frame round every screen. */
import React, { useEffect, useMemo, useState } from 'react';
import { ALL_IDEAS, BOOKS, EXAM_DATES, daysTo, paperById, questionsFor, whereIs } from './data';
import { ideaState, partState, setPaper, useBook } from './store';
import { APlus, Icon, Squares, T, Tabs, W } from './ui';
import { lineHTML } from '../data/lines';
import { useOneLine } from '../data/oneline';

export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const go = (h) => { window.location.hash = h; };

/* ---------- frame ---------- */
const NAV = [['home', 'Home', '#/'], ['pen', 'Practise', '#/practise'], ['test', 'Test', '#/test'], ['sheet', 'Sheets', '#/sheets'], ['me', 'Me', '#/me']];
export function Frame({ book, at, children }) {
  const s = useBook();
  useEffect(() => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = book.cover; document.documentElement.style.setProperty('--cover', book.cover); }, [book]);
  const css = { '--cover': book.cover, '--dark': book.dark, '--tint': book.tint, '--hatch': { m: '#8FB2E6', f: '#DE9AA6', s: '#86C3A2' }[book.id] };
  return (
    <div className="app" style={css}>
      <header className="top">
        <a className="plate" href="#/"><APlus /><span className="t"><b>Maths Hub</b><span className="hand">{s.name || ' '}</span></span></a>
        <nav aria-label="Main">{NAV.map(([i, n, h]) => <a key={i} href={h} aria-current={at === i ? 'page' : undefined}>{n}</a>)}</nav>
        <a className="find" href="#/find"><Icon n="find" size={20} w={2.6} /> Find an idea or a maths word</a>
      </header>
      <div className="subs only-wide" role="group" aria-label="Subject">
        {BOOKS.map((b) => <button key={b.id} style={{ '--c': b.cover }} aria-pressed={b.id === book.id} onClick={() => { setPaper(b.papers[0].id); go('/'); }}>{b.name}</button>)}
      </div>
      {children}
      <nav className="nav" aria-label="Main">{NAV.map(([i, n, h]) => <a key={i} href={h} aria-current={at === i ? 'page' : undefined}><Icon n={i} />{n}</a>)}</nav>
    </div>
  );
}
export const Spread = ({ className = '', left, right, hideLeft }) => (
  <main className={'spread ' + className}>
    <section className={'page paper left' + (hideLeft ? ' wide-only' : '')}>{left}</section>
    <section className="page paper right">{right}</section>
  </main>
);
export function Bar({ back, title, count, label = 'Back' }) {
  return <header className="bar"><a className="ib" href={back} aria-label={label}><Icon n="back" w={2.4} /></a><h1>{title}</h1>{count && <span className="cnt">{count}</span>}</header>;
}

/* ---------- contents: one line for each part, one square for each idea ---------- */
export function PaperTabs({ paper }) {
  if (paper.book.papers.length < 2) return null;
  return <Tabs label="Paper" value={paper.id} onChange={(id) => { setPaper(id); if (/^#\/(p1|p2)/.test(window.location.hash)) go('/'); }} tabs={paper.book.papers.map((p) => ({ id: p.id, name: p.name }))} />;
}
export function Contents({ paper, current }) {
  const s = useBook();
  return (
    <>
      <div className="in chead"><h2>Contents</h2><PaperTabs paper={paper} /></div>
      <nav aria-label="Contents">
        {paper.parts.map((p) => {
          const st = partState(s, p);
          return (
            <a key={p.id} className="row" href={`#/${paper.id}/${p.id}`} aria-current={current === p.id ? 'true' : undefined}>
              <span className="no">{p.n}</span>
              <span className="tx"><span className="nm">{p.t}</span><span className="sub"><Squares cells={st.cells} /><span>{st.known ? `${st.known} of ${plural(p.ideas.length, 'idea')}` : plural(p.ideas.length, 'idea')}</span></span></span>
            </a>
          );
        })}
      </nav>
      <div className="in" style={{ paddingTop: 12, paddingBottom: 18 }}><Key /></div>
    </>
  );
}
export const Key = () => <p className="key"><span><Squares cells={[0]} /> Not started</span><span><Squares cells={[1]} /> Started</span><span><Squares cells={[2]} /> You know it</span></p>;

/* ---------- the note of one idea ---------- */
const PENS = ['var(--pen)', 'var(--pen2)', 'var(--pen3)'];
export function Pen({ t, end }) { return <p ref={useOneLine()} className={end ? 'pen end' : 'pen'}><span dangerouslySetInnerHTML={{ __html: lineHTML(t) }} /></p>; }
/** The rules a student needs from before, each with a link to the idea that teaches it. */
function Before({ list }) {
  return (
    <div className="bef">
      <h4>You need this first</h4>
      {list.map(([rule, id], i) => { const w = id && whereIs(id); return <div key={i}><T t={rule} as="p" className="maths" />{w && <a href={`#/${w.paper.id}/${w.part.id}/${id}`}><T t={w.idea.t} /><Icon n="go" size={16} w={2.8} /></a>}</div>; })}
    </div>
  );
}
/** One step = one short sentence and its maths. Every step has its own colour. */
function ExSteps({ s, a }) {
  const last = s.length - 1;
  return <ol className="steps">{s.map(([say, m], i) => <li key={i} className="step" data-n={i + 1} style={{ '--p': PENS[i % 3] }}>{say && <T t={say} as="p" />}{m && m.split('\n').map((l, j, L) => <Pen key={j} t={l} end={!a && i === last && j === L.length - 1} />)}</li>)}</ol>;
}
const Fig = ({ html }) => <div className="fig" dangerouslySetInnerHTML={{ __html: html }} />;
function Easy({ e, seen }) {
  return (
    <section className="ez">
      <h4><T t={e.t} /></h4>
      <div className="eq"><W t={e.q} seen={seen} as="p" className="maths" />{e.fig && <Fig html={e.fig()} />}</div>
      <ExSteps s={e.s} a={e.a} />
      {e.a && <p className="ansline">Answer <T t={e.a} className="val" /></p>}
    </section>
  );
}
export function Idea({ x, paper, part }) {
  const s = useBook(), seen = useMemo(() => new Set(), [x]);
  const n = questionsFor(x.id).length, done = questionsFor(x.id).filter((k) => s.marks[k]).length;
  return (
    <div className="in idea">
      <W t={x.what} seen={seen} as="p" className="what" />
      {x.before && <Before list={x.before} />}
      {x.easy.map((e, i) => <Easy key={i} e={e} seen={seen} />)}
      <div className="rem"><h4>Remember</h4>{x.rule.map((h, i) => <T key={i} t={h} as="p" className="maths" />)}</div>
      {x.bad && <div className="xv"><h4>Careful</h4><p className="b"><T t="✗" /><T t={x.bad} className="pen" /></p><p className="g"><T t="✓" /><T t={x.good} className="pen" /></p></div>}
      {x.tip && <p className="trap"><T t={x.tip} /></p>}
      <Own list={x.own} />
      <Example ex={x.ex} />
      {n > 0 && (
        <a className="go" href={`#/q/${x.id}/${firstOpen(s, x.id)}`}>
          <span><b>{done ? 'Carry on with the questions' : 'Now practise'}</b><small>{plural(n, 'exam question')}, easiest first{done ? `. ${done} done` : ''}</small></span><Icon n="go" size={28} w={2.6} />
        </a>
      )}
    </div>
  );
}
export function firstOpen(s, id) { const q = questionsFor(id), i = q.findIndex((k) => !s.marks[k]); return (i < 0 ? 0 : i) + 1; }
function Example({ ex }) {
  const [all, setAll] = useState(false);
  return (
    <section className="ez">
      <h4>Exam example</h4>
      <div className="eq"><T t={ex.q} as="p" className="maths" />{ex.fig && <Fig html={ex.fig()} />}
        {!all && <button className="lnk" onClick={() => setAll(true)}>Try it first, then see the steps <Icon n="down" size={20} /></button>}</div>
      {all && <><ExSteps s={ex.s} a={ex.a} /><p className="ansline">Answer <T t={ex.a} className="val" /></p></>}
    </section>
  );
}
function Own({ list }) {
  const [open, setOpen] = useState({});
  return (
    <div>
      <h4>Your turn</h4>
      <div className="own">{list.map(([q, a], i) => <button key={i} aria-expanded={!!open[i]} onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}><T t={q} className="maths" />{open[i] ? <T t={a} className="pen hand" /> : <small>Tap for the answer</small>}</button>)}</div>
    </div>
  );
}

/* ---------- exam dates ---------- */
export function dateItems() {
  const now = new Date();
  return EXAM_DATES.map((e) => ({ ...e, days: daysTo(e.date, now) })).filter((e) => e.days >= 0);
}
export const nextExam = (paper) => dateItems().find((e) => e.paper === paper.id);
export const inDays = (d) => (d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`);
export const totals = (s, papers) => { let known = 0, all = 0; papers.forEach((p) => p.parts.forEach((t) => t.ideas.forEach((x) => { all++; if (ideaState(s, x.id) === 2) known++; }))); return { known, all }; };
export { ALL_IDEAS, paperById };
