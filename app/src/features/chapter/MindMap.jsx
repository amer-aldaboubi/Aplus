/* Mind map of a chapter: the chapter in the middle, a branch for every idea, its rule on the branch. Tap an idea to open it, or hide the rules and try to remember them. */
import React, { useEffect, useRef, useState } from 'react';
import { T } from '../../book/ui';

const INK = ['#1D56B0', '#A3213A', '#1C6B46', '#7A4A00', '#5B3AA8', '#0B6B78', '#B0440B', '#33415F'];
const len = (s) => s.replace(/[[\]{}^_*]/g, '').length;
/** One or two rules that fit on a branch: the short ones first. */
const rules = (x, many) => { const l = (x.rule || []).filter((r) => len(r) < 105); return (l.length ? l : (x.rule || []).slice(0, 1)).slice(0, many ? 1 : 2); };

/** The lines from the middle to every branch. On a phone the branches hang from one line at the side. */
function wires(m) {
  const g = m.querySelector('svg'), z = +m.style.zoom || 1, B = m.getBoundingClientRect(), c = m.querySelector('.mmc').getBoundingClientRect(), one = getComputedStyle(m).getPropertyValue('--one').trim() === '1', r = (v) => Math.round(v / z * 10) / 10, all = [...m.querySelectorAll('.mmb')];
  const mid = (b) => { const h = b.querySelector('.mmt').getBoundingClientRect(); return [h, h.top + h.height / 2 - B.top]; };
  g.setAttribute('viewBox', `0 0 ${r(B.width)} ${r(B.height)}`);
  g.innerHTML = (one ? `<path d="M7 ${r(c.bottom - B.top)}V${r(mid(all[all.length - 1])[1])}" stroke="#152238"/>` : '') + all.map((b) => {
    const [h, y] = mid(b), right = h.left > c.left, x2 = (one || right ? h.left : h.right) - B.left, s = b.style.getPropertyValue('--c');
    if (one) return `<path d="M7 ${r(y)}H${r(x2)}" stroke="${s}"/>`;
    const x1 = (right ? c.right : c.left) - B.left, y1 = c.top + c.height / 2 - B.top, k = (x2 - x1) * 0.55;
    return `<path d="M${r(x1)} ${r(y1)}C${r(x1 + k)} ${r(y1)} ${r(x2 - k)} ${r(y)} ${r(x2)} ${r(y)}" stroke="${s}"/>`;
  }).join('');
}

export function MindMap({ n, name, subject, ideas, onOpen }) {
  const ref = useRef(null), [quiz, setQuiz] = useState(false), [seen, setSeen] = useState({});
  useEffect(() => { const m = ref.current, ro = new ResizeObserver(() => wires(m)); ro.observe(m); wires(m); if (document.fonts) document.fonts.ready.then(() => ref.current && wires(ref.current)); return () => ro.disconnect(); }, []);
  useEffect(() => { wires(ref.current); });
  const print = () => {
    const m = ref.current, st = document.createElement('style'); m.classList.add('mmp'); m.style.zoom = 1; const z = Math.min(1, 1040 / m.offsetWidth, 675 / m.offsetHeight); m.style.zoom = z.toFixed(3); wires(m);
    st.textContent = '@page{size:A4 landscape;margin:9mm}@media print{body *{visibility:hidden}.mmap,.mmap *{visibility:visible}.mmap{position:fixed!important;top:0;left:0}html,body{height:100%;overflow:hidden}}'; document.head.append(st);
    const back = () => { window.removeEventListener('afterprint', back); st.remove(); m.classList.remove('mmp'); m.style.zoom = ''; wires(m); }; window.addEventListener('afterprint', back); window.print();
  };
  const half = Math.ceil(ideas.length / 2), many = ideas.length > 8;
  const side = (list, k) => (
    <ul className="mmside">{list.map((x, i) => (
      <li key={x.id} className="mmb" style={{ '--c': INK[(i + k) % INK.length] }}>
        <button type="button" className="mmt" onClick={() => onOpen(i + k)}><i>{i + k + 1}</i><T t={x.t} /></button>
        {quiz && !seen[x.id] ? <button type="button" className="mms" onClick={() => setSeen({ ...seen, [x.id]: 1 })}>Show the rule</button> : <div className="mmr">{rules(x, many).map((r, j) => <T key={j} as="p" t={r} />)}</div>}
      </li>
    ))}</ul>
  );
  return (
    <section aria-label="Mind map">
      <div className="mmtop"><p className="what">Tap an idea to open it. Or hide the rules and try to remember them.</p>
        <div><button type="button" aria-pressed={quiz} onClick={() => { setQuiz(!quiz); setSeen({}); }}>{quiz ? 'Show all the rules' : 'Hide the rules and test yourself'}</button><button type="button" onClick={print}>Print the map</button></div></div>
      <div className="mmap" ref={ref}><svg aria-hidden="true" />{side(ideas.slice(0, half), 0)}<div className="mmc"><small>Chapter {n}</small><b>{name}</b><small>{subject}</small></div>{side(ideas.slice(half), half)}<p className="mmf">A+ Maths Hub · Dr. Amer Al-Daboubi</p></div>
    </section>
  );
}
