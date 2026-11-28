// Punct cu punct: deschide toate nivelurile și le rezolvă trăgând cu degetul prin puncte (plus o atingere greșită).
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[3]==='ph'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),20)); }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800);
const L=process.argv[2]||'ro'; const SC=process.env.SC||__dirname;
await p.evaluate(L=>{ started=true; window.__switchLang(L); window.openMath(); },L); await p.waitForTimeout(300);
console.log('card:',await p.evaluate(()=>{ const c=document.querySelector('#mw-main .rb-card[data-lk="mw:dot"]'); return c?c.textContent:'LIPSĂ'; }));
const N=await p.evaluate(()=>{ window.openMath(); document.querySelector('#mw-main .rb-card[data-lk="mw:dot"]').click(); return document.querySelectorAll('#mw-main .rb-card').length; }); console.log('levels',N);
const FROM=+(process.env.FROM||0), TO=+(process.env.TO||N);
for(let li=FROM;li<TO;li++){
  await p.evaluate(li=>{ window.openMath(); document.querySelector('#mw-main .rb-card[data-lk="mw:dot"]').click(); const all=document.getElementById('mw-all'); if(document.querySelectorAll('#mw-main .rb-card.lock').length&&all) all.click(); document.querySelectorAll('#mw-main .rb-card')[li].click(); },li); await p.waitForTimeout(400);
  for(let r=0;r<3;r++){ await p.waitForFunction(()=>document.querySelector('#mw-main .mw-dt.nx'),null,{timeout:10000});
    const pts=await p.evaluate(()=>{ const svg=document.querySelector('#mw-main .mw-dots'); return [...svg.querySelectorAll('.mw-dt:not(.trap) .c')].map(c=>{ const b=c.getBoundingClientRect(); return [b.x+b.width/2,b.y+b.height/2]; }); });
    if(r===0&&li===0){ await p.mouse.click(pts[3][0],pts[3][1]); await p.waitForTimeout(150); } // greșit
    if(r===0){ await p.evaluate(()=>document.querySelectorAll('.confetti').forEach(c=>c.remove())); await p.screenshot({path:SC+'/d'+li+'a'+(ph?'p':'')+'.png'}); }
    if(process.env.SHOT) break;
    await p.mouse.move(pts[0][0],pts[0][1]); await p.mouse.down(); for(let i=1;i<pts.length;i++) await p.mouse.move(pts[i][0],pts[i][1],{steps:4}); await p.mouse.up();
    await p.waitForTimeout(500); if(process.env.ALLB) await p.screenshot({path:SC+'/d'+li+'b'+r+(ph?'p':'')+'.png'});
    await p.waitForTimeout(1700); }
  if(process.env.SHOT){ console.log(li); continue; }
  await p.waitForTimeout(500); const won=await p.evaluate(()=>!document.getElementById('mw-ov').hidden);
  console.log(li,await p.evaluate(()=>document.querySelector('#mw-title,.mw-bub')?'':''),'won',won,await p.evaluate(()=>document.getElementById('mw-ovS').textContent)); await p.evaluate(()=>document.getElementById('mw-ov').hidden=true); }
console.log('said:',await p.evaluate(()=>window.__said.filter(x=>!/^\d+$/.test(x)).slice(0,10).join(' | ')));
console.log('ERR',errs.join(' / ')); await b.close(); })();
