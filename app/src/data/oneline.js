/*
  A line of maths stays on one line. If it is a little too long for the page, it is written a little smaller.
  Only a much longer line goes on below it.
*/
import { useLayoutEffect, useRef } from 'react';

const LINES = 'p.m,p.pen,.ch .l,.ch .r', MIN = 0.72;
export function oneLine(root) {
  const L = root.matches(LINES) ? [root] : [...root.querySelectorAll(LINES)];
  // the room is measured first: a box in a grid would grow with the long line in it
  for (const e of L) { if (e.dataset.fz === undefined) e.dataset.fz = e.style.fontSize; e.style.fontSize = e.dataset.fz; e.style.whiteSpace = 'normal'; }
  const room = L.map((e) => e.clientWidth);
  for (const e of L) e.style.whiteSpace = 'nowrap';
  const R = document.createRange(), size = L.map((e) => { R.selectNodeContents(e); return [R.getBoundingClientRect().right - e.getBoundingClientRect().left, parseFloat(getComputedStyle(e).fontSize)]; });
  L.forEach((e, i) => {
    const [long, px] = size[i];
    if (room[i] < 40 || long <= room[i] + 1) return;
    if (room[i] / long >= MIN) e.style.fontSize = `${(px * room[i] * 0.985) / long}px`; else { e.style.whiteSpace = ''; e.style.fontSize = `${px * 0.86}px`; }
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
