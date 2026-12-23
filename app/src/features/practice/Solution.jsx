/* Hand-written style step-by-step solution: hint first, then one step at a time, per part, with marks, answer and watch-outs. */
import React, { useEffect, useMemo, useState } from 'react';
import { parseSolution } from '../../data/solution';

const INK = '#1d3a8a';
const hand = { fontFamily: "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive", color: INK };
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
/* Powers and small numbers are typed as x², yⁿ⁺¹, a₁ or 3^(2x + 1). The handwriting font does not have those small letters,
   so each one is turned into a real raised or lowered number. */
const UP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', '⁽': '(', '⁾': ')', 'ᐟ': '/', 'ⁿ': 'n', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z', 'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ʰ': 'h', 'ʲ': 'j', 'ᵏ': 'k', 'ᵐ': 'm', 'ᵖ': 'p', 'ʳ': 'r', 'ᵗ': 't', 'ᵘ': 'u', 'ᵠ': 'φ' };
const DOWN = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '−', '₍': '(', '₎': ')', 'ₙ': 'n', 'ₓ': 'x', 'ₐ': 'a', 'ₖ': 'k', 'ₘ': 'm', 'ₚ': 'p', 'ᵣ': 'r' };
const RUN = new RegExp('([' + Object.keys(UP).join('') + ']+|[' + Object.keys(DOWN).join('') + ']+|\\^(?:\\((?:[^()]|\\([^()]*\\))*\\)|−?\\d+(?:\\.\\d+)?|−?\\([^()]*\\)|[A-Za-z]))');
const small = { fontSize: '0.68em', lineHeight: 0 };
export function Maths({ t }) {
  return t.split(RUN).map((x, i) => {
    if (i % 2 === 0) return x;
    if (x[0] === '^') {
      const inner = x[1] === '(' ? x.slice(2, -1) : x.slice(1);
      return <sup key={i} style={small}><Maths t={inner} /></sup>;
    }
    const up = UP[x[0]] !== undefined;
    const txt = [...x].map((c) => (up ? UP[c] : DOWN[c]) || c).join('');
    return up ? <sup key={i} style={small}>{txt}</sup> : <sub key={i} style={small}>{txt}</sub>;
  });
}
const cap = (t) => (/^(?!sin|cos|tan|log|frac)(?:[a-z]{3,}|if|we|to|in|at|on|so|by|do|it|is|of|no|as|an|or)\b/.test(t) ? t[0].toUpperCase() + t.slice(1) : t);
/* the coloured circle already shows the step number, so "Step 2:" is not repeated in the text */
const tidy = (t, n) => cap(t.replace(new RegExp('^Step ' + n + ':\\s*'), ''));
const splitLines = (t) => t.split(/(?<=[.!?:])\s+(?=[A-Z(0-9−-])/).filter(Boolean);
const Badge = ({ children }) => <span style={{ ...hand, fontSize: 20, background: '#fde68a', border: '2px solid #d4a62a', borderRadius: 10, padding: '0 10px', fontWeight: 700 }}>{children}</span>;

export function Solution({ lines }) {
  const d = useMemo(() => parseSolution(lines), [lines]);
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
        <div style={{ ...paper, borderColor: '#d4a62a' }}><div style={{ ...hand, fontSize: 24, fontWeight: 700 }}>💡 Hint</div><div style={{ ...hand, fontSize: 24, lineHeight: '32px' }}><Maths t={cap(d.idea || 'Read the question slowly and write what you know.')} /></div></div>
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
              <div style={{ ...hand, color: c, fontSize: 26, lineHeight: '34px', fontWeight: 600, wordBreak: 'break-word' }}>{splitLines(tidy(st, i + 1)).map((l, j) => <div key={j}><Maths t={l} /></div>)}</div>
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
        <div className="mt-3 anim-fade-up" style={{ background: '#dcfce7', border: '2px solid #16a34a', borderRadius: 14, padding: '10px 14px' }}><span style={{ ...hand, fontSize: 28, fontWeight: 700, color: '#166534' }}>✅ Answer: <Maths t={d.answer} /></span></div>
      ) : null)}

      {/* a note about the official mark scheme picture (missing, or it starts in the middle) */}
      {d.note && <p className="mt-3" style={{ fontSize: 13, lineHeight: '19px', color: '#6b5b1e' }}>ℹ️ {d.note.charAt(0).toUpperCase() + d.note.slice(1)}</p>}
    </div>
  );
}
