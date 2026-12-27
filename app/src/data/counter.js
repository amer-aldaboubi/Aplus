/*
  The counter everybody can see: visits and solved questions. Real numbers only.
  It uses the same free counter as JOMATH, because the Hub's own numbers (Firestore stats/global) can only be read after sign-in.
  A test copy of the site only reads it, so testing never adds to the numbers.
*/
import { ssGet, ssSet } from './local';

const BASE = 'https://abacus.jasoncameron.dev', NS = 'aplus-amer-aldaboubi', LIVE = /github\.io$/.test(window.location.hostname);
const val = { visits: null, solved: null, done: false }, subs = new Set();
const tell = () => subs.forEach((f) => f({ ...val }));
async function call(what, key) {
  try {
    const r = await fetch(`${BASE}/${LIVE ? what : 'get'}/${NS}/${key}`); if (!r.ok) return r.status === 404 ? 0 : null;
    return (await r.json()).value;
  } catch (e) { return null; }
}
let started = false;
async function start() {
  if (started) return; started = true;
  const seen = ssGet('aplus-cv'); ssSet('aplus-cv', '1');
  const [v, s] = await Promise.all([call(seen ? 'get' : 'hit', 'visits'), call('get', 'solved')]);
  if (v !== null) val.visits = v; if (s !== null) val.solved = Math.max(s, val.solved || 0); val.done = true; tell();
}
/** Calls f with { visits, solved } now and after every change. Returns the way to stop. */
export function onCount(f) { subs.add(f); start(); f({ ...val }); return () => subs.delete(f); }
/** One more question solved. */
export async function countSolved() { const v = await call('hit', 'solved'); if (v !== null) { val.solved = LIVE ? v : v + 1; tell(); } }
