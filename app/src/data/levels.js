/*
  Private place for the class-activity group (and class) of each student: levels/{uid} = { c: class, g: { "10A": "S"|"C"|"H" } }.
  Only the student and the teacher can read it. levels/_waiting keeps the groups of students who have not signed in yet (teacher only).
  Before, the groups stood in news/current, which every school account can read. The teacher's browser moves them the first
  time the class activity is opened after the new Firestore rules are published.
*/
import { useEffect, useState } from 'react';
import { emailKey } from './emailkey';
import { YEAR10 } from './roster';

let map = {};
export const levelOf = (uid, cls) => ((map[uid] || {}).g || {})[cls] || '';
export const privateClass = (uid) => (map[uid] || {}).c || '';
export function putLevel(uid, cls, g) { const o = map[uid] || {}; map = { ...map, [uid]: { ...o, g: { ...(o.g || {}), [cls]: g } } }; }

/** What has to move: { rows: { uid: {c?, g?} }, waiting: { cls: { emailKey: group } }, old: [classes that still hold groups] } */
export function plan(profiles, acts, now) {
  const rows = {}, waiting = {}, old = Object.keys(acts || {}).filter((c) => acts[c] && acts[c].asg && Object.keys(acts[c].asg).length), wait = ((now._waiting || {}).g) || {};
  const byKey = {}, uids = new Set();
  profiles.forEach((p) => { if (p.uid) { uids.add(p.uid); if (p.email) byKey[emailKey(p.email)] = p.uid; } });
  const give = (uid, cls, g) => { if (!((now[uid] || {}).g || {})[cls]) { const r = rows[uid] = rows[uid] || {}; r.g = { ...(r.g || {}), [cls]: g }; } };
  profiles.forEach((p) => { const c = YEAR10[emailKey(p.email)]; if (c && (now[p.uid] || {}).c !== c) (rows[p.uid] = rows[p.uid] || {}).c = c; });
  const each = (cls, list) => Object.entries(list || {}).filter(([, g]) => 'SCH'.includes(g)).sort(([a], [b]) => (uids.has(b) ? 1 : 0) - (uids.has(a) ? 1 : 0)).forEach(([k, g]) => {
    const uid = uids.has(k) ? k : byKey[k];
    if (uid) { if (!(((rows[uid] || {}).g || {})[cls])) give(uid, cls, g); } else (waiting[cls] = waiting[cls] || {})[k] = g;
  });
  old.forEach((c) => each(c, acts[c].asg));
  Object.keys(wait).forEach((c) => each(c, wait[c]));
  return { rows, waiting, old };
}

/** Loads the groups this person may see. news: the class activities (teacher only, for the move). Gives a number that changes when they arrive. */
export function useLevels(hub, acts) {
  const [n, setN] = useState(0);
  const uid = (hub.user || {}).uid;
  useEffect(() => {
    const b = hub.backend;
    if (!b || !b.getLevel || hub.isGuest || !uid) return;
    let on = true;
    (async () => {
      try {
        if (!hub.isTeacher) map = { [uid]: (await b.getLevel(uid)) || {} };
        else {
          if (!acts) return;
          const now = await b.getLevels(), profiles = (await b.getAll()).map((x) => x.profile).filter(Boolean), p = plan(profiles, acts, now);
          map = now;
          for (const [u, v] of Object.entries(p.rows)) { await b.setLevel(u, v); map = { ...map, [u]: { ...(map[u] || {}), ...v, g: { ...((map[u] || {}).g || {}), ...(v.g || {}) } } }; }
          if (JSON.stringify(p.waiting) !== JSON.stringify((now._waiting || {}).g || {})) await b.putWaiting(p.waiting);
          if (p.old.length) await b.clearGroups(p.old); // only after everything is safe in the new place
        }
        if (on) setN((x) => x + 1);
      } catch { /* the new rules are not published yet: the old place still works */ }
    })();
    return () => { on = false; };
  }, [uid, hub.isTeacher, !!acts]);
  return n;
}
