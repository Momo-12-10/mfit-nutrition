// no "missed" card when the goal of the week is already reached
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(seed={},time)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());if(time)await p.clock.install({time:new Date(time)});
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de',...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const ls=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k),toast=p=>p.textContent('#m2Toast'),go=(p,...a)=>p.evaluate(a=>mfit194Navigate(...a),a);
try{
const J=JSON.stringify,w=(days)=>J(days.map((d,i)=>({id:i+1,date:d,exercise:'Kniebeugen',muscle:'Beine',sets:3,reps:8,weight:60,unit:'Wdh.',sessionId:'s'+i,minutes:40}))),now='2027-02-13T12:00:00+01:00',old=['2027-02-01','2027-02-03'],card=p=>p.evaluate(()=>[mfitKeep.proposal()?.miss??null,document.querySelectorAll('[data-keep=shift]').length]);
/* Saturday, trained on Tuesday, Thursday and today: Monday and others of the plan are open */
const seed=(days,goal,more={})=>({mfit_workout_logs:w([...old,...days]),mfit_weekly_training_goal_v192:String(goal),...more});
let p=await open(seed(['2027-02-09'],4),now);await p.waitForSelector('[data-keep=shift]');const [miss]=await card(p);assert.ok(miss>=1);await p.context().close();
p=await open(seed(['2027-02-09','2027-02-11','2027-02-12'],3),now);assert.deepEqual(await card(p),[null,0]);await p.context().close();
/* one below the goal: the endurance session of today completes it */
p=await open(seed(['2027-02-09','2027-02-11'],3),now);await p.waitForSelector('[data-keep=shift]');await p.evaluate(()=>{localStorage.setItem('mfit_endurance_v210',JSON.stringify([{id:1,date:'2027-02-13',sport:'Laufen',min:30,km:5}]));mfitUI.refresh();});await p.waitForFunction(()=>!document.querySelector('[data-keep=shift]'));assert.deepEqual(await card(p),[null,0]);await p.context().close();
assert.deepEqual(errors,[]);console.log('missed card ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
