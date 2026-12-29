/* benzi desenate: biblioteca cu cele două serii, episoadele noi cu imagini, baloane în 12 limbi */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph']]){ const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const bad=[]; p.on('requestfailed',r=>bad.push(r.url().split('/').slice(-3).join('/')));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{ started=true; openComics(); }); await p.waitForTimeout(2500);
const lib=await p.evaluate(()=>[...document.querySelectorAll('.cm-lib>*')].map(x=>x.classList.contains('cm-sec')?'['+x.textContent+']':(x.querySelector('img')?'🖼':'✗')+(x.classList.contains('lock')?'🔒':'')+x.querySelector('.t').textContent).join(' | '));
console.log(n,lib); await p.screenshot({path:out+'cm-lib-'+n+'.png'});
for(const id of [5,9]){ await p.evaluate(id=>{ document.querySelector('[data-lk="cm:ep'+id+'"]').click(); },id); await p.waitForTimeout(2500);
  await p.screenshot({path:out+'cm-ep'+id+'-'+n+'.png'}); await p.evaluate(()=>document.getElementById('cm-back').click()); await p.waitForTimeout(800); }
console.log(' errs',errs,'lipsă',bad.slice(0,5)); await p.close(); }
/* toate limbile: titluri și baloane fără „undefined”, imagini pentru toate casetele */
const p=await b.newPage(); await p.goto('file://'+process.cwd()+'/src/tests/index.html'); await p.waitForTimeout(600);
for(const l of ['ro','de','en','fr','es','it','pt','nl','pl','uk','ru','hu']){ await p.evaluate(l=>window.__switchLang(l),l); await p.waitForTimeout(150);
  await p.evaluate(()=>{ started=true; openComics(); }); await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{ const t=document.querySelector('.cm-lib').textContent; return [(t.match(/undefined/g)||[]).length,[...document.querySelectorAll('.cm-sec')].map(x=>x.textContent).join(' / ')]; });
  console.log(l,r.join(' · ')); }
const miss=await p.evaluate(async()=>{ const m=[]; for(let e=3;e<=10;e++){ const n=e<5?6:10; for(const f of ['cover',...Array.from({length:n},(_,i)=>'p'+(i+1))]){ const ok=await new Promise(r=>{ const im=new Image(); im.onload=()=>r(true); im.onerror=()=>r(false); im.src='benzi/ep'+String(e).padStart(2,'0')+'/'+f+'.webp'; }); if(!ok) m.push(e+'/'+f); } } return m; });
console.log('imagini lipsă:',miss.length?miss:'niciuna'); await b.close(); })();
