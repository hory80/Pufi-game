/* dificultate adaptivă: 3 greșeli → „mai ușor”; 6 corecte rapide → „nivelul următor” */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph']]){ const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); window.__nativeSay=()=>Promise.resolve(true); try{ const d=JSON.parse(localStorage.getItem('mw_data')||'{}'); d.prog=d.prog||{}; for(let i=0;i<5;i++) d.prog['add'+i]=d.prog['add'+i]||2; localStorage.setItem('mw_data',JSON.stringify(d)); }catch(e){} });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
const open=async i=>{ await p.evaluate(()=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); started=true; openMath(); }); await p.waitForTimeout(600);
  await p.evaluate(()=>document.querySelector('[data-lk="mw:add"]').click()); await p.waitForTimeout(900);
  return p.evaluate(i=>{ const s=[...document.querySelectorAll('.wm-lvl>.wm-st')]; s[i].click(); return s.length; },i); };
const lvl=()=>p.evaluate(()=>{ const r=document.getElementById('mw-root')||document; const t=[...r.querySelectorAll('h1,h2,.mw-title,#mw-title,.mw-lv,.mw-head')].filter(x=>x.offsetParent).map(x=>x.textContent.trim()).join(' / '); return t.slice(0,80); });
const tip=()=>p.evaluate(()=>{ const t=document.getElementById('ad-tip'); return t&&t.classList.contains('on')?t.textContent.replace(/\s+/g,' ').trim():'-'; });
console.log(n,'niveluri:',await open(1)); await p.waitForTimeout(500);
for(let k=0;k<3;k++){ await p.evaluate(()=>beep(false)); await p.waitForTimeout(150); }
await p.waitForTimeout(600); console.log(' 3 greșeli →',await tip()); await p.screenshot({path:out+'adapt-bad-'+n+'.png'});
const before=await p.evaluate(()=>window.__adaptT.state().idx);
await p.evaluate(()=>[...document.querySelectorAll('#ad-tip button')][0].click()); await p.waitForTimeout(900);
console.log(' după „mai ușor”: nivel',before,'→',await lvl(),await p.evaluate(()=>window.__adaptT.state()&&window.__adaptT.state().idx));
for(let k=0;k<6;k++){ await p.evaluate(()=>beep(true)); await p.waitForTimeout(200); }
await p.waitForTimeout(600); console.log(' 6 rapide →',await tip()); await p.screenshot({path:out+'adapt-fast-'+n+'.png'});
await p.evaluate(()=>[...document.querySelectorAll('#ad-tip button')][0].click()); await p.waitForTimeout(900);
console.log(' după „nivelul următor”:',await lvl(),await p.evaluate(()=>window.__adaptT.state()&&window.__adaptT.state().idx),'errs',errs); await p.close(); }
await b.close(); })();
