/* semnul „NOU” dispare după prima deschidere a jocului și rămâne dispărut după repornire */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:820}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
const newOnes=()=>p.evaluate(()=>{ document.querySelectorAll('[id$="-root"]').forEach(x=>{ if(x.id!=='hm-root') x.hidden=true; }); started=true; openReading(); return [...document.querySelectorAll('#rd-menu .new')].map(x=>x.id.replace('rd-g-','')).join(','); });
const a=await newOnes();
await p.evaluate(()=>document.getElementById('rd-g-hunt').click()); await p.waitForTimeout(800);
await p.evaluate(()=>document.getElementById('rd-g-comic').click()); await p.waitForTimeout(800);
const b2=await newOnes();
await p.reload(); await p.waitForTimeout(800); const c=await newOnes();
console.log('la început:',a,'\ndupă hunt + benzi:',b2,'\ndupă repornire:',c,'\nerrs',errs); await b.close(); })();
