// every muscle filter lists exercises; dips and pull-ups are where people look for them; the light week really is lighter
const assert=require('assert');require('./lib/phone.js')('muscle filter',async({phone,P,shot})=>{
const p=await phone('de',390,{mfit_profile:P(25)});await p.evaluate(()=>mfit194Navigate('training','exercises'));await p.waitForSelector('#mfitExerciseCatalog .ex-row');
const groups=['lower','chest','back','shoulders','arms','core'],got={};
for(const g of groups){const subs=await p.evaluate(g=>{mfitSelectAnatomyGroup(g);return [...document.querySelectorAll('#mfitAnatomySubgroups button')].map(b=>b.getAttribute('onclick').match(/'(.+)'/)[1])},g);
 for(const s of subs)got[s==='all'?g:s]=await p.evaluate(s=>{mfitSelectAnatomySub(s);return [...document.querySelectorAll('#mfitExerciseCatalog .ex-row b')].map(b=>b.textContent)},s);}
assert.deepEqual(Object.keys(got).filter(k=>!got[k].length),[],'empty filters');assert.ok(got.chestLower.includes('Dips')&&got.triceps.includes('Dips'));assert.ok(got.lats.includes('Klimmzüge')&&got.biceps.includes('Klimmzüge'));
await p.fill('#mfitExerciseSearch','dips');await p.waitForFunction(()=>document.querySelectorAll('#mfitExerciseCatalog .ex-row').length===1);assert.match(await p.locator('#mfitExerciseCatalog .ex-row img').first().getAttribute('src'),/[dD]ip/);await p.click('#mfitExerciseCatalog .ex-row');await p.waitForSelector('#m2Sheet');await p.waitForTimeout(1200);assert.match(await p.innerText('#m2Sheet'),/Schultern tief halten/);await shot(p,'dips');
/* light week: about 60 % of the sets, never none */
await p.evaluate(()=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-(d.getDay()+6)%7);localStorage.setItem('mfit_light_v263',JSON.stringify({w:d.toLocaleDateString('sv')}))});assert.equal(await p.evaluate(()=>mfitBasics.lightOn()),true);
assert.deepEqual(await p.evaluate(()=>mfitBasics.lighten([1,2,3,4,5].map(n=>({name:'a',sets:n}))).map(e=>e.sets)),[1,1,2,2,3]);await p.context().close();
for(const l of ['en','ru','es','fr','tr']){const q=await phone(l,320,{mfit_profile:P(25)});await q.evaluate(()=>{mfit194Navigate('training','exercises');mfitSelectAnatomyGroup('chest');mfitSelectAnatomySub('chestLower')});await q.waitForSelector('#mfitExerciseCatalog .ex-row');await q.click('#mfitExerciseCatalog .ex-row');await q.waitForSelector('#m2Sheet');await q.waitForTimeout(400);assert.ok(!/Schultern|halten|Brust|Körpergewicht/.test(await q.innerText('#m2Sheet')),l);await q.context().close();}
});
