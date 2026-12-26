// search: compound words, everyday names, and everything that worked before still comes first
const assert=require('assert');require('./lib/phone.js')('search',async({phone})=>{
let p=await phone();await p.evaluate(()=>mfitProducts.load());
const top=await p.evaluate(()=>{const o={};for(const q of ['Magertopfen','magerquark','Mager Topfen','Mannerschnitten','manner schnitten','Mannerwaffeln','Cevapcici','Ćevapčići','cevapi','Čevap','Hühnerreis','Tomatensalat','Kartoffelpüree','Vollkornbrot','Haferflocken','Skyr','Apfel','Banane','Semmel','Hühnerbrust','Döner','Butterkeks','Erdnussbutter','Reiswaffel','Kürbiskernöl','xyzqwertzuiop'])o[q]=mfitFoods.search(q,4).map(f=>f.name);return o});
const first=(q,n)=>assert.equal(top[q][0],n,q+': '+top[q]);
first('Magertopfen','Topfen mager');first('magerquark','Topfen mager');first('Mager Topfen','Topfen mager');first('Mannerschnitten','Manner Neapolitaner');first('manner schnitten','Manner Neapolitaner');first('Mannerwaffeln','Manner Neapolitaner');for(const q of ['Cevapcici','Ćevapčići','cevapi','Čevap'])first(q,'Cevapcici');
for(const q of ['Tomatensalat','Vollkornbrot','Haferflocken','Apfel','Banane','Semmel','Butterkeks','Erdnussbutter','Reiswaffel'])first(q,q);assert.match(top['Skyr'][0],/Skyr/);assert.match(top['Hühnerbrust'][0],/Hühnerbrust/);assert.match(top['Döner'][0],/Döner|Kebap/);assert.deepEqual(top['xyzqwertzuiop'],[]);
/* the whole table finds itself: no food got lost behind another */
const lost=await p.evaluate(()=>mfitFoods.list.filter(f=>!mfitFoods.search(f.name,6).some(x=>x.name===f.name)).map(f=>f.name));assert.deepEqual(lost,[]);
/* products too, and fast enough while typing */
assert.ok(await p.evaluate(()=>mfitProducts.search('Mannerschnitten',5).some(f=>/manner/i.test(f.brand+f.name))));
const ms=await p.evaluate(()=>{const t=performance.now();for(const q of ['mannerschn','magertopf','unbekanntesding','huhnerreispfanne'])mfitFoods.search(q,30);return (performance.now()-t)/4});assert.ok(ms<150,'slow '+ms);console.log('  ms per search',Math.round(ms));
/* plausible values, and counted as meat */
const c=await p.evaluate(()=>{const f=mfitFoods.list.find(x=>x.name==='Cevapcici');return [Math.abs(f.protein*4+f.carbs*4+f.fat*9-f.kcal)<8,[...mfitDiet.inside(f.name,f.cat)].includes('meat')]});assert.deepEqual(c,[true,true]);
await p.evaluate(()=>mfitFood.open('Snack'));await p.fill('#fSearch','Mannerschnitten');await p.waitForTimeout(300);assert.match(await p.innerText('#fList'),/^Manner Neapolitaner/);await p.context().close();
p=await phone('ru',320);assert.equal(await p.evaluate(()=>mfitFoods.search('чевапчичи',2)[0]?.name),'Cevapcici');await p.context().close();
});
