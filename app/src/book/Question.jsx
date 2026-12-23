/* One question: try it on paper, then a hint, the steps one at a time, the official mark scheme, and your own marks. */
import React, { useEffect, useMemo, useState } from 'react';
import { ideaOf, questionsFor, whereIs } from './data';
import { Bar, Spread } from './parts';
import { LEVEL, getQuestion, labelOf, linesOf, loadSteps, stepsOf } from './questions';
import { setLast, setMark, useBook } from './store';
import { Icon, Picture, T, Tick } from './ui';
import { toMarkup } from './say';

const PENS = ['var(--pen)', 'var(--pen2)', 'var(--pen3)'];
export function useSteps(key) {
  const [d, setD] = useState(() => stepsOf(key)), [err, setErr] = useState(false);
  useEffect(() => { let on = true; setErr(false); const h = stepsOf(key); setD(h); if (!h) loadSteps().then(() => on && setD(stepsOf(key) || false)).catch(() => on && setErr(true)); return () => { on = false; }; }, [key]);
  return [d, err];
}
export function Line({ t, pen }) { return pen ? <T t={toMarkup(t)} as="p" className="pen" /> : <T t={toMarkup(t)} as="p" />; }
export function Steps({ steps, n }) {
  return (
    <ol className="steps">
      {steps.slice(0, n).map((st, i) => <li key={i} className="step" data-n={i + 1} style={{ '--p': PENS[i % 3] }}>{linesOf(st, i + 1).map((l, j) => <Line key={j} {...l} />)}</li>)}
    </ol>
  );
}
/** "(a) 3; (b) 4" → one line for each part */
export function Answer({ text }) {
  if (!text) return null;
  const L = text.replace(/\.$/, '').split(/;\s+(?=\([a-z]+\))/);
  return <div className="ansline">{L.length > 1 ? 'Answers' : 'Answer'}{L.map((x, i) => { const m = /^(\([a-z]+\)(?:\([ivx]+\))?)\s*(.*)$/.exec(x); return <p key={i} style={{ marginTop: 6 }}>{m && <span>{m[1]}</span>}<T t={toMarkup(m ? m[2] : x)} className="val" /></p>; })}</div>;
}
export function MarkRow({ max, value, onPick }) {
  return <div className="marks" role="group" aria-label="How many marks did you get?">{Array.from({ length: max + 1 }, (_, i) => <button key={i} aria-pressed={value === i} onClick={() => onPick(i)}>{i}</button>)}</div>;
}
/** "M1 A1" → what each mark is for, in words */
export function marksFor(t) {
  let m = 0, a = 0, b = 0; for (const x of t.matchAll(/(d?d?M|A|B)(\d)/g)) { const v = +x[2]; if (x[1] === 'A') a += v; else if (x[1] === 'B') b += v; else m += v; }
  const L = [m && `${m} for the method`, a && `${a} for the answer`, b && `${b} for a correct fact or value`].filter(Boolean);
  return L.length ? 'Marks: ' + L.join(', ') : '';
}
export function QHead({ q, n }) { return <p className="qn"><b>{n ? `Question ${n}` : labelOf(q)}</b>{n && <span>{labelOf(q)}</span>}<span>{q.m} {q.m === 1 ? 'mark' : 'marks'}</span><span>{LEVEL[q.d]}</span></p>; }

const say = (g, m) => (g === m ? 'Full marks!' : g === 0 ? 'Read the steps once, then try it again tomorrow.' : g >= m * 0.7 ? 'Good. Find the mark you lost in the mark scheme.' : 'You have some of it. Look at the step where you stopped.');

export function QuestionView({ id, n, qkey }) {
  const list = id ? questionsFor(id) : null, key = qkey || list[n - 1], q = getQuestion(key), own = id || ideaOf(key), w = whereIs(own), s = useBook();
  const [d, err] = useSteps(key), [hint, setHint] = useState(false), [gi, setGi] = useState(0), [shown, setShown] = useState({}), [end, setEnd] = useState(false), [ms, setMs] = useState(false), [again, setAgain] = useState(false);
  useEffect(() => { setHint(false); setGi(0); setShown({}); setEnd(false); setMs(false); setAgain(false); window.scrollTo(0, 0); if (id) setLast(id, key); }, [key]);
  if (!q) return <Spread left={<Bar back="#/" title="Question" />} right={<p className="in" style={{ paddingTop: 20 }}>This question is not in the Hub any more.</p>} />;
  const back = w ? `#/${w.paper.id}/${w.part.id}/${own}` : '#/', got = s.marks[key], groups = d ? d.groups : [], g = groups[gi], k = shown[gi] || 0, all = groups.every((x, i) => (shown[i] || 0) >= x.steps.length);
  const finished = end || (d && groups.length > 0 && all) || d === false;
  const step = () => {
    if (!hint && d.idea) { setHint(true); return; }
    if (k < g.steps.length) { setShown((v) => ({ ...v, [gi]: k + 1 })); return; }
    if (gi < groups.length - 1) { setGi(gi + 1); setShown((v) => ({ ...v, [gi + 1]: Math.max(1, v[gi + 1] || 0) })); }
  };
  const label = !d ? 'Loading the help…' : !hint && d.idea ? 'Show a hint' : k < g.steps.length ? (k === 0 ? `Show the first step${groups.length > 1 ? ' of ' + g.label : ''}` : 'Show the next step') : `Go to part ${groups[gi + 1] ? groups[gi + 1].label : ''}`;
  const next = list && n < list.length ? `#/q/${id}/${n + 1}` : null;
  const part = w && w.part, sib = part && part.ideas[w.i + 1];
  return (
    <Spread
      className="question"
      left={
        <div className="stick">
          <Bar back={back} label="Back to the idea" title={<T t={w ? w.idea.t : q.tn} />} count={list ? `${n} of ${list.length}` : ''} />
          <div className="full stack">
            <QHead q={q} />
            <Picture q={q} alt={`${labelOf(q)}, ${q.m} marks`} />
          </div>
        </div>
      }
      right={
        <div className="in stack" style={{ paddingTop: 18, paddingBottom: 30 }}>
          {!hint && !k && !finished && <p>Do it on paper first. Then check it here.</p>}
          {err && <p>The help did not load. Check the internet and open the question again.</p>}
          {hint && d && d.idea && <p className="note"><T t={toMarkup(d.idea)} /></p>}
          {groups.length > 1 && (hint || k > 0 || finished) && <div className="parts" role="group" aria-label="Part">{groups.map((x, i) => <button key={x.label} aria-pressed={i === gi} onClick={() => { setGi(i); if (!finished) setShown((v) => ({ ...v, [i]: Math.max(1, v[i] || 0) })); }}>{x.label}</button>)}</div>}
          {g && (k > 0 || finished) && <Steps key={gi} steps={g.steps} n={finished && !(k > 0) ? (end && !all ? 99 : k || 99) : k} />}
          {g && g.marks && (k >= g.steps.length || finished) && <p className="mk">{marksFor(g.marks)}</p>}
          {!finished && d && <div className="stack"><button className="btn" onClick={step}>{label}</button><button className="btn2" onClick={() => setEnd(true)}>I have an answer. Check it</button></div>}
          {finished && d && <Answer text={d.answer} />}
          {d && d.note && finished && <p className="mk">{d.note.charAt(0).toUpperCase() + d.note.slice(1)}</p>}
          {finished && (
            <>
              {q.lm > 0 && <button className="lnk" aria-expanded={ms} onClick={() => setMs(!ms)}>{ms ? 'Hide the mark scheme' : 'Show the official mark scheme'} <Icon n="down" size={20} /></button>}
              {ms && <div style={{ marginLeft: 'calc(-14px - var(--m) + 10px)', marginRight: -6 }}><Picture q={q} kind="ms" alt="Official mark scheme" /></div>}
              <div className="stack">
                <h2 style={{ fontSize: 18 }}>How many marks did you get?</h2>
                <MarkRow max={q.m} value={got && !again ? got.g : null} onPick={(v) => { setAgain(false); setMark(key, v, q.m); }} />
                {got && !again && <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><p className="note" aria-live="polite" style={{ flex: 1 }}>{say(got.g, got.m)}</p>{got.g === got.m && <Tick />}</div>}
              </div>
              {next ? <a className="btn" href={next}>Next question</a> : list ? (sib ? <a className="btn" href={`#/${w.paper.id}/${part.id}/${sib.id}`}>Next idea</a> : <a className="btn" href="#/">Back to the contents</a>) : <a className="btn" href="#/me">Back to my questions</a>}
            </>
          )}
        </div>
      }
    />
  );
}
