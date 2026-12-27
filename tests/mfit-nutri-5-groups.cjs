// meat, fish, frozen and ready meals as groups of their own
const assert=require('assert');require('./lib/phone.js')('groups',async({phone,shot,fit})=>{
let p=await phone();const G=['Fleisch und Wurst','Fisch und Meeresfrüchte','Tiefkühl','Fertiggerichte'];
await p.evaluate(()=>mfitProducts.load());
const r=await p.evaluate(G=>G.map(g=>[mfitFoods.group(g).reduce((s,x)=>s+x[1].length,0),mfitProducts.byGroup(g).map(f=>f.name+' '+f.kcal)]),G);
for(const [i,n] of [[0,60],[1,35],[2,20],[3,14]])assert.ok(r[i][0]>=n,G[i]+' '+r[i][0]);assert.ok(r[0][1].length>=25&&r[1][1].length>=10,r[0][1].length+' '+r[1][1].length);if(process.env.LIST)console.log(r.map(x=>x[1].join('; ')).join('\n##'));
/* nothing lost, no double category */
assert.deepEqual(await p.evaluate(()=>[mfitFoods.cats.includes('Tiefkühl & Fertiggerichte'),mfitFoods.list.length,new Set(mfitFoods.cats).size===mfitFoods.cats.length]),[false,1187,true]);
await p.evaluate(()=>mfitFood.open('Mittagessen'));await p.click('[data-ft=all]');await shot(p,'g-all');
for(const g of G){await p.click('[data-fgroup="'+g+'"]');const t=await p.innerText('#fList');assert.ok(t.includes(g));const n=await p.locator('#fList [data-fopen]').count(),i=n-1,name=await p.locator('#fList [data-fopen] b').nth(i).innerText();if(g===G[0])await shot(p,'g-meat');await p.locator('#fList [data-fopen]').nth(i).click();assert.ok((await p.innerText('#m2Sheet')).includes(name),g+' '+name);await p.evaluate(()=>mfitFood.open('Mittagessen'));await p.click('[data-ft=all]');}
/* one tap adds the right one */
await p.click('[data-fgroup="Fisch und Meeresfrüchte"]');const nm=await p.locator('#fList [data-fopen] b').nth(5).innerText();await p.locator('#fList .f-row').nth(5).locator('button').nth(1).click();assert.equal(await p.evaluate(()=>data.at(-1).name),nm);
/* products that load late: the group stays open and grows */
await p.context().close();p=await phone();await p.evaluate(()=>{const o=mfitProducts.load;mfitProducts.load=()=>new Promise(r=>setTimeout(r,600)).then(()=>o());mfitFood.open('Snack')});await p.click('[data-ft=all]');await p.click('[data-fgroup="Fleisch und Wurst"]');const n1=await p.locator('#fList [data-fopen]').count();await p.waitForFunction(n=>document.querySelectorAll('#fList [data-fopen]').length>n,n1);assert.match(await p.innerText('.f-gh'),/Fleisch/);await p.click('#fList [data-ft=all]');await p.waitForTimeout(300);assert.equal(await p.locator('.f-gh').count(),0);await p.context().close();
for(const L of ['en','es','fr','ru','tr']){p=await phone(L,320);await p.evaluate(()=>mfitFood.open('Snack'));await p.click('[data-ft=all]');let t=await fit(p,'#m2Sheet .m2-sheet-body',L);await shot(p,'g-'+L);await p.locator('[data-fgroup]').first().click();t+=await fit(p,'#m2Sheet .m2-sheet-body',L);const bad=t.match(/^(Fleisch und Wurst|Fisch und Meeresfrüchte|Tiefkühl|Fertiggerichte|Passt auch dazu|Deine Marke).*/m);assert.ok(!bad,L+': '+bad?.[0]);await p.context().close();}
});
