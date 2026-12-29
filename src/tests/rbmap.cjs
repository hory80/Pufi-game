/* RoboPufi: zonele (jocuri și niveluri) sunt hărți cu drum, fără suprapuneri, și pornesc jocul la atingere */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph'],[844,390,'phl']]){ const p=await b.newPage({viewport:{width:w,height:h}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); window.__nativeSay=()=>Promise.resolve(true); window.__rbStory=null; });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{ started=true; openRobo(); }); await p.waitForTimeout(800);
for(let k=0;k<3;k++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('#rb-root button')].find(x=>x.offsetParent&&/Pornim|▶/.test(x.textContent)&&!/rb-play/.test(x.className)); b&&b.click(); }); await p.waitForTimeout(500); }
const res=[];
for(const z of ['prog','circ','mech','sens','col']){ await p.evaluate(z=>window.__rb.zones[z](),z); await p.waitForTimeout(1600);
  const r=await p.evaluate(()=>{ const h=[...document.querySelectorAll('#rb-main .wm-on')].find(x=>x.offsetParent); if(!h) return 'GRID '+[...document.querySelectorAll('#rb-main .rb-card')].filter(x=>x.offsetParent).length; const ics=[...h.querySelectorAll(':scope>.wm-st .ic')].map(x=>x.getBoundingClientRect()); let ov=0; for(let i=0;i<ics.length;i++)for(let j=i+1;j<ics.length;j++){const a=ics[i],c=ics[j]; if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>6&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>6) ov++;} return 'MAP '+ics.length+(ov?' OVERLAP '+ov:'')+' S='+h.style.getPropertyValue('--wm-s')+' derulare='+Math.max(0,h.scrollHeight-h.clientHeight); });
  await p.screenshot({path:out+'rbm-'+z+'-'+n+'.png'}); res.push(z+': '+r); }
/* atingerea unei stații pornește jocul */
await p.evaluate(()=>window.__rb.zones.mech()); await p.waitForTimeout(1200); await p.evaluate(()=>document.querySelector('#rb-main .wm-st').click()); await p.waitForTimeout(1200);
const started=await p.evaluate(()=>![...document.querySelectorAll('#rb-main .wm-on')].some(x=>x.offsetParent));
console.log(n+'\n  '+res.join('\n  ')+'\n  joc pornit: '+started+' errs '+JSON.stringify(e)); await p.close(); } await b.close(); })();
