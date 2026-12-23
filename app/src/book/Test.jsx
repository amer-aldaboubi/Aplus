/* Build your own test (or a full practice paper), do it on paper, then mark it yourself with the official mark scheme. */
import React, { useEffect, useMemo, useState } from 'react';
import { ideaOf, questionsFor, whereIs } from './data';
import { Bar, Contents, PaperTabs, Spread, go, plural } from './parts';
import { getQuestion } from './questions';
import { Answer, MarkRow, QHead, Steps, useSteps } from './Question';
import { addTest, getBook, setMark, setRun, useBook } from './store';
import { Icon, Picture, Scramble, T, Tick } from './ui';

const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const LEVELS = [{ id: 'any', name: 'Mixed', ok: () => true }, { id: 'easy', name: 'Easier', ok: (q) => q.d <= 1 }, { id: 'hard', name: 'Harder', ok: (q) => q.d >= 2 }];
/** Goes round the ideas, one question from each, new questions first, until there are enough questions (or enough marks). */
export function build(parts, level, stop) {
  const ok = LEVELS.find((l) => l.id === level).ok, seen = getBook().marks, used = new Set(), out = [];
  const rows = shuffle(parts.flatMap((p) => p.ideas)).map((x) => { const L = shuffle(questionsFor(x.id).map(getQuestion).filter((q) => q && ok(q))); return L.sort((a, b) => (seen[a.k] ? 1 : 0) - (seen[b.k] ? 1 : 0)); });
  let marks = 0, moved = true;
  while (moved) {
    moved = false;
    for (const L of rows) {
      while (L.length && used.has(L[0].k)) L.shift();
      if (!L.length) continue;
      let i = 0;
      if (stop.marks) { i = L.findIndex((q) => !used.has(q.k) && marks + q.m <= stop.marks); if (i < 0) continue; }
      const q = L.splice(i, 1)[0]; used.add(q.k); out.push(q); marks += q.m; moved = true;
      if ((stop.n && out.length >= stop.n) || (stop.marks && marks >= stop.marks)) return sort(out);
    }
  }
  return sort(out);
}
const sort = (L) => L.sort((a, b) => a.d - b.d || a.m - b.m).map((q) => q.k);

export function TestMaker({ paper, only }) {
  const s = useBook(), [parts, setParts] = useState(() => (only ? [only] : paper.parts.map((p) => p.id))), [n, setN] = useState(10), [lev, setLev] = useState('any'), [none, setNone] = useState(false);
  useEffect(() => { setParts(only ? [only] : paper.parts.map((p) => p.id)); }, [paper.id, only]);
  const chosen = paper.parts.filter((p) => parts.includes(p.id)), exam = paper.exams[0];
  const start = (keys, name) => { if (!keys.length) { setNone(true); return; } setRun({ keys, name, at: 0, stage: 'do', got: {}, paper: paper.id }); go('/test/run'); };
  return (
    <Spread
      hideLeft
      left={<Contents paper={paper} />}
      right={
        <>
          <div className="in chead"><h2>Make a test</h2><PaperTabs paper={paper} /></div>
          <div className="in stack" style={{ gap: 22, paddingTop: 6, paddingBottom: 30 }}>
            {s.run && s.run.stage !== 'end' && <a className="go" href="#/test/run"><span><b>Go back to your test</b><small>Question {s.run.at + 1} of {s.run.keys.length}</small></span><Icon n="go" size={28} w={2.6} /></a>}
            <fieldset className="field"><legend>Which parts?</legend>
              <div>{paper.parts.map((p) => <label key={p.id} className="chk"><input type="checkbox" checked={parts.includes(p.id)} onChange={() => { setNone(false); setParts((v) => (v.includes(p.id) ? v.filter((x) => x !== p.id) : [...v, p.id])); }} />{p.t}</label>)}</div>
              <p><button className="lnk" onClick={() => setParts(parts.length === paper.parts.length ? [] : paper.parts.map((p) => p.id))}>{parts.length === paper.parts.length ? 'Clear all' : 'Choose all'}</button></p>
            </fieldset>
            <fieldset className="field"><legend>How many questions?</legend><div className="seg">{[5, 10, 15, 20].map((v) => <button key={v} aria-pressed={n === v} onClick={() => setN(v)}>{v}</button>)}</div></fieldset>
            <fieldset className="field"><legend>How hard?</legend><div className="seg">{LEVELS.map((l) => <button key={l.id} aria-pressed={lev === l.id} onClick={() => { setLev(l.id); setNone(false); }}>{l.name}</button>)}</div></fieldset>
            <button className="btn" disabled={!chosen.length} onClick={() => start(build(chosen, lev, { n }), chosen.length === 1 ? chosen[0].t : `${plural(n, 'question')} from ${plural(chosen.length, 'part')}`)}>Make my test</button>
            {none && <p role="alert">These parts have no question at this level. Choose Mixed, or add a part.</p>}
            <div className="stack" style={{ borderTop: '1px solid #C9D6E8', paddingTop: 18, gap: 10 }}>
              <h2>A full practice paper</h2>
              <p>{exam.marks} marks from the whole {paper.book.papers.length > 1 ? paper.name : 'book'}, like the real exam. The exam gives you {exam.mins === 90 ? '1 hour 30 minutes' : '2 hours'}.</p>
              <button className="btn2" onClick={() => start(build(paper.parts, 'any', { marks: exam.marks }), `Full practice paper, ${paper.name}`)}>Make a practice paper</button>
            </div>
          </div>
        </>
      }
    />
  );
}

export function TestRun() {
  const s = useBook(), r = s.run;
  useEffect(() => { if (!r) go('/test'); }, [r]);
  useEffect(() => { window.scrollTo(0, 0); }, [r && r.at, r && r.stage]);
  if (!r) return null;
  const q = getQuestion(r.keys[r.at]), last = r.at === r.keys.length - 1, set = (v) => setRun({ ...r, ...v });
  if (r.stage === 'end') return <Result r={r} />;
  const marking = r.stage === 'mark';
  const finish = () => { const m = r.keys.reduce((a, k) => a + getQuestion(k).m, 0), g = r.keys.reduce((a, k) => a + (r.got[k] || 0), 0); r.keys.forEach((k) => setMark(k, r.got[k] || 0, getQuestion(k).m)); addTest({ name: r.name, g, m, t: Date.now() }); set({ stage: 'end', at: 0 }); };
  return (
    <Spread
      className="question"
      left={
        <div className="stick">
          <Bar back="#/test" label="Leave the test" title={marking ? 'Mark your test' : r.name} count={`${r.at + 1} of ${r.keys.length}`} />
          <div className="full stack"><QHead q={q} n={r.at + 1} /><Picture q={q} alt={`Question ${r.at + 1}, ${q.m} marks`} /></div>
        </div>
      }
      right={
        <div className="in stack" style={{ paddingTop: 18, paddingBottom: 30 }}>
          {!marking ? (
            <>
              <p>Work on paper. There is no help until the end, like in the exam.</p>
              <div className="parts" role="group" aria-label="Go to a question">{r.keys.map((k, i) => <button key={k} aria-pressed={i === r.at} onClick={() => set({ at: i })}>{i + 1}</button>)}</div>
              <button className="btn" onClick={() => (last ? set({ stage: 'mark', at: 0 }) : set({ at: r.at + 1 }))}>{last ? 'I have finished. Mark it' : 'Next question'}</button>
              {!last && <button className="lnk" onClick={() => set({ stage: 'mark', at: 0 })}>Stop here and mark it</button>}
            </>
          ) : (
            <Marking key={q.k} q={q} got={r.got[q.k]} onPick={(v) => set({ got: { ...r.got, [q.k]: v } })} next={() => (last ? finish() : set({ at: r.at + 1 }))} back={r.at > 0 ? () => set({ at: r.at - 1 }) : null} last={last} />
          )}
        </div>
      }
    />
  );
}
function Marking({ q, got, onPick, next, back, last }) {
  const [d] = useSteps(q.k), [open, setOpen] = useState(false);
  return (
    <>
      <h2>Mark scheme</h2>
      <div style={{ marginLeft: 'calc(-14px - var(--m) + 10px)', marginRight: -6 }}><Picture q={q} kind="ms" alt="Official mark scheme" /></div>
      {d && <Answer text={d.answer} />}
      {d && <button className="lnk" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide the steps' : 'I do not understand it. Show the steps'} <Icon n="down" size={20} /></button>}
      {open && d && d.groups.map((g) => <div key={g.label} className="stack">{d.groups.length > 1 && <h3 style={{ fontSize: 17 }}>{g.label}</h3>}<Steps steps={g.steps} n={99} /></div>)}
      <h2 style={{ fontSize: 18 }}>How many marks did you get?</h2>
      <MarkRow max={q.m} value={got === undefined ? null : got} onPick={onPick} />
      {got === q.m && <Tick />}
      <button className="btn" disabled={got === undefined} onClick={next}>{last ? 'See my score' : 'Next question'}</button>
      {back && <button className="lnk" onClick={back}>Question before</button>}
    </>
  );
}
function Result({ r }) {
  const Q = r.keys.map(getQuestion), m = Q.reduce((a, q) => a + q.m, 0), g = Q.reduce((a, q) => a + (r.got[q.k] || 0), 0), pc = Math.round((100 * g) / m);
  const lost = useMemo(() => { const o = {}; Q.forEach((q) => { const l = q.m - (r.got[q.k] || 0), id = ideaOf(q.k); if (l && id) o[id] = (o[id] || 0) + l; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); }, [r]);
  return (
    <Spread
      left={
        <>
          <Bar back="#/test" title="My score" />
          <div className="in stack" style={{ paddingTop: 20, paddingBottom: 20 }}>
            <p>{r.name}</p>
            <p style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}><Scramble className="score" text={`${g}/${m}`} />{pc >= 70 && <Tick />}</p>
            <p className="note">{pc >= 90 ? 'Excellent work.' : pc >= 70 ? 'Good work. Look at the marks you lost.' : pc >= 40 ? 'A good start. Learn the ideas on this list, then test again.' : 'Go back to the ideas on this list. Read the note, then try the easy questions.'}</p>
            <p>That is {pc}%.</p>
            <a className="btn" href="#/test" onClick={() => setRun(null)}>Make another test</a>
          </div>
        </>
      }
      right={
        <>
          <div className="in chead"><h2>{lost.length ? 'Learn these next' : 'No marks lost'}</h2></div>
          {lost.map(([id, l]) => { const w = whereIs(id); return <a key={id} className="row" href={`#/${w.paper.id}/${w.part.id}/${id}`}><span className="no" style={{ color: '#C81E2B' }}>−{l}</span><span className="tx"><span className="nm"><T t={w.idea.t} /></span><span className="sub">{w.part.t}</span></span></a>; })}
        </>
      }
    />
  );
}
