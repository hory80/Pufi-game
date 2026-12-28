const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph'],[844,390,'phl']]){const p=await b.newPage({viewport:{width:w,height:h}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
const res=[];
for(const o of ['openMath','openTime','openShapes','openRead']){
 await p.evaluate(o=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); started=true; window[o]&&window[o](); },o);await p.waitForTimeout(800);
 const subs=await p.evaluate(()=>document.querySelectorAll('.tm-world').length&&!document.getElementById('tm-root').hidden?document.querySelectorAll('.tm-world').length:0);
 for(let si=0;si<Math.max(1,subs);si++){
  if(subs){ await p.evaluate(()=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); window.openTime(); });await p.waitForTimeout(600); await p.evaluate(i=>document.querySelectorAll('.tm-world')[i].click(),si);await p.waitForTimeout(600); }
  const lks=await p.evaluate(()=>[...document.querySelectorAll('[data-lk]')].filter(x=>x.offsetParent).map(x=>x.dataset.lk));
  for(const lk of lks){
   await p.evaluate(([o,si,subs])=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); window[o](); if(subs) document.querySelectorAll('.tm-world')[si].click(); },[o,si,subs]);await p.waitForTimeout(subs?900:600);
   const ok=await p.evaluate(lk=>{const c=[...document.querySelectorAll('[data-lk="'+lk+'"]')].find(x=>x.offsetParent);if(!c)return false;c.click();return true;},lk); if(!ok) continue; await p.waitForTimeout(800);
   const r=await p.evaluate(()=>{ const h=[...document.querySelectorAll('.wm-lvl')].find(x=>x.offsetParent); if(!h){ const g=[...document.querySelectorAll('.rb-card')].filter(x=>x.offsetParent&&!x.classList.contains('wm-st')); return g.length?'GRID '+g.length:'-'; }
     const ics=[...h.querySelectorAll(':scope>.wm-st .ic')].map(x=>x.getBoundingClientRect()); let ov=0; for(let i=0;i<ics.length;i++)for(let j=i+1;j<ics.length;j++){const a=ics[i],c=ics[j]; const ix=Math.min(a.right,c.right)-Math.max(a.left,c.left), iy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top); if(ix>6&&iy>6) ov++;}
     const out=ics.filter(r=>r.right>innerWidth+2||r.left<-2).length; return 'MAP '+ics.length+(ov?' OVERLAP '+ov:'')+(out?' OUT '+out:''); });
   res.push(lk+':'+r); } } }
console.log(n, res.filter(x=>/OVERLAP|OUT|GRID/.test(x)).join('  ')||'toate ok', '| hărți:',res.filter(x=>/MAP/.test(x)).length,'/',res.length, e);
await p.close();}await b.close();})();
