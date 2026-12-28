/* "Want similar questions?" — 5 generated variants under a question, each with an auto-marked typed answer. */
import React, { useEffect, useRef, useState } from 'react';
import { T } from '../../book/ui';
import { TEX_CSS } from '../../book/markup';
import { countSolved } from '../../data/counter';
import { loadOrdering } from '../../data/lazy';
import { maker, mark } from '../../data/newnum';

let cache = null;
const load = () => (cache ? Promise.resolve(cache) : import('../../data/similar.json').then((m) => (cache = m.default || m)).catch(() => (cache = {})));

const norm = (s) => String(s || '').toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/\.$/, '');
function isRight(v, text) {
  const t = norm(text);
  if (!t) return null;
  if ((v.accept || []).some((a) => norm(a) === t)) return true;
  if (v.type === 'num' && typeof v.value === 'number') {
    const n = parseFloat(t.replace(/,/g, ''));
    if (!isNaN(n) && /^-?[\d.]+$/.test(t.replace(/,/g, ''))) return Math.abs(n - v.value) <= Math.max(0.01, Math.abs(v.value) * 0.005);
  }
  return false;
}

export const ASK = { v: ['Your answer', 'Type your answer first, like 12 or 3/4.'], set: ['All the answers, with commas', 'Type the answers with commas, like 2, -5'], pt: ['In order, with commas', 'Type the numbers in order with commas, like 3, -1'], ex: ['Your answer', 'I cannot read that. Example: 2x^2 - 3x'], iq: ['For example x > 3', 'Type an inequality, like x > 3'], ch: ['', 'Choose an answer.'] };
export const KEYS = { ex: ['x²', 'xⁿ', '√', '( )', '/', 'π'], v: ['√', '/', 'π'], pt: ['√', '/', '-', ','], set: ['√', '/', '-', ','], iq: ['<', '>', '≤', '≥', '-'] };
export const PUT = { 'x²': ['x^2', 3], 'xⁿ': ['x^', 2], '√': ['√()', 2], '( )': ['()', 1], ',': [', ', 2] };

/** Exam questions: a new question on the same skill, with new numbers every time. */
function NewNumbers({ src, S }) {
  const [x, setX] = useState(null), [txt, setTxt] = useState(''), [r, setR] = useState(null), [sol, setSol] = useState(false), [row, setRow] = useState([0, 0]); const inp = useRef(null);
  const next = () => { setX(src.make()); setTxt(''); setR(null); setSol(false); };
  const check = (v) => { const m = src.mark(x, v); if (!m) { setR({ empty: true }); return; } if (m.ok && !(r && r.ok)) { setRow(([a, b]) => [a + (sol ? 0 : 1), b + 1]); countSolved(); } setR(m); };
  const type = (k) => { const e = inp.current, a = e.selectionStart ?? txt.length, z = e.selectionEnd ?? a, [t, c] = PUT[k] || [k, k.length]; setTxt(txt.slice(0, a) + t + txt.slice(z)); setR(null); setTimeout(() => { e.focus(); e.setSelectionRange(a + c, a + c); }, 0); };
  const btn = { minHeight: 48, fontSize: 15.5 };
  return (
    <section className="card p-4 mt-3.5" aria-label="Similar question">
      <style>{TEX_CSS}</style>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div style={{ flex: '1 1 210px' }}>
          <h2 className="m-0 font-extrabold" style={{ fontSize: 18 }}>Try one like this</h2>
          <p className="muted m-0" style={{ fontSize: 14.5 }}>{row[1] ? `${row[0]} of ${row[1]} right without help` : 'The same skill with new numbers. It is marked for you.'}</p>
        </div>
        {!x && <button className="btn" style={{ ...btn, background: S.accent, color: S.ink }} onClick={next}>New question</button>}
      </div>
      {x && (
        <div className="mt-3">
          <T as="p" className="m-0" style={{ fontSize: 17, lineHeight: 1.6 }} t={x.T} />
          {x.ask === 'ch' ? (
            <div className="grid gap-2 mt-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))' }}>
              {x.O.map((o, k) => <button key={k} aria-pressed={txt === String(k)} onClick={() => { if (r && r.ok) return; setTxt(String(k)); check(k); }} style={{ minHeight: 52, padding: '10px 14px', textAlign: 'left', fontSize: 17, borderRadius: 10, cursor: 'pointer', background: '#fff', border: '2px solid ' + (txt === String(k) ? S.accent : 'var(--color-line-strong)') }}><T t={o} /></button>)}
            </div>
          ) : (
            <>
              <div className="flex gap-1.5 flex-wrap mt-3">{KEYS[x.ask].map((k) => <button key={k} onPointerDown={(e) => e.preventDefault()} onClick={() => type(k)} style={{ minWidth: 46, minHeight: 44, padding: '0 10px', borderRadius: 9, fontSize: 17, cursor: 'pointer', background: '#fff', border: '1.5px solid var(--color-line-strong)' }}>{k}</button>)}</div>
              <div className="flex gap-2 mt-2">
                <input ref={inp} className="input" style={{ flex: 1, minWidth: 0, fontSize: 18, borderWidth: 2, borderColor: S.accent }} value={txt} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Your answer" placeholder={ASK[x.ask][0]} onChange={(e) => { setTxt(e.target.value); setR(null); }} onKeyDown={(e) => e.key === 'Enter' && check(txt)} />
                <button className="btn btn-navy" style={btn} onClick={() => check(txt)}>Check</button>
              </div>
            </>
          )}
          <div role="status">
            {r && r.empty && <p className="m-0 mt-2" style={{ fontSize: 15.5 }}>{ASK[x.ask][1]}</p>}
            {r && r.ok && <p className="m-0 mt-2 font-bold" style={{ fontSize: 16, color: '#1C6B46' }}>✓ Correct: <T t={x.A} /></p>}
            {r && r.ok === false && <p className="m-0 mt-2" style={{ fontSize: 16, lineHeight: 1.5 }}><b style={{ color: '#A3182A' }}>Not yet.</b> <T t={r.why || 'Check each step, then try again.'} /></p>}
          </div>
          {sol && <ol className="m-0 p-0 mt-3" style={{ listStyle: 'none' }}>{x.P.map(([why, w], i) => <li key={i} className="py-2" style={{ borderTop: '1px solid var(--color-line)', fontSize: 16, overflowX: 'auto' }}><T className="muted" t={why} />{w && <T as="div" style={{ fontWeight: 600, lineHeight: 2.1 }} t={w} />}</li>)}<li className="py-2 font-extrabold" style={{ borderTop: '1px solid var(--color-line)', fontSize: 16 }}>Answer: <T t={x.A} /></li></ol>}
          <div className="flex gap-2 mt-3 flex-wrap">
            <button className="btn" style={{ ...btn, background: r && r.ok ? S.accent : '#fff', color: r && r.ok ? S.ink : 'var(--color-ink)', border: '1px solid ' + (r && r.ok ? S.accent : 'var(--color-line-strong)') }} onClick={next}>Another question</button>
            {!sol && <button className="btn btn-secondary" style={btn} onClick={() => setSol(true)}>Show the steps</button>}
          </div>
        </div>
      )}
    </section>
  );
}

/** Where new questions come from: the percentages (newnum.js), or the bank for every other skill (bank.js, loaded when it is needed). */
let bankJs = null;
async function source(idea, steps) {
  const old = maker(idea, steps);
  if (old) return { mark, make: () => { const x = old(); return { ...x, ask: 'v', T: x.q, A: x.a, P: x.st }; } };
  const b = await (bankJs = bankJs || import('../../data/bank').catch((e) => { bankJs = null; throw e; })), mk = b.maker(b.IDEA[idea], 'en'), t = b.hubText;
  return mk && { mark: (x, v) => { const m = b.mark(x, v); return m && { ok: m.ok, why: m.why ? t(m.why[0]) : '' }; }, make: () => { const x = mk(); return { ...x, T: t(x.text), A: t(x.ans), O: (x.opts || []).map(t), P: x.steps.map((p) => p.map(t)) }; } };
}

export function SimilarQuestions({ qk, S, steps }) {
  const [order, setOrder] = useState(!!window.APQG);
  useEffect(() => { let on = true; loadOrdering().then(() => on && setOrder(true)).catch(() => {}); return () => { on = false; }; }, []);
  const gi = order && window.APQG ? window.APQG[qk] : null, idea = gi == null ? '' : ((window.APQS || {})[qk.slice(0, 3)] || [])[gi];
  const [src, setSrc] = useState(null);
  useEffect(() => { let on = true; setSrc(null); if (idea) source(idea, steps).then((v) => on && setSrc(v || null)).catch(() => {}); return () => { on = false; }; }, [idea, qk, steps]);
  const [vars, setVars] = useState(null);
  const [open, setOpen] = useState(false);
  const [ans, setAns] = useState({});
  const [res, setRes] = useState({});
  const [sol, setSol] = useState({});
  useEffect(() => {
    let alive = true;
    setOpen(false); setAns({}); setRes({}); setSol({});
    load().then((d) => alive && setVars(d[qk] || []));
    return () => { alive = false; };
  }, [qk]);
  if (!vars) return null;
  if (!vars.length) return src ? <NewNumbers key={qk} src={src} S={S} /> : null;
  const right = Object.values(res).filter((x) => x === true).length;
  return (
    <div className="card p-3.5 mt-3.5" style={{ borderLeft: '5px solid ' + S.accent }}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-extrabold text-[15px]">Want similar questions?</div>
          <div className="muted text-[12.5px]">{vars.length} new questions on the same skill, marked instantly{right ? ' · ' + right + ' of ' + vars.length + ' correct' : ''}</div>
        </div>
        <button onClick={() => setOpen(!open)} className="btn btn-sm" style={{ background: S.accent, color: S.ink }}>{open ? 'Hide' : 'Show'}</button>
      </div>
      {open && (
        <div className="grid gap-3 mt-3">
          {vars.map((v, i) => (
            <div key={i} className="rounded-xl p-3" style={{ border: '1px solid var(--color-line)' }}>
              <div className="label">Question {i + 1}{v.marks ? ' · ' + v.marks + ' mark' + (v.marks > 1 ? 's' : '') : ''}</div>
              <div className="text-[15px] font-semibold mt-1" style={{ whiteSpace: 'pre-wrap' }}>{v.q}</div>
              <div className="flex gap-2 mt-2 flex-wrap">
                <input value={ans[i] || ''} onChange={(e) => setAns({ ...ans, [i]: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && setRes({ ...res, [i]: isRight(v, ans[i]) })} placeholder="Type your answer" className="input flex-1" style={{ minWidth: 160 }} />
                <button onClick={() => setRes({ ...res, [i]: isRight(v, ans[i]) })} disabled={!(ans[i] || '').trim()} className="btn btn-navy btn-sm">Check</button>
              </div>
              {res[i] === true && <div className="text-[13.5px] font-bold mt-2" style={{ color: 'var(--color-ok-500)' }}>✅ Correct</div>}
              {res[i] === false && (
                <div className="mt-2">
                  <div className="text-[13.5px] font-bold" style={{ color: 'var(--color-bad-500)' }}>Not quite. Check your working and try again.</div>
                  <button onClick={() => setSol({ ...sol, [i]: true })} className="btn btn-sm mt-1.5">Show answer and working</button>
                </div>
              )}
              {res[i] === true && !sol[i] && <button onClick={() => setSol({ ...sol, [i]: true })} className="btn btn-sm mt-1.5">Show working</button>}
              {sol[i] && (
                <div className="rounded-lg p-2.5 mt-2 text-[13.5px]" style={{ background: 'var(--color-page)' }}>
                  <div><b>Answer:</b> {v.ans}</div>
                  <div className="mt-1" style={{ whiteSpace: 'pre-wrap' }}>{v.sol}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
