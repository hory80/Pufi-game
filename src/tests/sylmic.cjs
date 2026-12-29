/* colorare silabă cu silabă la citirea cu microfonul + silabe în benzi desenate */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; const subs={}; window.__emit=(e,d)=>(subs[e]||[]).forEach(f=>f(d));
  window.native={ call(){ return Promise.resolve(true); }, on(e,f){ (subs[e]=subs[e]||[]).push(f); }, off(e,f){ subs[e]=(subs[e]||[]).filter(x=>x!==f); } }; });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(600);
const out=await p.evaluate(async()=>{ window.__micEnsure=async()=>true; const row=document.createElement('div'), task=document.createElement('div'); document.body.append(row,task);
  const mk=w=>{ const sp=document.createElement('span'); sp.className='rd-w'; w.split('·').forEach((x,k)=>{ const s=document.createElement('span'); s.className='sy s'+(k%2); s.textContent=x; sp.appendChild(s); }); row.appendChild(sp); return {sp}; };
  const spans=['Ca·sa','ma·re','e·le·fan·tul'].map(mk); window.__micRead({spans,row,task,alive:()=>true,onDone:()=>{}});
  const W=ms=>new Promise(r=>setTimeout(r,ms)); await W(50);
  const st=()=>spans.map(o=>[...o.sp.querySelectorAll('.sy')].map(x=>x.classList.contains('heard')?'●':'○').join('')+(o.sp.classList.contains('ok')?'✓':'')).join(' ');
  const L=[]; for(const t of ['ca','ca sa','ca sa ma','ca sa ma re','ca sa ma re e','ca sa ma re e le','ca sa ma re e le fan']){ __emit('asr.partial',{text:t,final:false}); await W(20); L.push(t.padEnd(22)+' → '+st()); }
  return L; });
console.log(out.join('\n'));
// benzi desenate: silabe în balon
await p.evaluate(()=>{ started=true; window.openComics&&openComics(); }); await p.waitForTimeout(800);
await p.evaluate(()=>{ const c=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Oul/.test(x.textContent)); c&&c.click(); }); await p.waitForTimeout(1500);
console.log('balon:',await p.evaluate(()=>[...document.querySelectorAll('.cm-bub .cm-w')].slice(0,40).map(w=>[...w.querySelectorAll('.sy')].map(x=>x.textContent).join('·')||w.textContent).join(' ')));
console.log('errs',errs); await b.close(); })();
