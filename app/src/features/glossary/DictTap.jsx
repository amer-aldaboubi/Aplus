/* Double-tap any word inside to see a plain-English meaning (and Arabic). */
import React, { useState } from 'react';
import { lookup } from '../../data/glossary';

function wordAt(sel) {
  const t = (sel && sel.toString()) || '';
  const w = t.trim().split(/\s+/)[0] || '';
  return /[A-Za-z]{3,}/.test(w) ? w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '') : '';
}

export function DictTap({ children }) {
  const [hit, setHit] = useState(null);
  const onDbl = () => {
    const sel = window.getSelection && window.getSelection();
    const w = wordAt(sel);
    if (!w) return;
    const ctx = sel.anchorNode && sel.anchorNode.parentElement ? sel.anchorNode.parentElement.textContent : '';
    const res = lookup(w, ctx);
    setHit({ w, res });
  };
  return (
    <div onDoubleClick={onDbl}>
      {children}
      {hit && (
        <div onClick={() => setHit(null)} style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 900, padding: '0 12px calc(12px + env(safe-area-inset-bottom, 0px))', display: 'flex', justifyContent: 'center' }}>
          <div className="card anim-fade-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480, width: '100%', padding: 16, boxShadow: 'var(--shadow-pop)', border: '2px solid #D4A62A' }}>
            <div className="flex items-center justify-between gap-3">
              <b className="text-[17px]">📖 {hit.w}</b>
              <button className="btn btn-ghost btn-sm" onClick={() => setHit(null)} aria-label="Close">✕</button>
            </div>
            {hit.res.length ? hit.res.map((r) => (
              <div key={r.term} className="mt-2">
                <div className="font-bold text-[14px]" style={{ textTransform: 'capitalize' }}>{r.term} <span dir="rtl" className="muted" style={{ fontWeight: 600 }}>· {r.ar}</span></div>
                <div className="text-[15px]">{r.en}</div>
              </div>
            )) : <div className="muted mt-2 text-[14px]">No meaning saved for this word yet. Ask your teacher.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
