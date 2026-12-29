const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const caps of [true,false]){ const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(c=>{ localStorage.setItem('pufi_tour1','1'); window.__sent=[]; window.native={call:(n,a)=>{ if(n==='speak') window.__sent.push(a); return Promise.resolve(n==='speak.caps'?(c?{ipa:true}:null):n==='iap.status'?true:true); },on(){},off(){}}; },caps);
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(1000);
await p.evaluate(async()=>{ lang='ro'; started=true; await window.__nativeSay('Turnul Eiffel e în Paris. Pionul merge înainte, pionii apără. Campionul e aici. Ora două. Steagul Canadei: Canada.'); });
const s=await p.evaluate(()=>window.__sent.pop());
console.log('caps.ipa='+caps,'→ text:',s.text,'| ipa:',JSON.stringify(s.ipa||null),'errs',errs); await p.close(); }
await b.close(); })();
