/* cuvinte citite / cu ajutor → raport + exersarea „Cuvintele grele” a doua zi */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';
const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pufi_music',JSON.stringify({on:false,vol:35}));
  const subs={}; window.__emit=(e,d)=>(subs[e]||[]).forEach(f=>f(d)); window.__nativeSay=()=>Promise.resolve(true);
  window.native={ call(c){ return Promise.resolve(c==='asr.available'?{available:true}:true); }, on(e,f){ (subs[e]=subs[e]||[]).push(f); }, off(e,f){ subs[e]=(subs[e]||[]).filter(x=>x!==f); } }; });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
/* 1. citire cu microfonul: „Pufi are o minge” — „minge” atins (ajutor) */
const r1=await p.evaluate(async()=>{ window.__micEnsure=async()=>true; const row=document.createElement('div'); document.body.append(row);
  const spans='Pufi are o minge roșie'.split(' ').map(w=>{ const sp=document.createElement('span'); sp.textContent=w; row.appendChild(sp); return {sp}; });
  window.__micRead({spans,row,task:document.createElement('div'),alive:()=>true,onDone:()=>{}}); const W=ms=>new Promise(r=>setTimeout(r,ms)); await W(50);
  __emit('asr.partial',{text:'Pufi are o',final:false}); await W(30); spans[3].sp.onclick(); await W(80); __emit('asr.partial',{text:'roșie',final:false}); await W(50);
  return JSON.parse(localStorage.getItem('pufi_rdw')); });
const w=r1.w; console.log('salvat:',Object.entries(w).map(([k,o])=>k+' ok'+o.ok+' st'+o.st).join(' | '));
/* 2. azi: fără card; mutăm blocajul pe ieri → cardul apare */
const card=async()=>p.evaluate(()=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); started=true; openReading(); return !!document.getElementById('rd-g-hard'); });
console.log('card azi:',await card());
await p.evaluate(()=>{ const D=JSON.parse(localStorage.getItem('pufi_rdw')); const y=new Date(); y.setDate(y.getDate()-1); const k=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0'); for(const o of Object.values(D.w)) if(o.ls) o.ls=k; localStorage.setItem('pufi_rdw',JSON.stringify(D)); });
await p.reload(); await p.waitForTimeout(800); console.log('due:',await p.evaluate(()=>JSON.stringify(window.__rdDue())), localStorage_dbg=await p.evaluate(()=>localStorage.getItem('pufi_rdw'))); console.log('card mâine:',await card()); await p.waitForTimeout(1500);
await p.screenshot({path:out+'rdw-menu.png'});
/* 3. exersare cu microfon */
await p.evaluate(()=>document.getElementById('rd-g-hard').click()); await p.waitForTimeout(800);
const before=await p.evaluate(()=>document.querySelector('.rw-word').textContent);
await p.screenshot({path:out+'rdw-play.png'});
await p.evaluate(()=>__emit('asr.partial',{text:'min ge',final:false})); await p.waitForTimeout(2500);
const after=await p.evaluate(()=>{ const D=JSON.parse(localStorage.getItem('pufi_rdw')); return Object.values(D.w).filter(o=>o.st).map(o=>o.w+' p='+(o.p||0)+' pd='+(o.pd||'-')).join(','); });
console.log('exersat:',before,'→',after,'| card după:',await card());
/* 4. raport */
const rep=await p.evaluate(()=>{ const box=document.createElement('div'); document.body.appendChild(box); return window.__rdReport(); });
console.log('raport:',rep.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
console.log('errs',errs); await b.close(); })();
