/* trambulina aruncă sus, steaua ascunsă apare la lovitura cu capul (+3), ieșirea din camera secretă a nivelului 4 merge */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=process.argv[2]||'/tmp/';const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ localStorage.setItem('pufi_tour1','1'); localStorage.setItem('pq_prog',JSON.stringify({un:12,best:{}})); window.__nativeSay=()=>Promise.resolve(true); });
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{ started=true; window.openPufi('ro'); }); await p.waitForTimeout(800); await p.screenshot({path:out+'pq-map.png'});
const TS=48;
/* trambulina, nivelul 9 */
await p.evaluate(()=>window.__pq.start(8)); await p.waitForTimeout(400);
const tr=await p.evaluate(async()=>{ const q=window.__pq, W=q.W; let tx=-1,ty=-1; for(let y=0;y<14&&tx<0;y++) for(let x=0;x<W.w;x++) if(W.g[y][x]==='T'){ tx=x; ty=y; break; }
  q.P.x=tx*48+9; q.P.y=(ty-3)*48; q.P.vy=0; let minVy=0; for(let k=0;k<40;k++){ await new Promise(r=>setTimeout(r,25)); minVy=Math.min(minVy,q.P.vy); } return minVy; });
/* steaua ascunsă */
const hs=await p.evaluate(async()=>{ const q=window.__pq, W=q.W; let hx=-1,hy=-1; for(let y=0;y<14&&hx<0;y++) for(let x=0;x<W.w;x++) if(W.g[y][x]==='h'){ hx=x; hy=y; break; }
  q.P.x=hx*48+9; q.P.y=12*48-40; q.P.vy=0; q.P.vx=0; await new Promise(r=>setTimeout(r,300)); const s0=+document.getElementById('pq-stars').textContent.replace(/\D/g,'')||0;
  q.press('j'); q.keys.j=true; await new Promise(r=>setTimeout(r,700)); q.keys.j=false; await new Promise(r=>setTimeout(r,300));
  return {tile:W.g[hy][hx], s0, s1:+document.getElementById('pq-stars').textContent.replace(/\D/g,'')||0}; });
await p.screenshot({path:out+'pq-hidden.png'});
/* camera secretă, nivelul 4: intră, mergi la țeava de ieșire și apasă jos */
await p.evaluate(()=>window.__pq.start(3)); await p.waitForTimeout(400);
const room=await p.evaluate(async()=>{ const q=window.__pq; const W=q.W; const px=Object.keys(W.pipes).find(x=>W.pipes[x].room); let top=0; for(let y=0;y<14;y++) if(W.g[y][px]==='['){ top=y; break; }
  q.P.x=+px*48+20; q.P.y=top*48-41; q.P.vy=0; await new Promise(r=>setTimeout(r,200)); q.press('d'); await new Promise(r=>setTimeout(r,1800)); const inRoom=q.W!==W;
  const R=q.W; const ex=Object.keys(R.pipes)[0]; let t2=0; for(let y=0;y<14;y++) if(R.g[y][ex]==='['){ t2=y; break; }
  q.keys.r=true; for(let k=0;k<200&&q.P.x<(+ex-1)*48;k++) await new Promise(r=>setTimeout(r,20)); q.keys.r=false; await new Promise(r=>setTimeout(r,150));
  q.P.x=+ex*48+20; q.P.y=t2*48-41; q.P.vy=0; await new Promise(r=>setTimeout(r,250)); q.press('d'); await new Promise(r=>setTimeout(r,1800));
  return {inRoom, out:q.W===W, above:[R.g[t2-1][ex],R.g[t2-1][+ex+1]].join('')}; });
console.log('trambulină vy minim:',Math.round(tr),'| stea ascunsă:',JSON.stringify(hs),'| cameră nivel 4:',JSON.stringify(room),'| errs',errs); await b.close(); })();
