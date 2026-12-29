/* „Pescuiește litera”: jocurile noi pe niveluri, peștii nu sunt acoperiți de butoane, cuvântul se completează */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph']]){ const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{ started=true; openReading(); }); await p.waitForTimeout(800);
await p.evaluate(()=>[...document.querySelectorAll('[data-lk="rd:fish"]')].find(x=>x.offsetParent).click()); await p.waitForTimeout(1500);
const seen={};
for(const lv of [1,2,3,4,5,5,5,5,5,5]){ await p.evaluate(lv=>window.__fishT.go(lv),lv); await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{ const f=document.getElementById('rd-flag'); const t=document.querySelector('.rd-seaTools').getBoundingClientRect(); const fish=[...document.querySelectorAll('.rd-fish2')]; return {mode:f.dataset.mode,flag:f.textContent,labels:fish.map(x=>x.querySelector('.b').textContent).join(''),n:fish.length}; });
  seen[r.mode]=seen[r.mode]||(lv+': '+r.flag+' | '+r.labels); }
console.log(n,JSON.stringify(seen,null,1));
/* pescuiește un cuvânt cap-coadă */
let word=null; for(let k=0;k<30&&!word;k++){ await p.evaluate(()=>window.__fishT.go(5,false)); await p.waitForTimeout(150); word=await p.evaluate(()=>window.__fishT.state().word&&window.__fishT.state().word.w); }
await p.screenshot({path:out+'fish2-word-'+n+'.png'});
const steps=[]; for(let k=0;k<5;k++){ const st=await p.evaluate(()=>window.__fishT.state().word); if(!st) break; steps.push(await p.evaluate(()=>document.getElementById('rd-flag').textContent));
  await p.evaluate(()=>{ const f=document.querySelector('.rd-fish2.rd-tgt'); f.style.animation='none'; f.click(); }); await p.waitForTimeout(1400);
  await p.evaluate(()=>{ const nx=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/➜|Mai departe|Next|▶/.test(x.textContent)); nx&&nx.click(); }); await p.waitForTimeout(900); }
console.log(' cuvânt',word,'→',steps.join(' → '),'| gata:',!(await p.evaluate(()=>window.__fishT.state().word)),'errs',errs);
await p.evaluate(()=>window.__fishT.go(4,false)); await p.waitForTimeout(500); await p.screenshot({path:out+'fish2-lv4-'+n+'.png'}); await p.close(); }
await b.close(); })();
