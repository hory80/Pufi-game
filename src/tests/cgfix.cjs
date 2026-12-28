const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const errs=[];
const p=await b.newPage({viewport:{width:1180,height:820}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('cg_col','1'); localStorage.setItem('pufi_tour1','1'); window.__said=[]; window.__nativeSay=t=>{ window.__said.push(t); return new Promise(r=>setTimeout(()=>r(true),1500)); }; });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800);
const start=async k=>{ await p.evaluate(()=>{ started=true; window.__premium=true; window.openChessGame(); }); await p.waitForTimeout(400); await p.evaluate(k=>{ const n=document.getElementById('cg-new'); }); await p.evaluate(k=>document.querySelector(`.cg-opp[data-k="${k}"]`).click(),k); await p.waitForTimeout(1200); };
const tap=async s=>{ await p.evaluate(s=>document.getElementById('cg-sq'+s).click(),s); await p.waitForTimeout(120); };
const mv=async(f,t,w=2200)=>{ await tap(f); await tap(t); await p.waitForTimeout(w); };
const sq=s=>p.evaluate(s=>document.getElementById('cg-sq'+s).textContent.replace(/[a-h1-8]/g,''),s);
await start('two');
// rocadă mare blocată (calul pe b1): vocea explică
for(const [f,t] of [[51,35],[8,16],[58,37],[9,17],[59,51],[15,23]]) await mv(f,t);
await tap(60); await tap(56); await p.waitForTimeout(400); const why=await p.evaluate(()=>window.__said.slice(-1)[0]);
// după Cb1-c3 rocada se face atingând regele și apoi turnul
await mv(57,42); await mv(14,22); await tap(60); await tap(56); await p.waitForTimeout(500);
const castled={c1:await sq(58),d1:await sq(59),a1:await sq(56)};
// mutarea înapoi: 3 apăsări rapide cât vorbește vocea => un singur pas
await p.waitForTimeout(300); const before=await p.evaluate(()=>[...document.querySelectorAll('#cg-board .ch-pc')].map(x=>x.parentElement.id+x.textContent).join());
for(let i=0;i<3;i++){ await p.evaluate(()=>document.getElementById('cg-undo').click()); await p.waitForTimeout(150); }
await p.waitForTimeout(2500); const after=await p.evaluate(()=>({k:document.getElementById('cg-sq60').textContent.replace(/[a-h1-8]/g,''),r:document.getElementById('cg-sq56').textContent.replace(/[a-h1-8]/g,'')}));
// săgeata verde a sfatului nu mai apare
await p.evaluate(()=>document.getElementById('cg-tipB').click()); await p.waitForTimeout(500);
const arrows=await p.evaluate(()=>document.querySelectorAll('.cg-arrows line').length), tipSq=await p.evaluate(()=>document.querySelectorAll('.cg-tip').length);
console.log({why,castled,undoUnPas:after,sageti:arrows,patrateSfat:tipSq},'errs',errs); await b.close(); })();
