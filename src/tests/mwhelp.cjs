// Lumea numerelor: fiecare joc are ajutor care arată ceva concret (buton/obiect care strălucește, linia numerelor, punctul următor).
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const LV=+(process.argv[3]||0); const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__nativeSay=t=>{ (window.__said=window.__said||[]).push(t); return new Promise(r=>setTimeout(()=>r(true),20)); }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(600); const SC=process.env.SC||__dirname;
const games=await p.evaluate(()=>{ started=true; window.__switchLang('ro'); window.openMath(); return [...document.querySelectorAll('#mw-main .rb-card')].map(c=>c.dataset.lk); });
console.log('games',games.join(' '));
for(const g of games){ await p.evaluate(([g,LV])=>{ window.openMath(); document.querySelector(`#mw-main .rb-card[data-lk="${g}"]`).click(); const a=document.getElementById('mw-all'); if(document.querySelector('#mw-main .rb-card.lock')&&a) a.click(); const c=[...document.querySelectorAll('#mw-main .rb-card')]; if(c.length) c[Math.min(LV,c.length-1)].click(); },[g,LV]); await p.waitForTimeout(2200);
  const r=await p.evaluate(()=>{ const hb=[...document.querySelectorAll('#mw-main button,#sbWrap button,button')].find(b=>/Ajutor|❓/.test(b.textContent)&&b.offsetParent); if(!hb) return {nohelp:true, screen:(document.querySelector('#mw-main')||{}).innerText?.slice(0,60)}; window.__said=[]; hb.click();
    return new Promise(res=>setTimeout(()=>res({glow:document.querySelectorAll('.rb-hint,.hint,.mw-dt.hint').length, nl:!!document.querySelector('#mw-nl'), pufi:(document.getElementById('pufi-pop')||{}).className, said:(window.__said||[]).slice(-1)[0]||''}),500)); });
  console.log(g.padEnd(8),JSON.stringify(r).slice(0,170)); await p.screenshot({path:`${SC}/M_${g.replace(':','_')}_${LV}${ph?'p':''}.png`}); }
console.log('ERR',errs.join(' / ')); await b.close(); })();
