// Citit: 💡 în pescuit, trenuleț (silabe + număr de silabe), cuvântul magic, citește și alege.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const L=process.argv[3]||'ro'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),30)); }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(600); const SC=process.env.SC||__dirname;
const open=async g=>{ await p.evaluate(([g,L])=>{ started=true; window.__switchLang(L); window.openReading(); document.querySelector(`[data-lk="rd:${g}"]`).click(); },[g,L]); await p.waitForTimeout(900); };
const help=async()=>{ await p.evaluate(()=>{ window.__said=[]; const h=[...document.querySelectorAll('#rd-root .rd-help')].filter(x=>x.offsetParent).pop(); h.click(); }); };
const st=()=>p.evaluate(()=>({glow:document.querySelectorAll('#rd-root .rb-hint').length, fishHl:document.querySelectorAll('.rd-fish2.rd-hl').length, paused:(document.querySelector('.rd-fish2.rd-tgt')||{style:{}}).style.animationPlayState, syl:document.querySelectorAll('.rd-sylc').length, said:window.__said.join(' | ').slice(0,80)}));
await open('fish'); await p.waitForTimeout(600); await help(); await p.waitForTimeout(400); console.log('fish ',JSON.stringify(await st())); await p.screenshot({path:SC+'/R_fish'+(ph?'p':'')+'.png'});
await open('train'); await help(); await p.waitForTimeout(400); console.log('train',JSON.stringify(await st()));
// completează silabele, apoi ajutor la „câte silabe”
for(let i=0;i<6;i++){ const done=await p.evaluate(()=>{ const g=document.querySelector('#rd-root .rd-choice.rb-hint:not(.used)'); if(!g) return !!document.getElementById('rd-sylHelp'); g.click(); return false; }); if(done) break; await p.waitForTimeout(500); if(await p.evaluate(()=>!document.getElementById('rd-sylHelp'))) await help(); await p.waitForTimeout(300); }
await p.waitForTimeout(2500); await p.evaluate(()=>document.getElementById('rd-sylHelp').click()); await p.waitForTimeout(4000); console.log('count',JSON.stringify(await st())); await p.screenshot({path:SC+'/R_train'+(ph?'p':'')+'.png'});
await open('build'); await p.evaluate(()=>{ const b=document.getElementById('rd-bm-pick'); if(b&&b.getAttribute('aria-pressed')!=='true') b.click(); }); await p.waitForTimeout(500); await help(); await p.waitForTimeout(400); console.log('build',JSON.stringify(await st()));
await open('read'); await help(); await p.waitForTimeout(2500); console.log('read1',JSON.stringify(await st())); await p.screenshot({path:SC+'/R_read'+(ph?'p':'')+'.png'}); await help(); await p.waitForTimeout(400); console.log('read2',JSON.stringify(await st()));
console.log('ERR',errs.join(' / ')); await b.close(); })();
