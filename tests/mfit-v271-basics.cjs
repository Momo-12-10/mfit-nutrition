// v271: replaces the old smoke test (it still expected the design of v196): the basic ways to save something work and survive a reload
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const VERSION=/const VERSION='(\d+)'/.exec(fs.readFileSync(root+'/sw.js','utf8'))[1];
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
try{const c=await b.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(v=>{localStorage.setItem('mfit_setup_done','1');localStorage.setItem('mfit_seen_version',v);localStorage.setItem('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}))},VERSION);
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitUI&&window.mfitTidy);await p.waitForTimeout(700);
/* show a card the way the search of the app does */
const show=async sel=>{await p.evaluate(s=>{const e=document.querySelector(s);window.mfitReveal?.(e);const h=e.closest('.mfit197-section')?.querySelector(':scope > h3 > .m2-sechead');if(h?.getAttribute('aria-expanded')==='false')h.click();const g=e.closest('.mfit193-merged-section')?.querySelector('.mfit193-merged-toggle');if(g?.getAttribute('aria-expanded')==='false')g.click()},sel);await p.waitForTimeout(250)};
const logs=()=>p.evaluate(()=>JSON.parse(localStorage.mfit_workout_logs||'[]').map(x=>x.exercise));
/* a single training entry */
await p.evaluate(()=>mfit194Navigate('training','workout'));await show('#workoutExercise');
await p.locator('#workoutExercise').fill('Testübung');await p.locator('#workoutTrackerCard button',{hasText:'Trainingseintrag speichern'}).click();await p.waitForFunction(()=>(localStorage.mfit_workout_logs||'').includes('Testübung'));
/* a run from a GPX file */
const gpx='<?xml version="1.0"?><gpx version="1.1" creator="t" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg><trkpt lat="48.200000" lon="16.300000"><time>2026-01-01T10:00:00Z</time></trkpt><trkpt lat="48.208993" lon="16.300000"><time>2026-01-01T10:05:00Z</time></trkpt></trkseg></trk></gpx>';
await p.locator('#mfit181GpxFile').setInputFiles({name:'t.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(gpx)});await p.waitForFunction(()=>document.querySelector('#mfit181GpxStatus').textContent.includes('gespeichert'));assert.match(await p.locator('#mfit181GpxHistory').textContent(),/1[.,]00 km/);
/* water, and everything is still there after a reload */
await p.evaluate(()=>{water+=250;save()});const w=await p.evaluate(()=>localStorage.mfit_water);
await p.reload();await p.waitForFunction(()=>window.mfitUI&&window.mfitTidy);assert.deepEqual(await logs(),['Testübung']);assert.equal(await p.evaluate(()=>localStorage.mfit_water),w);assert.match(await p.locator('#mfit181GpxHistory').textContent(),/1[.,]00 km/);
assert.deepEqual(errors,[]);console.log('v271 basics ok');}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
