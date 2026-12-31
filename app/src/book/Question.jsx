/* One question: try it on paper, then a hint, the steps one at a time, the official mark scheme, and your own marks. */
import React, { useEffect, useMemo, useState } from 'react';
import { ideaOf, questionsFor, whereIs } from './data';
import { Bar, Spread } from './parts';
import { LEVEL, getQuestion, labelOf, linesOf, loadSteps, stepsOf } from './questions';
import { setLast, setMark, useBook } from './store';
import { Icon, Picture, T, Tick } from './ui';
import { toMarkup } from './say';
import { beside, fit, lineHTML } from '../data/lines';
import { useOneLine } from '../data/oneline';
import { hintFor, rulesFor } from '../data/rules';

const PENS = ['var(--pen)', 'var(--pen2)', 'var(--pen3)'];
export function useSteps(key) {
  const [d, setD] = useState(() => stepsOf(key)), [err, setErr] = useState(false);
  useEffect(() => { let on = true; setErr(false); const h = stepsOf(key); setD(h); if (!h) loadSteps().then(() => on && setD(stepsOf(key) || false)).catch(() => on && setErr(true)); return () => { on = false; }; }, [key]);
  return [d, err];
}
const M = ({ t, className, style }) => <span className={className} style={style} dangerouslySetInnerHTML={{ __html: lineHTML(toMarkup(t)) }} />;
/** One line of a step: a sentence, a line of maths, or a calculation with one "=" on each line */
export function Line({ t, pen, l, r }) {
  const ref = useOneLine();
  const small = (x, room) => { const z = pen ? fit(x, room) : 1; return z < 1 ? { fontSize: `${z}em` } : undefined; };
  if (l) return <div ref={ref} className={'pen ch' + (beside({ l, r }) ? '' : ' long')}><M t={l} className="l" style={small(l)} />{r.map((x, i) => <M key={i} t={x} className="r" style={small(x, 21.5)} />)}</div>;
  return pen ? <p ref={ref} className="pen"><M t={t} style={small(t)} /></p> : <T t={toMarkup(t)} as="p" />;
}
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
  const L = text.replace(/\.$/, '').split(/;\s+(?=\((?:Q\d+|Ex\d+\*?)?[a-z]*\))/);
  return <div className="ansline">{L.length > 1 ? 'Answers' : 'Answer'}{L.map((x, i) => { const m = /^(\((?:Q\d+|Ex\d+\*?)?[a-z]*\)(?:\s?\((?:[ivx]+|[a-h])\))?)\s*(.*)$/.exec(x); return <p key={i} style={{ marginTop: 6 }}>{m && <span>{m[1]}</span>}<T t={toMarkup(m ? m[2] : x)} className="val" /></p>; })}</div>;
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

/** The rules this part needs. When the steps do not name one, the rule of the idea stands above the first part. */
function rulesOf(d, gi, key, w) {
  if (!d || !d.groups[gi]) return [];
  const r = rulesFor(d, gi, key);
  return r.length || gi || !w ? r : w.idea.rule.slice(0, 4).map((rule) => ({ rule }));
}
function Remember({ rules }) {
  return <div className="rem small"><h4>Remember</h4>{rules.map((r, i) => { const w = r.id && whereIs(r.id); return <div key={i}><T t={r.rule} as="p" className="maths" />{w && <a href={`#/${w.paper.id}/${w.part.id}/${r.id}`}><T t={w.idea.t} /><Icon n="go" size={16} w={2.8} /></a>}</div>; })}</div>;
}

export function QuestionView({ id, n, qkey }) {
  const list = id ? questionsFor(id) : null, key = qkey || list[n - 1], q = getQuestion(key), own = id || ideaOf(key), w = whereIs(own), s = useBook();
  const [d, err] = useSteps(key), [hint, setHint] = useState(false), [gi, setGi] = useState(0), [shown, setShown] = useState({}), [end, setEnd] = useState(false), [ms, setMs] = useState(false), [again, setAgain] = useState(false);
  useEffect(() => { setHint(false); setGi(0); setShown({}); setEnd(false); setMs(false); setAgain(false); window.scrollTo(0, 0); if (id) setLast(id, key); }, [key]);
  if (!q) return <Spread left={<Bar back="#/" title="Question" />} right={<p className="in" style={{ paddingTop: 20 }}>This question is not in the Hub any more.</p>} />;
  const back = w ? `#/${w.paper.id}/${w.part.id}/${own}` : '#/', got = s.marks[key], groups = d ? d.groups : [], g = groups[gi], k = shown[gi] || 0, all = groups.every((x, i) => (shown[i] || 0) >= x.steps.length);
  const rules = useMemo(() => rulesOf(d, gi, key, w), [d, gi, key]), h = g ? hintFor(d, gi) : null, lines = h ? [...h.own, ...h.all].length ? [...h.all, ...h.own] : [d.idea] : [];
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
          {hint && lines.length > 0 && <div className="note hint">{lines.map((x, i) => <T key={i} t={toMarkup(x)} as="p" />)}</div>}
          {groups.length > 1 && (hint || k > 0 || finished) && <div className="parts" role="group" aria-label="Part">{groups.map((x, i) => <button key={x.label} aria-pressed={i === gi} onClick={() => { setGi(i); if (!finished) setShown((v) => ({ ...v, [i]: Math.max(1, v[i] || 0) })); }}>{x.label}</button>)}</div>}
          {g && (hint || k > 0 || finished) && rules.length > 0 && <Remember rules={rules} />}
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
