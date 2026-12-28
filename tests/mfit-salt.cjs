// salt: kept from scan and own products, 0 is a value, missing is "keine Angabe" and never 0, amount changes scale it, all languages, 320 px
const assert=require('assert');const J=(r,x)=>r.fulfill({status:200,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(x)});
const net=r=>{const u=r.request().url(),n={'energy-kcal_100g':250,proteins_100g:9,carbohydrates_100g:45,fat_100g:3,sugars_100g:3,fiber_100g:4};if(!u.includes('openfoodfacts'))return r.abort();
 if(u.includes('4006381333931'))return J(r,{status:1,product:{product_name_de:'Testbrot',brands:'A',nutriments:{...n,salt_100g:1.2}}});
 if(u.includes('5901234123457'))return J(r,{status:1,product:{product_name_de:'Testkäse',brands:'B',nutriments:{...n,sodium_100g:.8}}});
 if(u.includes('4000417025005'))return J(r,{status:1,product:{product_name_de:'Testohne',brands:'C',nutriments:n}});
 if(u.includes('4311501490037'))return J(r,{status:1,product:{product_name_de:'Testnull',brands:'D',nutriments:{...n,salt_100g:0}}});return r.abort();};
require('./lib/phone.js')('salt',async({phone,P,fit,shot})=>{
let p=await phone('de',390,{mfit_profile:P(25)},net);const last=()=>p.evaluate(()=>data.at(-1)),text=()=>p.innerText('#m2Sheet');
const scan=async(c,a)=>{await p.evaluate(c=>{mfitUI.closeSheet();mfitScan.look(c,'Snack')},c);await p.waitForSelector('#fAmount');await p.fill('#fAmount',String(a));};
/* nothing yet */
await p.evaluate(()=>mfitSalt.open());assert.match(await text(),/keine Angabe[\s\S]*höchstens 6 g[\s\S]*Scanne ein Produkt/);
await scan('4006381333931',150);assert.match(await p.innerText('.f-nutri'),/1,8 g\s*Salz/);await shot(p,'salt-amount');await fit(p,'#m2Sheet .f-nutri','amount');await p.click('#m2Sheet [data-ok]');assert.equal((await last()).salt,1.8);
await scan('5901234123457',50);await p.click('#m2Sheet [data-ok]');assert.equal((await last()).salt,1);/* sodium x 2.5 */
await scan('4311501490037',100);assert.match(await p.innerText('.f-nutri'),/0 g\s*Salz/);await p.click('#m2Sheet [data-ok]');assert.equal((await last()).salt,0);
await scan('4000417025005',100);assert.match(await p.innerText('.f-nutri'),/keine Angabe\s*Salz/);await p.click('#m2Sheet [data-ok]');assert.equal('salt' in await last(),false);
await p.evaluate(()=>mfitSalt.open());let t=await text();assert.match(t,/≥ 2,8 g/);assert.match(t,/Daher kommt es\s*Testbrot\s*1,8 g\s*Testkäse\s*1 g\s*Keine Angabe\s*Testohne/);assert.ok(!/Testnull/.test(t));await shot(p,'salt');
/* changing the amount changes the salt; a normal food without a value shows no salt field */
await p.evaluate(()=>{mfitUI.closeSheet();mfitFood.editAt(data.findIndex(e=>e.name==='Testbrot'))});await p.fill('#fAmount','300');await p.click('#m2Sheet [data-ok]');assert.equal(await p.evaluate(()=>data.find(e=>e.name==='Testbrot').salt),3.6);
await p.evaluate(()=>mfitFood.show(mfitFoods.list.find(f=>f.name==='Banane')));assert.ok(!/Salz/.test(await p.innerText('.f-nutri')));
/* above the guiding value, calmly */
await p.evaluate(()=>{mfitUI.closeSheet();mfitFood.editAt(data.findIndex(e=>e.name==='Testbrot'))});await p.fill('#fAmount','600');await p.click('#m2Sheet [data-ok]');await p.evaluate(()=>mfitSalt.open());assert.match(await text(),/mehr als empfohlen/);
/* own product: field empty = no value, 0 = no salt; kept after a restart; nonsense is refused */
await p.evaluate(()=>{mfitUI.closeSheet();mfitScan.create({})});await p.fill('#opName','Meine Suppe');await p.fill('#op_kcal','50');await p.fill('#op_carbs','5');await p.fill('#op_salt','120');await p.click('#m2Sheet [data-ok]');assert.match(await p.innerText('#m2Toast'),/passen nicht zusammen/);await p.fill('#op_salt','0,9');await p.click('#m2Sheet [data-ok]');await p.waitForSelector('#fAmount');await p.fill('#fAmount','400');await p.click('#m2Sheet [data-ok]');assert.equal((await last()).salt,3.6);
await p.reload();await p.waitForFunction(()=>window.mfitSalt&&window.mfitStarted&&!document.getElementById('m2Splash'));assert.equal(await p.evaluate(()=>mfitScan.own().find(x=>x.name==='Meine Suppe').salt),.9);assert.equal((await last()).salt,3.6);
await p.evaluate(()=>mfitScan.create(mfitScan.own().find(x=>x.name==='Meine Suppe')));assert.equal(await p.inputValue('#op_salt'),'0,9');await p.fill('#op_salt','');await p.click('#m2Sheet [data-ok]');await p.waitForSelector('#fAmount');assert.equal(await p.evaluate(()=>'salt' in mfitScan.own().find(x=>x.name==='Meine Suppe')),false);
/* found from "Was fehlt mir?" */
await p.evaluate(()=>mfitNutri.open());await p.click('[data-salt]');await p.waitForSelector('.sa');await p.context().close();
/* under 15: no amount for adults */
p=await phone('de',390,{mfit_profile:P(13)});await p.evaluate(()=>mfitSalt.open());assert.ok(!/6 g/.test(await text()));await p.context().close();
for(const l of ['en','ru','es','fr','tr'])for(const w of [320]){p=await phone(l,w,{mfit_profile:P(25),mfit_large_text:'1'},net);await scan('4006381333931',600);await fit(p,'#m2Sheet','amount '+l);await p.click('#m2Sheet [data-ok]');await scan('4000417025005',100);await p.click('#m2Sheet [data-ok]');await p.evaluate(()=>mfitSalt.open());await p.waitForTimeout(400);const s=await fit(p,'#m2Sheet','salt '+l);assert.ok(!/Salz|Heute|Gut zu|Richtwert|Angabe|empfohlen|Daher/.test(s),l+' '+s);await shot(p,'salt-'+l);await p.evaluate(()=>mfitScan.create({}));await p.waitForTimeout(300);assert.ok(!/Salz|Steht/.test(await text()),l);await p.context().close();}
});
