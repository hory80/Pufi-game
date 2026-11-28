// Tur vizual RoboPufi: acasă, fiecare zonă, primul nivel din fiecare joc.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),20)); }; });
await p.addInitScript(()=>{ try{ if(!localStorage.getItem('rb_data')) localStorage.setItem('rb_data',JSON.stringify({storyI:1,hello:true,storyZ:{prog:1,circ:1,mech:1,sens:1,col:1}})); }catch(e){} }); await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800);
const SC=process.env.SC, S=async n=>{ await p.evaluate(()=>document.querySelectorAll('.confetti').forEach(c=>c.remove())); await p.screenshot({path:SC+'/'+n+(ph?'p':'')+'.png'}); };
await p.evaluate(()=>{ started=true; window.__switchLang('ro'); }); await S('00menu');
await p.evaluate(()=>window.openRobo()); await p.waitForTimeout(700); await S('01home');
const zones=await p.evaluate(()=>[...document.querySelectorAll('.rb-st')].map(c=>'rb:'+c.dataset.z));
for(const z of zones){ await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(500); await p.evaluate(()=>{ started=true; window.__switchLang('ro'); });
  await p.evaluate(z=>{ window.openRobo(); document.querySelector(`.rb-st[data-z="${z.slice(3)}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})); },z); await p.waitForTimeout(900); await S('z_'+z.slice(3));
  const subs=await p.evaluate(()=>{ const r=document.querySelector('#rb-main')||document.body; return [...r.querySelectorAll('button.rb-card')].length; });
  console.log(z,'cards',subs);
  // primul card (nivel sau sub-joc)
  await p.evaluate(()=>{ const c=document.querySelector('#rb-main button.rb-card:not(.lock)')||document.querySelector('button.rb-card:not(.lock)'); c&&c.click(); }); await p.waitForTimeout(1200); await S('z_'+z.slice(3)+'_1');
  await p.evaluate(()=>{ const c=document.querySelector('#rb-main button.rb-card:not(.lock)'); c&&c.click(); }); await p.waitForTimeout(1200); await S('z_'+z.slice(3)+'_2');
}
console.log('said',await p.evaluate(()=>window.__said.slice(0,30).join(' | ')));
console.log('ERR',errs.join(' / ')); await b.close(); })();
