// one set of line icons in menus and lists, no emojis that look different on every phone
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const V=fs.readFileSync(root+'/index.html','utf8').match(/mfit-version" content="(\d+)"/)[1];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
try{for(const W of [390,320]){const c=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Europe/Vienna'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(s=>{Object.entries(s).forEach(([k,v])=>localStorage.setItem(k,v));},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_setup_done:'1',mfit_seen_version:V,mfit_language:'de'});await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>window.mfitLean&&window.mfitUI&&document.querySelector('.m2-hello'));
 /* every drawing is there and an unknown sign stays */
 assert.deepEqual(await p.evaluate(()=>[Object.values(MFIT_SYM).every(x=>/^<(path|rect|circle|ellipse)/.test(x)),mfitSym('🎄'),mfitSym('🗑️').startsWith('<svg')]),[true,'🎄',true]);
 const look=async(name,sel,min)=>{const r=await p.evaluate(sel=>[...document.querySelectorAll(sel)].map(x=>{const s=x.querySelector('svg.sy'),r=s?.getBoundingClientRect();return {emoji:/\p{Extended_Pictographic}/u.test(x.textContent),w:r?.width||0,h:r?.height||0}}),sel);assert.ok(r.length>=min,name+' '+r.length);for(const x of r)assert.ok(!x.emoji&&x.w>=16&&Math.abs(x.w-x.h)<1,name+JSON.stringify(x));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' too wide');};
 const close=()=>p.evaluate(()=>mfitUI.closeSheet());
 await look('meals','.m2-meal>i',4);await look('ten minutes','.kt-b>span',1);
 await p.evaluate(()=>mfit194Navigate('profile','settings'));await p.waitForTimeout(400);await look('help','#mfitHandy button>i',7);
 await p.evaluate(()=>mfitBasics.news());await look('news','.nw-l button>i',40);await close();
 await p.evaluate(()=>mfitHome.arrange());await look('home','.ho-r>i',12);await close();
 await p.evaluate(()=>mfitNotify.show());await p.waitForTimeout(400);await look('reminders','.nf-l i',4);
 await p.evaluate(()=>mfitLean.intro(true));await look('goal','.ln-h i',1);await close();await p.evaluate(()=>mfitSuppScan.open());await look('scan','.sc-hero',1);await close();
 await c.close();}
assert.deepEqual(errors,[]);console.log('symbols ok');
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exit(1)});
