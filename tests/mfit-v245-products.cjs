/* branded products, offline barcode, trainer voice on iPhone */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});const ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)process.exitCode=1};
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});const c=await b.newContext({viewport:{width:Number(process.env.W)||390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await require('./lib/ask.cjs')(p);await c.route('https://**/*',r=>r.abort());let n=0;const shot=async()=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+(++n)+'.png'})};
await p.addInitScript(th=>{let off=0;const N=Date.now.bind(Date);Date.now=()=>N()+Number(localStorage.getItem('t_off')||0);if(th)localStorage.setItem('mfit_theme_mode_v104',th);localStorage.setItem('mfit_seen_version',document.querySelector?.('meta[name=mfit-version]')?.content||'x');localStorage.setItem('mfit_fold_v268','open');localStorage.setItem('mfit_setup_done','1');localStorage.setItem('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}))},process.env.TH||'');
const ls=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),adv=async s=>{await p.evaluate(s=>localStorage.setItem('t_off',Number(localStorage.getItem('t_off')||0)+s*1000),s);await p.waitForTimeout(450)};
await p.addInitScript(()=>{/* fake iPhone: speak() right after cancel() is lost; unknown voices stay silent */
 let last=0,fire=()=>{};window.spoken=[];window.lost=0;window.mute=false;const S={speaking:false,pending:false,getVoices:()=>[{lang:'en-US',localService:true},{lang:'de-DE',name:'Anna',localService:true}],cancel(){last=performance.now();this.speaking=false},resume(){},addEventListener(){},speak(u){if(performance.now()-last<50||window.mute){window.lost++;return}window.spoken.push([u.text,u.lang,u.voice?.name]);this.speaking=true;setTimeout(()=>u.onstart?.(),20);setTimeout(()=>{this.speaking=false;u.onend?.()},300)}};
 Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t};localStorage.setItem('mfit_voice_v250','{"v":"handy"}')});
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForTimeout(2800);
ok(!(await p.evaluate(()=>mfitProducts.ready())),'product list is not loaded at start');
await p.evaluate(()=>mfitFood.open('Snack'));await p.waitForFunction(()=>mfitProducts.ready(),null,{timeout:15000});await p.waitForTimeout(300);
const c0=await p.evaluate(()=>[mfitProducts.count(),mfitFoods.list.length]);ok(c0[0]>15000&&c0[1]>1150,'products '+c0);await shot();
const type=async q=>{await p.fill('#fSearch',q);await p.waitForTimeout(400);return p.locator('#fList').innerText()};
let t=await type('nutella');ok(/Nutella/.test(t),'Nutella');
t=await type('haribo');ok(/Goldbären/.test(t)&&/Markenprodukte/.test(t)&&/Open Food Facts/.test(t),'Haribo with source');await shot();
t=await type('milka');ok(/Milka/.test(t),'Milka');t=await type('pringels');ok(/Pringles/.test(t),'typo is repaired');
t=await type('qqqxyz');ok(/nichts Passendes/.test(t),'nothing found');
ok(await p.evaluate(()=>{const t=performance.now();for(const q of ['milch','jogh','schoko nuss','ja!'])mfitProducts.search(q,30);return (performance.now()-t)/4})<40,'search is fast');
// offline barcode
const r=await p.evaluate(async()=>{const f=(await(await fetch('./data/produkte.txt')).text()).split('\n').find(l=>l.startsWith('Goldbären')&&/\|\d{8,13}\|/.test(l)).split('|');document.getElementById('barcode').value=f[10];await lookupBarcode();return [document.getElementById('barcodeStatus').textContent,document.getElementById('foodName').value]});ok(/Produkt gefunden/.test(r[0])&&/Goldbären/.test(r[1]),'barcode works without internet: '+r[1]);
await p.evaluate(()=>mfitUI.closeSheet());await p.waitForTimeout(400);
// voice
await p.evaluate(()=>mfit194Navigate('training','workout'));await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('[data-guide=abend]').click());await p.waitForTimeout(400);ok(await p.isChecked('#gV'),'voice is on for guided stretching');await shot();
await p.tap('[data-vt]');await p.waitForTimeout(500);ok((await p.evaluate(()=>spoken.length))===1&&/Die Stimme läuft/.test(await p.innerText('#gVm')),'voice test speaks');
await p.tap('.m2-sheet [data-ok],[data-ok]');await p.waitForTimeout(900);let v=await p.evaluate(()=>spoken);console.log(JSON.stringify(v));ok(v.length>=2&&v.at(-1)[1]==='de-DE'&&v.at(-1)[2]==='Anna','stretching speaks German');await shot();
await adv(60);await p.waitForTimeout(900);const v2=await p.evaluate(()=>[spoken.length,lost]);ok(v2[0]>v.length&&v2[1]===0,'next stretch is spoken, nothing lost '+v2);
ok(!er.length,'no errors '+er.join());await b.close();srv.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
