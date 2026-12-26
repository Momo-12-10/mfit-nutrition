// many entries stay quick: nothing is calculated again for every exercise, and dates and numbers look exactly as before
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async(seed={},time)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());if(time)await p.clock.install({time:new Date(time)});
 await p.addInitScript(s=>{if(!localStorage.t){localStorage.t='1';Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de',...seed});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));return p;};
const ls=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k),toast=p=>p.textContent('#m2Toast'),go=(p,...a)=>p.evaluate(a=>mfit194Navigate(...a),a);
try{
const J=JSON.stringify,T=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Vienna'}),D=n=>{const d=new Date(T+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10)},EX=['Bankdrücken','Kniebeugen','Klimmzüge','Kreuzheben','Dips','Rudern','Bizepscurls','Beinpresse'];
const logs=[];for(let d=500;d>0;d-=2)EX.forEach((e,i)=>logs.push({id:logs.length+1,date:D(d),exercise:e,muscle:'Brust',sets:3,reps:8,weight:e==='Klimmzüge'?0:40+i*5+(e==='Dips'?Math.floor((500-d)/20):0),unit:'Wdh.',sessionId:'s'+d,minutes:45}));
let p=await open({mfit_workout_logs:J(logs)});await p.waitForTimeout(600);
/* every name is prepared once, not once per entry and exercise */
const r=await p.evaluate(()=>{const f=String.prototype.toLocaleLowerCase;let n=0;String.prototype.toLocaleLowerCase=function(...a){n++;return f.apply(this,a)};const l=mfitPlateau.all();String.prototype.toLocaleLowerCase=f;return {n,l:l.map(x=>x.name),rows:workoutLogs.length};});
assert.ok(r.rows===2000&&r.n<200,J(r));assert.equal(r.l.length,4);assert.ok(!r.l.includes('Dips'),'the one that still gets better is not named');await p.context().close();
/* same text as the slow way, in every language */
for(const l of ['de','en','ru','es','fr','tr']){p=await open({mfit_language:l});const bad=await p.evaluate(()=>{const raw=document.createElement('iframe');document.body.append(raw);const w=raw.contentWindow,tag=(5.5).toLocaleString('de-AT')==='5,5'?null:0,lang=new Intl.NumberFormat().resolvedOptions().locale,o=[];
 const L={'de-AT':'de-AT'};const want=document.documentElement.lang;const loc=[...new Set(['de-AT',want,'en-GB','en-US','en','ru-RU','ru','es-ES','es','fr-FR','fr','tr-TR','tr'])];
 const N=[0,-0,5.5,-3.25,1234.567,1e7,NaN,Infinity],NO=[undefined,{},{maximumFractionDigits:1},{minimumFractionDigits:2,maximumFractionDigits:2}],DS=[new Date(2026,0,5,12),new Date(2026,2,29,1,30),new Date(2026,11,31,23,59),new Date(NaN)],DO=[undefined,{weekday:'short'},{day:'numeric',month:'long',year:'numeric'},{month:'numeric',day:'numeric'},{hour:'2-digit',minute:'2-digit'}];
 const same=(mk,native)=>{const a=mk(),c=loc.map(native);if(!c.includes(a))o.push(String(a)+' / '+c[0]);};
 N.forEach(n=>NO.forEach(q=>{for(let i=0;i<2;i++)same(()=>n.toLocaleString('de-AT',q),x=>w.Number.prototype.toLocaleString.call(n,x,q));}));
 DS.forEach(d=>DO.forEach(q=>['toLocaleDateString','toLocaleTimeString','toLocaleString'].forEach(k=>{for(let i=0;i<2;i++)same(()=>d[k]('de-AT',q),x=>new w.Date(+d)[k](x,q));})));raw.remove();return o;});
 assert.deepEqual(bad,[],l);await p.context().close();}
assert.deepEqual(errors,[]);console.log('many entries ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
