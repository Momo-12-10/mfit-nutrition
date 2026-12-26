// v292: nothing old is thrown away, a new day while the app is open, ingredient search, price estimate, sensible values
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(seed={},time)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await require('./lib/ask.cjs')(p);if(time)await p.clock.install({time:new Date(time)});
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de',...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const ls=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k),toast=p=>p.textContent('#m2Toast'),go=(p,...a)=>p.evaluate(a=>mfit194Navigate(...a),a);
try{
/* 1: 400 days of weight and check-ins stay */
const day=n=>new Date(Date.UTC(2025,0,1+n)).toISOString().slice(0,10),many=f=>JSON.stringify(Array.from({length:400},(_,i)=>f(day(i))));
let p=await open({mfit_weight_history:many(date=>({date,weight:80})),mfit_recovery_logs:many(date=>({date,sleep:8,soreness:3,energy:7}))});
await p.evaluate(()=>mfitUI.setWeight(81));assert.equal((await ls(p,'mfit_weight_history')).length,401);
await p.evaluate(()=>{document.getElementById('recoverySleep').value=8;saveRecovery();});assert.equal((await ls(p,'mfit_recovery_logs')).length,401);
await p.reload();await p.waitForSelector('.m2-hello');assert.equal(await p.evaluate(()=>weightHistory.length),401);await p.context().close();
/* 2: midnight with the app open: the first tap already counts for the new day */
const late='2026-12-26T23:58:00+01:00',next=p=>p.clock.setFixedTime(new Date('2026-12-27T00:05:00+01:00'));
p=await open({},late);await p.evaluate(()=>{addWater(500);addManualSteps(4000);});await p.waitForTimeout(200);await next(p);await p.click('[data-act=water]');await p.waitForTimeout(300);
assert.deepEqual(await p.evaluate(()=>[water,JSON.parse(localStorage.mfit_water_history)['2026-12-26'],stepCount]),[250,500,0]);assert.match(await p.textContent('.m2-hello'),/27\. Dezember/);await p.context().close();
p=await open({},late);await go(p,'nutrition','diary');await p.waitForTimeout(200);await next(p);await p.locator('.m2-addrow [data-meal]').click();await p.fill('#fSearch','banane');await p.waitForTimeout(300);await p.locator('[data-fadd]').first().click();assert.equal((await ls(p,'mfit_entries'))[0].date,'2026-12-27');await p.context().close();
/* somebody looks at an older day: that day stays */
p=await open({},late);await p.evaluate(()=>mfitUI.setDay('2026-12-24'));await next(p);await go(p,'nutrition','diary');await p.click('.mfit194-nav [data-main=nutrition]');await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>selectedDate),'2026-12-24');await p.context().close();
/* 3: ingredients with the letter n */
p=await open();await go(p,'nutrition','recipes');const ideas=q=>p.evaluate(q=>{document.getElementById('ingredients').value=q;suggestFromIngredients();return [...document.querySelectorAll('#ingredientIdeas .pantry-recipe')].filter(x=>x.querySelector('.pantry-ready')).map(x=>x.querySelector('b').textContent)},q);
for(const [q,want] of [['Bananen, Eier','Bananen-Pancakes'],['Nudeln, Thunfisch','Thunfisch-Pasta'],['Linsen; Tomaten','Linsen-Tomaten-Pfanne'],['Hähnchen\nReis','Hähnchen-Reis-Pfanne'],['Haferflocken','Haferflocken-Porridge'],['Kichererbsen','Kichererbsen-Curry'],['Couscous','Couscous-Gemüse-Bowl']])assert.ok((await ideas(q)).includes(want),q);
/* 4: the estimate counts the whole amount */
const eur=(name,qty)=>p.evaluate(([name,qty])=>{document.getElementById('store').value='Hofer';return Math.round(shopEstimatedPrice({name,qty})*100)/100},[name,qty]);
for(const [n,q,e] of [['Karotten','200 g',.3],['Karotten','200 g + 300 g',.75],['Skyr','2 Packungen',2.78],['Skyr','2 x 500 g',2.78],['Skyr','1',1.39],['Eier','3 Stück + 2 Stück',1.4],['Eier','10',2.79],['Vollkornbrot','2 Scheiben',.45],['Paprika','80 g',.5],['Avocado','1/2 Stück',.65],['Avocado','3/4 Stück',.97],['Avocado','1½ Stück',1.94],['Kidneybohnen','120 g',.45],['Thunfisch','2 Dosen',2.58],['Gewürze','nach Geschmack',1.49],['Milch','1 l',1.39]])assert.equal(await eur(n,q),e,n+' '+q);
/* 5: values that cannot be right are not saved */
await go(p,'nutrition','diary');const food=v=>p.evaluate(v=>{mfitUI.openManual('Snack');Object.entries({foodName:'Test',amount:100,kcal:200,protein:10,...v}).forEach(([k,x])=>document.getElementById(k).value=x);addFood();return data.length},v);
for(const bad of [{kcal:-500},{protein:-1},{kcal:99999},{amount:20000}]){assert.equal(await food(bad),0,JSON.stringify(bad));assert.match(await toast(p),/Nährwerte/);}assert.equal(await food({}),1);
const goal=(k,g)=>p.evaluate(([k,g])=>{document.getElementById('goalKcal').value=k;document.getElementById('goalProtein').value=g;saveGoals();return goals},[k,g]);
await go(p,'profile','details');assert.deepEqual(await goal(2500,140),{kcal:2500,protein:140});for(const [k,g] of [[1,140],[-5,140],[99999,140],['',140],[2500,900]])assert.deepEqual(await goal(k,g),{kcal:2500,protein:140});
const prof=(a,h,w)=>p.evaluate(([a,h,w])=>{age.value=a;height.value=h;weight.value=w;saveFitnessProfile();return JSON.parse(localStorage.mfit_profile||'null')?.age??null},[a,h,w]);
for(const x of [[200,180,70],[25,1.8,70],[25,180,700],[12,180,70]])assert.equal(await prof(...x),null,String(x));assert.match(await toast(p),/14 bis 100/);assert.equal(await prof(25,180,70),25);
/* the new texts exist in every language */
for(const l of ['en','ru','es','fr','tr']){const s=fs.readFileSync(root+'/mfit-i18n-'+l+'.js','utf8');for(const t of ['Bitte prüfe Menge und Nährwerte.','Bitte ein Tagesziel von 1200','Bitte ein Protein-Ziel von 40'])assert.ok(s.includes('"'+t),l+' '+t);}
assert.deepEqual(errors,[]);console.log('v292 ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
