/* Pen working, kept on this device for each user and question (IndexedDB, because it is too big for localStorage). */
let db = null;
const open = () => (db = db || new Promise((ok, no) => {
  const r = indexedDB.open('aplus-pen', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('ink');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
}));
const run = (mode, fn) => open().then((d) => new Promise((ok, no) => { const q = fn(d.transaction('ink', mode).objectStore('ink')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
/** { s: strokes, x: extra height, g: squares } or null */
export const loadInk = (uid, key) => run('readonly', (s) => s.get(uid + ':' + key)).catch(() => null);
export const saveInk = (uid, key, v) => run('readwrite', (s) => (v.s.length ? s.put(v, uid + ':' + key) : s.delete(uid + ':' + key)));
