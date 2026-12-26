// Large backups: 9000 foods come back on the same phone, the safety copy is packed and can be restored, old unpacked copies still work, a full phone explains itself in every language
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const VERSION=/const VERSION='(\d+)'/.exec(fs.readFileSync(root+'/sw.js','utf8'))[1],KEY='__mfit_safety_backup_v1';
const day=i=>new Date(Date.UTC(2024,0,1)+Math.floor(i)*864e5).toISOString().slice(0,10),NAMES=['Haferflocken','Magerquark','Banane','Hähnchenbrust','Käsebrot 😀'];
const FOOD=JSON.stringify(Array.from({length:9000},(x,i)=>({id:1.7e12+i*7919,date:day(i/9),name:NAMES[i%5],brand:'Marke '+i%37,meal:['Frühstück','Mittagessen','Abendessen','Snack'][i%4],amount:20+i*37%400,unit:'g',kcal:i*91%800,protein:i*13%60,carbs:i*7%90,fat:i%30,fiber:i%11,sugar:i%23,salt:i%5/10,note:'Mit Wasser und etwas Zimt zubereitet'})));
const LOGS=JSON.stringify(Array.from({length:3900},(x,i)=>({id:i+1,date:day(i/4),exercise:['Bankdrücken','Kniebeugen','Rudern'][i%3],muscle:'Brust',sets:3,reps:8+i%5,weight:40+i%60,sessionId:'s'+i%900,sessionTitle:'Oberkörper'})));
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await c.route(u=>u.protocol==='https:',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await require('./lib/ask.cjs')(p);
const ready=()=>p.waitForFunction(()=>window.mfitStarted&&window.mfitTidy&&window.mfitTr);
const look=()=>p.evaluate(()=>[localStorage.mfit_entries,localStorage.mfit_workout_logs]);
const status=re=>p.waitForFunction(s=>new RegExp(s).test(document.getElementById('backupStatus').textContent),re.source,{timeout:30000}).then(()=>p.evaluate(()=>document.getElementById('backupStatus').textContent));
const same=(a,b)=>assert.deepEqual(a.map(x=>JSON.parse(x)),b.map(x=>JSON.parse(x)));
try{
await p.addInitScript(([v,f,l])=>{if(localStorage.getItem('t_seeded'))return;localStorage.setItem('t_seeded','1');localStorage.setItem('mfit_setup_done','1');localStorage.setItem('mfit_seen_version',v);localStorage.setItem('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}));localStorage.setItem('mfit_entries',f);localStorage.setItem('mfit_workout_logs',l);},[VERSION,FOOD,LOGS]);
await p.goto(url);await ready();const before=await look();assert.equal(JSON.parse(before[0]).length,9000);
/* 1. packing gives back exactly the same text, broken copies are refused */
assert.equal(await p.evaluate(()=>['','a','aaaaaaaaaaaa','abababababab','Käse 😀 Привет','plain'].concat(JSON.stringify(['\ud83d',localStorage.mfit_entries])).every(t=>mfitUnpack(mfitPack(t))===t)&&mfitUnpack('{"old":1}')==='{"old":1}'),true);
assert.match(await p.evaluate(()=>{try{mfitUnpack(mfitPack('abcdefghijkl').slice(0,-3))}catch(e){return e.message}}),/ungültig/);
/* 2. the file comes back on the same phone, where the copy did not fit twice before */
const file=await p.evaluate(async()=>{let t='';window.mfitSaveFile=async x=>{t=await x.text();return 'saved'};await downloadMfitBackup();return t});
await p.evaluate(()=>{const l=JSON.parse(localStorage.mfit_entries);l[0].name='Geändert';localStorage.mfit_entries=JSON.stringify(l)});const changed=await look();
let nav=p.waitForNavigation({timeout:60000});await p.setInputFiles('#mfitBackupFile',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(file)});await nav;await ready();same(await look(),before);
const n=await p.evaluate(k=>[localStorage[k].length,localStorage.mfit_entries.length+localStorage.mfit_workout_logs.length],KEY);assert.ok(n[0]<n[1]/4,'packed '+n);
/* 3. the packed safety copy brings the state before it back, and so does an old plain one */
nav=p.waitForNavigation({timeout:60000});await p.evaluate(()=>restoreMfitSafetyBackup());await nav;await ready();same(await look(),changed);
await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({app:'MFit Performance',formatVersion:1,savedAt:new Date().toISOString(),ownerId:null,data:{mfit_setup_done:'1',mfit_legal_acceptance_v1:localStorage.mfit_legal_acceptance_v1,mfit_entries:'[]',mfit_workout_logs:'[]'}})),KEY);
nav=p.waitForNavigation({timeout:60000});await p.evaluate(()=>restoreMfitSafetyBackup());await nav;await ready();assert.deepEqual(await look(),['[]','[]']);
/* 4. really no space: nothing is changed, and the reason is written in the language of the app */
/* small keys of 1 to 262144 characters, so filling the last gap is quick */
const fill=()=>p.evaluate(()=>{for(let s=262144;s>=1;){try{localStorage.setItem('t_fill'+Math.random(),'x'.repeat(s))}catch(e){s=Math.floor(s/2)}}});
const free=n=>p.evaluate(n=>{for(const k of Object.keys(localStorage).filter(k=>k.startsWith('t_fill')).sort((a,b)=>localStorage[b].length-localStorage[a].length)){if(n<=0)break;n-=localStorage[k].length;localStorage.removeItem(k)}},n);
await p.evaluate(k=>localStorage.removeItem(k),KEY);
const small=JSON.stringify({app:'MFit Performance',formatVersion:1,exportedAt:new Date().toISOString(),data:{mfit_entries:FOOD}}),give=()=>p.setInputFiles('#mfitBackupFile',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(small)});
const say={'de-AT':/zu wenig Speicher frei\. Deine Daten wurden nicht verändert\.$/,en:/isn't enough free storage on this device\. Your data wasn't changed\.$/,ru:/недостаточно свободной памяти\. Твои данные не изменены\.$/,es:/suficiente espacio libre en este dispositivo\. Tus datos no han cambiado\.$/,fr:/assez d’espace libre sur cet appareil\. Tes données n’ont pas été modifiées\.$/,tr:/yeterli boş alan yok\. Verilerin değiştirilmedi\.$/};
for(const l of Object.keys(say)){await free(1);await p.evaluate(l=>{document.getElementById('backupStatus').textContent='';setMfitLanguage(l)},l);await p.waitForFunction(l=>l==='de-AT'||window.mfitI18n?.[l],l);await fill();await give();const t=await status(say[l]);assert.doesNotMatch(t,/setItem|Storage'/);if(process.env.SHOT)console.log(t);}
assert.deepEqual(await look(),['[]','[]']);
/* every reason is translated completely, with one full stop */
const why=['Ungültiges Backup-Format','Das Backup enthält keine gültigen MFit-Daten','Ein Backup-Schlüssel ist zu lang','Das Backup ist größer als 4 MB und wurde aus Sicherheitsgründen nicht wiederhergestellt','Sicherheitsbackup konnte nicht überprüft werden. Deine bisherigen Daten wurden nicht verändert','Wiederherstellung abgebrochen. Deine vorherigen Daten wurden zurückgesichert. Ursache: Auf diesem Gerät ist zu wenig Speicher frei','Wiederherstellung abgebrochen. Deine vorherigen Daten wurden zurückgesichert. Ursache: Die wiederhergestellten Daten konnten nicht vollständig überprüft werden'];
for(const l of Object.keys(say).slice(1))for(const t of await p.evaluate(([l,w])=>w.map(x=>mfitTr('Backup konnte nicht wiederhergestellt werden: '+x+'.',l)),[l,why])){if(process.env.SHOT)console.log(t);assert.doesNotMatch(t,/wurde|konnte|Daten|Speicher|ungültig|zu lang|\.\.$/i,l+': '+t);}
/* 5. the copy fits, the backup does not: the old data is put back */
await free(1);await p.evaluate(()=>setMfitLanguage('de-AT'));await give();
await status(/abgebrochen\. Deine vorherigen Daten wurden zurückgesichert\. Ursache: Auf diesem Gerät ist zu wenig Speicher frei\.$/);assert.deepEqual(await look(),['[]','[]']);
assert.deepEqual([...new Set(errors)],[]);console.log('big backup ok, safety copy '+n[0]+' of '+n[1]+' characters');}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
