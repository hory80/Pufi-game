// Calitatea vocii iOS: semn ❗ pe ⚙️ când vocea e de bază, pași în zona părinților; dispar cu vocea Premium.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const ph=process.argv[2]==='ph', L=process.argv[3]||'ro'; const p=await b.newPage({viewport:ph?{width:390,height:844}:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__q='default'; const H={}; window.native={ call:(m,a)=>{ if(m==='voiceInfo') return Promise.resolve({name:'Ioana',quality:window.__q,language:'ro-RO'}); if(m==='speak') return new Promise(r=>setTimeout(()=>r(true),20)); if(m==='rec.list'||m==='store.get') return Promise.resolve(m==='rec.list'?[]:''); if(m==='iap.status') return Promise.resolve(true); return Promise.resolve(true); }, on:(e,f)=>{ (H[e]=H[e]||[]).push(f); }, off:()=>{} }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(500);
await p.evaluate(L=>{ started=true; window.__switchLang(L); },L); await p.waitForTimeout(1500);
const SC=process.env.SC||__dirname;
console.log('badge basic',await p.evaluate(()=>!!document.querySelector('.hm-card[data-k="par"].hm-warn')));
await p.screenshot({path:SC+'/v0'+(ph?'p':'')+'.png'});
await p.evaluate(()=>{ window.__parentsGate=null; document.querySelector('.hm-card[data-k="par"]').click(); }); await p.waitForTimeout(1200);
const tip=await p.evaluate(()=>{ const t=document.querySelector('.pa-voice-tip'); return {info:(document.querySelector('.pa-voice-info')||{}).textContent, tip:t?t.innerText:null}; }); console.log(JSON.stringify(tip));
await p.evaluate(()=>{ const t=document.querySelector('.pa-voice-tip'); if(t) t.scrollIntoView(); }); await p.screenshot({path:SC+'/v1'+(ph?'p':'')+'.png'});
await p.evaluate(()=>{ window.__q='premium'; document.querySelector('.pa-voice-tip button').click(); }); await p.waitForTimeout(500);
console.log('after premium',await p.evaluate(()=>({info:document.querySelector('.pa-voice-info').textContent, tip:!!document.querySelector('.pa-voice-tip'), badge:!!document.querySelector('.hm-card.hm-warn')})));
console.log('ERR',errs.join(' / ')); await b.close(); })();
