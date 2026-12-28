/* hărțile lumilor încap pe ecran (fără spațiu gol sus), inclusiv lumea Citirii și lista de povești */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[820,1180,'ipadp'],[390,844,'ph'],[844,390,'phl']]){const p=await b.newPage({viewport:{width:w,height:h}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(1200);
const info=async()=>p.evaluate(()=>{ const h=[...document.querySelectorAll('.wm-on')].find(x=>x.offsetParent); if(!h) return 'fără hartă'; const st=[...h.querySelectorAll(':scope>.wm-st')]; const r=h.getBoundingClientRect(); const first=Math.min(...st.map(s=>s.getBoundingClientRect().top))-r.top; return 'S='+h.style.getPropertyValue('--wm-s')+' sus='+Math.round(first)+'px derulare='+Math.max(0,h.scrollHeight-h.clientHeight)+'px'; });
const res=[];
for(const o of ['openMath','openTime','openShapes','openReading','openChess','openRobo']){ await p.evaluate(o=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); started=true; window[o](); },o); await p.waitForTimeout(1500); res.push(o.slice(4)+': '+await info()); }
await p.evaluate(()=>[...document.querySelectorAll('[data-lk="rd:story"]')].find(x=>x.offsetParent)?0:0);
await p.evaluate(()=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); openReading(); }); await p.waitForTimeout(1000);
await p.evaluate(()=>[...document.querySelectorAll('[data-lk="rd:story"]')].find(x=>x.offsetParent).click()); await p.waitForTimeout(2000); res.push('Povești: '+await info());
await p.screenshot({path:out+'stories-'+n+'.png'});
console.log(n+'\n  '+res.join('\n  ')+'\n  errs '+JSON.stringify(e)); await p.close(); } await b.close(); })();
