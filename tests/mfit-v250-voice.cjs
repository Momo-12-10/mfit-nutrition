// v250: natural voice, music mode with short clips, locked-phone mode with one sound track
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
/* every language file holds the same phrases, whole frames, right lengths */
const ix={};for(const l of ['de','en','ru']){const b=fs.readFileSync(root+'/data/voice/'+l+'.bin'),n=Number(b.subarray(0,8));ix[l]=JSON.parse(b.subarray(8,8+n));const u=b.subarray(8+n);assert.equal(u.length%96,0);for(const k in ix[l]){const [a,f]=ix[l][k];assert.equal(u[a*96],255,l+' '+k);assert.ok(f>2&&(a+f)*96<=u.length&&f*.024<11,l+' '+k+' '+f);}}
assert.deepEqual(Object.keys(ix.en),Object.keys(ix.de));assert.deepEqual(Object.keys(ix.ru),Object.keys(ix.de));
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--autoplay-policy=no-user-gesture-required']});const errors=[];
try{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{localStorage.setItem('mfit_fold_v268','open');localStorage.setItem('mfit_setup_done','1');localStorage.setItem('mfit_seen_version','283');localStorage.setItem('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}));
 window.phone=[];const S={speak(u){phone.push(u.text)},cancel(){},resume(){},getVoices(){return []},addEventListener(){}};Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true});window.sess=[];Object.defineProperty(navigator,'audioSession',{value:{set type(v){sess.push(v)},get type(){return sess.at(-1)||'auto'}},configurable:true});});
await p.goto(url);await p.waitForFunction(()=>window.mfitVoice&&window.mfitUI);assert.equal(await p.evaluate(()=>mfitVoice.load()),true);
/* sentences are taken apart into known pieces */
const K=t=>p.evaluate(t=>mfitVoice.keys(t),t);
assert.deepEqual(await K('Pause, 90 Sekunden. Danach Klimmzüge, Satz 2, 62 Komma 5 Kilo, 8 Wiederholungen'),['pause','90 sekunden','danach','klimmzüge','satz 2','62 komma fünf kilo','8 wiederholungen']);
assert.deepEqual(await K('Los. Hansis Spezialübung, Satz 1'),['los','deine nächste übung','satz 1']);
assert.deepEqual(await K('Einlaufen. 5 Minuten ganz locker.'),['einlaufen','5 minuten','ganz locker']);
/* nothing in the guides is unknown */
assert.deepEqual(await p.evaluate(()=>mfitSession.library().filter(x=>mfitVoice.keys(x.name).includes('deine nächste übung')).map(x=>x.name)),[]);
/* music mode: plays on top of other music, the phone voice stays quiet */
await p.evaluate(()=>{mfitSession.tools.setOpt({voice:true});mfitVoice.unlock();mfitSession.tools.say('Noch zehn Sekunden.')});await p.waitForTimeout(500);
assert.deepEqual(await p.evaluate(()=>[mfitVoice.playing(),phone.length,sess.at(-1),mfitVoice.tracking()]),[true,0,'transient',false]);
/* phone voice as a choice */
await p.evaluate(()=>{mfitVoice.stop();mfitVoice.setCfg({v:'handy'});mfitSession.tools.say('Noch zehn Sekunden.')});await p.waitForTimeout(400);assert.deepEqual(await p.evaluate(()=>phone),['Noch zehn Sekunden.']);
/* the choice in the settings window */
await p.evaluate(()=>mfitVoice.sheet());await p.click('.m2-sheet [data-vmode=lock]');assert.deepEqual(await p.evaluate(()=>mfitVoice.cfg()),{mode:'lock',v:'neu'});if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'sheet.png'});await p.evaluate(()=>mfitUI.closeSheet());
/* locked phone: a guided routine is one track that follows the clock */
await p.evaluate(()=>{phone.length=0;mfitCircuit.guide('auf')});if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'guide.png'});await p.click('.m2-sheet [data-ok]');await p.waitForFunction(()=>mfitVoice.tracking()&&mfitVoice.playing());
const t=await p.evaluate(()=>{const s=JSON.parse(localStorage.mfit_circuit_v236);return [mfitVoice.pos(),document.querySelector('audio').duration,sess.at(-1),navigator.mediaSession.metadata?.title]});
assert.ok(t[0]<0&&t[0]>-9,t[0]);assert.ok(t[1]>200,t[1]);assert.equal(t[2],'playback');assert.equal(t[3],'Aufwärmen');
await p.waitForTimeout(1500);const d=await p.evaluate(()=>Math.abs(mfitVoice.pos()-(Date.now()-JSON.parse(localStorage.mfit_circuit_v236).at)/1000));assert.ok(d<.6,'clock and voice together '+d);/* the number on the screen follows, also after a short hang while the figure loads */await p.waitForFunction(()=>Math.abs(mfitVoice.pos()+Number(document.querySelector('.z-time').textContent))<1.3,null,{timeout:4000});
await p.click('[data-z=skip]');await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>mfitVoice.tracking()&&mfitVoice.pos()>=0&&mfitVoice.pos()<2));
await p.click('[data-z=pause]');await p.waitForTimeout(900);assert.deepEqual(await p.evaluate(()=>[mfitVoice.playing(),document.querySelector('[data-z=pause]').textContent]),[false,'Weiter']);
await p.click('[data-z=pause]');await p.waitForTimeout(900);assert.deepEqual(await p.evaluate(()=>[mfitVoice.playing(),document.querySelector('[data-z=pause]').textContent]),[true,'Pause']);
/* a phone call stops the sound: the routine waits too */
await p.evaluate(()=>document.querySelector('audio').pause());await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>document.querySelector('[data-z=pause]').textContent),'Weiter');
await p.evaluate(()=>{document.querySelector('[data-z=stop]').click()});await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>mfitVoice.tracking()),false);
/* locked phone: sets and rests */
await p.evaluate(()=>phone.length=0);await p.evaluate(()=>mfitSession.start('Test',[{name:'Klimmzüge',muscle:'Rücken',sets:2,reps:8},{name:'Dips',muscle:'Brust',sets:1,reps:8}]));await p.waitForFunction(()=>mfitVoice.tracking()&&mfitVoice.playing());
await p.click('.m2-session [data-a=tick]');await p.waitForTimeout(500);const r=await p.evaluate(()=>[mfitVoice.tracking(),document.querySelector('audio').duration,phone.join()]);assert.ok(r[0]&&r[1]>1500&&!r[2],r.join());
await p.evaluate(()=>document.querySelector('[data-a=rskip]').click());await p.waitForTimeout(300);assert.ok(await p.evaluate(()=>mfitVoice.playing()));
await p.evaluate(()=>document.querySelector('[data-a=discard]').click());await p.waitForTimeout(5000);assert.equal(await p.evaluate(()=>mfitVoice.tracking()),false);
/* running intervals and circuit in the other languages */
for(const l of ['en','ru']){await p.evaluate(l=>setMfitLanguage(l),l);await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>mfitVoice.load()),true);assert.deepEqual(await p.evaluate(()=>mfitVoice.keys('Sprint! Letzte Runde. 20 Sekunden.')),['sprint','letzte runde','20 sekunden']);}
await p.evaluate(()=>setMfitLanguage('de-AT'));await p.evaluate(()=>{mfitCircuit.setup('lauf')});await p.click('.m2-sheet [data-lgo]');await p.waitForFunction(()=>mfitVoice.tracking()&&mfitVoice.playing());assert.ok(await p.evaluate(()=>document.querySelector('audio').duration>900));
if(process.env.TRACK){const x=await p.evaluate(async()=>{const b=await (await fetch(document.querySelector('audio').src)).arrayBuffer();let s='';new Uint8Array(b).forEach(v=>s+=String.fromCharCode(v));return btoa(s)});fs.writeFileSync(process.env.TRACK,Buffer.from(x,'base64'));}
assert.deepEqual(errors,[]);console.log('v250 voice ok');}finally{await b.close();srv.close();}
})().catch(e=>{console.error(String(e.stack||e).slice(0,1800));process.exit(1)});
