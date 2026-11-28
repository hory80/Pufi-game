// Captură din interiorul fiecărui joc RoboPufi (nivelul L din fiecare sub-joc).
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const LV=+(process.argv[3]||0); const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__nativeSay=t=>new Promise(r=>setTimeout(()=>r(true),20)); });
await p.addInitScript(()=>{ try{ if(!localStorage.getItem('rb_data')) localStorage.setItem('rb_data',JSON.stringify({storyI:1,hello:true,storyZ:{prog:1,circ:1,mech:1,sens:1,col:1}})); }catch(e){} }); await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(700); const SC=process.env.SC;
const go=async(z,si)=>{ await p.evaluate(([z,si,LV])=>{ started=true; window.__switchLang('ro'); window.openRobo(); document.querySelector(`.rb-st[data-z="${z}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));
  if(si>=0) [...document.querySelectorAll('#rb-main .rb-card')][si].click(); const a=document.getElementById('rb-all'); if(a&&document.querySelector('.rb-grid .rb-card.lock')) a.click(); const g=[...document.querySelectorAll('.rb-grid .rb-card')]; if(g.length) g[Math.min(LV,g.length-1)].click(); },[z,si,LV]); await p.waitForTimeout(1500); };
const list=[['prog',-1],['circ',-1],['col',0],['col',1],['col',2]]; for(let i=0;i<6;i++){ list.push(['mech',i]); list.push(['sens',i]); }
for(const [z,si] of list){ await go(z,si); await p.screenshot({path:`${SC}/G_${z}${si<0?'':si}_${LV}${ph?'p':''}.png`}); }
console.log('ERR',errs.join(' / ')); await b.close(); })();
