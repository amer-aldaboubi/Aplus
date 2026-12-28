/* Mind map of a chapter. The drawing (three looks: tree, notes, circles) is in mapdraw.js, the same file as JOMATH's mindmap.js. */
import React, { useEffect, useRef, useState } from 'react';
import { tex } from '../../book/markup';
import { mindMap } from './mapdraw';

const len = (s) => s.replace(/[[\]{}^_*]/g, '').length;
/** One or two rules that fit on a branch: the short ones first. */
const rules = (x, many) => { const l = (x.rule || []).filter((r) => len(r) < 105); return (l.length ? l : (x.rule || []).slice(0, 1)).slice(0, many ? 1 : 2); };
const LOOKS = [['tree', 'Tree'], ['notes', 'Notes'], ['bubbles', 'Circles']];

export function MindMap({ n, name, subject, ideas, onOpen }) {
  const box = useRef(null), map = useRef(null), open = useRef(onOpen), [look, setLook] = useState(''), [circles, setCircles] = useState(true), [quiz, setQuiz] = useState(false);
  open.current = onOpen;
  useEffect(() => {
    const many = ideas.length > 8, items = ideas.map((x) => { const r = rules(x, many), words = r.filter((t) => !/=/.test(t)).map(len); return { t: tex(x.t), len: len(x.t), text: Math.max(0, ...words), wide: 0, r: r.map((t) => tex(t)) }; });
    const m = map.current = mindMap(box.current, { rtl: false, title: name.replace(/&/g, '&amp;'), small: ['Chapter ' + n, subject], items, words: { show: 'Show the rule', open: 'Open this idea', see: 'See the rule' }, open: (i) => open.current(i), changed: () => setLook(m.look) });
    setLook(m.look); setCircles(m.bubbles); return () => { m.stop(); if (box.current) box.current.innerHTML = ''; };
  }, []);
  const print = () => { const st = document.createElement('style'); st.textContent = '@page{size:A4 landscape;margin:9mm}@media print{body *{visibility:hidden}.mx,.mx *{visibility:visible}.mx{position:fixed!important;top:0;left:0}html,body{height:100%;overflow:hidden}}'; document.head.append(st); window.addEventListener('afterprint', () => st.remove(), { once: true }); map.current.print(() => window.print()); };
  return (
    <section aria-label="Mind map">
      <div className="mmtop">
        <div className="mxsw" role="group" aria-label="Look of the map">{LOOKS.filter(([k]) => k !== 'bubbles' || circles).map(([k, t]) => <button key={k} type="button" aria-pressed={look === k} onClick={() => { map.current.setLook(k); setLook(k); }}>{t}</button>)}</div>
        <div><button type="button" aria-pressed={quiz} onClick={() => { map.current.setQuiz(!quiz); setQuiz(!quiz); }}>{quiz ? 'Show all the rules' : 'Hide the rules'}</button><button type="button" onClick={print}>Print</button></div>
      </div>
      <div ref={box} className="mmbox" /><p className="mmf">A+ Maths Hub · Dr. Amer Al-Daboubi</p>
    </section>
  );
}
