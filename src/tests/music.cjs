const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const errs=[];
const p=await b.newPage({viewport:{width:1180,height:820}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); window.__nativeSay=()=>new Promise(r=>setTimeout(()=>r(true),1200)); });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(900);
await p.mouse.click(600,40); await p.waitForTimeout(2500);
const s1=await p.evaluate(()=>window.__music.state());
await p.evaluate(()=>{ started=true; window.openMath(); }); await p.waitForTimeout(3500);
const s2=await p.evaluate(()=>window.__music.state());
const s3=await p.evaluate(async()=>{ say('Test de voce pentru muzică.'); await new Promise(r=>setTimeout(r,500)); return window.__music.state(); });
await p.waitForTimeout(2500); const s4=await p.evaluate(()=>window.__music.state());
// părinți: oprește muzica
await p.evaluate(()=>{ document.getElementById('mw-root').hidden=true; window.__hmOpen('par'); }); await p.waitForTimeout(500);
await p.evaluate(()=>{ const d=[...document.querySelectorAll('.pa-section')].find(x=>x.textContent.includes('🎵')); d.open=true; d.querySelector('.pa-button').click(); }); await p.waitForTimeout(1500);
const s5=await p.evaluate(()=>window.__music.state());
console.log('acasă:',JSON.stringify(s1),'\nmatematică:',JSON.stringify(s2),'\ncât vorbește:',JSON.stringify(s3),'\ndupă voce:',JSON.stringify(s4),'\noprită:',JSON.stringify(s5),'\nerrs',errs); await b.close(); })();
