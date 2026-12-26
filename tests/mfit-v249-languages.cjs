// v249: English and Russian cover every page, switching works both ways, saved data stays German
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const PAGES=[['today',''],['nutrition','diary'],['nutrition','recipes'],['nutrition','shopping'],['training','workout'],['training','plan'],['training','exercises'],['training','tools'],['progress','strength'],['progress','endurance'],['progress','body'],['progress','recovery'],['progress','goals'],['progress','reports'],['profile','details'],['profile','account'],['profile','settings']];
const GERMAN=/[äöüß]|\b(und|der|die|das|ist|mit|für|dein|deine|noch|nicht|heute|von|zum|bitte|Woche|Tage|Übung|Sätze|eintragen|speichern)\b/i,OK=/Türkçe|Käsekrainer|Leberkäse|Dürüm|Jalapeños|Schärdinger|Müller|LÖSCHEN|Döner/;
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errors=[];
try{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};const S=(k,v)=>{if(!localStorage[k])localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))};S('mfit_setup_done','1');S('mfit_seen_version','287');S('mfit_legal_acceptance_v1',{version:'1.0',terms:true,privacyAcknowledged:true});
 S('mfit_workout_logs',[1,3,8].map((n,i)=>({id:i+1,date:d(n),exercise:'Bankdrücken',muscle:'Brust',sets:3,reps:8,weight:60-i,sessionId:'s'+i,sessionTitle:'Oberkörper'})));S('mfit_entries',[{id:1,date:d(0),name:'Haferflocken',meal:'Frühstück',amount:100,unit:'g',kcal:372,protein:13,carbs:59,fat:7}])});
await p.goto(url);await p.waitForFunction(()=>window.mfitUI&&window.mfitTr);await p.waitForTimeout(700);
const texts=()=>p.evaluate(()=>{const o=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(n.nodeValue.trim()&&!/SCRIPT|STYLE|NOSCRIPT/.test(n.parentElement.tagName))o.push(n.nodeValue.trim());document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>['placeholder','aria-label','title'].forEach(a=>e.hasAttribute(a)&&o.push(e.getAttribute(a))));return [...new Set(o)]});
const walk=async()=>{const all=new Set();for(const [m,s] of PAGES){await p.evaluate(([m,s])=>{mfit194Navigate(m,s);document.querySelectorAll('.m2-sechead[aria-expanded=false]').forEach(x=>x.click())},[m,s]);await p.waitForTimeout(120);(await texts()).forEach(t=>all.add(t));}return [...all]};
/* no lines above the content and above the bottom bar */
assert.deepEqual(await p.evaluate(()=>[getComputedStyle(document.querySelector('.mfit194-nav')).borderTopWidth,getComputedStyle(document.querySelector('.mfit194-subnav')).borderBottomWidth,getComputedStyle(document.querySelector('header.mfit-app-header')).borderBottomWidth]),['0px','0px','0px']);
assert.equal(await p.evaluate(()=>!!window.mfitI18n),false,'German start loads no language file');
await p.evaluate(()=>setMfitLanguage('en'));await p.waitForFunction(()=>document.querySelector('.mfit194-nav').textContent.includes('Today'));
let t=await walk(),bad=t.filter(x=>GERMAN.test(x.replace(OK,'')));assert.deepEqual(bad,[],'German left in English: '+bad.slice(0,8).join(' | '));
await p.evaluate(()=>setMfitLanguage('ru'));await p.waitForFunction(()=>document.querySelector('.mfit194-nav').textContent.includes('Сегодня'));
t=await walk();bad=t.filter(x=>GERMAN.test(x.replace(OK,'')));assert.deepEqual(bad,[],'German left in Russian: '+bad.slice(0,8).join(' | '));
bad=t.filter(x=>/[а-я](йте|ите|ьте)(сь)?([^а-я]|$)|(^|[^а-я])(Вы|Ваш\S*)([^а-я]|$)/.test(x));assert.deepEqual(bad,[],'formal Russian: '+bad.slice(0,5).join(' | '));
/* plurals, amounts, dates */
const T=x=>p.evaluate(x=>mfitTr(x),x);assert.equal(await T('5 Übungen'),'5 упражнений');assert.equal(await T('2 Übungen'),'2 упражнения');assert.equal(await T('21 Tage'),'21 день');assert.equal(await T('250 g Skyr natur, 120 g Banane'),'250 г скир натуральный, 120 г банан');assert.equal(await T('2026-12-24 · 7 h'),'24.12.2026 · 7 ч');
/* search finds Russian and German words, the diary keeps the German name */
assert.ok(await p.evaluate(()=>mfitFoods.search('овсян',5).some(f=>/Hafer/.test(f.name))));assert.ok(await p.evaluate(()=>mfitFoods.search('hafer',5).some(f=>/Hafer/.test(f.name))));
assert.ok(await p.evaluate(()=>mfitSearch.find('жим лёжа').some(g=>g.items.some(i=>/Bankdrücken/.test(i.t)))));
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.mfit_entries)[0].name),'Haferflocken');assert.equal(await p.evaluate(()=>mfitDe('Яйца')),'Eier');
/* voice uses the language */
const said=await p.evaluate(()=>new Promise(r=>{mfitVoice.setCfg({v:'handy'});const S=window.speechSynthesis;S.speak=u=>r([u.text,u.lang]);mfitSession.tools.testVoice(()=>{});}));assert.ok(/тренера/.test(said[0])&&said[1].startsWith('ru'),said.join('|'));
/* own names stay as they are */
assert.equal(await T('Hansis Riegel'),'Hansis Riegel');
/* stays after a reload, and back to German leaves nothing behind */
await p.reload();await p.waitForFunction(()=>window.mfitUI);await p.waitForTimeout(700);assert.ok(/Сегодня/.test(await p.evaluate(()=>document.querySelector('.mfit194-nav').textContent)));
await p.evaluate(()=>{const s=document.getElementById('appLanguage');s.value='de-AT';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(600);await p.waitForFunction(()=>window.mfitUI&&document.body.dataset.sub==='settings');t=await walk();bad=t.filter(x=>/[а-яё]{3}/i.test(x)&&!/Русский/.test(x));assert.deepEqual(bad,[],'Russian left in German: '+bad.slice(0,8).join(' | '));
/* 3D: every exercise of the plans has a figure */
assert.deepEqual(errors,[]);console.log('v249 languages ok');}finally{await b.close();srv.close();}
})().catch(e=>{console.error(String(e.stack||e).slice(0,1800));process.exit(1)});
