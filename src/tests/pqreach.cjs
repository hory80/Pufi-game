/* fiecare nivel se poate termina: căutare pe pătrățele cu săritura lui Pufi (simplă ~5, dublă ~8 în sus; ~9 în lateral), platforme mobile, arcuri și trambuline */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(600);
const r=await p.evaluate(()=>{ const GY=12,ROWS=14,TS=48; const SOL=new Set(['#','X','b','?','!','*','u','[',']','{','}','T']), ONE=new Set(['=','c']); const out=[];
  for(let i=0;i<window.__pq.NLV;i++){ const W=window.__pq.LV(i).main, g=W.g, w=W.w;
    const t=(x,y)=>(y<0||y>=ROWS||x<0||x>=w)?' ':g[y][x];
    const nodes=new Map(); const add=(x,r,boost)=>{ const k=x+','+r; const o=nodes.get(k); if(!o||boost>o.b) nodes.set(k,{x,r,b:boost||0}); };
    for(let x=0;x<w;x++) for(let r=1;r<ROWS;r++){ const c=t(x,r); if((SOL.has(c)||ONE.has(c))&&!SOL.has(t(x,r-1))) add(x,r,c==='T'?14:0); }
    W.ents.filter(e=>e.t==='spring').forEach(e=>{ const x=Math.floor((e.x+18)/TS); for(let r=1;r<ROWS;r++) if(nodes.has(x+','+r)){ nodes.get(x+','+r).b=13; } });
    W.movers.forEach(m=>{ const x0=Math.floor(m.x0/TS), r0=Math.round(m.y0/TS), n=Math.round(m.range/TS), wd=Math.round(m.w/TS);
      if(m.dx) for(let x=x0;x<=x0+n+wd-1;x++) add(x,r0,0); else for(let r=r0;r<=r0+n;r++) for(let x=x0;x<x0+wd;x++) add(x,r,0); });
    const start=[...nodes.values()].find(n=>n.x===2&&n.r===GY), goalX=Math.floor(W.goal.x/TS);
    const seen=new Set([start.x+','+start.r]), q=[start]; let ok=false, far=0;
    while(q.length){ const a=q.shift(); far=Math.max(far,a.x); if(a.x>=goalX){ ok=true; break; }
      const up=a.b||8, side=a.b?12:9;
      for(const n of nodes.values()){ const k=n.x+','+n.r; if(seen.has(k)) continue; const dx=Math.abs(n.x-a.x), dr=a.r-n.r;
        if(dr>up) continue; if(dx>side+Math.max(0,-dr)/2) continue;
        /* zid între cele două puncte, mai înalt decât săritura */
        let blocked=false; const s=Math.sign(n.x-a.x); for(let x=a.x+s;x!==n.x&&!blocked;x+=s){ let top=ROWS; for(let y=0;y<ROWS;y++) if(SOL.has(t(x,y))&&y>1){ top=y; break; } if(a.r-top>up) blocked=true; }
        if(blocked) continue; seen.add(k); q.push(n); } }
    out.push('nivel '+(i+1)+': '+(ok?'se poate termina':'BLOCAT la x='+far+' (steag la '+goalX+')')+' · stele ascunse: '+g.flat().filter(c=>c==='h').length); }
  return out.join('\n'); });
console.log(r); await b.close(); })();
