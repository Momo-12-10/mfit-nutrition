// accent colour in every season look, and the raised edge only on real main buttons
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(time,seed={})=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.clock.setFixedTime(new Date(time));
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de',...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const state=p=>p.evaluate(()=>{const v=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim(),s=document.querySelector('.theme-swatch.selected'),f=document.querySelector('.theme-swatch');return {accent:v('--accent'),text:v('--accent-text'),name:document.getElementById('themeColorName').textContent,aria:s.getAttribute('aria-label'),first:getComputedStyle(f).getPropertyValue('--swatch').trim()}});
const pick=(p,c)=>p.evaluate(c=>document.querySelector('.theme-swatch[data-color="'+c+'"]').click(),c);
const own={Blau:'#4db8ff',Orange:'#ff8a3d',Koralle:'#ff6b8b',Silber:'#e9edf0'},light={Blau:'#0b69a8',Orange:'#a84a00',Koralle:'#b62849',Silber:'#3d474b'};
try{
for(const [t,season] of [['2026-12-26T10:00:00','#ffc94a'],['2027-01-20T10:00:00','#7fd6ff'],['2027-04-10T10:00:00','#ff9cc8'],['2027-07-10T10:00:00','#ffd23f'],['2027-10-10T10:00:00','#ff9d42']]){
 const p=await open(t);let s=await state(p);assert.equal(s.accent,season,t);assert.equal(s.name,'Passend zur Jahreszeit');assert.equal(s.aria,s.name);assert.equal(s.first,season);
 for(const n in own){await pick(p,own[n]);s=await state(p);assert.equal(s.accent,own[n],t+n);assert.equal(s.text,own[n]);assert.equal(s.name,'Farbe '+n);}
 /* kept after a restart, light look has its own readable text colour */
 await p.reload();await p.waitForSelector('.m2-hello');assert.equal((await state(p)).accent,own.Silber);
 await p.evaluate(()=>mfitSetThemeMode('light'));for(const n in own){await pick(p,own[n]);assert.equal((await state(p)).text,light[n],t+n+' light');}
 /* and back to the season */
 await pick(p,'#a8ee3c');assert.equal((await state(p)).accent,season);
 await p.evaluate(()=>{const s=document.getElementById('mfitSeasonMode');s.value='off';s.dispatchEvent(new Event('change'))});await p.waitForTimeout(100);s=await state(p);assert.equal(s.accent,'#a8ee3c');assert.equal(s.name,'Farbe Lime');assert.equal(s.first,'#a8ee3c');await p.context().close();
}
/* the name is translated */
for(const [l,w] of [['en','Matches the season'],['ru','По времени года'],['es','Según la estación'],['fr','Selon la saison'],['tr','Mevsime uygun']]){const p=await open('2026-12-26T10:00:00',{mfit_language:l});await p.waitForFunction(w=>document.getElementById('themeColorName').textContent===w&&document.querySelector('.theme-swatch').getAttribute('aria-label')===w,w,{timeout:8000});await p.context().close();}
/* edge */
const p=await open('2026-12-26T10:00:00'),edges=()=>p.evaluate(()=>[...document.querySelectorAll('main button')].filter(x=>x.offsetParent&&/0px 4px 0px 0px$/.test(getComputedStyle(x).boxShadow)).map(x=>x.textContent.trim())),go=async(...a)=>{await p.evaluate(a=>mfit194Navigate(...a),a);await p.waitForTimeout(500)};
const NO='.favorite-button,.shop-product,.anatomy-filter-chip,.anatomy-sub-chip,.smallbtn,[data-history-mode]';
await go('nutrition','recipes');assert.deepEqual(await edges(),['Rezept als Text einfügen','Ideen aus meinen Zutaten']);
/* a tapped heart is drawn again and stays flat */
await p.locator('.favorite-button').first().click();await p.waitForTimeout(400);assert.deepEqual(await edges(),['Rezept als Text einfügen','Ideen aus meinen Zutaten']);
await go('nutrition','shopping');assert.deepEqual(await edges(),['Meine Woche erstellen']);
await p.fill('#shopSearch','reis');await p.waitForTimeout(400);assert.deepEqual(await edges(),['Meine Woche erstellen']);
await go('training','exercises');assert.deepEqual(await edges(),[]);await p.locator('.anatomy-filter-chip').nth(1).click();await p.waitForTimeout(500);assert.deepEqual(await edges(),[]);
await go('progress','recovery');assert.ok((await edges()).includes('Erholung speichern'));await go('profile','details');assert.ok((await edges()).includes('Speichern und Ziele berechnen'));await go('profile','account');assert.ok((await edges()).includes('Anmelden'));
assert.equal(await p.evaluate(NO=>[...document.querySelectorAll('.mfit195-primary-action')].filter(x=>x.matches(NO)).length,NO),0);
assert.deepEqual(errors,[]);console.log('accent and edge ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
