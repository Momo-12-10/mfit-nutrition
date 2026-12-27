// old workouts stay, however many there are
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(seed={},time)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());if(time)await p.clock.install({time:new Date(time)});
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de',...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const ls=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k),toast=p=>p.textContent('#m2Toast'),go=(p,...a)=>p.evaluate(a=>mfit194Navigate(...a),a);
try{
const J=JSON.stringify,D=n=>new Date(Date.UTC(2023,0,1+n)).toISOString().slice(0,10),W=J(Array.from({length:4500},(_,i)=>({id:i+1,exercise:'Kniebeugen',muscle:'Beine',date:D(Math.floor(i/5)),sets:1,reps:5+i%5,weight:60,unit:'Wdh.',sessionId:'s'+Math.floor(i/5),sessionTitle:'Beine',minutes:40})));
const p=await open({mfit_workout_logs:W,mfit_endurance_v210:J(Array.from({length:700},(_,i)=>({id:i+1,date:D(i),sport:'Laufen',min:30,km:5}))),mfit_body_measurements:J(Array.from({length:300},(_,i)=>({date:D(i*3),waist:90})))});
const count=async n=>{const l=await ls(p,'mfit_workout_logs');assert.deepEqual([l.length,l[0].id,await p.evaluate(()=>workoutLogs.length)],[n,1,n]);};
/* added later by hand */
await p.evaluate(()=>{workoutExercise.value='Bankdrücken';workoutSets.value=3;workoutReps.value=8;workoutWeight.value=60;addWorkout();});await count(4501);
/* a finished session */
await p.evaluate(()=>mfitSession.start('Test',[{name:'Bankdrücken',muscle:'Brust',sets:1,reps:'10'}]));await p.waitForSelector('[data-a=tick]');await p.fill('input[aria-label="Satz 1 Gewicht in kg"]','60');await p.fill('input[aria-label="Satz 1 Wdh."]','10');await p.locator('[data-a=tick]').first().click();
await p.locator('[data-a=finish]').first().click();await p.waitForFunction(()=>workoutLogs.length>4501||[...document.querySelectorAll('.m2-sheet button')].some(b=>/speichern|beenden/i.test(b.textContent)));
if(await p.evaluate(()=>workoutLogs.length)===4501)await p.locator('.m2-sheet button:visible',{hasText:/speichern|beenden/i}).first().click();await p.waitForFunction(()=>workoutLogs.length===4502);await count(4502);
await p.reload();await p.waitForFunction(()=>window.mfitUI&&document.querySelector('.m2-hello'));await count(4502);
/* measurements and backup */
await p.evaluate(()=>{mfitMeasureWaist.value=85;mfitSaveMeasurements();});assert.equal((await ls(p,'mfit_body_measurements')).length,301);
const back=await p.evaluate(()=>{const d=mfitCaptureLocalData();return JSON.parse(d.mfit_workout_logs).length;});assert.equal(back,4502);
/* a full phone: nothing is claimed, nothing is lost */
await p.evaluate(()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError')};workoutStatus.textContent='';workoutExercise.value='Voll';workoutSets.value=1;workoutReps.value=1;workoutWeight.value=1;addWorkout();});
assert.deepEqual(await p.evaluate(()=>[workoutStatus.textContent,workoutExercise.value,workoutLogs.length]),['','Voll',4502]);assert.match(await toast(p),/Speicher voll/);await p.evaluate(()=>{Storage.prototype.setItem=window.__set;});await count(4502);await p.context().close();
/* no file cuts workouts or endurance any more */
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.js')))for(const l of fs.readFileSync(path.join(root,f),'utf8').split('\n'))for(const k of ['mfit_workout_logs','mfit_endurance_v210'])if(l.includes(k)&&/setItem|storage\.set|write\(/.test(l))assert.ok(!/\.slice\(-\d{2,}\)/.test(l.slice(Math.max(0,l.indexOf(k)-400),l.indexOf(k)+400)),f+' '+k);
assert.deepEqual(errors,[]);console.log('history kept ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
