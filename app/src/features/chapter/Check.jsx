/* The chapter check: six questions before a chapter and six after it, on the same skills. The site marks them. */
import React, { useEffect, useRef, useState } from 'react';
import { T } from '../../book/ui';
import { useHub } from '../../app/HubContext';
import { countSolved } from '../../data/counter';
import { ASK, KEYS, PUT } from '../practice/SimilarQuestions';
import { CHECKS, joinChecks, kindOf, loadChecks, saveCheck, score } from '../../data/checks';

const NAME = { b: 'Before', a: 'After', w: 'One week later', l: 'Latest' };
let bankJs = null;
const bank = () => (bankJs = bankJs || import('../../data/bank').catch((e) => { bankJs = null; throw e; }));

/** One question for each skill. A question that this student saw before gets new numbers. */
function makeSet(B, ch) {
  const h = B.hubText, seenKey = 'aplus-check-seen'; let seen = [];
  try { seen = JSON.parse(localStorage.getItem(seenKey)) || []; } catch { /* storage blocked */ }
  const qs = CHECKS[ch].map(([id, idea, t]) => { let x; for (let i = 0; i < 40; i++) { x = B.build(id, 'en'); if (!seen.includes(x.text)) break; } return { id, idea, t, x, T: h(x.text), A: h(x.ans), O: (x.opts || []).map(h), P: x.steps.map((p) => p.map(h)) }; });
  try { localStorage.setItem(seenKey, JSON.stringify(seen.concat(qs.map((q) => q.x.text)).slice(-120))); } catch { /* storage blocked */ }
  return qs;
}

function Run({ qs, B, onDone }) {
  const [i, setI] = useState(0), [txt, setTxt] = useState(''), [bad, setBad] = useState(false), out = useRef({}), inp = useRef(null), head = useRef(null);
  const q = qs[i], ask = q.x.ask;
  useEffect(() => { if (head.current) head.current.focus(); }, [i]);
  const next = (r, said) => { out.current[q.id] = { r, said }; if (i === qs.length - 1) return onDone(out.current); setI(i + 1); setTxt(''); setBad(false); };
  const give = (v) => { const m = B.mark(q.x, v); if (!m) return setBad(true); next(m.ok ? 'g' : 's', ask === 'ch' ? q.O[v] : v); };
  const type = (k) => { const e = inp.current, a = e.selectionStart ?? txt.length, z = e.selectionEnd ?? a, [t, c] = PUT[k] || [k, k.length]; setTxt(txt.slice(0, a) + t + txt.slice(z)); setBad(false); setTimeout(() => { e.focus(); e.setSelectionRange(a + c, a + c); }, 0); };
  return (
    <div className="chk">
      <h2 className="ih" tabIndex={-1} ref={head}>Question {i + 1} of {qs.length}</h2>
      <div className="chkbar" aria-hidden="true">{qs.map((x, k) => <i key={x.id} className={k <= i ? 'on' : ''} />)}</div>
      <T as="p" className="chkq" t={q.T} />
      {ask === 'ch' ? <div className="chko">{q.O.map((o, k) => <button key={k} type="button" onClick={() => give(k)}><T t={o} /></button>)}</div> : (
        <>
          <div className="chkk">{KEYS[ask].map((k) => <button key={k} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => type(k)}>{k}</button>)}</div>
          <input ref={inp} className="chki" value={txt} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Your answer" placeholder={ASK[ask][0]} onChange={(e) => { setTxt(e.target.value); setBad(false); }} onKeyDown={(e) => e.key === 'Enter' && give(txt)} />
          <p role="status" className="chkm">{bad ? ASK[ask][1] : ''}</p>
        </>
      )}
      <div className="chkb">{ask !== 'ch' && <button type="button" className="big" onClick={() => give(txt)}>{i === qs.length - 1 ? 'Finish' : 'Next question'}</button>}<button type="button" className="again" onClick={() => next('x', '')}>I do not know this yet</button></div>
    </div>
  );
}

function Bars({ o, n }) {
  return <dl className="chkr">{['b', 'a', 'w', 'l'].filter((k) => o[k]).map((k) => <div key={k}><dt>{NAME[k]}</dt><dd><span style={{ width: (score(o[k]) / n) * 100 + '%' }} /></dd><b>{score(o[k])} of {n}</b></div>)}</dl>;
}

export function ChapterCheck({ id, ideas, onIdea, onBusy }) {
  const hub = useHub(), uid = hub.isGuest ? 'guest' : (hub.user || {}).uid || 'guest', n = CHECKS[id].length;
  const [all, setAll] = useState(() => loadChecks(uid)), [run, setRun] = useState(null), [last, setLast] = useState(null), [err, setErr] = useState('');
  const top = useRef(null);
  useEffect(() => { let on = true; if (uid !== 'guest' && hub.backend) hub.backend.getProgress(uid).then((p) => on && setAll({ ...joinChecks(uid, (p || {}).rv) })).catch(() => {}); return () => { on = false; }; }, [uid]);
  const busy = (v) => onBusy && onBusy(v);
  const start = async () => { setErr(''); try { const B = await bank(); setLast(null); setRun({ B, qs: makeSet(B, id) }); busy(true); window.scrollTo(0, 0); } catch { setErr('The questions did not open. Check your internet and try again.'); } };
  const done = (out) => {
    const r = Object.fromEntries(run.qs.map((q) => [q.id, out[q.id].r])), s = saveCheck(uid, id, r);
    setAll({ ...s.all }); setLast({ qs: run.qs, out, kind: s.kind }); setRun(null); busy(false); window.scrollTo(0, 0);
    Object.values(r).forEach((v) => v === 'g' && countSolved());
    if (uid !== 'guest' && hub.backend && hub.backend.saveCheck) hub.backend.saveCheck(uid, `ck_${id}_${s.kind}`, r).catch(() => setErr('The result is on this device only. It did not reach your teacher: check your internet.'));
  };
  if (run) return <Run qs={run.qs} B={run.B} onDone={done} />;
  const o = all[id] || {}, k = kindOf(o), now = o.w && (!o.l || o.w.t > o.l.t) ? o.w : o.l || o.w || o.a || o.b;
  const learn = now ? [...new Set(CHECKS[id].filter(([m]) => now.r[m] !== 'g').map((x) => x[1]))].map((d) => ideas.findIndex((x) => x.id === d)).filter((i) => i >= 0).sort((a, b) => a - b) : [];
  return (
    <section className="chkc" ref={top} aria-label="Chapter check">
      <h2 className="ih">{o.b ? 'Your chapter check' : 'Check what you know first'}</h2>
      {!o.b && <p className="what">{n} short questions before you learn. The site marks them. You do not need to know them all: the result shows where to start.</p>}
      {o.b && <Bars o={o} n={n} />}
      {learn.length > 0 && <div><h3>{o.a ? 'Look at these ideas again' : 'Start with these ideas'}</h3><ol className="chkl">{learn.map((i) => <li key={i}><button type="button" onClick={() => onIdea(i)}><T t={ideas[i].t} /><i aria-hidden="true">→</i></button></li>)}</ol></div>}
      {o.b && !learn.length && <p className="what"><b>{o.a ? 'All right. You know this chapter.' : 'All right already. Try the past-paper test below.'}</b></p>}
      {last && last.kind !== 'b' && (
        <div><h3>Your answers</h3>
          {last.qs.map((q) => { const a = last.out[q.id]; return (
            <details key={q.id} className={'chkd ' + (a.r === 'g' ? 'ok' : 'no')}><summary><b aria-label={a.r === 'g' ? 'right' : 'not right'}>{a.r === 'g' ? '✓' : '✗'}</b> {q.t}</summary>
              <T as="p" t={q.T} />{a.said !== '' && a.r !== 'g' && <p>Your answer: {a.said}</p>}
              <ol>{q.P.map(([why, w], i) => <li key={i}><T t={why} />{w && <T as="div" className="w" t={w} />}</li>)}</ol><p><b>Answer: <T t={q.A} /></b></p></details>); })}
        </div>
      )}
      {k === 'a' && <p className="what">Learn the chapter. Then do the check again: the same skills with new numbers.</p>}
      {k === 'l' && !o.a && <p className="what">Now learn the chapter. From tomorrow, this check counts as your result after learning. Today it is practice.</p>}
      {k === 'l' && o.a && !o.w && <p className="what">Come back one week after your second check. It shows what you still remember.</p>}
      <button type="button" className="big" onClick={start}>{k === 'b' ? 'Start the check' : k === 'a' ? 'Check again after learning' : k === 'w' ? 'Check again: one week later' : 'Check again'}</button>
      {err && <p role="status" className="chkm">{err}</p>}
    </section>
  );
}
