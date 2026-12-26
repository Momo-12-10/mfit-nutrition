// questions and hints in the look of the app, never the grey browser window
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
/* no file may call the browser windows again */
for(const f of [...fs.readdirSync(root).filter(f=>f.endsWith('.js')&&!f.startsWith('mfit-i18n')&&f!=='i18n.js'&&f!=='sw.js'),'index.html'])assert.ok(!/(^|[^\w.$-])(window\.)?(alert|confirm|prompt)\(/m.test(fs.readFileSync(root+'/'+f,'utf8')),f+' uses a browser window');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(lang='de',o={},seed={})=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna',...o});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>{errors.push('browser window: '+d.message());d.dismiss()});
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:lang,...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const go=async(p,...a)=>{await p.evaluate(a=>mfit194Navigate(...a),a);await p.waitForTimeout(300)},toast=p=>p.textContent('#m2Toast');
const ask=(p,...a)=>p.evaluate(a=>{window.__r='open';mfitAsk(...a).then(v=>window.__r=v)},a),res=p=>p.evaluate(()=>window.__r);
try{
let p=await open();
/* yes, no, Escape, tap beside it, typed text */
await ask(p,'Gruppe wirklich verlassen? Deine Trainings bleiben in deiner App.','Verlassen',{danger:true});
assert.equal(await p.textContent('#mfitAsk h2'),'Gruppe wirklich verlassen?');assert.equal(await p.textContent('#mfitAsk p'),'Deine Trainings bleiben in deiner App.');assert.deepEqual(await p.locator('#mfitAsk button').allTextContents(),['Verlassen','Abbrechen']);
assert.ok(await p.evaluate(()=>document.activeElement.matches('#mfitAsk [data-no]')),'a dangerous question starts on No');
for(const h of await p.locator('#mfitAsk button').evaluateAll(x=>x.map(b=>b.getBoundingClientRect().height)))assert.ok(h>=48);
await p.click('#mfitAsk [data-no]');assert.equal(await res(p),false);assert.equal(await p.locator('#mfitAsk').count(),0);
await ask(p,'Diesen Eintrag löschen?','Löschen');await p.click('#mfitAsk [data-yes]');assert.equal(await res(p),true);
await p.evaluate(()=>mfitUI.sheet('Test','<p>Bleibt offen</p>'));await ask(p,'Diesen Eintrag löschen?','Löschen');await p.keyboard.press('Escape');await p.waitForTimeout(50);assert.equal(await res(p),false);assert.equal(await p.locator('#m2Sheet').count(),1,'the sheet below stays');
await ask(p,'Diesen Eintrag löschen?','Löschen');await p.mouse.click(195,60);await p.waitForTimeout(50);assert.equal(await res(p),false);assert.equal(await p.locator('#m2Sheet').count(),1);await p.evaluate(()=>mfitUI.closeSheet());
await ask(p,'Zur Bestätigung gib exakt LÖSCHEN ein.','Konto löschen',{input:true,danger:true});await p.fill('#mfitAsk input','LÖSCHEN');await p.click('#mfitAsk [data-yes]');assert.equal(await res(p),'LÖSCHEN');
await ask(p,'Zur Bestätigung gib exakt LÖSCHEN ein.','Konto löschen',{input:true});await p.click('#mfitAsk [data-no]');assert.equal(await res(p),null);
/* text is text, never HTML */
await ask(p,'<img src=x onerror=alert(1)> entfernen?','Entfernen');assert.equal(await p.locator('#mfitAsk img').count(),0);await p.click('#mfitAsk [data-no]');
/* real places: training */
await go(p,'training','workout');await p.getByRole('button',{name:/Freies Training starten/}).click();await p.waitForTimeout(400);await p.locator('.m2-sheet .m2-picklist button').first().click();await p.waitForTimeout(300);
const discard=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()==='Training verwerfen').pop().click());
await discard();assert.deepEqual(await p.locator('#mfitAsk button').allTextContents(),['Verwerfen','Weiter trainieren']);await p.click('#mfitAsk [data-no]');await p.waitForTimeout(100);assert.equal(await p.locator('.m2-session.on').count(),1);
await discard();await p.click('#mfitAsk [data-yes]');await p.waitForTimeout(200);assert.equal(await p.locator('.m2-session.on').count(),0);assert.equal(await toast(p),'Training verworfen');
/* hints are a toast */
await go(p,'nutrition','shopping');await p.getByRole('button',{name:/Eigenes Produkt hinzu/}).click();assert.equal(await toast(p),'Bitte einen Produktnamen eingeben.');
/* deleting: No keeps everything, Yes deletes */
await p.evaluate(()=>{workoutLogs=[{id:7,exercise:'Klimmzug',muscle:'Rücken',date:mfitDateKey(),sets:3,reps:8,weight:0}];storage.set('mfit_workout_logs',JSON.stringify(workoutLogs));removeWorkout(7)});await p.click('#mfitAsk [data-no]');await p.waitForTimeout(50);assert.equal(await p.evaluate(()=>workoutLogs.length),1);
await p.evaluate(()=>{removeWorkout(7)});await p.click('#mfitAsk [data-yes]');await p.waitForTimeout(50);assert.equal(await p.evaluate(()=>JSON.parse(localStorage.mfit_workout_logs).length),0);
await p.evaluate(()=>{localStorage.mfit_marke='da';clearMfitLocalData()});await p.click('#mfitAsk [data-no]');await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>localStorage.mfit_marke),'da');
await p.context().close();
/* narrow phone with large text: nothing is cut off, every language has its own words */
for(const l of ['de','en','ru','es','fr','tr']){const p=await open(l,{viewport:{width:320,height:568}},{mfit_large_text:'1'});await ask(p,'Neues Passwort und neuen Rettungscode festlegen? MFit macht dabei gleich eine neue Sicherung von diesem Handy. Das alte Passwort und der alte Code gelten dann nicht mehr.','Neu festlegen');await p.waitForTimeout(150);
 const r=await p.evaluate(()=>{const b=document.querySelector('#mfitAsk>div'),r=b.getBoundingClientRect();return {over:b.scrollWidth-b.clientWidth,top:r.top,bottom:r.bottom,h:innerHeight,t:b.innerText}});assert.ok(r.over<=0&&r.top>=0&&Math.abs(r.bottom-r.h)<1,l+JSON.stringify(r));if(l!=='de')assert.ok(!/Abbrechen|Neu festlegen|Passwort/.test(r.t),l+r.t);await p.context().close();}
assert.deepEqual(errors,[]);console.log('ask ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
