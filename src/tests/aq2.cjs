/* acvariu: decorațiuni cu stele, joacă cu degetul, nume, pui, stea zilnică */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
for(const [w,h,n] of [[1180,820,'ipad'],[390,844,'ph']]){ const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('stele','200'); const t=new Date(); const y=new Date(Date.now()-864e5); const k=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 localStorage.setItem('rd_aq2',JSON.stringify({fish:[['caras',6],['caras',6],['crap',3],['pastrav',6],['biban',0]].map((x,i)=>({id:i+1,sp:x[0],grow:x[1],fed:k(y),tank:'main'})),food:{alg:6,worm:6,ins:3,plev:0},eat:false,nid:30,seen:['caras','crap','pastrav','biban'],clean:k(t)})); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>window.RDAQ.open()); await p.waitForTimeout(800);
const svgClick=async(fx,fy)=>p.evaluate(([fx,fy])=>{ const sv=document.querySelector('#aq-tank svg'); const r=sv.getBoundingClientRect(); const o={clientX:r.left+r.width*fx,clientY:r.top+r.height*fy,bubbles:true,pointerId:1}; sv.dispatchEvent(new PointerEvent('pointerdown',o)); sv.dispatchEvent(new PointerEvent('pointerup',o)); },[fx,fy]);
/* 1. decorațiuni */
const st0=await p.evaluate(()=>stars);
for(const [k,fx] of [['castle',.25],['ship',.7],['bubbler',.5],['lily',.4]]){ await p.evaluate(()=>document.getElementById('aq-deco').click()); await p.waitForTimeout(300); await p.evaluate(k=>document.querySelector('.aq-card [data-k="'+k+'"]').click(),k); await p.waitForTimeout(300); await svgClick(fx,.9); await p.waitForTimeout(400); }
const deco=await p.evaluate(()=>window.RDAQ._D().deco.map(d=>d.k).join(',')), st1=await p.evaluate(()=>stars);
/* 2. hrănire → pui + stea */
for(const k of ['alg','worm','ins','alg','worm','alg']){ await p.evaluate(k=>{ const b=[...document.querySelectorAll('.aq-food')].find(x=>x.onclick&&x.textContent.includes(window.RDAQ._D().food[k]+'')&&!x.disabled); },k); }
for(let i=0;i<6;i++){ await p.evaluate(()=>{ const b=[...document.querySelectorAll('#aq-pantry .aq-food')].find(x=>!x.disabled); b&&b.click(); }); await p.waitForTimeout(2500); }
await p.waitForTimeout(3000);
const D=await p.evaluate(()=>{ const D=window.RDAQ._D(); return {n:D.fish.length,baby:D.baby,rew:D.rew,hungry:window.RDAQ.hungryCount()}; }), st2=await p.evaluate(()=>stars);
/* 3. nume */
await p.evaluate(()=>{ document.querySelectorAll('.aq-card').forEach(c=>c.remove()); document.querySelector('#aq-fish > g').dispatchEvent(new MouseEvent('click',{bubbles:true})); }); await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('aq-nm').click()); await p.waitForTimeout(300);
const nm=await p.evaluate(()=>{ const b=document.querySelector('.aq-card [data-n]'); const n=b.dataset.n; b.click(); return n; }); await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelectorAll('.aq-card').forEach(c=>c.remove()));
/* 4. joacă: peștii vin la deget */
await p.evaluate(()=>document.getElementById('aq-play').click()); await p.waitForTimeout(200);
await p.evaluate(()=>{ const sv=document.querySelector('#aq-tank svg'); const r=sv.getBoundingClientRect(); sv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width*.8,clientY:r.top+r.height*.3,bubbles:true,buttons:1})); });
await p.waitForTimeout(3500);
const dist=await p.evaluate(()=>{ const sv=document.querySelector('#aq-tank svg'); const pts=[...document.querySelectorAll('#aq-fish > g')].map(g=>g.getAttribute('transform').match(/translate\(([\d.]+) ([\d.]+)/)).filter(Boolean).map(m=>Math.hypot(+m[1]-720,+m[2]-144)); return Math.round(pts.reduce((a,b)=>a+b,0)/pts.length); });
await p.screenshot({path:out+'aq2-'+n+'.png'});
console.log(n,'decor:',deco,'stele',st0,'→',st1,'| pești',D.n,'pui',D.baby?'da':'nu','stea zi',D.rew?'da':'nu','('+st1+'→'+st2+') flămânzi',D.hungry,'| nume',nm,'| distanță medie de deget',dist,'errs',errs); await p.close(); }
await b.close(); })();
