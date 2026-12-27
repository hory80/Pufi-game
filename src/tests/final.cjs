// Verificare finală: rotiri repetate, navigare rapidă, schimbarea limbii, păstrarea progresului, gratuit / plătit.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const errs=[]; const res={};
const p=await b.newPage({viewport:{width:1180,height:820}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__nativeSay=()=>new Promise(r=>setTimeout(()=>r(true),20)); });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(1000);
// 1) primul start: turul apare, se poate sări
await p.mouse.click(590,40); await p.waitForTimeout(1300); res.tur=await p.evaluate(()=>!!document.getElementById('pt-ov'));
await p.evaluate(()=>document.querySelector('#pt-ov .skip').click()); res.turSarit=await p.evaluate(()=>!document.getElementById('pt-ov')&&localStorage.getItem('pufi_tour1')==='1');
// 2) rotiri repetate pe arhipelag și într-o lume (hartă)
const sizes=[[1180,820],[820,1180],[390,844],[844,390],[1366,1024],[1024,1366]];
for(let i=0;i<3;i++) for(const [w,h] of sizes){ await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(150); }
res.rotArh=await p.evaluate(()=>document.querySelectorAll('#arch .ar-isl').length);
await p.evaluate(()=>{ started=true; window.openMath(); }); await p.waitForTimeout(600);
for(let i=0;i<3;i++) for(const [w,h] of sizes){ await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(200); }
await p.waitForTimeout(600);
res.rotHarta=await p.evaluate(()=>{ const st=[...document.querySelectorAll('#mw-root .wm-st')]; const r=st.map(s=>s.getBoundingClientRect()); let overlap=0; for(let i=0;i<r.length;i++) for(let j=i+1;j<r.length;j++){ const a=r[i],c=r[j]; if(a.left<c.right-8&&c.left<a.right-8&&a.top<c.bottom-8&&c.top<a.bottom-8) overlap++; } return {statii:st.length,suprapuneri:overlap,inAfara:r.filter(x=>x.left<-5||x.right>innerWidth+5).length}; });
// 3) navigare rapidă între lumi (deschide/închide repede)
await p.setViewportSize({width:1180,height:820});
const opens=['openMath','openReading','openTime','openShapes','openChess','openRobo','openIsland','openSoroban','openArena'];
for(let k=0;k<4;k++) for(const o of opens){ await p.evaluate(o=>{ try{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); window[o]&&window[o](); }catch(e){} },o); await p.waitForTimeout(60); }
await p.evaluate(()=>document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }));
// portaluri atinse rapid una după alta
for(const k of ['math','read','time','chess','world','robo']){ await p.evaluate(k=>{ const g=document.querySelector(`#arch .ar-isl[data-k="${k}"]`); g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true})); },k); await p.waitForTimeout(120); }
await p.waitForTimeout(2500); res.portalCuratat=await p.evaluate(()=>!document.getElementById('ar-portal'));
// 4) schimbarea limbii în toate cele 12 limbi, cu arhipelagul și meniul Părinți
await p.evaluate(()=>document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }));
const L=['ro','de','en','fr','es','it','pt','nl','pl','uk','ru','hu']; res.limbi={};
for(const l of L){ await p.evaluate(l=>window.__switchLang(l),l); await p.waitForTimeout(250);
  await p.evaluate(()=>window.__hmOpen('par')); await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{ const secs=[...document.querySelectorAll('.pa-section summary')].map(s=>s.textContent.trim()); const t=[...document.querySelectorAll('#arch .ar-isl[data-k="math"] text')].map(x=>x.textContent).find(x=>x.length>3); document.querySelector('.pa-overlay .pa-close')?.click(); return {secs:secs.length,undef:secs.some(s=>/undefined|null/.test(s)),eticheta:t}; });
  res.limbi[l]=r; }
// 5) progresul se păstrează după repornire
await p.evaluate(()=>{ localStorage.setItem('mw_data',JSON.stringify({prog:{add0:3,add1:2},all:false})); window.__statsTest; });
await p.evaluate(()=>{ started=true; window.openMath(); }); await p.waitForTimeout(500);
const before=await p.evaluate(()=>({mw:localStorage.getItem('mw_data'),done:document.querySelectorAll('#mw-root .wp-done').length}));
await p.reload(); await p.waitForTimeout(1000); await p.evaluate(()=>{ started=true; window.openMath(); }); await p.waitForTimeout(600);
const after=await p.evaluate(()=>({mw:localStorage.getItem('mw_data'),done:document.querySelectorAll('#mw-root .wp-done').length,tur:localStorage.getItem('pufi_tour1')}));
res.progres={pastrat:/"add0":3/.test(after.mw||'')&&after.done>=1&&after.tur==='1',doneDupa:after.done};
// 6) gratuit / plătit (instalare nouă fără cumpărare)
res.poarta=await p.evaluate(()=>{ const was=window.__premium; window.native=window.native||{call:async()=>null,on(){},off(){}}; window.__premium=false;
  const o={chDaily:window.__gate('ch','daily'),chLearn:window.__gate('ch','learn'),chSeen:window.__gate('ch','seen'),chRmate:window.__gate('ch','rmate'),mwAdd:window.__gate('mw','add'),mwDot:window.__gate('mw','dot'),cgEasy:window.__gate('cg','easy'),cgHard:window.__gate('cg','hard')};
  document.querySelectorAll('.pl-wall,#pl-wall,.lk-ov').forEach(e=>e.remove()); window.__premium=was; return o; });
console.log(JSON.stringify(res,null,1)); console.log('errs',errs); await b.close(); })();
