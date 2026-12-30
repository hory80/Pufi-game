const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1180,height:820}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); window.native={call:(c)=>Promise.resolve(c==='iap.status'?false:c==='iap.price'?'9,00 CHF':true),on(){},off(){}}; });
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>window.__setPremium(false));
const dk=await p.evaluate(()=>window.__dailyKey()); console.log('jocul zilei',dk,'blocat?',await p.evaluate(k=>window.__isLocked(...k.split(':')),dk));
console.log(await p.evaluate(()=>['cm:ep1','cm:ep5','cm:ep2','cm:lib','pq:2','pq:3','fl:easy','fl:all'].map(k=>k+'='+(window.__isLocked(...k.split(':'))?'🔒':'ok')).join(' ')));
await p.evaluate(()=>window.openRobo()); await p.waitForTimeout(400);
const chk=async(lbl,f)=>{ await p.evaluate(()=>document.querySelectorAll('.pl-ov').forEach(o=>o.remove())); await p.evaluate(f); await p.waitForTimeout(350); console.log(lbl, await p.evaluate(()=>!!document.querySelector('.pl-ov'))?'PAYWALL':'deschis'); };
await chk('circ 1',()=>window.__rb.circLevel(0)); await chk('circ 2',()=>window.__rb.circLevel(1));
await chk('lever 1',()=>window.__rb.MFN.lever(0)); await chk('lever 2',()=>window.__rb.MFN.lever(1));
await chk('light 1',()=>window.__rb.SFN.light(0)); await chk('light 2',()=>window.__rb.SFN.light(2));
await chk('shirts',()=>window.__rb.shirts());
await p.evaluate(()=>document.querySelector('.pl-ov [data-a=par]').click()); await p.waitForTimeout(500);
console.log('buton',await p.evaluate(()=>[...document.querySelectorAll('.pl-box button')].map(b=>b.textContent).join(' | ')));
await p.screenshot({path:'/tmp/pay.png'});
// comics: ep1 opens, ep2 paywall, badge on daily card
await p.evaluate(()=>{ document.querySelectorAll('.pl-ov').forEach(o=>o.remove()); document.getElementById('rb-root').hidden=true; window.openComics&&window.openComics(); }); await p.waitForTimeout(700);
console.log('cm locks',await p.evaluate(()=>[...document.querySelectorAll('[data-lk^="cm:ep"]')].map(c=>c.dataset.lk.slice(5)+(c.classList.contains('pl-lock')?'🔒':c.classList.contains('pl-today')?'🎁':'')).join(' ')));
await p.screenshot({path:'/tmp/cm.png'});
console.log('raport',await p.evaluate(()=>window.__lockReport().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')));
for(const lg of ['de','en','hu','uk']){ await p.evaluate(l=>{ lang=l; },lg); console.log(lg,await p.evaluate(()=>window.__lockReport().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,90))); }
console.log('errs',errs);
await b.close();})()
