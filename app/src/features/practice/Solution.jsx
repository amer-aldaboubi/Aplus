/* Hand-written style step-by-step solution: hint first, then one step at a time, per part, with marks, answer and watch-outs. */
import React, { useEffect, useMemo, useState } from 'react';

const INK = '#1d3a8a';
const hand = { fontFamily: "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive", color: INK };
const PART = /^\(([a-z]{1,3}|[ivx]+)\)(\([ivx]+\))?\s*/i;

function parse(lines) {
  let idea = '', marks = '', answer = '';
  const groups = [];
  let cur = null;
  const open = (label) => { cur = { label, steps: [], marks: '' }; groups.push(cur); };
  lines.forEach((ln) => {
    if (/^Idea:/i.test(ln)) { idea = ln.replace(/^Idea:\s*/i, ''); return; }
    if (/^Marks?:/i.test(ln)) { marks = ln.replace(/^Marks?:\s*/i, ''); return; }
    if (/^Answers?:/i.test(ln)) { answer = ln.replace(/^Answers?:\s*/i, ''); return; }
    const m = ln.match(PART);
    if (m) { open(m[0].trim().replace(/\.$/, '')); cur.steps.push(ln.replace(PART, '')); return; }
    if (!cur) open('Steps');
    cur.steps.push(ln);
  });
  if (groups.length > 1 && groups[0].label === 'Steps') { groups[1].steps = groups[0].steps.concat(groups[1].steps); groups.shift(); }
  if (!groups.length) open('Steps');
  // marks per part: "(a) B1; (b) M1 A1"
  const mm = marks.split(/;\s*/).map((x) => x.match(/^(\([^)]*\)(?:\([^)]*\))?)\s*(.*)$/)).filter(Boolean);
  if (mm.length && mm.length >= groups.length - 1) mm.forEach((x) => { const g = groups.find((y) => y.label === x[1]); if (g) g.marks = x[2]; });
  const overall = groups.some((g) => g.marks) ? '' : marks.replace(/\.$/, '');
  return { idea, groups, answer, overall };
}

function tips(text) {
  const t = text.toLowerCase();
  const o = [];
  if (/round (it )?up|whole number of|full tins|cannot buy part/.test(t)) o.push('Round UP to a whole number when you are counting things you must buy.');
  if (/s\.f\.|sig/.test(t)) o.push('Give the answer to the accuracy the question asks for (significant figures or decimal places).');
  if (/cm²|m²|cm³|units?/.test(t)) o.push('Write the units, and use square units (cm², m²) for area.');
  if (/without replacement|not replaced|nothing is replaced|denominators? (go|drop)/.test(t)) o.push('Nothing is put back, so the bottom number of each fraction goes down by 1.');
  if (/negative/.test(t)) o.push('Check the sign: a negative answer may not make sense here.');
  if (/reason/.test(t)) o.push('Write the reason in words, for example “angles on a straight line add up to 180°”.');
  if (/percentage|%/.test(t)) o.push('For a percentage: divide by the ORIGINAL amount, then × 100.');
  if (/show that|shown/.test(t)) o.push('In a “show that” question write every line of working. The answer is given, so the marks are for the method.');
  if (/check/.test(t)) o.push('Always check your answer by putting it back into the question.');
  o.push('Write down every step: method marks are given even if the final answer is wrong.');
  return o.slice(0, 3);
}

const COLS = [['#1d4ed8', '#dbeafe'], ['#b91c1c', '#fee2e2'], ['#15803d', '#dcfce7'], ['#a21caf', '#fae8ff'], ['#c2410c', '#ffedd5'], ['#0e7490', '#cffafe']];
const splitLines = (t) => t.split(/(?<=[.!?:])\s+(?=[A-Z(0-9−-])/).filter(Boolean);
const Badge = ({ children }) => <span style={{ ...hand, fontSize: 20, background: '#fde68a', border: '2px solid #d4a62a', borderRadius: 10, padding: '0 10px', fontWeight: 700 }}>{children}</span>;

export function Solution({ lines }) {
  const d = useMemo(() => parse(lines), [lines]);
  const [hint, setHint] = useState(false);
  const [gi, setGi] = useState(0);
  const [shown, setShown] = useState({});
  const [ans, setAns] = useState(false);
  useEffect(() => { setHint(false); setGi(0); setShown({}); setAns(false); }, [lines]);
  const g = d.groups[Math.min(gi, d.groups.length - 1)];
  const n = shown[gi] || 0;
  const done = n >= g.steps.length;
  const paper = { background: 'repeating-linear-gradient(#fffdf5 0 31px, #cfe3f5 31px 32px)', border: '2px solid #e5d9a8', borderRadius: 14, padding: '14px 16px' };
  const allShown = () => { const s = {}; d.groups.forEach((x, i) => { s[i] = x.steps.length; }); setShown(s); setAns(true); setHint(true); };

  return (
    <div style={{ background: '#fffdf5', border: '2px solid #e5d9a8', borderRadius: 16, padding: 14 }}>
      {/* 1. Hint */}
      {!hint ? (
        <button onClick={() => setHint(true)} className="btn w-full" style={{ background: '#fde68a', border: '2px dashed #d4a62a', padding: 12 }}><span style={{ ...hand, fontSize: 24, fontWeight: 700 }}>💡 Stuck? Show me a hint</span></button>
      ) : (
        <div style={{ ...paper, borderColor: '#d4a62a' }}><div style={{ ...hand, fontSize: 24, fontWeight: 700 }}>💡 Hint</div><div style={{ ...hand, fontSize: 24, lineHeight: '32px' }}>{d.idea || 'Read the question slowly and write what you know.'}</div></div>
      )}

      {/* 2. Part tabs */}
      {d.groups.length > 1 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {d.groups.map((x, i) => (
            <button key={i} onClick={() => setGi(i)} style={{ ...hand, fontSize: 22, fontWeight: 700, padding: '2px 16px', borderRadius: 12, border: '2px solid ' + INK, background: i === gi ? INK : '#fff', color: i === gi ? '#fff' : INK }}>{x.label}</button>
          ))}
        </div>
      )}

      {/* 3. Steps one at a time */}
      <div className="mt-3 grid gap-2">
        {g.steps.slice(0, n).map((st, i) => {
          const [c, bg] = COLS[i % COLS.length];
          return (
            <div key={i} className="anim-fade-up flex gap-3 items-start" style={{ background: bg, borderLeft: '8px solid ' + c, borderRadius: 14, padding: '10px 14px' }}>
              <span style={{ ...hand, fontSize: 24, fontWeight: 700, background: c, color: '#fff', borderRadius: 99, minWidth: 34, height: 34, display: 'grid', placeItems: 'center' }}>{i + 1}</span>
              <div style={{ ...hand, color: c, fontSize: 26, lineHeight: '34px', fontWeight: 600, wordBreak: 'break-word' }}>{splitLines(st).map((l, j) => <div key={j}>{l}</div>)}</div>
            </div>
          );
        })}
      </div>
      {!done ? (
        <button onClick={() => setShown((s) => ({ ...s, [gi]: n + 1 }))} className="btn btn-secondary w-full mt-3" style={{ padding: 12 }}><span style={{ ...hand, fontSize: 24, fontWeight: 700 }}>{n === 0 ? 'Show the first step' : 'Show the next step'} ➜</span></button>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          
          {gi < d.groups.length - 1 && <button onClick={() => setGi(gi + 1)} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }}><span style={{ ...hand, fontSize: 20, fontWeight: 700 }}>Next part ➜</span></button>}
        </div>
      )}

      {/* Answer */}
      {d.answer && ((ans || (done && gi === d.groups.length - 1)) ? (
        <div className="mt-3 anim-fade-up" style={{ background: '#dcfce7', border: '2px solid #16a34a', borderRadius: 14, padding: '10px 14px' }}><span style={{ ...hand, fontSize: 28, fontWeight: 700, color: '#166534' }}>✅ Answer: {d.answer}</span></div>
      ) : null)}

    </div>
  );
}
