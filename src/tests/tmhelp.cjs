const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const lang=process.argv[2]||'ro'; let bad=0;
const G=[[0,'balloon',[0,2]],[0,'cuckoo',[0,1,2]],[0,'pizza',[0,1]],[0,'station',[0,3]],[0,'memo',[0]],[0,'oven',[0]],[1,'wake',[0,3]],[1,'dayclk',[0]],[1,'ytm',[0,1]],[2,'calm',[0,1,2]],[2,'months',[0,1,2]],[3,'dress',[null]],[3,'sort',[null]],[1,'order',[0]],[2,'week',[0]]];
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph']]){ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('tm_data',JSON.stringify({prog:{},all:true,seen:{}})));
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800); await p.evaluate(l=>window.__switchLang(l),lang);
await p.evaluate(()=>window.openTime()); await p.waitForTimeout(300);
for(const [wi,k,lvs] of G) for(const lv of lvs){
  await p.evaluate(w=>document.querySelectorAll('.tm-world')[w].click(),wi); await p.waitForTimeout(250);
  await p.evaluate(k=>[...document.querySelectorAll('#tm-main .rb-card')].find(c=>c.dataset.lk==='tm:'+k).click(),k); await p.waitForTimeout(300);
  if(lv!=null) await p.evaluate(lv=>document.querySelectorAll('#tm-main .rb-card')[lv].click(),lv);
  await p.waitForTimeout(k==='ytm'&&lv===0?6500:k==='balloon'?2500:k==='cuckoo'&&lv===0?9000:1800);
  const hb=await p.evaluate(()=>{ const h=[...document.querySelectorAll('#tm-main button')].find(x=>x.classList.contains('tm-help')||x.textContent===document.querySelector('#tm-main .tm-help, #tm-main button')?.textContent&&false); const b=document.querySelector('#tm-main .tm-help')||[...document.querySelectorAll('#tm-main button')].find(x=>/💡/.test(x.textContent)); if(!b) return false; b.click(); return true; });
  await p.waitForTimeout(500);
  const r=await p.evaluate(()=>({hint:document.querySelectorAll('.tm-hint').length,ghost:document.querySelectorAll('.tm-ghostH').length,glow:[...document.querySelectorAll('#tm-main [data-t]')].some(x=>x.firstChild&&x.firstChild.style.boxShadow),pufi:!!document.querySelector('#pufi-pop.on, #pufi-pop[style*="block"]')||!!(document.querySelector('#pufi-pop')&&getComputedStyle(document.querySelector('#pufi-pop')).opacity>0)}));
  const ok=hb&&(r.hint||r.ghost||r.glow); if(!ok) bad++;
  console.log(n,k,lv,ok?'OK':'BAD',JSON.stringify(r));
  if(n==='ph'&&['cuckoo','pizza','memo','calm','months'].includes(k)) await p.screenshot({path:'/home/claude/work/shots/tmh-'+k+lv+'.png'});
  await p.evaluate(()=>window.openTime()); await p.waitForTimeout(300); }
console.log(n,'errs',errs); await p.close(); }
console.log('BAD',bad); await b.close(); })();
