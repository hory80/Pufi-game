/* Test de consum (Chromium headless): măsoară CPU-ul tuturor proceselor browserului, animațiile active,
   buclele requestAnimationFrame, temporizatoarele și scrierile de atribute pentru scenele principale.
   Rulare: cp dist/joc.html src/tests/index.html && node src/tests/performance.cjs [--quick] [--json out.json] [--check]
   --check: verifică criteriile de acceptare (iese cu cod 1 la regresie). */
const {chromium}=require('playwright'); const fs=require('fs');
const args=process.argv.slice(2), QUICK=args.includes('--quick'), CHECK=args.includes('--check'), JOUT=args.includes('--json')?args[args.indexOf('--json')+1]:null;
const HZ=100;
function procCPU(){ let t=0; for(const d of fs.readdirSync('/proc')){ if(!/^\d+$/.test(d)) continue; try{ const cmd=fs.readFileSync(`/proc/${d}/cmdline`,'utf8'); if(!/ms-playwright|chrom/i.test(cmd)||/node/.test(cmd.split('\0')[0])) continue;
  const st=fs.readFileSync(`/proc/${d}/stat`,'utf8'), f=st.slice(st.lastIndexOf(')')+2).split(' '); t+=(+f[11])+(+f[12]); }catch(e){} } return t/HZ; }
const INIT=()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35})); window.__PUFI_TEST=1;
  const P=window.__perf={raf:0,to:0,iv:new Set(),attr:0,ivFire:0};
  const _raf=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=cb=>_raf(t=>{ P.raf++; cb(t); });
  const _si=window.setInterval.bind(window), _ci=window.clearInterval.bind(window);
  window.setInterval=(f,ms,...a)=>{ const id=_si(typeof f==='function'?(...x)=>{ P.ivFire++; f(...x); }:f,ms,...a); P.iv.add(id); return id; };
  window.clearInterval=id=>{ P.iv.delete(id); return _ci(id); };
  const _st=window.setTimeout.bind(window); window.setTimeout=(f,ms,...a)=>_st(typeof f==='function'?(...x)=>{ P.to++; f(...x); }:f,ms,...a);
  addEventListener('DOMContentLoaded',()=>{ new MutationObserver(l=>{ P.attr+=l.length; }).observe(document.documentElement,{attributes:true,subtree:true}); }); };
async function snap(p,sec){ const a0=await p.evaluate(()=>({raf:__perf.raf,to:__perf.to,attr:__perf.attr,ivf:__perf.ivFire})); const c0=procCPU(), t0=Date.now();
  await p.waitForTimeout(sec*1000); const c1=procCPU(), dt=(Date.now()-t0)/1000;
  const a1=await p.evaluate(()=>{ const an=document.getAnimations().filter(a=>a.playState==='running'); const arch=document.getElementById('arch');
    return {raf:__perf.raf,to:__perf.to,attr:__perf.attr,ivf:__perf.ivFire,iv:__perf.iv.size,anim:an.length,archAnim:arch?an.filter(a=>a.effect&&a.effect.target&&arch.contains(a.effect.target)).length:0}; });
  return {cpu:Math.round((c1-c0)/dt*1000)/10,anim:a1.anim,archAnim:a1.archAnim,raf:Math.round((a1.raf-a0.raf)/dt),timers:Math.round((a1.to-a0.to+a1.ivf-a0.ivf)/dt),iv:a1.iv,attr:Math.round((a1.attr-a0.attr)/dt)}; }
const home=async p=>{ await p.evaluate(()=>{ document.querySelectorAll('.aq-ov,.pl-ov').forEach(o=>o.remove()); document.querySelectorAll('[id$="-root"]').forEach(r=>{ if(r.id!=='hm-root') r.hidden=true; }); const h=document.getElementById('hm-root'); if(h) h.hidden=false; }); await p.waitForTimeout(300); };
const portal=async(p,k)=>{ await p.evaluate(k=>{ const g=document.querySelector(`#arch .ar-isl[data-k="${k}"]`); g&&g.dispatchEvent(new MouseEvent('click',{bubbles:true})); },k); await p.waitForTimeout(2200); };
const tap=async p=>{ await p.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); };
const fish=async p=>{ await p.evaluate(()=>{ window.__hmOpen('read'); }); await p.waitForTimeout(500); await p.evaluate(()=>[...document.querySelectorAll('[data-lk="rd:fish"]')].find(x=>x.offsetParent).click()); await p.waitForTimeout(900); await p.evaluate(()=>window.__fishT.go(1)); await p.waitForTimeout(300); };
const SCENES=[
  ['Harta la pornire',async p=>{ await tap(p); await p.waitForTimeout(500); }],
  ['Harta după 10 s repaus',async p=>{ await tap(p); await p.waitForTimeout(10000); }],
  ['Hartă → portal → Citește',async p=>{ await portal(p,'read'); }],
  ['Hartă → Matematică',async p=>{ await portal(p,'math'); }],
  ['Hartă → Insula lui Pufi',async p=>{ await portal(p,'home'); }],
  ['Pescuit',async p=>{ await fish(p); }],
  ['Pescuit → Acvariu (12 pești)',async p=>{ await fish(p); await p.evaluate(()=>{ const D=window.RDAQ._D(); D.fish=[]; for(let i=0;i<12;i++) D.fish.push({id:500+i,sp:['caras','biban','somn'][i%3],grow:2,fed:'x',tank:'main'}); window.RDAQ.open(); }); await p.waitForTimeout(800); }],
  ['Acvariu închis → Pescuit',async p=>{ await fish(p); await p.evaluate(()=>{ window.RDAQ.open(); }); await p.waitForTimeout(600); await p.evaluate(()=>{ const c=document.getElementById('aq-close'); c&&c.click(); }); await p.waitForTimeout(600); }],
  ['Pufi: meniul nivelurilor',async p=>{ await p.evaluate(()=>window.__hmOpen('pufi')); await p.waitForTimeout(800); }],
  ['Pufi: în nivel',async p=>{ await p.evaluate(()=>{ window.__hmOpen('pufi'); window.__pq.start(0); }); await p.waitForTimeout(800); }],
  ['Pufi: nivel → înapoi la hartă',async p=>{ await p.evaluate(()=>{ window.__hmOpen('pufi'); window.__pq.start(0); }); await p.waitForTimeout(600); await home(p); await p.waitForTimeout(600); }],
];
const VPS=QUICK?[['iPad peisaj',1180,820]]:[['iPad peisaj',1180,820],['iPad portret',820,1180],['iPhone portret',390,844],['iPhone peisaj',844,390]];
(async()=>{ const b=await chromium.launch(); const out={}; let fail=[];
  for(const [vn,w,h] of VPS){ out[vn]={}; console.log('\n== '+vn+` (${w}×${h})`);
    console.log('scena'.padEnd(34),'CPU%'.padStart(6),'anim'.padStart(5),'hartă'.padStart(6),'rAF/s'.padStart(6),'timer/s'.padStart(8),'interv'.padStart(7),'attr/s'.padStart(7));
    for(const [sn,fn] of SCENES){ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
      await p.addInitScript(INIT); await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(900);
      await p.evaluate(()=>{ try{ started=true; const s=document.getElementById('start'); if(s) s.hidden=true; }catch(e){} }); await p.waitForTimeout(400);
      await fn(p); const r=await snap(p,QUICK?2.5:3); r.errs=errs.length; out[vn][sn]=r;
      console.log(sn.padEnd(34),String(r.cpu).padStart(6),String(r.anim).padStart(5),String(r.archAnim).padStart(6),String(r.raf).padStart(6),String(r.timers).padStart(8),String(r.iv).padStart(7),String(r.attr).padStart(7),errs.length?' ERR '+errs[0].slice(0,80):'');
      await p.close(); } }
  /* acumulare: deschidem și închidem fiecare joc de 10 ori; rotiri; fundal; atingeri aleatorii */
  { const p=await b.newPage({viewport:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(INIT); await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(900);
    await p.evaluate(()=>{ try{ started=true; document.getElementById('start').hidden=true; }catch(e){} });
    const cdp=await p.context().newCDPSession(p);
    const lst=async()=>{ let n=0; for(const ex of ['window','document']){ const {result}=await cdp.send('Runtime.evaluate',{expression:ex}); const {listeners}=await cdp.send('DOMDebugger.getEventListeners',{objectId:result.objectId}); n+=listeners.length; } return n; };
    const ls0=await lst(); const base=await snap(p,2);
    for(let n=0;n<(QUICK?3:10);n++) for(const k of ['math','read','time','shapes','robo','chess','pufi','world']){ await p.evaluate(k=>window.__hmOpen(k),k); await p.waitForTimeout(150); if(k==='pufi') await p.evaluate(()=>window.__pq.start(0)); if(k==='read'){ await home(p); await fish(p); } await p.waitForTimeout(150); await home(p); }
    await p.evaluate(()=>{ window.RDAQ.open(); }); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('aq-close').click());
    for(let i=0;i<(QUICK?4:12);i++){ await p.setViewportSize(i%2?{width:1180,height:820}:{width:820,height:1180}); await p.waitForTimeout(120); }
    await p.setViewportSize({width:1180,height:820});
    /* fundal: iOS trimite visibilitychange; îl simulăm */
    await p.evaluate(()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'}); document.dispatchEvent(new Event('visibilitychange')); });
    const bg=await snap(p,2); bg.which=await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>a.constructor.name+':'+(a.animationName||a.transitionProperty)+':'+(a.effect.target.id||a.effect.target.className)).join(','));
    await p.evaluate(()=>{ delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
    for(let i=0;i<(QUICK?40:120);i++){ await p.mouse.click(20+Math.random()*1140,80+Math.random()*720); if(i%20===19) await home(p); }
    await home(p); await p.waitForTimeout(2000); await home(p); await p.waitForTimeout(500); await tap(p);
    const after=await snap(p,3);
    const ls1=await lst(); const ro=await p.evaluate(()=>document.querySelectorAll('.aq-ov').length);
    out.acumulare={base,bg,after,errs:errs.length,listeners:[ls0,ls1]};
    console.log('\n== Acumulare (10× fiecare joc, rotiri, fundal, atingeri aleatorii)');
    console.log('hartă la început   ',JSON.stringify(base)); console.log('în fundal          ',JSON.stringify(bg)); console.log('hartă după test    ',JSON.stringify(after)); console.log('ascultători window+document',ls0,'→',ls1); console.log('erori JS',errs.length,errs.slice(0,3).join(' | '));
    if(CHECK){ if(after.raf>base.raf+5) fail.push('rAF acumulat: '+base.raf+' → '+after.raf); if(after.iv>base.iv+2) fail.push('setInterval acumulat: '+base.iv+' → '+after.iv);
      if(bg.raf>2) fail.push('rAF în fundal: '+bg.raf); if(bg.anim>0) fail.push('animații în fundal: '+bg.anim); if(errs.length) fail.push('erori JS: '+errs[0]); if(ls1>ls0+3) fail.push('ascultători acumulați: '+ls0+' → '+ls1); }
    await p.close(); }
  if(CHECK) for(const vn of Object.keys(out)) if(vn!=='acumulare'){ const o=out[vn];
    for(const sn of ['Hartă → portal → Citește','Hartă → Matematică','Hartă → Insula lui Pufi','Pescuit → Acvariu (12 pești)']) if(o[sn]&&o[sn].archAnim>0) fail.push(`${vn}/${sn}: ${o[sn].archAnim} animații ale hărții sub joc`);
    if(o['Pescuit → Acvariu (12 pești)']&&o['Pescuit → Acvariu (12 pești)'].anim>40) fail.push(vn+': prea multe animații sub acvariu: '+o['Pescuit → Acvariu (12 pești)'].anim);
    if(o['Pufi: meniul nivelurilor']&&o['Pufi: meniul nivelurilor'].raf>2) fail.push(vn+': bucla Pufi rulează în meniu');
    if(o['Pufi: nivel → înapoi la hartă']&&o['Pufi: nivel → înapoi la hartă'].raf>2) fail.push(vn+': bucla Pufi rulează după ieșire');
    if(o['Harta după 10 s repaus']&&o['Harta după 10 s repaus'].archAnim>12) fail.push(vn+': harta nu intră în modul economic: '+o['Harta după 10 s repaus'].archAnim+' animații');
    for(const [sn,r] of Object.entries(o)) if(r.errs) fail.push(vn+'/'+sn+': erori JS'); }
  if(JOUT) fs.writeFileSync(JOUT,JSON.stringify(out,null,1));
  if(CHECK){ console.log(fail.length?'\nPROBLEME:\n- '+fail.join('\n- '):'\nToate criteriile sunt îndeplinite.'); }
  await b.close(); if(CHECK&&fail.length) process.exit(1); })();
