// goals that MFit worked out follow a new weight, own goals stay
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(seed={},time)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());if(time)await p.clock.install({time:new Date(time)});
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de',...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const ls=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k),toast=p=>p.textContent('#m2Toast'),go=(p,...a)=>p.evaluate(a=>mfit194Navigate(...a),a);
const P={age:30,sex:'male',height:180,weight:80,goal:'maintain',activity:1.55,sessions:0,gym:0},J=JSON.stringify;
try{
const st=p=>p.evaluate(()=>({g:goals,s:JSON.parse(localStorage.mfit_goals),p:JSON.parse(localStorage.mfit_profile||'null')?.weight,f:[+goalKcal.value,+goalProtein.value,+weight.value]}));
const weigh=async(p,v)=>{await p.evaluate(()=>mfitUI.act('weight'));await p.fill('#m2Weight',String(v));await p.click('#m2Sheet [data-save]');};
const want=(p,w,goal='maintain')=>p.evaluate(([w,g,P])=>{const r=calcTargets(P.age,P.sex,P.height,w,P.activity,g,0,0);return {kcal:r.kcal,protein:r.protein};},[w,goal,P]);
/* worked out by MFit: follows, says so, and the page shows it */
let p=await open({mfit_profile:J(P),mfit_goals:J({kcal:2750,protein:160})});const old=await want(p,80);assert.deepEqual(old,{kcal:2750,protein:160});
await weigh(p,90);const neu=await want(p,90);assert.notDeepEqual(neu,old);let s=await st(p);assert.deepEqual([s.g,s.s,s.p,s.f],[neu,neu,90,[neu.kcal,neu.protein,90]]);assert.match(await toast(p),/Dein neues Tagesziel/);/* drawn in the next frame */await p.waitForFunction(k=>document.querySelector('.m2-energy').textContent.replace(/\D/g,'').includes(k),String(neu.kcal));
/* the button keeps the old goals, and they stay from then on */
await p.click('#m2Toast button');s=await st(p);assert.deepEqual([s.g,s.p],[old,90]);await weigh(p,95);s=await st(p);assert.deepEqual([s.g,s.p],[old,95]);assert.match(await toast(p),/eigenen Tagesziele bleiben/);await p.reload();await p.waitForSelector('.m2-hello');assert.deepEqual((await st(p)).g,old);await p.context().close();
/* set by hand: stays; only one of both by hand: the other follows */
p=await open({mfit_profile:J(P),mfit_goals:J({kcal:3000,protein:133})});await weigh(p,90);s=await st(p);assert.deepEqual([s.g,s.p],[{kcal:3000,protein:133},90]);await p.context().close();
p=await open({mfit_profile:J(P),mfit_goals:J({kcal:2750,protein:133})});await weigh(p,90);assert.deepEqual((await st(p)).g,{kcal:neu.kcal,protein:133});
/* undo gives everything back */
await p.evaluate(()=>{window.__u=mfitUI.setWeight(100);__u();});s=await st(p);assert.deepEqual([s.g,s.p],[{kcal:neu.kcal,protein:133},90]);assert.equal(await p.evaluate(()=>weightHistory.at(-1).weight),90);await p.context().close();
/* same weight: nothing new to say. No profile: only the weight. */
p=await open({mfit_profile:J(P),mfit_goals:J(old)});await weigh(p,80);assert.equal(await toast(p),'Gewicht gespeichert');await p.context().close();
p=await open({});const g0=(await p.evaluate(()=>goals));await weigh(p,80);assert.deepEqual([await p.evaluate(()=>goals),await ls(p,'mfit_profile'),await toast(p)],[g0,null,'Gewicht gespeichert']);
await p.evaluate(()=>{weightLogInput.value=81;saveWeightLog();});assert.deepEqual((await ls(p,'mfit_weight_history')).map(x=>x.weight),[81]);await p.context().close();
/* Lean Bulk and cut: their own rules, an own calorie goal of the cut stays, never below the floor */
for(const [lean,goal] of [[{on:1,c:0,k:100},'lean'],[{on:1,c:1,k:0},'fatloss'],[{on:1,c:1,e:2400,p:150},'fatloss']]){
 p=await open({mfit_profile:J({...P,goal}),mfit_lean_v288:J({...lean,at:'2026-12-01'}),mfit_weight_history:J([{date:'2026-11-30',weight:80}])});const a=await p.evaluate(()=>{const g=mfitLeanGoals(80);goals={...g};localStorage.mfit_goals=JSON.stringify(g);return g}),b1=await p.evaluate(()=>mfitLeanGoals(95));await weigh(p,95);s=await st(p);assert.deepEqual(s.g,b1,goal);if(!lean.e)assert.notDeepEqual(a,b1);await p.context().close();}
/* under 18: the need, never a minus */
p=await open({mfit_profile:J({...P,age:16,goal:'fatloss',weight:70}),mfit_goals:'{}'});await p.evaluate(()=>{const r=calcTargets(16,'male',180,70,1.55,'fatloss',0,0);goals={kcal:r.kcal,protein:r.protein};});await weigh(p,75);assert.equal((await st(p)).g.kcal,await p.evaluate(()=>calcTargets(16,'male',180,75,1.55,'fatloss',0,0).maintenance));await p.context().close();
/* every language */
for(const l of ['en','ru','es','fr','tr']){p=await open({mfit_language:l,mfit_profile:J(P),mfit_goals:J(old)});await p.waitForTimeout(500);await weigh(p,90);await p.waitForTimeout(300);const t=await toast(p);assert.ok(!/Gewicht|Tagesziel|Altes/.test(t)&&/160|180/.test(t),l+': '+t);await p.context().close();}
assert.deepEqual(errors,[]);console.log('weight goals ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
