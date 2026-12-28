/*
  Chapter check: the same six skills before and after a chapter, with new numbers, marked by the site (data/bank.js), not by the student.
  b = before (once), a = after (the first check a day or more after b; a repeat on the same day is practice), w = the first check a week or more after a, l = the latest of any other check.
  Kept on the device, and for a signed-in student in progress/{uid}.rv["ck_m10_b"] = { maker: { r, t } } (r: g right, s wrong, x "I do not know yet").
  The makers of a chapter stay the same for ever: changing one would make old and new results different tests.
*/
import { lsJson, lsSet } from './local';

/** chapter: [maker, id of the idea it checks, what it checks], the easier ones first. At most one choice question, because it can be guessed. */
export const CHECKS = {
  m10: [['quadfac', 'E3', 'Solve by factorising'], ['csq', 'A6', 'Complete the square'], ['fac2', 'E3', 'Factorise when a is not 1'], ['vertex', 'E5', 'Turning point'], ['quadform', 'E4', 'Use the formula'], ['quadword', 'E6', 'Make a quadratic from a problem']],
  m15: [['diff', 'J4', 'Differentiate'], ['gradat', 'J4', 'Gradient at a point'], ['turn', 'J5', 'Turning points'], ['motion', 'J7', 'Acceleration'], ['diffn', 'J4', 'Differentiate negative powers'], ['optbox', 'J6', 'Greatest value']],
  m22: [['vecadd', 'X1', 'Add and subtract column vectors'], ['vecab', 'X1', 'Vector from A to B'], ['veclen', 'X1', 'Length of a vector'], ['vecpar', 'X3', 'Parallel vectors'], ['veccoll', 'X3', 'Points on one straight line'], ['vecpath', 'X2', 'Vector paths with ratios']],
};
const DAY = 864e5, WEEK = 7 * DAY, KINDS = ['b', 'a', 'w', 'l'];
const key = (uid) => 'aplus-check-' + (uid || 'guest');

/** progress.rv of an account -> { m10: { b: { t, r: {maker: "g"} }, a, w, l } } */
export function fromAccount(rv) {
  const out = {};
  Object.entries(rv || {}).forEach(([k, v]) => {
    const m = /^ck_([mfs]\d\d)_([bawl])$/.exec(k);
    if (!m || !CHECKS[m[1]]) return;
    const r = {}; let t = 0;
    CHECKS[m[1]].forEach(([id]) => { const x = (v || {})[id]; if (x) { r[id] = x.r; t = Math.max(t, x.t || 0); } });
    if (Object.keys(r).length === CHECKS[m[1]].length) (out[m[1]] = out[m[1]] || {})[m[2]] = { t, r };
  });
  return out;
}
export const loadChecks = (uid) => lsJson(key(uid), {}) || {};
/** The account and the device together: for b, a and w the older one counts, for l the newer one. */
export function joinChecks(uid, rv) {
  const d = loadChecks(uid), c = fromAccount(rv);
  Object.entries(c).forEach(([ch, o]) => KINDS.forEach((k) => { const n = o[k], h = (d[ch] || {})[k]; if (n && (!h || (k === 'l' ? n.t > h.t : n.t < h.t))) d[ch] = { ...(d[ch] || {}), [k]: n }; }));
  lsSet(key(uid), JSON.stringify(d));
  return d;
}
export function kindOf(o, now = Date.now()) { return !o || !o.b ? 'b' : !o.a ? (now - o.b.t >= DAY ? 'a' : 'l') : !o.w && now - o.a.t >= WEEK ? 'w' : 'l'; }
export function saveCheck(uid, ch, r, now = Date.now()) {
  const d = loadChecks(uid), k = kindOf(d[ch], now);
  d[ch] = { ...(d[ch] || {}), [k]: { t: now, r } };
  lsSet(key(uid), JSON.stringify(d));
  return { all: d, kind: k };
}
export const score = (x) => (x ? Object.values(x.r).filter((v) => v === 'g').length : null);

/** For the teacher. Growth is counted only for the students who did both checks. */
export function classChecks(students) {
  return Object.keys(CHECKS).map((ch) => {
    const n = CHECKS[ch].length, L = students.map((s) => (fromAccount((s.progress || {}).rv)[ch] || {})), pc = (l) => (l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length / n) * 100) : null);
    const pair = (p, q) => { const M = L.filter((o) => o[p] && o[q]); return { n: M.length, from: pc(M.map((o) => score(o[p]))), to: pc(M.map((o) => score(o[q]))) }; };
    const B = L.filter((o) => o.b);
    return { ch, n: B.length, before: pc(B.map((o) => score(o.b))), after: pair('b', 'a'), week: pair('a', 'w'), items: CHECKS[ch].map(([id, , t]) => ({ id, t, right: B.length ? Math.round((B.filter((o) => o.b.r[id] === 'g').length / B.length) * 100) : null })) };
  });
}
