/* Make my own test: pick subject, topics, difficulty, how many. Solve, view the answer, then rate yourself. No auto-marking. */
import React, { useMemo, useState } from 'react';
import { SUBJECTS, SUBJECT_IDS, LEVELS, chapters, questionsOf, isBook } from '../../data/subjects';
import { useQuestionImage } from '../../data/packs';
import { loadHelp } from '../../data/lazy';
import { Solution } from '../practice/Solution';
import { DictTap } from '../glossary/DictTap';

const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const SIDS = SUBJECT_IDS.filter((s) => ['m', 'f', 's'].includes(s));

function Setup({ onStart }) {
  const [sid, setSid] = useState(SIDS[0] || 'm');
  const tops = chapters(sid);
  const [sel, setSel] = useState([]);
  const [lv, setLv] = useState([0, 1, 2, 3]);
  const [n, setN] = useState(10);
  const pool = useMemo(() => questionsOf(sid).filter((q) => !isBook(q) && (!sel.length || sel.includes(q.tc)) && lv.includes(q.d)), [sid, sel, lv]);
  const tog = (arr, v, set) => set(arr.includes(v) ? arr.filter((x) => x !== v) : arr.concat(v));
  return (
    <div className="grid gap-4">
      <div><div className="label mb-1">Subject</div><div className="flex flex-wrap gap-2">{SIDS.map((s) => <button key={s} onClick={() => { setSid(s); setSel([]); }} className={'chip ' + (sid === s ? 'chip-on' : '')}>{SUBJECTS[s].short}</button>)}</div></div>
      <div><div className="label mb-1">Topics (none = all)</div><div className="flex flex-wrap gap-2">{tops.map((t) => <button key={t.c} onClick={() => tog(sel, t.c, setSel)} className={'chip ' + (sel.includes(t.c) ? 'chip-on' : '')}>{t.c} {t.n}</button>)}</div></div>
      <div><div className="label mb-1">Difficulty</div><div className="flex flex-wrap gap-2">{LEVELS.map((l) => <button key={l.id} onClick={() => tog(lv, l.id, setLv)} className={'chip ' + (lv.includes(l.id) ? 'chip-on' : '')}>{l.label} (grade {l.grades})</button>)}</div></div>
      <div><div className="label mb-1">How many questions</div><div className="flex flex-wrap gap-2">{[5, 10, 15, 20].map((v) => <button key={v} onClick={() => setN(v)} className={'chip ' + (n === v ? 'chip-on' : '')}>{v}</button>)}</div></div>
      <div className="muted text-[14px]">{pool.length} questions match.</div>
      <button disabled={!pool.length} onClick={() => onStart(shuffle(pool).slice(0, n))} className="btn btn-primary btn-lg">Start my test ({Math.min(n, pool.length)} questions)</button>
    </div>
  );
}

export function Run({ qs, onDone }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [view, setView] = useState('ms');
  const [rate, setRate] = useState({});
  const [help, setHelp] = useState({});
  const q = qs[i];
  const qi = useQuestionImage(q, 'q', true);
  const ms = useQuestionImage(q, 'ms', shown);
  React.useEffect(() => { loadHelp().then((d) => setHelp(d.qhelp || {})).catch(() => {}); }, []);
  const steps = help[q.k] ? help[q.k].e : null;
  const next = (r) => {
    const nr = { ...rate, [q.k]: r };
    setRate(nr);
    if (i + 1 >= qs.length) onDone(nr); else { setI(i + 1); setShown(false); setView('ms'); window.scrollTo(0, 0); }
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-2"><b>Question {i + 1} of {qs.length}</b><span className="muted text-[13px]">{q.m} marks</span></div>
      <div className="card p-2">{qi.url ? <img src={qi.url} alt="Question" style={{ width: '100%' }} /> : <div className="p-10 text-center muted"><div className="spinner mb-2" />Loading…</div>}</div>
      {!shown ? (
        <button onClick={() => setShown(true)} className="btn btn-navy btn-lg w-full mt-3">I finished. Show the answer</button>
      ) : (
        <div className="mt-3">
          <div className="flex gap-2 mb-2">
            <button onClick={() => setView('ms')} className={'chip ' + (view === 'ms' ? 'chip-on' : '')}>Mark scheme</button>
            {steps && <button onClick={() => setView('sol')} className={'chip ' + (view === 'sol' ? 'chip-on' : '')}>🪄 Step-by-step</button>}
          </div>
          {view === 'ms' ? <div className="card p-2">{ms.url ? <img src={ms.url} alt="Mark scheme" style={{ width: '100%' }} /> : <div className="p-8 text-center muted">Loading…</div>}</div> : <DictTap><Solution lines={steps} k={q.k} /></DictTap>}
          <div className="mt-3 font-bold text-center">Mark yourself honestly. How did it go?</div>
          <div className="grid gap-2 mt-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <button onClick={() => next('ok')} className="btn btn-success btn-lg">✓ Got it</button>
            <button onClick={() => next('part')} className="btn btn-lg" style={{ background: '#E8B923', color: '#1F2430' }}>~ Part</button>
            <button onClick={() => next('no')} className="btn btn-danger btn-lg">✗ Not yet</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Result({ qs, rate, onAgain, onRetry }) {
  const c = (v) => qs.filter((q) => rate[q.k] === v).length;
  const weak = qs.filter((q) => rate[q.k] !== 'ok');
  return (
    <div className="grid gap-3 text-center">
      <h2 className="m-0 font-extrabold" style={{ fontSize: 26 }}>Test finished 🎉</h2>
      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="card p-3"><div style={{ fontSize: 28, fontWeight: 800, color: '#16A34A' }}>{c('ok')}</div><div className="label">Got it</div></div>
        <div className="card p-3"><div style={{ fontSize: 28, fontWeight: 800, color: '#B8860B' }}>{c('part')}</div><div className="label">Part</div></div>
        <div className="card p-3"><div style={{ fontSize: 28, fontWeight: 800, color: '#DC2626' }}>{c('no')}</div><div className="label">Not yet</div></div>
      </div>
      <p className="muted m-0">This is your own marking. Practise the ones you did not get fully.</p>
      {weak.length > 0 && <button onClick={() => onRetry(weak)} className="btn btn-primary btn-lg">Try the {weak.length} again</button>}
      <button onClick={onAgain} className="btn btn-secondary btn-lg">Make a new test</button>
    </div>
  );
}

export function TestPage() {
  const [qs, setQs] = useState(null);
  const [rate, setRate] = useState(null);
  return (
    <main className="mx-auto px-4 pb-24" style={{ maxWidth: 760 }}>
      <h1 className="font-extrabold mt-5 mb-3" style={{ fontSize: 28 }}>📝 Make my own test</h1>
      {!qs ? <Setup onStart={(x) => { setQs(x); setRate(null); }} /> : !rate ? <Run key={qs.map((q) => q.k).join()} qs={qs} onDone={setRate} /> : <Result qs={qs} rate={rate} onAgain={() => { setQs(null); setRate(null); }} onRetry={(w) => { setQs(w); setRate(null); }} />}
    </main>
  );
}
