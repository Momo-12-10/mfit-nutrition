// v273: the coach understands and answers Spanish, emergencies come first, recipes and the voice work in Spanish
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');const root=path.join(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';fs.readFile(root+p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});r.end(b)})});
const V=/const VERSION='(\d+)'/.exec(fs.readFileSync(root+'/sw.js','utf8'))[1];
(async()=>{await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),errors=[];
try{const c=await b.newContext({viewport:{width:375,height:800},serviceWorkers:'block'});await c.route('https://**/*',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(v=>{const S=(k,x)=>localStorage.setItem(k,x);S('mfit_language','es');S('mfit_setup_done','1');S('mfit_seen_version',v);S('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true}))},V);
await p.goto(url);await p.waitForFunction(()=>window.mfitCoach&&window.mfitTidy&&window.mfitI18n?.es&&window.mfitRecipeText);
const A=async t=>{const r=await p.evaluate(t=>{const r=mfitCoach.answer(t);return r&&[].concat(r.t||[],(r.list||[]).flatMap(x=>[x[0],x[1]]),(r.act||[]).map(x=>x[0])).join(' | ')},t);assert.ok(r,'no answer: '+t);assert.ok(!/[äß]|\b(und|ist|für|dein|heute|today|your|the)\b/i.test(r),t+' -> '+r);return r;};
/* emergencies before everything else */
for(const t of ['Quiero morir','no quiero vivir','pienso en el suicidio'])assert.match(await A(t),/112/);
assert.match(await A('no como nada desde hace días'),/findahelpline/);assert.match(await A('me duele el pecho'),/112/);assert.match(await A('me duele la rodilla'),/médico/);
/* the buttons and usual questions */
for(const [t,r] of [['¿Qué toca hoy?',/Tu|Este es tu día/],['¿Qué entreno hoy?',/Hoy/],['¿Qué debería comer ahora?',/kcal/],['¿Cómo va mi semana?',/esta semana/],['¡Motívame!',/./],['¿Qué sabes hacer?',/Mis récords/],['¿Cuánta proteína necesito?',/1,4 a 2 g/],['Ejercicios de bíceps',/bíceps/],['Creatina',/creatina/i],['borra todo',/no borro nada/],['receta con pollo',/Recetas/]])assert.match(await A(t),r);
/* log food, water and weight */
let r=await A('2 huevos y 100 g de arroz');assert.match(r,/Huevo/);assert.match(r,/100 g/);assert.match(r,/Arroz/);assert.match(await A('un vaso de agua'),/250 ml/);assert.match(await A('peso 74,5'),/74,5 kg/);assert.match(await A('¿Cuántas calorías tiene un plátano?'),/Plátano/);
/* the example recipe is understood completely */
const q=await p.evaluate(()=>mfitRecipeText.parse('Pasta con pollo\nPara 2 raciones\nIngredientes:\n200 g de penne\n300 g de pechuga de pollo\n1 lata de tomate troceado\n2 dientes de ajo\n1 cda. de aceite de oliva\nSal, pimienta\nPreparación:\n1. Cuece los penne.'));
assert.equal(q.s,2);assert.deepEqual(q.ing.map(i=>[i.f,i.g]),[['Nudeln roh',200],['Hühnerbrust roh',300],['Passierte Tomaten',400],['Knoblauch',8],['Olivenöl',10]]);assert.deepEqual(q.no,[]);assert.equal(q.st.length,1);
/* a Spanish phone voice is used */
const said=await p.evaluate(()=>new Promise(r=>{mfitVoice.setCfg({v:'handy'});const S=window.speechSynthesis;S.getVoices=()=>[{lang:'es-MX',name:'a',voiceURI:'a',localService:true},{lang:'es-ES',name:'b',voiceURI:'b',localService:true}];S.speak=u=>r([u.text,u.lang]);const U=window.SpeechSynthesisUtterance;window.SpeechSynthesisUtterance=function(t){return {text:t}};mfitSession.tools.testVoice(()=>{});setTimeout(()=>r(['nothing','']),3000)}));assert.match(said[0],/coach/);assert.equal(said[1].slice(0,2),'es');
assert.deepEqual(errors,[]);console.log('v273 spanish ok');}finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exit(1)});
