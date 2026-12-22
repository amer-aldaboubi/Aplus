/* Maths dictionary: search plain words, see the real name and meaning. */
import React, { useState } from 'react';
import { ALL_TERMS } from '../../data/glossary';

export function GlossaryPage() {
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const list = ALL_TERMS.filter((t) => !s || t.term.includes(s) || t.en.toLowerCase().includes(s) || t.ar.includes(s));
  return (
    <main className="mx-auto px-4 pb-24" style={{ maxWidth: 820 }}>
      <h1 className="font-extrabold mt-5 mb-1" style={{ fontSize: 28 }}>📖 Maths Dictionary</h1>
      <p className="muted m-0 mb-3">Type a word or describe it (like “Z shape” or “put back”). Tip: double-tap any word in a step-by-step solution to see its meaning.</p>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="w-full rounded-lg px-3 py-3 text-[16px]" style={{ border: '1px solid var(--color-line-strong)' }} />
      <div className="grid gap-2 mt-4">
        {list.map((t) => (
          <div key={t.term} className="card p-3">
            <div className="font-bold" style={{ textTransform: 'capitalize' }}>{t.term} <span dir="rtl" className="muted" style={{ fontWeight: 600 }}>· {t.ar}</span></div>
            <div className="text-[15px]">{t.en}</div>
          </div>
        ))}
        {!list.length && <div className="muted">Nothing found. Try another word.</div>}
      </div>
    </main>
  );
}
