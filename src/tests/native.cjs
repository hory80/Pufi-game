const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__spk=[]; window.native={ call:async(m,a)=>{ if(m==='speak'){ window.__spk.push((a.lang)+' » '+a.text); await new Promise(r=>setTimeout(r,30)); return true; }
  if(m==='voiceInfo') return {name:'x',quality:/^is/.test(a.lang)?'none':'premium'}; if(m==='rec.list') return []; return null; }, on(){}, off(){} }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(900);
const run=async(l,code,kind,i)=>{ await p.evaluate(l=>window.__switchLang(l),l); await p.evaluate(()=>{ window.__spk.length=0; });
  await p.evaluate(([code,kind,i])=>{ const c=COUNTRIES.find(x=>x[3]===code); started=true; if(kind==='fb'){ openFb(c); document.getElementById('fb'+i).click(); } else { showMons(c); document.getElementById('mon'+i).click(); } },[code,kind,i]);
  await p.waitForTimeout(400); const r=await p.evaluate(()=>window.__spk.slice(-2)); const t=await p.evaluate(k=>k==='mon'?document.getElementById('monTitle').textContent:'',kind);
  console.log(l,code,kind,i,t?'['+t+']':'','\n   ',r.join('\n    ')); await p.evaluate(()=>{ closeFb&&closeFb(); closeMon(); }); };
await run('ro','JP','fb',0); await run('ro','BE','fb',1); await run('ro','BE','fb',0); await run('de','RO','fb',0); await run('ro','RO','fb',0); await run('en','IS','fb',0); await run('ro','EG','fb',0);
await run('ro','FR','mon',0); await run('ro','JP','mon',0); await run('de','ES','mon',0); await run('ro','IN','mon',1); await run('en','GR','mon',0); await run('ro','RO','mon',0);
console.log('errs',errs); await b.close(); })();
