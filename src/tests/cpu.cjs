const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
async function measure(name,setup,music=true){ const p=await b.newPage({viewport:{width:1180,height:820}});
 await p.addInitScript(m=>{ localStorage.setItem('pufi_tour1','1'); if(!m) localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); },music);
 await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(1200); await p.mouse.click(5,800); await setup(p); await p.waitForTimeout(2500);
 const c=await p.context().newCDPSession(p); await c.send('Performance.enable');
 const g=async()=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 const a=await g(); await p.waitForTimeout(10000); const z=await g();
 const r=k=>(z[k]-a[k]); console.log(name.padEnd(28),'script',(r('ScriptDuration')*100/10).toFixed(1)+'%','layout',(r('LayoutDuration')*100/10).toFixed(1)+'%','style',(r('RecalcStyleDuration')*100/10).toFixed(1)+'%','task',(r('TaskDuration')*100/10).toFixed(1)+'%','layouts',r('LayoutCount'),'styles',r('RecalcStyleCount'));
 await p.close(); }
await measure('acasă (muzică)',async p=>{});
await measure('acasă (fără muzică)',async p=>{},false);
await measure('lumea numerelor',async p=>{ await p.evaluate(()=>{ started=true; openMath(); }); });
await measure('listă niveluri',async p=>{ await p.evaluate(()=>{ started=true; openMath(); }); await p.waitForTimeout(600); await p.evaluate(()=>document.querySelector('[data-lk="mw:add"]').click()); });
await measure('în joc (adunări)',async p=>{ await p.evaluate(()=>{ started=true; openMath(); }); await p.waitForTimeout(600); await p.evaluate(()=>document.querySelector('[data-lk="mw:add"]').click()); await p.waitForTimeout(600); await p.evaluate(()=>document.querySelector('.wm-st').click()); });
await measure('lumea timpului',async p=>{ await p.evaluate(()=>{ started=true; openTime(); }); });
await b.close(); })();
