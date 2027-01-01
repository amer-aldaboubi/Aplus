const m0=await import('../src/features/chapter/labs.js'), m3=await import('../src/features/chapter/labs3d.js'); const m={...m0,LABS:{...m0.LABS,...m3.SOLIDS}}; let n=0,bad=0;
for(const [k,l] of Object.entries(m.LABS)){ 
  let all=[{}]; for(const [v,list,s] of l.v){ if(!list.includes(s)) {console.log('start',k,v);bad++} all=all.flatMap(p=>list.map(x=>({...p,[v]:x}))) }
  if(l.fix) all=all.filter(p=>p.a<p.b);
  for(const p of all){ n++; if(l.solid){ const f=JSON.stringify(l.solid(p).map(o=>o.skin?[o.skin(0,0),o.skin(.3,.7),o.skin(1,1)]:o)); if(/null|NaN/.test(f)){console.log('bad point',k,JSON.stringify(p));bad++} } const t=[l.eq(p),...l.say(p,l.goals[0]).filter(Boolean)].join(' | '); if(/NaN|undefined|Infinity|null|-\d/.test(t)){console.log(k,JSON.stringify(p),t);bad++}
    for(const [at,set] of l.dots){ const a=at(p), q=m.settle(l,p,set(a[0],a[1],p)); if(JSON.stringify(q)!==JSON.stringify(p)&&l.v.some(([v])=>q[v]!==p[v])){console.log('dot not stable',k,p,q);bad++}
      if(a[1]>l.view[3]||a[1]<l.view[2]||a[0]>l.view[1]||a[0]<l.view[0]){console.log('dot outside',k,JSON.stringify(p),a);bad++} } }
  l.goals.forEach((g,i)=>{ const s=m.first(l,g); if(m.solved(l,g,s)){console.log('already solved',k,i);bad++} const sol=all.filter(p=>m.solved(l,g,p)); if(!sol.length){console.log('no solution',k,i);bad++} else console.log(k,i+1,g.q||'match','=>',l.eq(sol[0]),'|',l.say(sol[0],g).filter(Boolean).slice(-1)[0], sol.length>1?'('+sol.length+' ok)':'') });
}
console.log('values',n,'bad',bad);
