/* fiecare cameră secretă (și fiecare țeavă de intrare) are deasupra țevii cel puțin 2 rânduri libere, ca Pufi să poată sta pe ea și să intre */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/src/tests/index.html');await p.waitForTimeout(600);
const r=await p.evaluate(()=>{ const out=[]; const SOL=new Set(['#','X','b','?','!','*','u','[',']','{','}','c','=']); const n=window.__pq.NLV||8;
  for(let i=0;i<n;i++){ const L=window.__pq.LV(i); const all=[['main',L.main],...Object.entries(L.rooms)];
    for(const [nm,W] of all){ for(const x of Object.keys(W.pipes)){ const X=+x; let top=-1; for(let y=0;y<14;y++){ if(W.g[y][X]==='['){ top=y; break; } }
        const bad=[1,2].some(d=>[X,X+1].some(c=>top-d<0||SOL.has(W.g[top-d][c])));
        if(bad) out.push('nivel '+(i+1)+' '+nm+': țeava la x='+X+' e acoperită ('+[1,2].map(d=>W.g[top-d].slice(X,X+2).join('')).join('/')+')'); } } }
  return out; });
console.log(r.length?r.join('\n'):'toate țevile sunt libere deasupra'); await b.close(); })();
