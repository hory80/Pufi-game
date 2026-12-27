// RoboPufi povești: povestea insulei → Joacă → povestea zonei → misiunea nivelului → mulțumire la final.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const L=process.argv[3]||'ro'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),30)); }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(700); const SC=process.env.SC, S=async n=>{ await p.evaluate(()=>document.querySelectorAll('.confetti').forEach(c=>c.remove())); await p.screenshot({path:SC+'/'+n+(ph?'p':'')+'.png'}); };
const goBtn=async()=>{ await p.evaluate(()=>document.querySelector('.rb-story .rb-ctrl button').click()); await p.waitForTimeout(500); };
await p.evaluate(L=>{ started=true; window.__switchLang(L); window.openRobo(); },L); await p.waitForTimeout(700); await S('s0'); console.log('island story',!!await p.$('.rb-story')); await goBtn();
await p.click('.rb-play',{force:true}); await p.waitForTimeout(600); console.log('zone story',!!await p.$('.rb-story')); await S('s1'); await goBtn(); await p.waitForTimeout(400); await S('s2');
console.log('chip',await p.evaluate(()=>(document.querySelector('.rb-who')||{}).textContent),'| bub',await p.evaluate(()=>document.querySelector('#rb-main .rb-bubble').textContent));
for(let i=0;i<3;i++){ await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].find(b=>b.textContent.trim()==='➡').click()); await p.waitForTimeout(120); }
await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].find(b=>/Start|▶/.test(b.textContent)).click()); await p.waitForTimeout(2600); await S("s3"); await p.waitForFunction(()=>!document.getElementById("rb-ov").hidden,null,{timeout:8000}).catch(()=>{});
console.log('ov',await p.evaluate(()=>!document.getElementById('rb-ov').hidden));
await p.click('#rb-ovBack'); await p.waitForTimeout(600);
// circuite: deschide stația, povestea zonei, primul nivel
await p.evaluate(()=>document.querySelector('.rb-st[data-z="circ"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))); await p.waitForTimeout(500); console.log('circ story',!!await p.$('.rb-story')); await goBtn();
await p.evaluate(()=>document.querySelector('.rb-grid .rb-card').click()); await p.waitForTimeout(900); await S('s4');
console.log('said',await p.evaluate(()=>window.__said.join(' | ')).then(x=>x.slice(0,900)));
console.log('ERR',errs.join(' / ')); await b.close(); })();
