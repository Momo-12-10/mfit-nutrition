// new exercises: right figure, right muscle filter, own pictures, translated in every language, logged under a known muscle group, left out when a joint hurts
const assert=require('assert'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
/* name, figure, muscle group of the log, filters that must show it */
const LIST=[
['Wadenheben sitzend','calfSit','Waden',['lower.calves']],['Fußspitzen heben','toeRaise','Beine',['lower.shin']],['Seitliche Ausfallschritte','sideLunge','Beine',['lower.adductors']],['Sumo-Kniebeuge','sumoSquat','Beine',['lower.adductors','lower.quadriceps','lower.glutes']],['Adduktoren-Maschine','adductorMach','Beine',['lower.adductors']],['Bein heranführen','legIn','Beine',['lower.adductors']],['Abduktoren-Maschine','abductorMach','Gesäß',['lower.abductors']],['Bein abspreizen','legOut','Gesäß',['lower.abductors']],['Beinheben in Seitenlage','sideLeg','Gesäß',['lower.abductors']],
/* part B: variants */
['Wadenheben an der Beinpresse','calfPress','Waden',['lower.calves']],
['Kniebeuge an der Multipresse','smithSquat','Beine',['lower.quadriceps','lower.glutes']],
['Split Squat','splitSquat','Beine',['lower.quadriceps','lower.glutes']],
['Beinbeuger liegend','lyingCurl','Beine',['lower.hamstrings']],
['Beinbeugen mit Gymnastikball','ballCurl','Beine',['lower.hamstrings']],
['Crunch am Kabel','cableCrunch','Bauch',['core.abs']],
['Crunch-Maschine','crunchMach','Bauch',['core.abs']],
['Rotation am Kabel','cableTwist','Bauch',['core.obliques']],
['Breites Rudern','wideRow','Rücken',['back.lats','back.rhomboids']],
['Chin-ups','chinUp','Rücken',['back.lats','arms.biceps']],
['Klimmzug mit Unterstützung','bandPull','Rücken',['back.lats','arms.biceps']],
['Bankdrücken mit Kurzhanteln','dbBench','Brust',['chest.chestMid','arms.triceps']],
['Fliegende mit Kurzhanteln','dbFly','Brust',['chest.chestMid']],
['Butterfly','pecDeck','Brust',['chest.chestMid']],
['Frontheben','frontRaise','Schultern',['shoulders.frontDelts']],
['Curls mit SZ-Stange','barCurl','Bizeps',['arms.biceps']],
['Preacher Curls','preacher','Bizeps',['arms.biceps']],
['Enges Bankdrücken','closeBench','Trizeps',['arms.triceps','chest.chestMid']],
/* part C: already in the plans, now in the list as well */
['Dips','dips','Brust',['chest.chestLower','arms.triceps']],['Nordic Hamstring Curls','nordic','Beine',['lower.hamstrings']],['Australian Rows','ausRow','Rücken',['back.lats','back.rhomboids']],['Pike Push-ups','pikePush','Schultern',['shoulders.frontDelts']]
];
const HURT={knie:['Sumo-Kniebeuge'],fuss:['Wadenheben sitzend','Fußspitzen heben'],huefte:['Bein abspreizen','Adduktoren-Maschine'],schulter:['Fliegende mit Kurzhanteln','Frontheben','Chin-ups'],ellbogen:['Preacher Curls','Enges Bankdrücken']};
const GROUPS=['Brust','Rücken','Schultern','hintere Schulter','unterer Rücken','Bizeps','Trizeps','Unterarme','Beine','Gesäß','Bauch','Waden','Ganzkörper'];
require('./lib/phone.js')('exercise list',async({phone,P})=>{
 const p=await phone('de',390,{mfit_profile:P(25)});
 for(const [n,fig,mu] of LIST){const r=await p.evaluate(n=>{const e=mfitAllExercises().filter(x=>x.name===n);return {c:e.length,fig:mfit3D.find(n),mu:e[0]&&mfitUI.mapMuscle(e[0].muscle),note:e[0]?.note||''}},n);assert.equal(r.c,1,n+' once in the list');assert.equal(r.fig,fig,n);assert.equal(r.mu,mu,n);assert.ok(r.note.length>40,n);
  for(const d of ['','w/'])for(const f of ['ex/'+fig+'-0','ex/'+fig+'-1','hero/'+fig])assert.ok(fs.statSync(path.join(root,'img',d,f+'.webp')).size>800,d+f);}
 assert.deepEqual(await p.evaluate(G=>mfitAllExercises().filter(e=>!G.includes(mfitUI.mapMuscle(e.muscle))).map(e=>e.name),GROUPS),[],'every exercise belongs to a muscle group of the log');
 /* filters: tapped like a person, no filter is empty */
 await p.evaluate(()=>mfit194Navigate('training','exercises'));await p.waitForSelector('#mfitAnatomySubgroups button');
 const show=async f=>{const [g,s]=f.split('.');await p.evaluate(g=>document.querySelector('#mfitAnatomyGroups [onclick*="\''+g+'\'"]').click(),g);await p.waitForSelector('#mfitAnatomySubgroups [onclick*="\''+s+'\'"]',{state:'attached'});await p.evaluate(s=>document.querySelector('#mfitAnatomySubgroups [onclick*="\''+s+'\'"]').click(),s);await p.waitForFunction(s=>document.querySelector('#mfitAnatomySubgroups .active')?.getAttribute('onclick').includes("'"+s+"'"),s);return p.evaluate(()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row b')].map(x=>x.textContent));};
 const need={};LIST.forEach(x=>x[3].forEach(f=>(need[f]=need[f]||[]).push(x[0])));for(const f in need){const l=await show(f);need[f].forEach(n=>assert.ok(l.includes(n),f+' shows '+n+': '+l));}
 assert.ok(!(await show('lower.quadriceps')).includes('Wadenheben an der Beinpresse'));assert.ok(!(await show('lower.shin')).some(n=>/Knie|Bein/.test(n)),'shin shows shin only');
 /* one exercise opens, the drawing names the muscle */
 await show('lower.abductors');await p.evaluate(()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row')].find(x=>/Seitenlage/.test(x.textContent)).click());await p.waitForSelector('#m2Sheet .m3-note');assert.match(await p.locator('#m2Sheet .m3-note').innerText(),/Hüfte nicht nach hinten kippt/);await p.evaluate(()=>mfitUI.closeSheet());
 /* starting it logs a known group */
 await p.evaluate(()=>mfitSession.start('T',[{name:'Abduktoren-Maschine',muscle:'Abduktoren',sets:2,reps:'12'}]));assert.equal(await p.evaluate(()=>JSON.parse(localStorage.mfit_session_v210).ex[0].muscle),'Gesäß');
 /* hard ones start with few repetitions, from the picker and from the 3D page */
 assert.deepEqual(await p.evaluate(()=>['Nordic Hamstring Curls','Australian Rows','Pike Push-ups','Bankdrücken'].map(n=>{const l=mfitSession.library().filter(x=>x.name===n);return [l.length,l[0].reps||'']})),[[1,'4'],[1,'8'],[1,'6'],[1,'']]);
 await p.evaluate(()=>{localStorage.removeItem('mfit_session_v210');mfitOpen3D('Nordic Hamstring Curls','Beinrückseite')});await p.waitForSelector('#m2Sheet [data-add]');await p.evaluate(()=>document.querySelector('#m2Sheet [data-add]').click());await p.waitForFunction(()=>JSON.parse(localStorage.mfit_session_v210||'{}').ex?.some(e=>e.name==='Nordic Hamstring Curls'&&e.target==='4'));
 /* a joint hurts: the exercise is replaced */
 for(const k in HURT){const l=await p.evaluate(([k,l])=>{localStorage.setItem('mfit_care_v246',JSON.stringify({[k]:'2026-01-01'}));return mfitBody.adapt([...l.map(n=>({name:n,muscle:'Beine',sets:3,reps:'10'})),{name:'Crunches',muscle:'Bauch',sets:3,reps:'10'}])?.log.map(x=>x[0])||[]},[k,HURT[k]]);HURT[k].forEach(n=>assert.ok(l.includes(n),k+' leaves out '+n));}
 await p.context().close();
 /* every language: name, muscle, equipment and explanation are translated, nothing is cut off on a small phone */
 for(const L of ['en','ru','es','fr','tr']){const q=await phone(L,320,{mfit_profile:P(25)});await q.waitForFunction(L=>window.mfitI18n?.[L]||window.dictionaries?.[L],L);
  const miss=await q.evaluate(([N,L])=>{const D={...(window.dictionaries?.[L]||{}),...(window.mfitI18n?.[L]||{})},o=[];mfitAllExercises().filter(e=>N.includes(e.name)).forEach(e=>[e.name,e.muscle,e.equipment,e.note,...e.secondary].forEach(t=>{if(!D[t]&&!D[t.replace(/\s+/g,' ')])o.push(t)}));return o},[LIST.map(x=>x[0]),L]);assert.deepEqual(miss,[],L);
  await q.evaluate(()=>mfit194Navigate('training','exercises'));await q.waitForSelector('#mfitAnatomySubgroups button');await q.evaluate(()=>document.querySelector('#mfitAnatomySubgroups [onclick*="\'abductors\'"]').click());await q.waitForFunction(()=>document.querySelectorAll('#mfitExerciseCatalog .ex-row').length>=3&&![...document.querySelectorAll('#mfitExerciseCatalog .ex-row')].some(x=>/Seitenlage|Abduktoren ·|Maschine/.test(x.textContent)));
  assert.deepEqual(await q.evaluate(()=>[...document.querySelectorAll('#mfitExerciseCatalog .ex-row *')].filter(e=>e.getClientRects().length&&!e.closest('svg')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.textContent)),[],L);await q.context().close();}
});
