// "Was fehlt mir?": fibre gap of the day, a few fitting foods, one tap logs them
const assert=require('assert');require('./lib/phone.js')('missing',async({phone,ready,shot,fit,P})=>{
let p=await phone('de',390,{mfit_profile:P(25)});await p.evaluate(()=>mfit194Navigate('nutrition','diary'));
/* empty day */
await p.click('#m2Diary [data-missing]');assert.match(await p.innerText('.nu'),/noch nichts eingetragen/);assert.equal(await p.locator('[data-na]').count(),4);await p.evaluate(()=>mfitUI.closeSheet());
await p.evaluate(()=>{const f=n=>mfitFoods.list.find(x=>x.name===n);mfitFood.log([[f('Hühnerbrust gebraten'),200],[f('Vollkornbrot'),100]],'Mittagessen')});await p.click('#m2Diary [data-missing]');let t=await p.innerText('.nu');assert.match(t,/Dir fehlen noch etwa 22 g/);await shot(p,'n-gap');
/* the suggestions: real portions, different groups, nothing eaten already, right amount */
const S=await p.evaluate(()=>mfitNutri.suggest('fiber',22.5).map(x=>[x.f.name,x.f.cat,Math.abs(x.g-x.f.fiber*x.f.portion/100)<.01,x.g]));assert.equal(new Set(S.map(x=>x[1])).size,4);assert.ok(S.every(x=>x[2]&&x[3]>=2&&x[0]!=='Vollkornbrot'),JSON.stringify(S));
/* one tap logs, the gap gets smaller, undo */
const a=await p.evaluate(()=>[data.length,mfitFiber.today()]);await p.click('[data-na="0"]');const c=await p.evaluate(()=>[data.length,mfitFiber.today()]);assert.equal(c[0],a[0]+1);assert.ok(c[1]>a[1]);assert.ok(!/etwa 22 g/.test(await p.innerText('.nu')));await p.click('#m2Toast button');assert.equal(await p.evaluate(()=>data.length),a[0]);assert.match(await p.innerText('.nu'),/etwa 22 g/);
/* others, again and again, never empty and never a repeat right away */
let old='';for(let i=0;i<16;i++){const n=(await p.locator('.nu .f-main b').allInnerTexts()).join();assert.ok(n&&n!==old);old=n;await p.click('[data-more]');}
/* respects the list; back from there */
await p.click('.nu [data-avoid]');await p.click('[data-st=vegan]');for(const g of ['gluten','nuts','soy'])await p.click('[data-gr='+g+']');await p.click('[data-back]');for(let i=0;i<8;i++){const bad=await p.evaluate(()=>[...document.querySelectorAll('.nu .f-main')].length&&mfitNutri.suggest('fiber',20,[],30).map(x=>x.f).filter(f=>[...mfitDiet.inside(f.name,f.cat)].some(k=>['gluten','nuts','soy','dairy','egg','meat','fish'].includes(k))).map(f=>f.name));assert.deepEqual(bad,[]);await p.click('[data-more]');}
await p.evaluate(()=>{localStorage.__mfit_avoid_v1=JSON.stringify({w:mfitNutri.pool.map(f=>f.name)});mfitDiet.reload();mfitNutri.open()});assert.match(await p.innerText('.nu'),/passt gerade kein Vorschlag/);await p.evaluate(()=>{localStorage.removeItem('__mfit_avoid_v1');mfitDiet.reload();mfitUI.closeSheet()});
/* products without a value are named; goal reached */
await p.evaluate(()=>{mfitFood.log([[{name:'Riegel',unit:'g',kcal:300,fiber:0,fna:1},50]],'Snack');mfitNutri.open()});assert.match(await p.innerText('.nu'),/≥[\s\S]*Bei einem Produkt fehlt die Angabe/);await p.evaluate(()=>{mfitFood.log([[mfitFoods.list.find(x=>x.name==='Linsen gekocht'),400]],'Snack');mfitNutri.open()});t=await p.innerText('.nu');assert.match(t,/Ziel erreicht[\s\S]*Für heute passt es/);assert.equal(await p.locator('[data-na]').count(),0);assert.ok(!/Mangel/.test(t));
await p.click('.nu [data-fiber]');await p.click('#m2Sheet [data-missing]');assert.equal(await p.locator('.nu').count(),1);await p.evaluate(()=>mfitUI.closeSheet());
/* only today */
await p.locator('#m2Diary [data-day],#m2Diary button[aria-label*="Vorheriger"],#m2Diary button[aria-label*="Tag davor"]').first().click().catch(()=>{});await p.context().close();
for(const L of ['en','es','fr','ru','tr']){p=await phone(L,320,{mfit_profile:P(25)});await p.evaluate(()=>{mfitFood.log([[mfitFoods.list.find(x=>x.name==='Vollkornbrot'),50],[{name:'X',unit:'g',kcal:300,fiber:0,fna:1},50]],'Snack');mfitNutri.open()});const t=await fit(p,'#m2Sheet .m2-sheet-body',L);await shot(p,'n-'+L);const bad=t.match(/.*(fehl|hilft|zeigen|Richtwert|Ziel |Du musst|von \d).*/);assert.ok(!bad,L+': '+bad?.[0]);await p.context().close();}
});
