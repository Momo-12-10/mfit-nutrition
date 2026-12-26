// v293: a page opened right after the start stays open, the start itself still shows "today"
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
const open=async early=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(([V,early])=>{localStorage.setItem('mfit_setup_done','1');localStorage.setItem('mfit_seen_version',V);localStorage.setItem('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}));
  /* before the start timer, however fast or slow the computer is */
  if(early)document.addEventListener('DOMContentLoaded',()=>window.mfit194Navigate(...early));},[V,early]);
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitUI&&document.getElementById('mfit197TodayPanel'));await p.waitForTimeout(1200);
 const s=await p.evaluate(()=>[document.body.dataset.main,document.body.dataset.sub,['home','track','fitness','profile','settings'].filter(x=>!document.getElementById(x).classList.contains('hidden')).join()]);await c.close();return s;};
try{assert.deepEqual(await open(null),['today','','home']);
for(const [m,s,box] of [['profile','settings','settings'],['nutrition','diary','track'],['training','plan','fitness']])assert.deepEqual(await open([m,s]),[m,s,box],m);
assert.deepEqual(errors,[]);console.log('v293 start page ok');}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
