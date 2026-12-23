/* Small building blocks of the exercise-book look: icons, squares, tabs, accordion, word card, moving strip, score, picture viewer. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { GLOSSARY } from '../data/glossary';
import { loadImage } from '../data/packs';
import { tex } from './markup';

const P = {
  home: 'M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4z',
  pen: 'm4 20 1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8z',
  test: 'M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 9.5v4l2.5 2M9.5 3h5',
  sheet: 'M6 3h8.5L19 7.5V21H6zM9.5 12h6M9.5 16h6',
  me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6',
  find: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21',
  back: 'M15 5l-7 7 7 7', down: 'M6 9.5l6 6 6-6', go: 'M4 12h15M13 5.5l6.5 6.5-6.5 6.5', x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.200 1 2h5.200c0-.8.4-1.500 1-2A6 6 0 0 0 12 3z',
  book: 'M12 6.5C9.8 4.8 7 4.3 3.5 4.5v14c3.500-.2 6.300.3 8.500 2 2.200-1.700 5-2.200 8.500-2v-14c-3.500-.2-6.300.3-8.500 2zM12 6.5v14',
};
export function Icon({ n, size = 24, w = 2.2 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={P[n]} /></svg>;
}
export const APlus = ({ size = 1 }) => (
  <span className="aplus" style={{ '--k': size }} aria-hidden="true">
    <svg viewBox="0 0 52 44" fill="none"><path d="M33 4C20 1 5 7 4 20c-1 13 12 20 25 19 12-1 20-9 19-19C47 10 36 3 22 5" stroke="#C81E2B" strokeWidth="2.4" strokeLinecap="round" /></svg>
    <b>A+</b>
  </span>
);
export const Tick = ({ size = 64 }) => <svg className="tick" role="img" aria-label="Tick" width={size} height={size * 0.8} viewBox="0 0 64 52" fill="none"><path pathLength="1" d="M5 29c6 4 9 9 12 17C24 28 38 12 59 4" stroke="#C81E2B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** One square for each idea: empty, half shaded (started) or shaded (you know it). */
export const Squares = ({ cells, big, light }) => <span className={'sq' + (big ? ' big' : '') + (light ? ' light' : '')} aria-hidden="true">{cells.map((v, i) => <i key={i} data-v={v} />)}</span>;

/** Our own markup (fractions, powers, roots) as HTML. The text is written by us. */
export const T = ({ t, as: As = 'span', className, style }) => <As className={className} style={style} dangerouslySetInnerHTML={{ __html: tex(t) }} />;

/* ---------- Words with a meaning card ---------- */
const SKIP = new Set(['plan', 'net', 'range of values', 'base']);
const TERMS = Object.keys(GLOSSARY).filter((k) => !SKIP.has(k)).sort((a, b) => b.length - a.length);
const WORDS = new RegExp('\\b(' + TERMS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(s|es)?\\b', 'gi');
export function wordify(html, seen) {
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part[0] === '<') return part;
    return part.replace(WORDS, (m, w, pl, at, all) => {
      const k = w.toLowerCase();
      if (seen.has(k) || (k === 'mean' && (pl || /(may|can|does|it|they|not|you)\s$/i.test(all.slice(0, at))))) return m;
      seen.add(k); return `<button type="button" class="word" data-w="${k}">${m}</button>`;
    });
  }).join('');
}
/** Text of a note where the first use of each maths word opens its meaning. `seen` is shared by the lines of one idea. */
export function W({ t, seen, as: As = 'span', className }) {
  const html = useMemo(() => wordify(tex(t), seen), [t, seen]);
  return <As className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
export function WordCard() {
  const [w, setW] = useState(null), box = useRef(null), [pos, setPos] = useState({ x: -999, y: 0 });
  useEffect(() => {
    let over = 0;
    const open = (el, held) => setW({ k: el.dataset.w, r: el.getBoundingClientRect(), held });
    const at = (e) => (e.target.closest ? e.target.closest('[data-w]') : null);
    const enter = (e) => { if (e.pointerType !== 'mouse') return; const el = at(e); clearTimeout(over); if (el) over = setTimeout(() => open(el, false), 120); else if (!(e.target.closest && e.target.closest('.wcard'))) over = setTimeout(() => setW((v) => (v && v.held ? v : null)), 160); };
    const click = (e) => { const el = at(e); if (el) { e.preventDefault(); e.stopPropagation(); setW((v) => (v && v.held && v.k === el.dataset.w ? null : { k: el.dataset.w, r: el.getBoundingClientRect(), held: true })); } else if (!(e.target.closest && e.target.closest('.wcard'))) setW(null); };
    const off = () => setW(null), key = (e) => { if (e.key === 'Escape') setW(null); };
    document.addEventListener('pointerover', enter); document.addEventListener('click', click, true); document.addEventListener('keydown', key); window.addEventListener('scroll', off, true); window.addEventListener('hashchange', off);
    return () => { clearTimeout(over); document.removeEventListener('pointerover', enter); document.removeEventListener('click', click, true); document.removeEventListener('keydown', key); window.removeEventListener('scroll', off, true); window.removeEventListener('hashchange', off); };
  }, []);
  useLayoutEffect(() => {
    if (!w || !box.current) return;
    const b = box.current.getBoundingClientRect(), m = 10, vw = document.documentElement.clientWidth;
    const x = Math.min(Math.max(m, w.r.left + w.r.width / 2 - b.width / 2), vw - b.width - m), up = w.r.top - b.height - 10 > 6;
    setPos({ x, y: up ? w.r.top - b.height - 10 : w.r.bottom + 10 });
  }, [w]);
  if (!w || !GLOSSARY[w.k]) return null;
  return <div ref={box} className="wcard" role="tooltip" style={{ left: pos.x, top: pos.y }}><b>{w.k}</b><span>{GLOSSARY[w.k][0]}</span></div>;
}

/* ---------- Tabs ---------- */
export function Tabs({ tabs, value, onChange, label }) {
  const move = (e, i) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); const j = (i + d + tabs.length) % tabs.length; onChange(tabs[j].id); e.currentTarget.parentNode.children[j].focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t, i) => <button key={t.id} role="tab" aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} onClick={() => onChange(t.id)} onKeyDown={(e) => move(e, i)}>{t.name}{t.sub && <small>{t.sub}</small>}</button>)}
    </div>
  );
}

/* ---------- Accordion row ---------- */
export function Fold({ id, n, title, right, open, onToggle, children }) {
  const [keep, setKeep] = useState(open), ref = useRef(null);
  useEffect(() => { if (open) setKeep(true); else { const t = setTimeout(() => setKeep(false), 320); return () => clearTimeout(t); } }, [open]);
  return (
    <section className={'fold' + (open ? ' open' : '')} id={id} ref={ref}>
      <h3><button aria-expanded={open} aria-controls={id + '-b'} onClick={onToggle}><span className="num">{n}</span><span className="ttl">{title}</span>{right}<Icon n="down" size={22} /></button></h3>
      <div className="fbody" id={id + '-b'} role="region" aria-hidden={!open}><div>{(open || keep) && children}</div></div>
    </section>
  );
}

/* ---------- Moving strip (stops under the finger or the mouse, still when motion is switched off) ---------- */
export function Marquee({ items, label }) {
  const row = (hide) => <ul aria-hidden={hide || undefined}>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
  return <div className="marq" role="group" aria-label={label} tabIndex={0}><div>{row(false)}{row(true)}</div></div>;
}

/* ---------- Score that settles digit by digit ---------- */
export function Scramble({ text, className }) {
  const [s, setS] = useState(text);
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setS(text); return; }
    const t0 = performance.now(), D = 1300; let id = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / D), fixed = Math.floor(p * (text.length + 0.999));
      setS([...text].map((c, i) => (i < fixed || !/[0-9]/.test(c) ? c : String(Math.floor(Math.random() * 10)))).join(''));
      if (p < 1) id = requestAnimationFrame(tick); else setS(text);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [text]);
  return <span className={className} role="text" aria-label={text}><span aria-hidden="true">{s}</span></span>;
}

/* ---------- Question pictures, and the big view ---------- */
export function usePicture(q, kind) {
  const [st, setSt] = useState({ url: null, err: false }), [again, setAgain] = useState(0);
  useEffect(() => { let on = true; setSt({ url: null, err: false }); if (q) loadImage(q, kind).then((url) => on && setSt({ url, err: false })).catch(() => on && setSt({ url: null, err: true })); return () => { on = false; }; }, [q && q.k, kind, again]);
  return { ...st, retry: () => setAgain((v) => v + 1) };
}
export function Picture({ q, kind = 'q', alt }) {
  const { url, err, retry } = usePicture(q, kind), [big, setBig] = useState(false);
  if (err) return <div className="pic wait"><p>The picture did not load. Check the internet.</p><button className="btn2" onClick={retry}>Try again</button></div>;
  return (
    <div className={'pic' + (url ? '' : ' wait')}>
      {url ? <button className="zoom" onClick={() => setBig(true)} aria-label={'Make it bigger: ' + alt}><img src={url} alt={alt} /><span><Icon n="find" size={16} w={2.8} /> Tap to make it bigger</span></button> : <p>Loading…</p>}
      {big && <Lightbox url={url} alt={alt} onClose={() => setBig(false)} />}
    </div>
  );
}
export function Lightbox({ url, alt, onClose }) {
  const dlg = useRef(null), view = useRef(null), [z, setZ] = useState(null);
  useEffect(() => { const d = dlg.current; if (d && !d.open) d.showModal(); return () => d && d.open && d.close(); }, []);
  const fit = (e) => { const im = e.currentTarget, vw = view.current.clientWidth; const k = im.naturalWidth > 1000 ? 0.62 : 1; setZ(Math.max(vw, Math.min(im.naturalWidth * k * 1.1, 1500))); };
  return (
    <dialog ref={dlg} className="light" onClose={onClose} onClick={(e) => { if (e.target === dlg.current || e.target === view.current) dlg.current.close(); }} aria-label={alt}>
      <div className="lbar"><button onClick={() => setZ((v) => Math.max(280, v / 1.25))} aria-label="Smaller"><Icon n="minus" /></button><button onClick={() => setZ((v) => Math.min(3200, v * 1.25))} aria-label="Bigger"><Icon n="plus" /></button><button onClick={() => dlg.current.close()} aria-label="Close"><Icon n="x" /></button></div>
      <div className="lview" ref={view}><img src={url} alt={alt} onLoad={fit} style={{ width: z ? z + 'px' : '100%' }} /></div>
    </dialog>
  );
}
