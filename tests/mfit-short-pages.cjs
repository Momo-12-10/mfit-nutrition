// short pages: compact exercise list, plan with small pictures, five tabs under progress
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),errors=[];
const open=async(lang='de',w=390,seed={})=>{const c=await b.newContext({viewport:{width:w,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:lang,...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&window.mfitTidy&&document.querySelector('.m2-hello'));await p.waitForTimeout(500);return p;};
const go=(p,...a)=>p.evaluate(a=>mfit194Navigate(...a),a),until=(p,f,a)=>p.waitForFunction(f,a,{timeout:8000});
const names=p=>p.evaluate(()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row')].filter(x=>x.offsetParent).map(x=>x.querySelector('b').textContent));
const screens=p=>p.evaluate(()=>document.querySelector('main').scrollHeight/844);
const wide=async(p,n)=>assert.ok(await p.evaluate(()=>{const m=document.querySelector('main');return m.scrollWidth<=m.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth}),n+' too wide');
try{
let p=await open();
/* exercises: search on the first screen, ten rows, the rest behind one button */
await go(p,'training','exercises');await until(p,()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row')].filter(x=>x.offsetParent).length===10);
assert.ok((await p.locator('#mfitExerciseSearch').boundingBox()).y<400,'search is on the first screen');assert.ok((await p.locator('.ex-row').first().boundingBox()).y<700,'the first exercise too');assert.ok(await screens(p)<2.2,'exercises '+await screens(p));await wide(p,'exercises');
await p.getByRole('button',{name:'Mehr Übungen'}).click();await until(p,()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row')].filter(x=>x.offsetParent).length>10);
/* a search finds exercises of every muscle group, not only of the chosen one */
await p.fill('#mfitExerciseSearch','bankdr');await until(p,()=>document.querySelectorAll('#mfitExerciseCatalog .ex-row').length<6);assert.ok((await names(p)).includes('Bankdrücken'));assert.ok(!await p.isVisible('#mfitAnatomyGroups'));
await p.fill('#mfitExerciseSearch','xyzxyz');await until(p,()=>/Keine passenden/.test(document.getElementById('mfitExerciseCatalog').textContent));await p.fill('#mfitExerciseSearch','');await until(p,()=>document.getElementById('mfitAnatomyGroups').offsetParent);
await p.locator('.anatomy-filter-chip',{hasText:'Brust'}).click();await until(p,()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row b')].some(x=>x.textContent==='Bankdrücken'));
assert.ok(!await p.isVisible('.ex-map img'));await p.click('.ex-map summary');await until(p,()=>document.querySelector('.ex-map img')?.offsetParent);
/* one tap: 3D, text and all actions */
const row=()=>p.locator('#mfitExerciseCatalog .ex-row',{has:p.locator('b',{hasText:/^Bankdrücken$/})}).click();
await row();await p.waitForSelector('#m2Sheet .m3-stage');assert.deepEqual(await p.locator('#m2Sheet .m2-block').allTextContents(),['Training mit dieser Übung starten','Im Workout tracken','Zum Wochenplan hinzufügen']);
await p.click('#m2Sheet [data-also="1"]');await until(p,()=>/7-Tage-Plan/.test(document.getElementById('m2Toast')?.textContent||''));
await p.evaluate(()=>mfitBuildTrainingPlan());await row();await p.waitForSelector('#m2Sheet [data-also]');await p.click('#m2Sheet [data-also="1"]');await until(p,()=>mfitCurrentTrainingPlan.plan.find(d=>!d.rest).exercises.at(-1).name==='Bankdrücken'&&/Wochenplan/.test(document.getElementById('m2Toast').textContent));
await row();await p.waitForSelector('#m2Sheet [data-also]');await p.click('#m2Sheet [data-also="0"]');await until(p,()=>document.body.dataset.sub==='workout'&&document.getElementById('workoutExercise').value==='Bankdrücken');
/* calisthenics plan */
await go(p,'training','plan');await p.click('[data-plan=cali]');await p.click('.mfit-cal-day[data-day=wed]');await until(p,()=>document.querySelectorAll('.mfit-cal-line').length===7);await wide(p,'plan');assert.ok(await screens(p)<2.8,'plan '+await screens(p));
await p.locator('.mfit-cal-done').first().click();await until(p,()=>document.querySelector('.mfit-cal-done').getAttribute('aria-pressed')==='true');
assert.ok(!await p.isVisible('#mfitCalCoreLevel'));await p.click('[data-calopen=core] summary');await p.selectOption('#mfitCalCoreLevel','3');await p.click('.mfit-cal-day[data-day=mon]');await until(p,()=>document.querySelector('.mfit-cal-day[data-day=mon]').getAttribute('aria-pressed')==='true');assert.ok(await p.isVisible('#mfitCalCoreLevel'),'an open text stays open');assert.equal(await p.inputValue('#mfitCalCoreLevel'),'3');
const ex=await p.locator('.mfit-cal-line b').first().textContent();await p.locator('.mfit-cal-line .ex-row').first().click();await p.waitForSelector('#m2Sheet .m3-note');assert.ok((await p.textContent('#m2Sheet .m3-note')).length>20);await p.click('#m2Sheet [data-also="0"]');await until(p,ex=>document.getElementById('workoutExercise').value===ex,ex);
/* progress: five tabs that fit, two of them with a switch; old jumps still work */
await p.click('.mfit194-nav [data-main=progress]');await until(p,()=>document.body.dataset.sub==='reports');assert.deepEqual(await p.locator('.mfit194-subnav button').allTextContents(),['Berichte','Freunde','Leistung','Körper','Ziele']);assert.ok(await p.evaluate(()=>{const s=document.querySelector('.mfit194-subnav');return s.scrollWidth<=s.clientWidth+1}),'all tabs fit');assert.ok(!await p.isVisible('.mfit194-twin'));
for(const [s,tab,twin] of [['strength','Leistung','Kraft'],['endurance','Leistung','Ausdauer'],['body','Körper','Körper'],['recovery','Körper','Erholung']]){await go(p,'progress',s);await until(p,s=>document.getElementById('mfit197-progress-'+s)?.offsetParent,s);assert.equal(await p.locator('.mfit194-subnav button.active').textContent(),tab);assert.equal(await p.locator('.mfit194-twin [aria-pressed=true]').textContent(),twin);}
await p.click('.mfit194-twin [data-twin=body]');await until(p,()=>document.getElementById('mfit197-progress-body').offsetParent);
await go(p,'progress','goals');await until(p,()=>document.querySelector('.mfit194-twin').hidden);await go(p,'today','');assert.ok(!await p.isVisible('.mfit194-twin'));await p.context().close();
/* narrow phone with large text, and other languages */
p=await open('de',320,{mfit_large_text:'1'});await go(p,'training','exercises');await p.waitForSelector('.ex-row');await wide(p,'320 exercises');await go(p,'training','plan');await p.click('[data-plan=cali]');await p.waitForTimeout(300);await wide(p,'320 plan');await go(p,'progress','recovery');await p.waitForTimeout(300);await wide(p,'320 progress');await p.context().close();
for(const l of ['en','ru','es','fr','tr']){p=await open(l);await go(p,'progress','endurance');await until(p,()=>!/Leistung|Ausdauer|Kraft|Berichte/.test(document.querySelector('.mfit194-subnav').textContent+document.querySelector('.mfit194-twin').textContent));await go(p,'training','exercises');await until(p,()=>!/Mehr Übungen|Muskelkarte|Alle Unter/.test(document.getElementById('mfit197-training-exercises').innerText));await p.context().close();}
assert.deepEqual(errors,[]);console.log('short pages ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
