// Pufi apare la reușită (confetti) în Lumea numerelor și la ❓ în Punct cu punct.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__nativeSay=t=>new Promise(r=>setTimeout(()=>r(true),20)); });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(600); const SC=process.env.SC||__dirname;
await p.evaluate(()=>{ started=true; window.__switchLang('ro'); window.openMath(); }); await p.waitForTimeout(500);
await p.evaluate(()=>confetti(20)); await p.waitForTimeout(600);
console.log('pop on win',await p.evaluate(()=>{ const e=document.getElementById('pufi-pop'); return !!e&&e.classList.contains('on')&&e.getBoundingClientRect().height>50; }));
await p.screenshot({path:SC+'/pp1'+(ph?'p':'')+'.png'});
await p.evaluate(()=>{ document.querySelector('#mw-main .rb-card[data-lk="mw:dot"]').click(); document.querySelectorAll('#mw-main .rb-card')[0].click(); }); await p.waitForTimeout(2600);
await p.evaluate(()=>[...document.querySelectorAll('#mw-main button')].find(b=>b.textContent.trim()==='❓').click()); await p.waitForTimeout(600);
console.log('pop on help',await p.evaluate(()=>document.getElementById('pufi-pop').classList.contains('on')&&/webp/.test(document.getElementById('pufi-pop').src)));
await p.screenshot({path:SC+'/pp2'+(ph?'p':'')+'.png'});
await p.waitForTimeout(2500); await p.evaluate(()=>{ const c=[...document.querySelectorAll('#mw-main .mw-dt:not(.trap) .c')][3].getBoundingClientRect(); document.querySelector('#mw-main .mw-dots').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,clientX:c.x+c.width/2,clientY:c.y+c.height/2})); }); await p.waitForTimeout(500);
console.log('oops on mistake',await p.evaluate(()=>document.getElementById('pufi-pop').classList.contains('on')&&window.charImg('pufi/oops')===document.getElementById('pufi-pop').src));
await p.evaluate(()=>{ window.closeMath&&window.closeMath(); beep(false); }); await p.waitForTimeout(300);
console.log('ERR',errs.join(' / ')); await b.close(); })();
