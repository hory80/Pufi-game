/* magazinul insulei: aceeași decorațiune de mai multe ori (preț crescător, maximum 5) și surprize repetabile */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph']]){ const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); localStorage.setItem('stele','500'); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{ started=true; openIsland(); }); await p.waitForTimeout(1200);
const shop=()=>p.evaluate(()=>document.getElementById('isl-shopb').click());
const price=()=>p.evaluate(()=>document.querySelector('#isl-shop .it[data-k="flowers"] .pr').textContent);
const st=()=>p.evaluate(()=>stars);
const log=[];
for(let k=0;k<6;k++){ await shop(); await p.waitForTimeout(300); const pr=await price(), s0=await st();
  await p.evaluate(()=>document.querySelector('#isl-shop .it[data-k="flowers"]').click()); await p.waitForTimeout(300);
  /* așezare: atinge insula */
  await p.evaluate(()=>{ const sv=document.querySelector('#isl-stage svg'); if(!sv) return; const r=sv.getBoundingClientRect(); const ev=new PointerEvent('pointerdown',{clientX:r.left+r.width*(.35+Math.random()*.3),clientY:r.top+r.height*.6,bubbles:true}); sv.dispatchEvent(ev); const ev2=new MouseEvent('click',{clientX:r.left+r.width*.5,clientY:r.top+r.height*.6,bubbles:true}); sv.dispatchEvent(ev2); }); await p.waitForTimeout(400);
  log.push(pr+' ('+s0+'→'+(await st())+')'); }
await shop(); await p.waitForTimeout(300); await p.screenshot({path:out+'shop-'+n+'.png'});
const s1=await st(); await p.evaluate(()=>document.querySelector('#isl-shop .it[data-s="fw"]').click()); await p.waitForTimeout(2200); await p.screenshot({path:out+'shop-fw-'+n+'.png'});
const s2=await st(); await p.waitForTimeout(4000); await shop(); await p.waitForTimeout(300); await p.evaluate(()=>document.querySelector('#isl-shop .it[data-s="party"]').click()); await p.waitForTimeout(2500); await p.screenshot({path:out+'shop-party-'+n+'.png'});
console.log(n,'flori:',log.join(' | '),'| artificii',s1,'→',s2,'| petrecere →',await st(),'| flori pe insulă:',await p.evaluate(()=>JSON.parse(localStorage.getItem('isl_deco')||'[]').filter(d=>d.k==='flowers').length),'errs',errs); await p.close(); }
await b.close(); })();
