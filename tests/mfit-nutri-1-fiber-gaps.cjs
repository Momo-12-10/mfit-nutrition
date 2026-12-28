// a missing fibre value is shown as "keine Angabe", never as 0 g, and sums say "at least"
const assert=require('assert');require('./lib/phone.js')('fiber gaps',async({phone,ready,shot,fit})=>{
const J=(r,x)=>r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(x)});
const net=r=>{const u=r.request().url();if(u.includes('4006381333931'))return J(r,{status:1,product:{product_name:'Ohne Wert',brands:'M',nutriments:{'energy-kcal_100g':200,proteins_100g:5,carbohydrates_100g:30,fat_100g:5}}});if(u.includes('5901234123457'))return J(r,{status:1,product:{product_name:'Mit Null',brands:'M',nutriments:{'energy-kcal_100g':200,proteins_100g:5,carbohydrates_100g:30,fat_100g:5,fiber_100g:0}}});return r.abort();};
let p=await phone('de',390,{},net);await p.evaluate(()=>mfit194Navigate('nutrition','diary'));
/* list on the phone: empty field is unknown, a real 0 stays 0 */
const n=await p.evaluate(async()=>{await mfitProducts.load();const l=mfitProducts.byCode('4099200010243'),z=mfitProducts.byCode('9066001110200');return [l.fna,l.fiber,z.fna]});assert.deepEqual(n,[1,0,undefined]);
/* scan */
await p.evaluate(()=>mfitScan.look('4006381333931'));await p.waitForSelector('#fAmount');assert.match(await p.innerText('.f-nutri'),/keine Angabe\s*Ballaststoffe/);await shot(p,'f1-panel');await p.click('#m2Sheet [data-ok]');assert.equal(await p.evaluate(()=>data.at(-1).fna),1);
await p.evaluate(()=>mfitScan.look('5901234123457'));await p.waitForSelector('#fAmount');assert.match(await p.innerText('.f-nutri'),/0 g\s*Ballaststoffe/);await p.click('#m2Sheet [data-ok]');assert.equal(await p.evaluate(()=>data.at(-1).fna),undefined);
await p.evaluate(()=>{const f=mfitFoods.list.find(x=>x.name==='Vollkornbrot');mfitFood.log([[f,100]],'Snack')});
/* day, sheet, coach */
assert.match(await p.innerText('#m2Diary .m-fiber'),/≥ \d/);await p.click('#m2Diary .m-fiber');assert.match(await p.innerText('.fi-t'),/≥ [78]/);const s=await p.innerText('#m2Sheet');assert.match(s,/Ohne Wert\s*keine Angabe/);assert.ok(!/Mit Null/.test(s));await shot(p,'f1-sheet');await p.evaluate(()=>mfitUI.closeSheet());
/* editing, recents and own product keep it; a typed value ends it */
await p.evaluate(()=>mfitFood.editAt(data.findIndex(e=>e.fna)));await p.fill('#fAmount','50');await p.click('#m2Sheet [data-ok]');assert.equal(await p.evaluate(()=>data.find(e=>e.name==='Ohne Wert').fna),1);
await p.evaluate(()=>mfitScan.look('4006381333931'));await p.waitForSelector('#fAmount');await p.click('[data-fix]');assert.equal(await p.inputValue('#op_fiber'),'');await p.click('#m2Sheet [data-ok]');await p.waitForSelector('#fAmount');assert.match(await p.innerText('.f-nutri'),/keine Angabe/);await p.click('[data-fix]');await p.fill('#op_fiber','4');await p.click('#m2Sheet [data-ok]');await p.waitForSelector('#fAmount');assert.match(await p.innerText('.f-nutri'),/g\s*Ballaststoffe/);assert.ok(!/keine Angabe\s*Ballaststoffe/.test(await p.innerText('.f-nutri')));await p.evaluate(()=>mfitUI.closeSheet());
/* old form */
assert.equal(await p.evaluate(async()=>{const $=i=>document.getElementById(i);mfitUI.openManual('Snack');$('barcode').value='4099200010243';await lookupBarcode();$('amount').value='100';recalculateNutrition();addFood();return data.at(-1).fna}),1);
await p.reload();await ready(p);assert.equal(await p.evaluate(()=>data.filter(e=>e.fna).length),2);
/* a day with full values has no "at least" */
p=await phone();await p.evaluate(()=>{mfit194Navigate('nutrition','diary');mfitFood.log([[mfitFoods.list.find(x=>x.name==='Vollkornbrot'),100]],'Snack')});assert.ok(!/≥/.test(await p.innerText('#m2Diary .m-fiber')));await p.context().close();
for(const L of ['en','es','fr','ru','tr']){p=await phone(L,320,{},net);await p.evaluate(()=>mfitScan.look('4006381333931'));await p.waitForSelector('#fAmount');let t=await fit(p,'#m2Sheet .m2-sheet-body',L);await p.click('#m2Sheet [data-ok]');await p.evaluate(()=>mfitFiber.open());t+=await fit(p,'#m2Sheet .m2-sheet-body',L);assert.ok(!/Angabe|Diese Produkte|Menge kann/.test(t),L+t.match(/.*(Angabe|Diese Produkte|Menge kann).*/)?.[0]);await shot(p,'f1-'+L);await p.context().close();}
});
