const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [w,h,n,l] of [[390,844,'ph','ro'],[1180,820,'ipad','de']]){ const p=await b.newPage({viewport:{width:w,height:h}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(800); await p.evaluate(l=>window.__switchLang(l),l);
await p.evaluate(()=>{ document.querySelector('.hm-card[data-k="world"]').click(); }); await p.waitForTimeout(3000);
const st=()=>p.evaluate(()=>({vis:!document.getElementById('flagHelp').hidden,wrong:document.querySelectorAll('#flags .wrong').length,glow:document.querySelectorAll('#flags .flagGlow').length}));
console.log(n,'start',JSON.stringify(await st()));
for(let i=0;i<3;i++){ await p.evaluate(()=>{ window.__unlock&&0; document.body.classList.remove('waiting'); }); await p.waitForFunction(()=>!locked,null,{timeout:20000}); await p.click('#flagHelp',{force:true}); await p.waitForTimeout(400); console.log(n,'press',i+1,JSON.stringify(await st())); }
await p.screenshot({path:'/home/claude/work/shots/fh-'+n+'.png'});
await p.evaluate(()=>document.querySelector('#flags .flagGlow').click()); await p.waitForTimeout(1500);
console.log(n,'after win',JSON.stringify(await st()),errs); await p.close(); }
await b.close(); })();
