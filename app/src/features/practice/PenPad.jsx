/*
  The question on a full page, to write on with a pen (iPad, tablet), a mouse or a finger.
  All places are in page units: the page is 1000 units wide, so the writing fits any screen.
  When a pen is used, fingers and the palm never draw: they move the page.
*/
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getStroke } from 'perfect-freehand';
import { loadInk, saveInk } from '../../data/ink';
import { fitPad } from '../../data/fitpad';

const W = 1000, SPACE = 900, MORE = 700, STEP = 44;
const INKS = [['#1D3FA0', 'Blue'], ['#111827', 'Black'], ['#1C7C46', 'Green'], ['#C81E2B', 'Red']];
const SIZES = [[4, 'Thin'], [8, 'Thick']];
const N = (v) => Math.round(v * 10) / 10;

/** The outline of one stroke as an SVG path. */
export function strokePath(k) {
  const o = getStroke(k.p, { size: k.w * 1.6, thinning: 0.5, smoothing: 0.5, streamline: 0.35, simulatePressure: !k.r, last: true });
  if (!o.length) return '';
  let d = `M${N(o[0][0])} ${N(o[0][1])}Q`;
  for (let i = 0; i < o.length; i++) { const [x0, y0] = o[i], [x1, y1] = o[(i + 1) % o.length]; d += `${N(x0)} ${N(y0)} ${N((x0 + x1) / 2)} ${N((y0 + y1) / 2)} `; }
  return d + 'Z';
}
const Ink = React.memo(function Ink({ k }) { return <path d={strokePath(k)} fill={INKS[k.c][0]} />; });
/** Is the rubber (radius r) on this stroke? */
function touches(k, x, y, r) {
  const p = k.p;
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i], [bx, by] = p[i + 1] || p[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0;
    if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= r + k.w) return true;
  }
  return false;
}
const I = ({ d }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export function PenPad({ uid, qkey, img, ms, title, colour, onClose }) {
  const [pic, setPic] = useState(null);
  const [ink, setInk] = useState(null); // { s, x, g }
  const [undo, setUndo] = useState([]), [redo, setRedo] = useState([]);
  const [tool, setTool] = useState('pen'), [c, setC] = useState(0), [w, setW] = useState(0);
  const [finger, setFinger] = useState(true); // true: a finger writes. A pen turns this off.
  const [split, setSplit] = useState(false), [sure, setSure] = useState(false), [note, setNote] = useState('');
  const svg = useRef(null), live = useRef(null), scroll = useRef(null), act = useRef(null), touch = useRef(new Map()), S = useRef({});
  S.current = { tool, c, w, finger, ink };

  useEffect(() => { let on = true; loadInk(uid, qkey).then((v) => on && setInk(v || { s: [], x: 0, g: 0 })); return () => { on = false; }; }, [uid, qkey]);
  useEffect(() => { const i = new Image(); i.onload = () => setPic({ w: i.naturalWidth, h: i.naturalHeight, el: i }); i.src = img; }, [img]);
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; const k = (e) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', k); return () => { document.body.style.overflow = o; window.removeEventListener('keydown', k); }; });
  useEffect(() => { // no zoom, no text selection and no page bounce under the pen
    const el = svg.current; if (!el) return undefined; const no = (e) => e.preventDefault();
    ['touchstart', 'touchmove', 'gesturestart'].forEach((n) => el.addEventListener(n, no, { passive: false }));
    return () => ['touchstart', 'touchmove', 'gesturestart'].forEach((n) => el.removeEventListener(n, no));
  }, [!!(ink && pic)]);
  const keep = (v) => { setInk(v); saveInk(uid, qkey, v).catch(() => setNote('This device could not save your writing. Save a picture before you leave.')); };
  const change = (s) => { setUndo((u) => [...u.slice(-60), S.current.ink.s]); setRedo([]); keep({ ...S.current.ink, s }); };
  const close = () => onClose(S.current.ink ? S.current.ink.s.length : 0);
  const root = useRef(null), leave = useRef(close); leave.current = close;
  useEffect(() => fitPad(root.current, () => leave.current()), []);
  useEffect(() => { // the first time on a touch screen: how to write and how to move the page
    let t; try { if (navigator.maxTouchPoints > 1 && !localStorage.getItem('aplus-pen2')) { localStorage.setItem('aplus-pen2', '1'); const say = 'One finger writes. Two fingers move the page. Your writing is kept when you go back.'; setNote(say); t = setTimeout(() => setNote((n) => (n === say ? '' : n)), 7000); } } catch { /* ignore */ }
    return () => clearTimeout(t);
  }, []);
  if (!ink || !pic) return <div ref={root} className="pp" style={{ '--c': colour }}><style>{CSS}</style><div className="p-12"><div className="spinner" /></div></div>;

  const qh = (pic.h / pic.w) * W, H = qh + SPACE + ink.x;
  const at = (e) => { const r = svg.current.getBoundingClientRect(), z = W / r.width; return [N((e.clientX - r.left) * z), N((e.clientY - r.top) * z), e.pressure ? Math.round(e.pressure * 100) / 100 : 0.5]; };
  const rub = (e) => { const [x, y] = at(e), left = act.current.s.filter((k) => !touches(k, x, y, 12)); if (left.length < act.current.s.length) { act.current.s = left; setInk({ ...S.current.ink, s: left }); } };
  const down = (e) => {
    const t = e.pointerType;
    if (t === 'pen' && S.current.finger) { setFinger(false); S.current.finger = false; }
    if (t === 'touch') {
      touch.current.set(e.pointerId, e.clientY);
      if (!S.current.finger || touch.current.size > 1) { if (act.current && act.current.type === 'touch') { act.current = null; live.current.setAttribute('d', ''); } return; }
    }
    if (act.current || (t === 'mouse' && e.button)) return;
    e.preventDefault(); try { svg.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const rubber = S.current.tool === 'rub' || (t === 'pen' && (e.buttons & 32));
    act.current = { id: e.pointerId, type: t, rubber, was: S.current.ink.s, s: S.current.ink.s, k: { c: S.current.c, w: SIZES[S.current.w][0], r: t === 'pen' ? 1 : 0, p: [at(e)] } };
    if (rubber) rub(e); else { live.current.setAttribute('fill', INKS[S.current.c][0]); live.current.setAttribute('d', strokePath(act.current.k)); }
  };
  const move = (e) => {
    if (e.pointerType === 'touch' && touch.current.has(e.pointerId) && (!S.current.finger || touch.current.size > 1)) {
      const y = touch.current.get(e.pointerId); touch.current.set(e.pointerId, e.clientY); scroll.current.scrollTop -= (e.clientY - y) / touch.current.size; return;
    }
    const a = act.current; if (!a || a.id !== e.pointerId) return;
    if (a.rubber) { rub(e); return; }
    const ev = e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach((x) => a.k.p.push(at(x)));
    live.current.setAttribute('d', strokePath(a.k));
  };
  const up = (e) => {
    touch.current.delete(e.pointerId); const a = act.current; if (!a || a.id !== e.pointerId) return;
    act.current = null; live.current.setAttribute('d', '');
    if (a.rubber) { if (a.s.length < a.was.length) { setUndo((u) => [...u.slice(-60), a.was]); setRedo([]); keep({ ...S.current.ink, s: a.s }); } } else if (e.type !== 'pointercancel') change([...S.current.ink.s, a.k]);
  };
  const back = () => { if (!undo.length) return; setRedo((r) => [...r, ink.s]); keep({ ...ink, s: undo[undo.length - 1] }); setUndo((u) => u.slice(0, -1)); };
  const fwd = () => { if (!redo.length) return; setUndo((u) => [...u, ink.s]); keep({ ...ink, s: redo[redo.length - 1] }); setRedo((r) => r.slice(0, -1)); };
  const clear = () => { if (!sure) { setSure(true); setTimeout(() => setSure(false), 3000); return; } setSure(false); change([]); };

  const picture = async () => {
    const z = 1.6, low = ink.s.reduce((m, k) => k.p.reduce((n, p) => Math.max(n, p[1]), m), 0), h = Math.min(H, Math.max(qh + 60, low + 60)), cv = document.createElement('canvas'); cv.width = W * z; cv.height = Math.round(h * z);
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.scale(z, z); x.drawImage(pic.el, 0, 0, W, qh);
    x.save(); x.fillStyle = 'rgba(27,42,74,.12)'; x.font = '700 38px Arial'; x.textAlign = 'center'; for (let y = 160; y < h; y += 420) { x.save(); x.translate(W / 2, y); x.rotate(-0.49); x.fillText('A+ Maths Hub · amer-aldaboubi.github.io/Aplus', 0, 0); x.restore(); } x.restore();
    ink.s.forEach((k) => { x.fillStyle = INKS[k.c][0]; x.fill(new Path2D(strokePath(k))); });
    const b = await new Promise((ok) => cv.toBlob(ok, 'image/png')), name = 'My_working_' + String(title).replace(/[^A-Za-z0-9]+/g, '_') + '.png', f = new File([b], name, { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 0) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const B = ({ on, label, onClick, disabled, children, text }) => <button type="button" className={'ppb' + (on ? ' on' : '')} aria-label={label} title={label} aria-pressed={on === undefined ? undefined : !!on} disabled={disabled} onClick={onClick}>{children}{text && <span>{text}</span>}</button>;
  return (
    <div ref={root} className="pp" style={{ '--c': colour }} role="dialog" aria-modal="true" aria-label={'Write on ' + title}>
      <style>{CSS}</style>
      <header>
        <div className="ppl"><button type="button" className="ppdone" onClick={close}>Back</button><b>{title}</b></div>
        <div className="ppt" role="toolbar" aria-label="Pen tools">
          {INKS.map(([v, n], i) => <button type="button" key={v} className={'ppc' + (tool === 'pen' && c === i ? ' on' : '')} aria-label={n + ' pen'} aria-pressed={tool === 'pen' && c === i} onClick={() => { setTool('pen'); setC(i); }}><i style={{ background: v }} /></button>)}
          <B label={w ? 'Thick pen. Tap for thin' : 'Thin pen. Tap for thick'} onClick={() => setW(1 - w)}><i className="ppw" style={{ height: w ? 8 : 3 }} /></B>
          <B on={tool === 'rub'} label="Rubber" onClick={() => setTool(tool === 'rub' ? 'pen' : 'rub')} text="Rubber"><I d="M4 15.500 13 6.500a2 2 0 0 1 2.800 0l3.700 3.700a2 2 0 0 1 0 2.800L13 19.500H8zM9.500 10l6 6M8 19.500h12" /></B>
          <B label="Undo" disabled={!undo.length} onClick={back}><I d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" /></B>
          <B label="Redo" disabled={!redo.length} onClick={fwd}><I d="m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3" /></B>
          <B label="Rub everything out" disabled={!ink.s.length} onClick={clear} text={sure ? 'Tap again to clear' : 'Clear'} />
          <B on={finger} label="Write with a finger" onClick={() => setFinger(!finger)} text={finger ? 'Finger writes' : 'Finger moves page'} />
          <B on={!!ink.g} label="Squared paper" onClick={() => keep({ ...ink, g: ink.g ? 0 : 1 })} text="Squares" />
          <B label="Save or share a picture of my working" onClick={picture} text="Save picture" />
          {ms && <B on={split} label="Mark scheme beside my working" onClick={() => setSplit(!split)} text="Mark scheme" />}
        </div>
      </header>
      {note && <p className="ppn">{note}</p>}
      <div className={'ppm' + (split && ms ? ' two' : '')}>
        <div className="pps" ref={scroll}>
          <div className="pppage">
            <svg ref={svg} viewBox={`0 0 ${W} ${H}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()} style={{ cursor: tool === 'rub' ? 'cell' : 'crosshair' }}>
              <defs>
                <pattern id="ppr" width={STEP} height={STEP} patternUnits="userSpaceOnUse" y={qh}><path d={ink.g ? `M0 ${STEP}H${STEP}M${STEP} 0V${STEP}` : `M0 ${STEP}H${STEP}`} stroke="#C5D2EA" strokeWidth="1.500" fill="none" /></pattern>
                <pattern id="ppwm" width="620" height="420" patternUnits="userSpaceOnUse"><text x="310" y="210" transform="rotate(-28 310 210)" textAnchor="middle" fontFamily="Arial" fontWeight="700" fontSize="34" fill="#1B2A4A" fillOpacity=".1">A+ Maths Hub</text></pattern>
              </defs>
              <rect width={W} height={H} fill="#fff" /><image href={img} width={W} height={qh} /><rect width={W} height={qh} fill="url(#ppwm)" />
              <rect y={qh} width={W} height={H - qh} fill="url(#ppr)" /><path d={`M0 ${qh}H${W}`} stroke="#7F93BF" strokeWidth="2" />
              {ink.s.map((k, i) => <Ink key={i} k={k} />)}
              <path ref={live} />
            </svg>
            <button type="button" className="ppmore" onClick={() => keep({ ...ink, x: ink.x + MORE })}>Add more space</button>
          </div>
        </div>
        {split && ms && <div className="ppms"><img src={ms} alt="Mark scheme" /></div>}
      </div>
    </div>
  );
}
const CSS = `
.pp,.pp *{touch-action:pan-x pan-y}
.pp{position:fixed;inset:0;z-index:950;background:#DfE5EF;display:flex;flex-direction:column;color:#16235A;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.pp header{background:#fff;border-bottom:1px solid #C9D3E8;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 6px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}
.ppl{display:flex;align-items:center;gap:12px;min-width:0;flex:1 1 220px}.ppl b{font-size:15px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ppdone{flex:none;min-height:44px;padding:0 20px;border:0;border-radius:10px;background:var(--c);color:#fff;font-weight:700;font-size:16px}
.ppt{display:flex;gap:4px;align-items:center;overflow-x:auto;max-width:100%;scrollbar-width:none}
.ppb,.ppc{flex:none;min-width:44px;height:44px;border:1.5px solid transparent;border-radius:10px;background:transparent;color:#16235A;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:600;font-size:14.5px;padding:0 9px;white-space:nowrap}
.ppb:disabled{opacity:.35}.ppb.on{background:#E3EAF8;border-color:#7F93BF}.ppc i{width:24px;height:24px;border-radius:50%}.ppc.on{border-color:#16235A}.ppw{width:22px;border-radius:9px;background:#16235A}
.ppn{margin:0;background:#FEF3C7;padding:8px 14px;font-size:14.5px}
.ppm{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr)}.ppm.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.pps{overflow:auto;padding:12px;-webkit-overflow-scrolling:touch}.pppage{max-width:1050px;margin:0 auto}.pp .pppage svg:first-child,.pp .pppage svg:first-child *{touch-action:none}.pppage svg:first-child{display:block;width:100%;height:auto;border-radius:4px;box-shadow:0 1px 4px rgba(15,30,61,.25)}
.ppmore{display:block;margin:12px auto 24px;min-height:46px;padding:0 22px;border:2px dashed #7F93BF;border-radius:10px;background:#fff;color:#16235A;font-weight:600;font-size:15.5px}
.ppms{overflow:auto;background:#fff;border-left:2px solid #7F93BF;padding:8px}.ppms img{width:100%;display:block}
@media(max-width:760px) and (orientation:portrait){.ppm.two{grid-template-columns:minmax(0,1fr);grid-template-rows:3fr 2fr}.ppms{border-left:0;border-top:2px solid #7F93BF}}
`;
