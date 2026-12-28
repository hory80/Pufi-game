/* citire cu voce: silabe, silabă repetată, cuvinte lipite, vorbire rapidă cu cuvinte sărite, transcriere resetată */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; window.native={ call(){ return Promise.resolve(true); }, on(){}, off(){} }; });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(600);
const r=await p.evaluate(()=>{ const A=window.__micAdvance; const N=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[\s\-]+/).map(x=>x.replace(/[^\p{L}\p{N}]+/gu,'')).filter(Boolean);
  const T=(text,heard,from=0)=>A(N(heard),N(text),from);
  return {
   silabe:T('Mama are o casa mare','ma ma a re o ca sa ma re'),
   silabaRepetata:T('casa mare','ca ca sa ma ma re'),
   cratima:T('pisica doarme','pi-si-ca doar-me'),
   lipite:T('merge de la scoala','merge dela scoala'),
   rapidSarit:T('Ana are un mar rosu si dulce','ana are mar rosu dulce'),
   lunga:T('Elefantul mananca banane','e le fan tul ma nan ca ba na ne'),
   gresit:T('casa mare','masa'),
   scurtNuSare:T('eu am un caine','eu caine'),
   germana:T('Der Hund spielt im Garten','der hund spielt im gar ten'),
   rusa:T('Мама мыла раму','ма ма мы ла ра му'),
  }; });
console.log(JSON.stringify(r)); console.log('errs',errs); await b.close(); })();
/* flux complet cu __micRead: părți parțiale, resetare după pauză, final + repornire (append) */
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; const subs={}; window.__calls=[]; window.__emit=(e,d)=>(subs[e]||[]).forEach(f=>f(d));
  window.native={ call(c,a){ window.__calls.push([c,a]); return Promise.resolve(true); }, on(e,f){ (subs[e]=subs[e]||[]).push(f); }, off(e,f){ subs[e]=(subs[e]||[]).filter(x=>x!==f); } }; });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(600);
const out=await p.evaluate(async()=>{ window.__micEnsure=async()=>true; const row=document.createElement('div'), task=document.createElement('div'); document.body.append(row,task);
  const words='Pufi are o minge mare si rosie'.split(' ').map(w=>{ const sp=document.createElement('span'); sp.textContent=w; row.appendChild(sp); return {sp}; });
  let done=false; window.__micRead({spans:words,row,task,alive:()=>true,onDone:()=>{done=true;}});
  const W=ms=>new Promise(r=>setTimeout(r,ms)); await W(50); const ok=()=>words.filter(o=>o.sp.classList.contains('ok')).length; const log=[];
  __emit('asr.partial',{text:'Puffy a',final:false}); log.push(ok());
  __emit('asr.partial',{text:'Puffy a re o',final:false}); log.push(ok());
  __emit('asr.partial',{text:'min',final:false}); log.push(ok());               /* transcriere resetată după pauză */
  __emit('asr.partial',{text:'min ge',final:false}); log.push(ok());
  __emit('asr.partial',{text:'min ge ma re',final:true}); __emit('asr.end',{}); await W(120); log.push(ok());
  __emit('asr.partial',{text:'si ro si e',final:false}); await W(50); log.push(ok());
  return {log,done,starts:__calls.filter(c=>c[0]==='asr.start').map(c=>c[1].append)}; });
console.log('flux',JSON.stringify(out),'errs',errs); await b.close(); })();
