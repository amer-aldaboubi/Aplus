// A+ Hub service worker: network-first so updates always arrive; the cached copy is only used offline, and offline.html when there is no copy.
// Question image packs (packs/, ~276MB), notes and videos are never cached here.
// JOMATH lives on the same web address, so only caches that start with "aplus-shell-" are touched.
const P='aplus-shell-',C=P+'v3',OFF='offline.html';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request(OFF,{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||u.pathname.includes('/packs/')||u.pathname.includes('/notes/'))return;
  const page=r.mode==='navigate';
  e.respondWith(fetch(r).then(res=>{if(res.status===200){const c=res.clone();caches.open(C).then(x=>x.put(r,c)).catch(()=>{})}return res})
    .catch(async x=>{const c=await caches.open(C),m=await c.match(r)||page&&await c.match(OFF);if(m)return m;throw x}));
});
