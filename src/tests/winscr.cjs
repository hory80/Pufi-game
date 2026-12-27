const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const out='/home/claude/work/shots/';
for(const [w,h,n] of [[390,844,'ph'],[1180,820,'ipad']]){ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('tm_data',JSON.stringify({prog:{},all:true,seen:{}})));
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800);
// real level end: Roata lunilor nivel 1 (lunile în ordine)
await p.evaluate(()=>window.openTime()); await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelectorAll('.tm-world')[2].click()); await p.waitForTimeout(250);
await p.evaluate(()=>[...document.querySelectorAll('#tm-main .rb-card')].find(c=>c.dataset.lk==='tm:months').click()); await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelectorAll('#tm-main .rb-card')[0].click()); await p.waitForTimeout(800);
for(let i=0;i<12;i++){ await p.evaluate(i=>document.querySelector('#tm-wm'+i).dispatchEvent(new MouseEvent('click',{bubbles:true})),i); await p.waitForTimeout(60); }
await p.waitForTimeout(1600); // after spW
const t0=Date.now(); await p.waitForSelector('#pw',{timeout:8000}); 
for(const [ms,tag] of [[700,'a'],[1900,'b']]){ await p.waitForTimeout(ms-(Date.now()-t0)); await p.screenshot({path:out+'win-'+n+'-'+tag+'.png'}); }
await p.waitForTimeout(2600); const r=await p.evaluate(()=>({pw:!!document.getElementById('pw'),cs:document.querySelectorAll('.pw-cs').length,on:document.querySelectorAll('.pw-cs:not(.off)').length}));
await p.screenshot({path:out+'win-'+n+'-c.png'}); console.log(n,JSON.stringify(r));
// 1 star look
await p.evaluate(()=>window.pufiWin(1,'Bine! Mai încearcă o dată pentru 3 stele.')); await p.waitForTimeout(1900); await p.screenshot({path:out+'win-'+n+'-one.png'});
console.log(n,'errs',errs); await p.close(); }
await b.close(); })();
