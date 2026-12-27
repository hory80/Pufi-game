// Soroban și Face 10: butonul 💡 arată bila următoare / numără căsuțele goale și luminează răspunsul.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__nativeSay=t=>new Promise(r=>setTimeout(()=>r(true),20)); });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(600); const SC=process.env.SC||__dirname;
for(const g of ['mw:sb','sbShow','sbAddB','mw:ten']){ await p.evaluate(g=>{ started=true; window.__switchLang('ro'); if(g.startsWith('mw:')){ window.openMath(); document.querySelector(`#mw-main .rb-card[data-lk="${g}"]`).click(); } else $(g).click(); },g); await p.waitForTimeout(1200);
  const st=await p.evaluate(()=>({mode:sbMode,target:sbTarget,vis:!$('abView').hidden&&!!$('abHelp').offsetParent}));
  await p.evaluate(()=>{ locked=false; $('abHelp').click(); }); await p.waitForTimeout(g==='mw:ten'?4200:600);
  const r=await p.evaluate(()=>({beadGlow:document.querySelectorAll('#sb .sb-glow').length, btnGlow:document.querySelectorAll('.rb-hint').length, cnt:document.querySelectorAll('.tf span.cnt').length, pufi:document.getElementById('pufi-pop')?.className}));
  console.log(g,JSON.stringify(st),JSON.stringify(r)); await p.screenshot({path:`${SC}/AB_${g.slice(3)}${ph?'p':''}.png`}); await p.evaluate(()=>{ closeGame&&closeGame(); }).catch(()=>{}); }
console.log('ERR',errs.join(' / ')); await b.close(); })();
