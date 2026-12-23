/*
  A line of maths stays on one line. If it is a little too long for the page, it is written a little smaller.
  Only a much longer line goes on below it.
*/
import { useLayoutEffect, useRef } from 'react';

const LINES = 'p.m,p.pen,.ch .l,.ch .r', MIN = 0.72;
export function oneLine(root) {
  const L = root.matches(LINES) ? [root] : [...root.querySelectorAll(LINES)];
  for (const e of L) { if (e.dataset.fz === undefined) e.dataset.fz = e.style.fontSize; e.style.fontSize = e.dataset.fz; e.style.whiteSpace = 'nowrap'; }
  const size = L.map((e) => [e.clientWidth, e.scrollWidth, parseFloat(getComputedStyle(e).fontSize)]);        // read all, then write all
  L.forEach((e, i) => {
    const [room, long, px] = size[i];
    if (room < 40 || long <= room + 1) return;
    if (room / long >= MIN) e.style.fontSize = `${(px * room * 0.985) / long}px`; else e.style.whiteSpace = '';
  });
}
const all = new Set();
const again = () => all.forEach((e) => e.isConnected && oneLine(e));
if (typeof window !== 'undefined') { let t = 0; window.addEventListener('resize', () => { cancelAnimationFrame(t); t = requestAnimationFrame(again); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); }
/** Give the ref to a line of maths, or to a box with lines of maths in it. */
export function useOneLine() {
  const ref = useRef(null);
  useLayoutEffect(() => { const e = ref.current; if (!e) return undefined; oneLine(e); all.add(e); return () => { all.delete(e); }; });
  return ref;
}
