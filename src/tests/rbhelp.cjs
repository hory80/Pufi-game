// RoboPufi 💡: în fiecare joc, butonul de ajutor există și arată ceva concret (buton care strălucește, drum, marcaj).
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const LV=+(process.argv[3]||0); const L=process.argv[4]||'ro'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ try{ localStorage.setItem('rb_data',JSON.stringify({storyI:1,hello:true,all:true,storyZ:{prog:1,circ:1,mech:1,sens:1,col:1}})); }catch(e){} window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),20)); }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(700); const SC=process.env.SC;
const go=async(z,si)=>{ await p.evaluate(([z,si,LV,L])=>{ started=true; window.__switchLang(L); window.openRobo(); document.querySelector(`.rb-st[data-z="${z}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));
  if(si>=0) [...document.querySelectorAll('#rb-main .rb-card')][si].click(); const g=[...document.querySelectorAll('.rb-grid .rb-card')]; if(g.length) g[Math.min(LV,g.length-1)].click(); },[z,si,LV,L]); await p.waitForTimeout(2600); };
const list=[['prog',-1],['circ',-1],['col',0],['col',1],['col',2]]; for(let i=0;i<6;i++){ list.push(['mech',i]); list.push(['sens',i]); }
let bad=0;
for(const [z,si] of list){ await go(z,si); const name=z+(si<0?'':si);
  const has=await p.evaluate(()=>{ const h=document.querySelector('#rb-main .rb-helpb'); return !!h&&!h.hidden; });
  if(!has){ console.log(name,'NO HELP BUTTON'); bad++; continue; }
  await p.evaluate(()=>{ window.__said.length=0; document.querySelector('#rb-main .rb-helpb').click(); }); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>({glow:document.querySelectorAll('.rb-hint,.rb-hl,.rb-need').length+document.querySelectorAll('.rb-ghost').length, ghost:((document.querySelector('#rb-ghost')||{}).innerHTML||'').length>0, foot:((document.querySelector('#rb-foot')||{}).innerHTML||'').length>0, res:!!document.querySelector('#rb-res[fill-opacity]'), said:window.__said.slice(-1)[0]||''}));
  const ok=r.glow||r.ghost||r.foot||r.res||/RoboPufi|fir|wire/i.test(r.said);
  console.log((ok?'ok ':'?? ')+name.padEnd(7),JSON.stringify(r).slice(0,170)); if(!ok) bad++;
  await p.screenshot({path:`${SC}/H_${name}_${LV}${ph?'p':''}.png`}); }
console.log('BAD',bad,'ERR',errs.join(' / ')); await b.close(); })();
