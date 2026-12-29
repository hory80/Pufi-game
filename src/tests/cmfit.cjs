/* fiecare balon din episoadele 5–10, în 12 limbi, încape în treimea de sus a casetei (telefon și iPad) */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [w,h,n] of [[390,844,'ph'],[1180,820,'ipad']]){ const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; localStorage.setItem('pufi_tour1','1'); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{ started=true; openComics(); }); await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('[data-lk="cm:ep1"]').click()); await p.waitForTimeout(800);
const res=await p.evaluate(async()=>{ const out={}; const T=window.__cmT; const fr0=document.querySelector('.cm-frame'); const R=fr0.getBoundingClientRect();
  for(const l of ['ro','de','en','fr','es','it','pt','nl','pl','uk','ru','hu']){ window.__switchLang(l); let worst=0,wt='';
    for(const e of T.EPS.filter(e=>e.id>=5)) for(let i=0;i<10;i++){ const f=document.querySelector('.cm-frame'); f.querySelectorAll('.cm-bub').forEach(x=>x.remove());
      const {b}=T.bubble(e,i,''); f.appendChild(b); const pct=(b.getBoundingClientRect().bottom-f.getBoundingClientRect().top)/f.getBoundingClientRect().height*100; if(pct>worst){ worst=pct; wt=e.id+'/'+(i+1)+' '+b.textContent; } }
    out[l]=Math.round(worst)+'% '+wt; } window.__switchLang('ro'); return out; });
console.log(n, JSON.stringify(res,null,0).replace(/","/g,'"\n "'), errs); await p.close(); } await b.close(); })();
