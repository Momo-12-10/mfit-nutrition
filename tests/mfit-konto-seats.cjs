// A seat in a friends group belongs to one person: leaving and coming back works, a stranger in the seat of a friend gets nothing.
// Normally against a stand-in server. With PGSEATS=<psql arguments> against a local copy of the real database functions (never the real database).
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert'),{execFileSync}=require('child_process');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const PG=process.env.PGSEATS,SHOT=process.env.SHOT,M=new Map(),GONE=new Map(),B=new Map(),put=[];
function sql(q){return execFileSync('psql',[...PG.split(' '),'-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();}
function rpc(fn,o){
 if(fn==='mfit_box_put'&&o.p_body)put.push(o);
 if(PG){try{const v=Object.entries(o).map(([k,x])=>k+'=>'+(x===null?'null':'$q$'+(typeof x==='object'?JSON.stringify(x):x)+'$q$'+(k==='p_data'?'::jsonb':''))).join(',');return JSON.parse(sql('set role anon; select to_jsonb(public.'+fn+'('+v+'))').split('\n').at(-1));}catch(e){throw Error((String(e.stderr).match(/mfit_\w+/)||['x'])[0]);}}
 const k=o.p_code+o.p_member,row=M.get(k);
 if(fn==='mfit_circle_sync'){if(row?row.s!==o.p_secret:GONE.has(k)&&GONE.get(k)!==o.p_secret)throw Error('mfit_denied');GONE.delete(k);M.set(k,{c:o.p_code,id:o.p_member,s:o.p_secret,data:o.p_data});return [...M.values()].filter(x=>x.c===o.p_code).map(x=>({id:x.id,data:x.data}));}
 if(fn==='mfit_circle_leave'){if(row?.s!==o.p_secret)return false;M.delete(k);GONE.set(k,o.p_secret);for(const [i,x] of B)if(x.c===o.p_code&&(x.from===o.p_member||x.to===o.p_member))B.delete(i);return true;}
 if(row?.s!==o.p_secret)throw Error('mfit_denied');
 if(fn==='mfit_box_get')return [...B.values()].filter(x=>x.c===o.p_code&&x.to===o.p_member).map(({from,kind,body})=>({from,kind,body}));
 const b=[k,o.p_to,o.p_kind].join();if(o.p_body===null)B.delete(b);else{if(!M.has(o.p_code+o.p_to))throw Error('mfit_gone');B.set(b,{c:o.p_code,from:o.p_member,to:o.p_to,kind:o.p_kind,body:o.p_body});}return true;
}
/* open a letter from Ben to Anna with somebody's private key: the text, or null */
const SU=globalThis.crypto.subtle,un=x=>Buffer.from(x,'base64url');
async function opens(body,own,theirs){const A={name:'ECDH',namedCurve:'P-256'},p=body.split('.'),k=await SU.importKey('jwk',own.k,A,false,['deriveBits']),t=await SU.importKey('raw',un(theirs),A,false,[]),h=await SU.importKey('raw',await SU.deriveBits({name:'ECDH',public:t},k,256),'HKDF',false,['deriveKey']),key=await SU.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(16),info:new TextEncoder().encode('mfit-trainer-1|benbenbe|annaanna')},h,{name:'AES-GCM',length:256},false,['decrypt']);try{return new TextDecoder().decode(await SU.decrypt({name:'AES-GCM',iv:un(p[1])},key,un(p[2])));}catch(e){return null}}
/* an old server without the lock: the friend's phone has to notice it alone */
const free=k=>PG?sql('delete from public.mfit_circle_gone'):GONE.clear();
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[],url='http://127.0.0.1:'+srv.address().port+'/',C='ABCDEFGHJKLMNPQR',sec=c=>c.repeat(40);
const G=(n,id,s)=>({mfit_friend_name_v231:n,mfit_friend_id_v231:id,...(s?{mfit_circle_v259:JSON.stringify({code:C,secret:sec(s),on:'2026-01-01',show:true})}:{})});
const phone=async(seed={},L='de',W=390)=>{const c=await b.newContext({viewport:{width:W,height:W<350?640:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
await c.route('https://**/*',r=>{const u=r.request().url(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(!/rpc\/mfit_/.test(u))return r.abort();if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:h});try{return r.fulfill({status:200,headers:h,contentType:'application/json',body:JSON.stringify(rpc(u.split('/').at(-1),r.request().postDataJSON()))});}catch(e){return r.fulfill({status:400,headers:h,contentType:'application/json',body:JSON.stringify({message:e.message})});}});
const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await require('./lib/ask.cjs')(p);await p.addInitScript(([seed,L])=>{if(localStorage.t)return;localStorage.t='1';Object.entries({mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:'9999',mfit_language:L,...seed}).forEach(([k,v])=>localStorage.setItem(k,v));},[seed,L]);
await p.goto(url);await p.waitForFunction(()=>window.mfitTrainer?.key()&&window.mfitCircle&&!document.getElementById('m2Splash'));return p;};
const sync=async p=>{await p.waitForTimeout(150);const s=await p.evaluate(()=>mfitCircle.sync(true));await p.waitForTimeout(PG?900:500);return s;},friends=async p=>{await p.evaluate(()=>{mfitUI.closeSheet();mfitUI.refresh();mfit194Navigate('progress','friends');});await p.waitForSelector('#mfitFriendsPage .tn-card');},store=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),train=(p,id)=>p.evaluate(id=>{workoutLogs.push({id,date:mfitUI.todayKey(),sessionId:'s'+id,sessionTitle:'Tag A',exercise:'Liegestütze',muscle:'Brust',sets:3,reps:10,minutes:25});},id);
const PLAN={i:'planplan',n:'Testplan',m:'',w:[{t:'Tag A',d:-1,x:[['Liegestütze','Brust',3,'10',0,60]]}]};
try{
if(PG)sql('delete from public.mfit_circle; delete from public.mfit_circle_gone');
/* trainer Anna sends a plan, Ben accepts and shares */
const A=await phone(G('Anna','annaanna','a')),N=await phone(G('Ben','benbenbe','b'));await sync(A);await sync(N);await sync(A);assert.equal(await A.evaluate(async P=>{mfitTrainer.build('benbenbe',P);const q=s=>document.querySelector('#m2Sheet '+s);q('[data-next]').click();q('[data-send]').click();await new Promise(r=>setTimeout(r,2500));return Object.keys(JSON.parse(localStorage.mfit_trainer_v270).out).join();},PLAN),'benbenbe');
await sync(N);await N.evaluate(()=>{const g=JSON.parse(localStorage.mfit_trainer_v270),q=g.in.annaanna;Object.assign(q,{st:1,sh:1,from:mfitUI.todayKey()});localStorage.mfit_trainer_v270=JSON.stringify(g);});assert.ok((await store(N,'mfit_trainer_v270')).key.annaanna);
await train(N,1);await sync(N);await sync(A);await sync(A);assert.equal((await store(A,'mfit_trainer_v270')).out.benbenbe.l.length,1,'normal sharing works');
/* Anna leaves. Nobody else gets her seat, she does */
assert.ok(await A.evaluate(()=>mfitCircle.leave()));assert.equal(await store(A,'mfit_circle_v259'),null);
const X=await phone(G('Anna','annaanna','x'));assert.equal(await sync(X),'denied');
await A.evaluate(c=>mfitCircle.receive('https://x/#g='+c),C);await A.click('#m2Sheet [data-ok]');await A.waitForFunction(()=>mfitCircle.state()==='live');assert.equal((await store(A,'mfit_circle_v259')).secret,sec('a'));
/* she is still the same person for Ben */
await sync(N);await friends(N);assert.equal(await N.locator('[data-tn=who]').count(),0);
/* switching to another group and back keeps the seat as well */
await A.evaluate(()=>mfitCircle.receive('#g=ZZZZYYYYXXXXWWWW'));await A.click('#m2Sheet [data-ok]');await A.waitForFunction(()=>JSON.parse(localStorage.mfit_circle_v259).code[0]==='Z'&&mfitCircle.state()==='live');await A.evaluate(c=>mfitCircle.receive('#g='+c),C);await A.click('#m2Sheet [data-ok]');await A.waitForFunction(c=>{const s=JSON.parse(localStorage.mfit_circle_v259);return s.code===c&&s.ok},C);assert.equal((await store(A,'mfit_circle_v259')).secret,sec('a'));
/* a stranger already sits in her seat (freed before the lock existed): Ben's phone sends nothing and asks */
await A.evaluate(()=>mfitCircle.leave());free();assert.equal(await sync(X),'live');
/* until Ben's phone has asked the server it cannot know. A letter sent in that moment is locked for the real Anna, the stranger cannot open it */
put.length=0;await train(N,2);await N.evaluate(()=>mfitTrainer.share());assert.ok(put.length>=1);const pubN=await N.evaluate(()=>mfitTrainer.key());for(const o of put){assert.ok(await opens(o.p_body,await store(A,'mfit_trainer_key_v270'),pubN),'the real friend could');assert.equal(await opens(o.p_body,await store(X,'mfit_trainer_key_v270'),pubN),null,'the stranger cannot');}
/* from then on nothing leaves the phone, not even locked */
await sync(N);await N.waitForFunction(()=>{const f=JSON.parse(localStorage.mfit_circle_v259).fr.annaanna,k=JSON.parse(localStorage.mfit_trainer_v270).key.annaanna;return f&&k&&f.e!==k});put.length=0;await train(N,22);await N.evaluate(()=>mfitTrainer.share());await sync(N);assert.equal(put.length,0,'nothing goes to the stranger');
/* and a plan of the stranger does not arrive */
await sync(X);await X.evaluate(async P=>{mfitTrainer.build('benbenbe',P);const q=s=>document.querySelector('#m2Sheet '+s);q('[data-next]').click();q('[data-send]').click();await new Promise(r=>setTimeout(r,2000));},{...PLAN,n:'Falscher Plan'});assert.equal(put.length,1);await sync(N);assert.equal((await store(N,'mfit_trainer_v270')).in.annaanna.p.n,'Testplan');put.length=0;
await friends(N);await N.waitForSelector('[data-tn=who]');if(SHOT)await N.screenshot({path:SHOT+'/s-karte.png'});await N.click('[data-tn=who]');assert.match(await N.textContent('#m2Sheet'),/Ist das wirklich Anna\?/);if(SHOT)await N.screenshot({path:SHOT+'/s-frage.png'});
/* closing the question is no yes */
await N.evaluate(()=>mfitUI.closeSheet());await sync(N);assert.equal(put.length,0);
/* no: hidden, nothing shared, the plan stays */
await friends(N);await N.click('[data-tn=who]');await N.click('#m2Sheet [data-no]');await train(N,3);await sync(N);await sync(N);assert.equal(put.length,0);let g=await store(N,'mfit_trainer_v270');assert.equal(g.in.annaanna.sh,0);assert.equal(g.in.annaanna.st,1);await friends(N);assert.equal(await N.locator('[data-tn=who]').count(),0);assert.equal(await N.evaluate(()=>mfitCircle.table().length),1);
/* shown again: the question is back. Yes: sharing goes on */
rpc('mfit_box_put',{p_code:C,p_member:'annaanna',p_secret:sec('x'),p_to:'benbenbe',p_kind:'plan',p_body:null});await N.evaluate(()=>{const s=JSON.parse(localStorage.mfit_circle_v259);s.hide=[];localStorage.mfit_circle_v259=JSON.stringify(s);const t=JSON.parse(localStorage.mfit_trainer_v270);t.in.annaanna.sh=1;localStorage.mfit_trainer_v270=JSON.stringify(t);});await friends(N);await N.click('[data-tn=who]');await N.click('#m2Sheet [data-yes]');await N.waitForTimeout(1500);assert.ok(put.length>=1);await friends(N);assert.equal(await N.locator('[data-tn=who]').count(),0);
/* delete everything on the phone: the old secret goes too */
await N.evaluate(()=>mfitCircle.leave(true));assert.equal(await store(N,'mfit_circle_keys'),null);
/* broken storage, every language, small phones, a name with code in it */
const E='A'.repeat(87);for(const [L,W] of [['de',320],['en',320],['ru',320],['es',320],['fr',320],['tr',320]]){const p=await phone({...G('Ich','ichichic','c'),mfit_circle_keys:'{"x":1}',mfit_trainer_v270:JSON.stringify({in:{},out:{},got:{},key:{fremdfre:E}})},L,W);await p.evaluate(()=>{const s=JSON.parse(localStorage.mfit_circle_v259);s.fr={fremdfre:{n:'<b>Müller-Lüdenscheid',e:'B'.repeat(87)}};s.lk=['fremdfre'];localStorage.mfit_circle_v259=JSON.stringify(s);});await friends(p);await p.waitForSelector('[data-tn=who]');await p.waitForTimeout(400);const card=await p.textContent('[data-tn=who]');await p.click('[data-tn=who]');await p.waitForTimeout(400);const t=await p.textContent('#m2Sheet');assert.equal(await p.locator('#m2Sheet .m2-sheet-head b b').count(),0);assert.ok(t.includes('Müller-Lüdenscheid'));if(L!=='de')assert.ok(!/Ist das|erkennt|Frag am|teilen|ausgeblendet|prüfen/.test(card+t),L+' '+card+t);assert.ok(await p.evaluate(()=>{const e=document.querySelector('#m2Sheet .m2-sheet-body');return e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth}),L);if(SHOT)await p.screenshot({path:SHOT+'/s-'+L+'.png'});}
assert.deepEqual(errors,[]);console.log('seats ok'+(PG?' (local database copy)':''));}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
