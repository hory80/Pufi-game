// RoboPufi: Joacă → nivel 1 programare → +3 șuruburi → cutie surpriză → piesă nouă.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),20)); }; });
await p.addInitScript(()=>{ try{ if(!localStorage.getItem('rb_data')) localStorage.setItem('rb_data',JSON.stringify({storyI:1,hello:true,storyZ:{prog:1,circ:1,mech:1,sens:1,col:1}})); }catch(e){} }); await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(700); const SC=process.env.SC, S=async n=>{ await p.evaluate(()=>document.querySelectorAll('.confetti').forEach(c=>c.remove())); await p.screenshot({path:SC+'/'+n+(ph?'p':'')+'.png'}); };
const L=process.argv[3]||'ro'; await p.evaluate(L=>{ started=true; window.__switchLang(L); window.openRobo(); },L); await p.waitForTimeout(800); await S('g0');
await p.click('.rb-play',{force:true}); await p.waitForTimeout(800); await S('g1');
const arrows=await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].map(b=>b.textContent.trim()).join('|')); console.log('buttons',arrows);
for(let i=0;i<3;i++){ await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].find(b=>b.textContent.trim()==='➡').click()); await p.waitForTimeout(150); }
await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].find(b=>/Start|▶/.test(b.textContent)).click()); await p.waitForTimeout(4000);
console.log('ov',await p.evaluate(()=>!document.getElementById('rb-ov').hidden), await p.evaluate(()=>(document.getElementById('rb-ovG')||{}).textContent)); await S('g2');
const gift=await p.$('#rb-ovG .rb-gift'); console.log('gift',!!gift); if(gift){ await gift.click({force:true}); await p.waitForTimeout(500); await S('g3'); for(let i=0;i<3;i++){ await p.click('.rb-gbox',{force:true}); await p.waitForTimeout(500); } await p.waitForTimeout(900); await S('g4');
  await p.evaluate(()=>document.querySelector('.rb-box .rb-ctrl button').click()); await p.waitForTimeout(400); }
await p.click('#rb-ovBack'); await p.waitForTimeout(800); await S('g5'); console.log('back home',await p.evaluate(()=>!!document.querySelector('.rb-hub')));
await p.evaluate(()=>{ const d=JSON.parse(localStorage.getItem('rb_data')); d.bolts=60; localStorage.setItem('rb_data',JSON.stringify(d)); }); await p.reload(); await p.waitForTimeout(600); await p.evaluate(L=>{ started=true; window.__switchLang(L); window.openRobo(); },L); await p.waitForTimeout(700); await S('g6');
for(let k=0;k<6;k++){ const g=await p.$('.rb-hubbar .rb-gift, .rb-box .rb-ctrl button:nth-child(2)'); if(!g) break; await g.click({force:true}); await p.waitForTimeout(400); for(let i=0;i<3;i++){ await p.click('.rb-gbox',{force:true}); await p.waitForTimeout(350); } await p.waitForTimeout(900); }
await S('g7'); await p.evaluate(()=>{ const b=document.querySelector('.rb-box .rb-ctrl button'); b&&b.click(); }); await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('.rb-st[data-z="gar"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))); await p.waitForTimeout(700); await S('g8');
await p.evaluate(()=>[...document.querySelectorAll('.rb-tabs button')].pop().click()); await p.waitForTimeout(400); await S('g9');
console.log('data',await p.evaluate(()=>localStorage.getItem('rb_data').slice(0,300)));
console.log('said',await p.evaluate(()=>window.__said.slice(-8).join(' | ')));
console.log('ERR',errs.join(' / ')); await b.close(); })();
