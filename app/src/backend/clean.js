/*
  Records in the database are written from students' browsers, so they are checked when they are read:
  text stays text (with a length limit), numbers stay numbers, and anything else becomes empty.
  One odd record can then never break a page for everybody.
*/
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const list = (v) => (Array.isArray(v) ? v : []);
const each = (o, f) => Object.fromEntries(Object.entries(obj(o)).map(([k, v]) => [k, f(v)]));
export const num = (v, lo = 0, hi = 1e9) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0);
export const str = (v, most = 80) => (typeof v === 'string' ? v.slice(0, most) : '');
const time = (v) => num(v, 0, 1e14);
const count = (v) => num(v);

export function cleanProfile(p) {
  const d = obj(p);
  return { uid: str(d.uid, 128), email: str(d.email, 120), name: str(d.name, 60), cls: str(d.cls, 30), joined: time(d.joined) };
}

export function cleanProgress(p) {
  const d = obj(p);
  const out = { ...d };
  const set = (k, f) => k in d && (out[k] = f(d[k]));
  set('uid', (v) => str(v, 128));
  set('ch', (v) => each(v, (c) => ({ a: num(obj(c).a), g: num(obj(c).g), p: num(obj(c).p), s: num(obj(c).s) })));
  set('days', (v) => each(v, count));
  set('qs', (v) => each(v, (q) => ({ a: num(obj(q).a), w: num(obj(q).w), l: str(obj(q).l, 2), t: time(obj(q).t) })));
  set('rv', (v) => each(v, (r) => each(r, (x) => ({ r: str(obj(x).r, 2), t: time(obj(x).t) }))));
  set('gm', (v) => each(v, (g) => ({ n: num(obj(g).n), s: num(obj(g).s) })));
  set('liked', (v) => each(v, (x) => x === true));
  ['pts', 'pc', 'pcUsed', 'tokSpent', 'tokGift'].forEach((k) => set(k, count));
  set('last', time);
  return out;
}

export function cleanRow(b) {
  const d = obj(b);
  const out = { uid: str(d.uid, 128), name: str(d.name, 60), cls: str(d.cls, 30), pts: num(d.pts), wk: each(d.wk, count) };
  if (d.lastB) out.lastB = { id: str(obj(d.lastB).id, 20), at: time(obj(d.lastB).at) };
  if (d.chal) out.chal = { k: str(obj(d.chal).k, 60), d: Math.round(num(obj(d.chal).d, 0, 3)), ck: str(obj(d.chal).ck, 20), at: time(obj(d.chal).at) };
  return out;
}

export function cleanReview(r) {
  const d = obj(r);
  return { id: str(d.id, 128), stars: Math.round(num(d.stars, 0, 5)), text: str(d.text, 200), first: str(d.first, 20), at: time(d.at), hidden: d.hidden === true };
}

/** The same backend, with every record checked on the way in. */
export function safeReads(b) {
  if (!b) return b;
  const via = (name, f) => (b[name] ? { [name]: async (...a) => f(await b[name](...a)) } : {});
  return {
    ...b,
    ...via('getProfile', (p) => (p ? cleanProfile(p) : null)),
    ...via('getProgress', cleanProgress),
    ...via('getBoard', (l) => list(l).map(cleanRow)),
    ...via('getAll', (l) => list(l).map((s) => ({ profile: cleanProfile(s.profile), progress: cleanProgress(s.progress) }))),
    ...via('getReviews', (l) => list(l).map(cleanReview)),
    ...via('getStats', (s) => each(s, count)),
    ...via('getTug', (s) => each(s, count)),
    ...via('getLikes', (s) => each(s, count)),
  };
}

/** A cell for a CSV file: a name that starts like a formula stays plain text in Excel. */
export const csvCell = (v) => '"' + String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
