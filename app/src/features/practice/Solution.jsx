/* Hand-written style step-by-step solution: hint first, then one step at a time, per part, with marks, answer and watch-outs. */
import React, { useEffect, useMemo, useState } from 'react';
import { parseSolution } from '../../data/solution';
import { beside, fit, lineHTML, linesOf } from '../../data/lines';
import { useOneLine } from '../../data/oneline';
import { hintFor, rulesFor } from '../../data/rules';
import { say, toMarkup } from '../../book/say';
import { TEX_CSS, tex } from '../../book/markup';

const INK = '#1d3a8a';
const hand = { fontFamily: "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive", color: INK };

const COLS = [['#1d4ed8', '#dbeafe'], ['#b91c1c', '#fee2e2'], ['#15803d', '#dcfce7'], ['#a21caf', '#fae8ff'], ['#c2410c', '#ffedd5'], ['#0e7490', '#cffafe']];
/* fractions, roots and powers are drawn as in a textbook */
const CSS = `${TEX_CSS}
.sxb{background:#fffdf5;border:2px solid #e5d9a8;border-radius:16px;padding:8px}.sxs{border-radius:12px;padding:9px 9px 9px 10px;border-left:6px solid var(--c);display:flex;gap:9px;align-items:flex-start}
.sxs>b{background:var(--c);color:#fff;border-radius:99px;min-width:30px;height:30px;display:grid;place-items:center;font-size:22px;line-height:1}
.sxr{background:#fff;border:2px dashed #d4a62a;border-radius:12px;padding:8px 12px 10px;color:#26324f}.sxr b{font-size:22px}.sxr p{margin:3px 0 0;font-size:17px;line-height:1.6}.sxr sup,.sxr sub{position:static}
.sx{min-width:0;flex:1;font-family:'Caveat','Segoe Print','Comic Sans MS',cursive}.sx sup,.sx sub{position:static;top:auto;bottom:auto}.sx i{font-style:normal}
.sx p{margin:0;font-size:22px;line-height:28px;color:#26324f;font-weight:600}.sx .m,.sx p.m{font-size:25px;line-height:34px;font-weight:700;color:var(--c);overflow-wrap:anywhere}.sx p+.m,.sx .m+p{margin-top:2px}
.sx .ch{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.28em;row-gap:3px;align-items:baseline}.sx .ch .l{white-space:nowrap}.sx .ch .r{grid-column:2;padding-left:.95em;text-indent:-.95em}.sx .ch .r>*{text-indent:0}
.sx .ch.long{display:block}.sx .ch.long .l{display:block;white-space:normal}.sx .ch.long .r{display:block;margin:3px 0 0 10px}
@media(min-width:640px){.sxb{padding:14px}.sxs{padding:10px 14px;gap:12px}.sxs>b{min-width:34px;height:34px}.sx p{font-size:24px;line-height:31px}.sx .m,.sx p.m{font-size:28px;line-height:37px}}`;
export function Maths({ t, className, room, pen }) { const z = room ? fit(t, room) : 1; return <span className={className} style={z < 1 ? { fontSize: `${z}em` } : undefined} dangerouslySetInnerHTML={{ __html: pen ? lineHTML(toMarkup(t)) : say(t) }} />; }
/** One line of a step: a sentence, a line of maths, or a calculation with one "=" on each line */
function Line({ t, pen, l, r }) {
  const ref = useOneLine();
  if (l) return <div ref={ref} className={'m ch' + (beside({ l, r }, 21) ? '' : ' long')}><Maths className="l" t={l} room={21} pen />{r.map((x, i) => <Maths key={i} className="r" t={x} room={17} pen />)}</div>;
  return <p ref={pen ? ref : null} className={pen ? 'm' : ''}><Maths t={t} room={pen ? 21 : 0} pen={pen} /></p>;
}

export function Solution({ lines, k = '' }) {
  const d = useMemo(() => parseSolution(lines), [lines]);
  const [hint, setHint] = useState(false);
  const [gi, setGi] = useState(0);
  const [shown, setShown] = useState({});
  const [ans, setAns] = useState(false);
  useEffect(() => { setHint(false); setGi(0); setShown({}); setAns(false); }, [lines]);
  const g = d.groups[Math.min(gi, d.groups.length - 1)];
  const n = shown[gi] || 0;
  const done = n >= g.steps.length;
  const h = hintFor(d, Math.min(gi, d.groups.length - 1)), hintLines = [...h.all, ...h.own].length ? [...h.all, ...h.own] : ['Read the question slowly and write what you know.'];
  // the rules that this part needs. When the steps do not name one, the rule of the idea stands above the first part
  const named = useMemo(() => (k ? rulesFor(d, Math.min(gi, d.groups.length - 1), k).map((r) => r.rule) : []), [d, gi, k]), [ideaRule, setIdeaRule] = useState([]);
  useEffect(() => { let on = true; setIdeaRule([]); if (hint && k) import('../../book/ruleof').then((m) => on && setIdeaRule(m.ruleOf(k))).catch(() => {}); return () => { on = false; }; }, [hint, k]);
  const rules = named.length ? named : gi === 0 ? ideaRule : [];
  const parts = (d.answer || '').replace(/\.$/, '').split(/;\s+(?=\((?:Q\d+|Ex\d+\*?)?[a-z]*\))/);
  const paper = { background: 'repeating-linear-gradient(#fffdf5 0 31px, #cfe3f5 31px 32px)', border: '2px solid #e5d9a8', borderRadius: 14, padding: '14px 16px' };
  const allShown = () => { const s = {}; d.groups.forEach((x, i) => { s[i] = x.steps.length; }); setShown(s); setAns(true); setHint(true); };

  return (
    <div className="sxb">
      <style>{CSS}</style>
      {/* 1. Hint */}
      {!hint ? (
        <button onClick={() => setHint(true)} className="btn w-full" style={{ background: '#fde68a', border: '2px dashed #d4a62a', padding: 12 }}><span style={{ ...hand, fontSize: 24, fontWeight: 700 }}>Stuck? Show me a hint</span></button>
      ) : (
        <div style={{ ...paper, borderColor: '#d4a62a' }}><div style={{ ...hand, fontSize: 24, fontWeight: 700 }}>Hint</div><div className="sx">{hintLines.map((x, i) => <p key={i}><Maths t={x} /></p>)}</div></div>
      )}

      {/* 2. Part tabs */}
      {d.groups.length > 1 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {d.groups.map((x, i) => (
            <button key={i} onClick={() => setGi(i)} style={{ ...hand, fontSize: 22, fontWeight: 700, padding: '2px 16px', borderRadius: 12, border: '2px solid ' + INK, background: i === gi ? INK : '#fff', color: i === gi ? '#fff' : INK }}>{x.label}</button>
          ))}
        </div>
      )}

      {/* the rule to remember, before the steps */}
      {(hint || n > 0) && rules.length > 0 && (
        <div className="sxr mt-3"><b style={hand}>Remember</b>{rules.map((r, i) => <p key={i} dangerouslySetInnerHTML={{ __html: tex(r) }} />)}</div>
      )}

      {/* 3. Steps one at a time */}
      <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
        {g.steps.slice(0, n).map((st, i) => {
          const [c, bg] = COLS[i % COLS.length];
          return (
            <div key={i} className="sxs anim-fade-up" style={{ '--c': c, background: bg }}>
              <b style={hand}><span style={{ color: '#fff' }}>{i + 1}</span></b>
              <div className="sx">{linesOf(st, i + 1).map((l, j) => <Line key={j} {...l} />)}</div>
            </div>
          );
        })}
      </div>
      {!done ? (
        <button onClick={() => setShown((s) => ({ ...s, [gi]: n + 1 }))} className="btn btn-secondary w-full mt-3" style={{ padding: 12 }}><span style={{ ...hand, fontSize: 24, fontWeight: 700 }}>{n === 0 ? 'Show the first step' : 'Show the next step'} →</span></button>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          
          {gi < d.groups.length - 1 && <button onClick={() => setGi(gi + 1)} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }}><span style={{ ...hand, fontSize: 20, fontWeight: 700 }}>Next part →</span></button>}
        </div>
      )}

      {/* Answer */}
      {d.answer && ((ans || (done && gi === d.groups.length - 1)) ? (
        <div className="mt-3 anim-fade-up" style={{ background: '#dcfce7', border: '2px solid #16a34a', borderRadius: 14, padding: '10px 14px' }}><div style={{ ...hand, fontSize: 28, lineHeight: '38px', fontWeight: 700, color: '#166534' }}>{parts.length > 1 ? 'Answers' : 'Answer:'} {parts.length > 1 ? parts.map((x, i) => <div key={i} className="sx"><Maths t={x} /></div>) : <span className="sx"><Maths t={d.answer} /></span>}</div></div>
      ) : null)}

      {/* a note about the official mark scheme picture (missing, or it starts in the middle) */}
      {d.note && <p className="mt-3" style={{ fontSize: 13, lineHeight: '19px', color: '#6b5b1e' }}>ℹ️ {d.note.charAt(0).toUpperCase() + d.note.slice(1)}</p>}
    </div>
  );
}
