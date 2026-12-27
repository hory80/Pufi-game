const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const errs=[];
for(const l of ['ro','de','pl']){ const p=await b.newPage({viewport:{width:1180,height:820}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('cg_col','1'); window.__spk=[]; window.native={ call:async(m,a)=>{ if(m==='speak'){ window.__spk.push([Date.now(),a.text]); await new Promise(r=>setTimeout(r,900)); return true; } if(m==='voiceInfo') return {name:'x',quality:'premium'}; if(m==='stopSpeak') return true; return null; }, on(){}, off(){} }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800); await p.evaluate(l=>window.__switchLang(l),l);
await p.evaluate(()=>{ started=true; window.openChessGame(); }); await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('.cg-opp[data-k="easy"]').click()); await p.waitForTimeout(2500);
await p.evaluate(()=>{ window.__spk.length=0; });
const mv=async(f,t)=>{ await p.evaluate(([f,t])=>{ document.getElementById('cg-sq'+f).click(); document.getElementById('cg-sq'+t).click(); },[f,t]); };
await mv(52,36); // e2-e4
await p.waitForTimeout(300); await mv(51,35); // încearcă imediat d2-d4 (trebuie ignorat: vocea încă vorbește)
const early=await p.evaluate(()=>document.getElementById('cg-sq35').textContent.trim());
await p.waitForTimeout(4000);
await mv(51,35); await p.waitForTimeout(200); const late=await p.evaluate(()=>document.getElementById('cg-sq35').textContent.trim()); console.log(l,'d4 după voce:',!!late); const log=await p.evaluate(()=>window.__spk.map(x=>x[1]));
console.log(l,'| d4 blocat:',!early,'|',log.join(' → '));
await p.close(); }
console.log('errs',errs); await b.close(); })();
