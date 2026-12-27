const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const errs=[];
for(const [w,h,n,l] of [[1180,820,'ipad','ro'],[390,844,'ph','pl']]){ const p=await b.newPage({viewport:{width:w,height:h}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); window.__PUFI_TEST=1; window.__nativeSay=()=>Promise.resolve(true);
  // o săptămână de joc simulată (zilele trecute), ca raportul să aibă conținut
  const k=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); const days={};
  for(let i=1;i<=5;i++){ const d=new Date(); d.setDate(d.getDate()-i); days[k(d)]={t:900+i*120,w:{math:{t:600,ok:30,bad:6,lv:3},read:{t:300,ok:8,bad:9,lv:1}},g:{'mw:add':{t:400,ok:30,bad:2,lv:3,w:'math',name:'Adunări'},'rd:fish':{t:300,ok:8,bad:9,lv:1,w:'read',name:'Pescuiește litere'}}}; }
  localStorage.setItem('pufi_stats',JSON.stringify({days})); });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(900); await p.evaluate(l=>window.__switchLang(l),l);
// joc real: matematică, câteva răspunsuri
await p.evaluate(()=>{ started=true; window.openMath(); document.querySelector('#mw-main .rb-card[data-lk="mw:add"]').click(); }); await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#mw-main .rb-card').click()); await p.waitForTimeout(500);
await p.mouse.click(w/2,h/2); await p.evaluate(()=>{ beep(true); beep(true); beep(false); }); await p.waitForTimeout(5600);
const today=await p.evaluate(()=>{ const s=window.__reportWeek(); return {mathOk:s.w.math.ok, add:s.g['mw:add']&&s.g['mw:add'].ok, t:s.t}; });
// meniul Părinți
await p.evaluate(()=>{ document.getElementById('mw-root').hidden=true; window.__hmOpen('par'); }); await p.waitForTimeout(500);
await p.evaluate(()=>{ const d=document.querySelector('.pa-section'); d.open=true; }); await p.waitForTimeout(300);
const rep=await p.evaluate(()=>document.querySelector('.pa-section .pa-section-body').innerText.slice(0,500));
await p.screenshot({path:'/home/claude/work/shots/rep-'+n+'.png'});
// limita: 15 min, timp de azi peste limită → Pufi doarme
await p.evaluate(()=>{ const secs=[...document.querySelectorAll('.pa-section')]; const lim=secs.find(s=>s.querySelector('.tl-opts')); lim.open=true; lim.querySelectorAll('.tl-opts button')[1].click(); });
const limBtn=await p.evaluate(()=>[...document.querySelectorAll('.tl-opts button.on')].map(b=>b.textContent).join());
await p.evaluate(()=>document.querySelector('.pa-overlay .pa-close').click()); await p.waitForTimeout(300);
await p.evaluate(()=>window.__statsTest.addToday(16*60)); await p.mouse.click(w/2,40); await p.waitForTimeout(6000);
const sleep=await p.evaluate(()=>!!document.getElementById('tl-ov')); await p.screenshot({path:'/home/claude/work/shots/limit-'+n+'.png'});
if(sleep) await p.evaluate(()=>document.querySelector('#tl-ov button').click()); await p.waitForTimeout(300);
const after=await p.evaluate(()=>({ov:!!document.getElementById('tl-ov'),left:window.__limitLeft()}));
console.log(n,'azi:',JSON.stringify(today),'| limita:',limBtn,'| Pufi doarme:',sleep,'| după +10 min:',JSON.stringify(after),'\n  raport:',rep.replace(/\n/g,' / ').slice(0,300));
await p.close(); }
console.log('errs',errs); await b.close(); })();
