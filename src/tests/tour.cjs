const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const errs=[];
for(const [w,h,n,l] of [[1180,820,'ipad','ro'],[390,844,'ph','de']]){ const p=await b.newPage({viewport:{width:w,height:h}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(l=>{ window.__said=[]; window.__nativeSay=(t)=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),30)); }; try{ localStorage.setItem('lang',l); }catch(e){} },l);
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(900); await p.evaluate(l=>window.__switchLang(l),l);
await p.mouse.click(w/2,40); await p.waitForTimeout(1300);
const s1=await p.evaluate(()=>({ov:!!document.getElementById('pt-ov'),txt:document.querySelector('#pt-ov .bub')&&document.querySelector('#pt-ov .bub').textContent}));
await p.screenshot({path:'/home/claude/work/shots/tour-'+n+'-1.png'});
await p.click('#pt-ov .nx'); await p.waitForTimeout(600); await p.screenshot({path:'/home/claude/work/shots/tour-'+n+'-2.png'});
await p.mouse.click(10,h-10); await p.waitForTimeout(300); const still=await p.evaluate(()=>!!document.getElementById('pt-ov'));
const hole=await p.evaluate(()=>{ const r=document.querySelector('#pt-ov .hole').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; });
await p.mouse.click(hole[0],hole[1]); await p.waitForTimeout(2200);
const s2=await p.evaluate(()=>({ov:!!document.getElementById('pt-ov'),math:!document.getElementById('mw-root').hidden,seen:localStorage.getItem('pufi_tour1')}));
// 💡 inactiv: intră într-un joc cu ajutor și așteaptă 13 s
await p.evaluate(()=>{ document.querySelector('#mw-main .rb-card[data-lk="mw:add"]').click(); }); await p.waitForTimeout(400); await p.evaluate(()=>document.querySelector('#mw-main .rb-card').click()); await p.waitForTimeout(13500);
const idle=await p.evaluate(()=>document.querySelectorAll('button.idle-help').length);
await p.mouse.click(w/2,h/2); await p.waitForTimeout(200); const idle2=await p.evaluate(()=>document.querySelectorAll('button.idle-help').length);
console.log(n,JSON.stringify(s1),'| fundal blocat:',still,'| după:',JSON.stringify(s2),'| 💡 pulsează:',idle,'→ după atingere:',idle2);
// a doua pornire: fără tur
console.log(n,'nr chei înainte:',await p.evaluate(()=>localStorage.length),'cheie înainte de reload:',await p.evaluate(()=>localStorage.getItem('pufi_tour1')),'ov acum:',await p.evaluate(()=>!!document.getElementById('pt-ov'))); await p.reload(); await p.waitForTimeout(900); console.log(n,'cheie după reload:',await p.evaluate(()=>localStorage.getItem('pufi_tour1')),'nr chei:',await p.evaluate(()=>localStorage.length),'mw_data:',await p.evaluate(()=>!!localStorage.getItem('mw_data'))); await p.mouse.click(w/2,40); await p.waitForTimeout(1300); console.log(n,'a doua oară tur:',await p.evaluate(()=>!!document.getElementById('pt-ov')));
await p.close(); }
console.log('errs',errs); await b.close(); })();
