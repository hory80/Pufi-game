const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const out='/home/claude/work/shots/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph'],[844,390,'phl']]){ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(1200); await p.screenshot({path:out+'arch-'+n+'.png'});
const r=await p.evaluate(()=>({isl:document.querySelectorAll('#arch .ar-isl').length,grid:getComputedStyle(document.getElementById('hm-grid')).display}));
await p.evaluate(()=>document.querySelector('#arch .ar-isl[data-k="time"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))); await p.waitForTimeout(850); await p.screenshot({path:out+'arch-'+n+'-portal.png'});
await p.waitForTimeout(1200); const tm=await p.evaluate(()=>!document.getElementById('tm-root').hidden);
console.log(n,JSON.stringify(r),'time opened',tm,errs); await p.close(); }
await b.close(); })();
