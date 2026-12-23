/* What this student has done, kept on this device: marks for each question, ideas read, the name on the cover. */
import { useSyncExternalStore } from 'react';
import { questionsFor } from './data';

const KEY = 'aplus-book-v1';
const EMPTY = { marks: {}, read: {}, name: '', paper: 'p1', last: null, tests: [], run: null };
let S = EMPTY;
try { S = { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) || 'null') || {}) }; } catch { /* storage blocked: nothing is kept */ }
const subs = new Set();
function put(next) {
  S = { ...S, ...next };
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage blocked or full */ }
  subs.forEach((f) => f());
}
export const useBook = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S);
export const getBook = () => S;
export const setMark = (k, g, m) => put({ marks: { ...S.marks, [k]: { g, m, t: Date.now() } } });
export const setRead = (id) => { if (!S.read[id]) put({ read: { ...S.read, [id]: 1 } }); };
export const setPaper = (paper) => put({ paper });
export const setName = (name) => put({ name });
export const setLast = (idea, key) => put({ last: { idea, key } });
export const addTest = (t) => put({ tests: [t, ...S.tests].slice(0, 30) });
export const setRun = (run) => put({ run });
export const clearAll = () => put({ ...EMPTY, name: S.name, paper: S.paper });

/** 0 = not started, 1 = started, 2 = you know it (3 questions, or all of them if fewer, with at least 70% of the marks). */
export function ideaState(s, id) {
  const q = questionsFor(id);
  if (!q.length) return s.read[id] ? 2 : 0;
  let tried = 0, good = 0;
  q.forEach((k) => { const r = s.marks[k]; if (r) { tried++; if (r.g >= r.m * 0.7) good++; } });
  return good >= Math.min(3, q.length) ? 2 : tried || s.read[id] ? 1 : 0;
}
export const partState = (s, part) => { const L = part.ideas.map((x) => ideaState(s, x.id)); return { cells: L, known: L.filter((v) => v === 2).length, started: L.some(Boolean) }; };

/** The next question to do: the next one without a mark in the last idea, then the next idea of the paper. */
export function nextStep(s, paper) {
  const all = paper.parts.flatMap((p) => p.ideas), from = Math.max(0, all.findIndex((x) => s.last && x.id === s.last.idea));
  for (let i = 0; i < all.length; i++) {
    const x = all[(from + i) % all.length], q = questionsFor(x.id), n = q.findIndex((k) => !s.marks[k]);
    if (n >= 0 && ideaState(s, x.id) < 2) return { idea: x, n, total: q.length, fresh: !s.last };
  }
  return null;
}
/** Questions with lost marks, newest first. */
export const mistakes = (s) => Object.entries(s.marks).filter(([, r]) => r.g < r.m).sort((a, b) => b[1].t - a[1].t).map(([k, r]) => ({ k, ...r }));
