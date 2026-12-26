// Vocea personajelor: RoboPufi grav, prietenii subțire, naratorul normal; nimic din ce se rostește nu conține emoji.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1180,height:820}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__spk=[]; const H={}; window.native={ call:(m,a)=>{ if(m==='speak'){ window.__spk.push(a); return new Promise(r=>setTimeout(()=>r(true),15)); } if(m==='voiceInfo') return Promise.resolve({name:'X',quality:'enhanced'}); if(m==='rec.list'||m==='store.get') return Promise.resolve(m==='rec.list'?[]:''); return Promise.resolve(true); }, on:(e,f)=>{ (H[e]=H[e]||[]).push(f); }, off:()=>{} }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(500);
await p.evaluate(()=>{ started=true; window.__switchLang('ro'); window.openRobo(); }); await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelector('.rb-story .rb-ctrl button')&&document.querySelector('.rb-story .rb-ctrl button').click()); await p.waitForTimeout(400);
await p.click('.rb-play',{force:true}); await p.waitForTimeout(500); await p.evaluate(()=>document.querySelector('.rb-story .rb-ctrl button')&&document.querySelector('.rb-story .rb-ctrl button').click()); await p.waitForTimeout(1500);
for(let i=0;i<3;i++){ await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].find(b=>b.textContent.trim()==='➡').click()); await p.waitForTimeout(100); }
await p.evaluate(()=>[...document.querySelectorAll('#rb-main button')].find(b=>/Start|▶/.test(b.textContent)).click()); await p.waitForTimeout(3500);
// alte lumi: matematica, punct cu punct
await p.evaluate(()=>{ window.openMath(); }); await p.waitForTimeout(800);
const sp=await p.evaluate(()=>window.__spk);
const emo=/[\p{Extended_Pictographic}]/u; const bad=sp.filter(a=>emo.test(a.text));
sp.slice(0,14).forEach(a=>console.log((a.pitch+'').padEnd(5),(a.pause?'P':'-'),a.text.slice(0,80)));
console.log('total',sp.length,'with emoji',bad.length, bad.slice(0,3).map(a=>a.text));
console.log('ERR',errs.join(' / ')); await b.close(); })();
