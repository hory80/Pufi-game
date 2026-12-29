/* acuratețea despărțirii automate în silabe, comparată cu poveștile despărțite de mână */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(600);
console.log(await p.evaluate(()=>{ const out=[]; for(const l of ['ro','de','en','fr','es','it','pt','nl','pl','uk','ru','hu']){ const st=window.__rdData.STORIES[l]; if(!st) continue; let ok=0,n=0; const bad=[]; st.forEach(s=>s[2].split(/\s+/).forEach(w=>{ w=w.replace(/[.,!?:;]/g,''); if(!w) return; const plain=w.replace(/·/g,''); if(plain.length<2) return; n++; const got=window.__sylWord(plain,l).join('·'); if(got===w) ok++; else if(bad.length<12) bad.push(w+'≠'+got); })); out.push(l+' '+ok+'/'+n+' '+Math.round(ok*100/n)+'%  '+bad.join(' ')); } return out.join('\n'); }));
console.log('errs',errs); await b.close(); })();
