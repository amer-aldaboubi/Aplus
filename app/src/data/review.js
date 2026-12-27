/*
  Questions that come back. A question the student got wrong (or partly right) returns the next day,
  then after about 3 days, then about 8. When the next gap would be 3 weeks or more, it is learned and leaves.
  The gaps are worked out by ts-fsrs (MIT licence).

  A card: { d: day it comes back (ms), s, f: memory numbers, n: times seen, l: times wrong, t: last time (ms) }
  Cards live on the device for each user, and in progress/{uid}.qs[question].c so they follow the student to another device.
*/
import { fsrs, createEmptyCard, State } from 'ts-fsrs';
import { lsJson, lsSet, doneStore } from './local';

const F = fsrs({ request_retention: 0.9, maximum_interval: 60, enable_fuzz: false, enable_short_term: false });
const LEARNED = 21, DAY = 864e5;
export const DAILY_MAX = 10;
let uid = 'guest', cards = null;

const midnight = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const store = () => 'aplus-review-' + uid;
const all = () => (cards = cards || lsJson(store(), {}) || {});
const save = () => lsSet(store(), JSON.stringify(all()));
const fresh = (t) => ({ d: midnight(t + DAY), s: 0, f: 0, n: 0, l: 1, t });

/** Take the cards of this user. qs = progress.qs from the account (nothing for a guest). The newer card wins. */
export function openReview(id, qs) {
  if (id !== uid) { uid = id; cards = null; }
  const c = all(), first = lsJson(store() + '-in', 0) !== 1;
  Object.keys(qs || {}).forEach((k) => {
    const q = qs[k];
    if (!q) return;
    if ('c' in q) { if (q.c && (!c[k] || q.c.t > c[k].t)) c[k] = q.c; else if (!q.c && c[k] && q.t >= c[k].t) delete c[k]; }
    else if (first && q.l && q.l !== 'g' && !c[k]) c[k] = fresh(q.t || Date.now());
  });
  if (first && id === 'guest') { const d = doneStore(); Object.keys(d).forEach((k) => { if (d[k] && d[k].g < d[k].m && !c[k]) c[k] = fresh(d[k].t || Date.now()); }); }
  if (first) lsSet(store() + '-in', '1');
  save();
}

/** After a question is marked. res: 'g' right, 'p' partly, 's' wrong. Gives the new card, null when it is learned, undefined when nothing changes. */
export function reviewMark(key, res, now = Date.now()) {
  const c = all(), old = c[key];
  if (!old && res === 'g') return undefined;
  if (old && res === 'g' && midnight(old.d) > midnight(now)) return undefined; // practised early: the day stays
  let card = createEmptyCard(new Date(old ? old.t : now));
  if (old) {
    if (old.n) card = { ...card, stability: old.s, difficulty: old.f, reps: old.n, lapses: old.l, state: State.Review, last_review: new Date(old.t), due: new Date(old.d), scheduled_days: Math.max(1, Math.round((old.d - midnight(old.t)) / DAY)) };
    else card = F.next(card, new Date(old.t), 1).card; // brought in from an earlier mark
  }
  const x = F.next(card, new Date(now), res === 'g' ? 3 : res === 'p' ? 2 : 1).card, gap = Math.max(1, Math.round(x.scheduled_days));
  if (res === 'g' && gap >= LEARNED) { delete c[key]; save(); return null; }
  c[key] = { d: midnight(midnight(now) + gap * DAY + DAY / 2), s: +x.stability.toFixed(3), f: +x.difficulty.toFixed(3), n: x.reps, l: x.lapses, t: now };
  save();
  return c[key];
}

/** What is waiting among these question keys: { due: [keys, longest waiting first], next: { n, d } or null, total } */
export function waiting(has, now = Date.now()) {
  const c = all(), end = midnight(now) + DAY / 2, k = Object.keys(c).filter(has);
  const due = k.filter((x) => c[x].d <= end).sort((a, b) => c[a].d - c[b].d), later = k.filter((x) => c[x].d > end);
  const d = later.length ? Math.min(...later.map((x) => c[x].d)) : 0;
  return { due, total: k.length, next: d ? { d, n: later.filter((x) => c[x].d === d).length } : null };
}
export const dayName = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
