const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(); const errs=[];
for(const [w,h,n,l] of [[1180,820,'ipad','ro'],[390,844,'ph','fr']]){ const p=await b.newPage({viewport:{width:w,height:h}}); p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ window.__PUFI_TEST=1; window.__nativeSay=()=>new Promise(r=>setTimeout(()=>r(true),20)); });
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800); await p.evaluate(l=>window.__switchLang(l),l);
const open=async g=>{ await p.evaluate(g=>{ started=true; window.openChess(); document.getElementById('ch-g-'+g).click(); },g); await p.waitForTimeout(700); };
const click=async s=>{ await p.evaluate(s=>document.getElementById('ch-sq'+s).click(),s); await p.waitForTimeout(120); };
const lvl=g=>p.evaluate(g=>window.__chessT.state().lv[g]||1,g);
// Ce e atacat?
await open('seen'); let st=await p.evaluate(()=>{ const s=window.__chessT.state(); return {t:[...s.task.target],task:document.getElementById('ch-task').textContent}; });
await p.screenshot({path:'/home/claude/work/shots/chl-'+n+'-seen.png'}); for(const s of st.t) await click(s); await p.waitForTimeout(2500); console.log(n,'seen',st.task,'→ nivel',await lvl('seen'));
// Apără piesa
await open('defend'); await p.screenshot({path:'/home/claude/work/shots/chl-'+n+'-defend.png'}); const sol=await p.evaluate(()=>{ const T=window.__chessT, s=T.state(); return T.allLegal(s.Bd,'w').find(([f,t])=>!T.hangList(T.doMove(s.Bd,f,t)).length); });
await click(sol[0]); await click(sol[1]); await p.waitForTimeout(2500); console.log(n,'defend → nivel',await lvl('defend'));
// Mat cu regina
await open('rmate'); await p.screenshot({path:'/home/claude/work/shots/chl-'+n+'-rmate.png'}); const mm=await p.evaluate(()=>{ const T=window.__chessT; return T.mateIn1(T.state().Bd); });
await click(mm[0]); await click(mm[1]); await p.waitForTimeout(2500); console.log(n,'rmate → nivel',await lvl('rmate'));
// Piesa contra pionilor: mutări la întâmplare până se termină
await open('mini'); await p.screenshot({path:'/home/claude/work/shots/chl-'+n+'-mini.png'}); let res='?';
for(let i=0;i<40;i++){ const s=await p.evaluate(()=>window.__chessT.state()); if(s.busy){ await p.waitForTimeout(900); const s2=await p.evaluate(()=>window.__chessT.state()); if(s2.busy){ res=await p.evaluate(()=>document.getElementById('ch-msg').textContent); break; } continue; }
  const mv=await p.evaluate(()=>{ const T=window.__chessT, s=T.state(); const all=T.allLegal(s.Bd,'w'); const cap=all.find(([f,t])=>s.Bd[t]&&s.Bd[t].c==='b'); return cap||all[Math.floor(Math.random()*all.length)]; });
  if(!mv){ res='fără mutări'; break; } await click(mv[0]); await click(mv[1]); await p.waitForTimeout(900); }
console.log(n,'mini:',res);
await p.close(); }
console.log('errs',errs); await b.close(); })();
