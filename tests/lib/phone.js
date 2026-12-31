// shared by the nutrition tests: local server, phone-sized page, no internet except what a test allows
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.wasm':'application/wasm','.woff2':'font/woff2','.webp':'image/webp'};
const V=/const VERSION='(\d+)'/.exec(fs.readFileSync(root+'/sw.js','utf8'))[1];
const day=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const P=(age,o={})=>JSON.stringify({age,sex:'male',height:185,weight:80,goal:'maintain',activity:1.55,sessions:0,gym:4,...o});
module.exports=async(name,fn)=>{
 const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
 await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:module.exports.args||[]}),errors=[];
 const ready=async p=>{await p.waitForFunction(()=>window.mfitScan&&window.mfitLean?.badge&&window.mfitFiber&&window.mfitStarted&&!document.getElementById('m2Splash'));await p.waitForTimeout(700)};
 const phone=async(L='de',W=390,over={},net)=>{const c=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});await c.route('https://**/*',r=>net?net(r):r.abort());const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.addInitScript(o=>{if(!localStorage.t){localStorage.t='1';Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));}},{mfit_legal_acceptance_v1:JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}),mfit_fold_v268:'open',mfit_setup_done:'1',mfit_seen_version:V,mfit_language:L,...over});
  await p.goto('http://127.0.0.1:'+srv.address().port+'/');await ready(p);
  /* the app draws pages in the next frame: after every tap or call wait two frames before anything is read */
  const frames=()=>raw(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))).catch(()=>{}),raw=p.evaluate.bind(p);for(const k of ['click','evaluate','press','fill']){const o=p[k].bind(p);p[k]=async(...x)=>{const r=await o(...x);await frames();return r;};}const it=p.innerText.bind(p);p.innerText=async(...x)=>{await frames();return it(...x);};
  return p;};
 const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+n+'.png'})};
 /* text of a part, and that nothing is wider than the phone */
 const fit=async(p,q,n)=>{await p.waitForTimeout(300);const [t,o]=await p.evaluate(q=>{const e=document.querySelector(q);return [e.innerText,e.scrollWidth-e.clientWidth]},q);if(o>1)throw Error(n+' too wide '+o);return t;};
 try{await fn({phone,ready,shot,fit,day,P,errors});if(errors.length)throw Error(errors.join(' | '));console.log(name+' ok');}catch(e){console.error('FAIL',(e.stack||e.message).slice(0,2500),errors.join(' | '));process.exitCode=1}finally{await b.close();srv.close();}
};
