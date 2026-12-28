// heart rate zones: right numbers, careful for young people, nothing is stored or sent, translated, readable on a small phone
const assert=require('assert');require('./lib/phone.js')('pulse',async({phone,P,fit,shot})=>{
 const all=p=>p.evaluate(async()=>JSON.stringify([{...localStorage},{...sessionStorage},(await indexedDB.databases()).map(d=>d.name),document.cookie])),z=p=>p.locator('.pu-z em').allInnerTexts(),wait=(p,re)=>p.waitForFunction(r=>new RegExp(r).test(document.querySelector('.pu-r')?.innerText),re.source);
 const sent=[];const p=await phone('de',390,{mfit_profile:P(30)},r=>{sent.push(r.request().url());return r.abort();});
 /* reached from the tools, from the endurance form and by search */
 await p.evaluate(()=>mfit194Navigate('training','tools'));await p.locator('#mfit197-training-tools [data-pulse]').tap();await p.waitForSelector('#puR');assert.equal(await p.inputValue('#puA'),'30','age from the profile');await wait(p,/Trag Alter/);
 const before=await all(p);sent.length=0;
 await p.fill('#puR','60');await p.waitForSelector('.pu-z');assert.deepEqual(await z(p),['98–110','111–135','136–173','174+']);assert.match(await fit(p,'#m2Sheet','zones'),/187[\s\S]*10 Schläge/);await shot(p,'pulse1');
 await p.locator('.pu-o summary').tap();await p.fill('#puM','200');await p.waitForFunction(()=>/200/.test(document.querySelector('.pu-m').innerText));assert.deepEqual(await z(p),['102–115','116–143','144–185','186+']);
 for(const [r,re] of [['20',/zwischen 30 und 130/],['',/Trag Alter/]]){await p.fill('#puR',r);await wait(p,re);}await p.fill('#puR','60');await p.fill('#puM','90');await wait(p,/zwischen 120 und 230/);await p.fill('#puM','125');await p.fill('#puR','120');await wait(p,/passen nicht zusammen/);
 await p.fill('#puM','');await p.fill('#puR','105');await wait(p,/Auffälliger Ruhepuls/);
 /* young: no field for an own maximum, extra care, an own value typed before no longer counts */
 await p.fill('#puM','210');await p.fill('#puR','60');await p.fill('#puA','16');await wait(p,/Du wächst noch/);assert.equal(await p.locator('#puM').isVisible(),false);assert.equal(await p.locator('.pu-m b').innerText(),'197');await p.fill('#puA','12');await wait(p,/zwischen 14 und 100/);
 /* nothing kept, nothing sent, empty again next time, the profile is untouched */
 assert.equal(await all(p),before,'nothing stored');assert.deepEqual(sent,[],'nothing sent');await p.evaluate(()=>mfitUI.closeSheet());await p.evaluate(()=>mfitPulse.open());assert.equal(await p.inputValue('#puR'),'');assert.equal(await p.inputValue('#puA'),'30');await p.evaluate(()=>mfitUI.closeSheet());
 await p.evaluate(()=>mfitUI.act('endurance'));await p.locator('#m2Sheet [data-pulse]').tap();await p.waitForSelector('#puR');await p.evaluate(()=>mfitUI.closeSheet());
 assert.ok(await p.evaluate(()=>mfitSearch.find('ruhepuls').some(g=>g.items.some(x=>x.t==='Puls-Bereiche'))));
 /* zones never overlap and never leave a gap, whatever is typed */
 assert.deepEqual(await p.evaluate(()=>{const bad=[];for(let a=14;a<=100;a+=2)for(let r=30;r<=100;r+=5){const x=mfitPulse.zones(a,r);if(x.max-r<40)continue;x.z.forEach((q,i)=>{if(i<3&&(q[1]<q[0]||x.z[i+1][0]!==q[1]+1))bad.push([a,r,i]);});if(x.z[3][0]>x.max)bad.push([a,r]);}return bad;}),[]);await p.context().close();
 for(const L of ['en','ru','es','fr','tr']){const q=await phone(L,320,{mfit_profile:P(30)});await q.evaluate(()=>mfitPulse.open());await q.fill('#puR','105');await q.waitForSelector('.pu-z');await q.evaluate(()=>document.querySelectorAll('.pu details').forEach(d=>d.open=true));await q.waitForFunction(()=>!/Puls-|Ruhepuls|Schläge|Bereich|Alter|gerechnet|gespeichert|Arzt|Reden/.test(document.getElementById('m2Sheet').innerText));const t=await fit(q,'#m2Sheet',L);assert.ok(!/ (und|der|dein|nicht|du|zwischen) /.test(t),L+' '+t);
  assert.deepEqual(await q.evaluate(()=>[...document.querySelectorAll('.pu *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.textContent.slice(0,40))),[],L);
  for(const [a,r,m] of [['','',''],['12','60',''],['30','20',''],['30','60','90'],['30','120','125'],['16','60','']]){await q.fill('#puA',a);await q.fill('#puR',r);if(a==='30')await q.fill('#puM',m);await q.waitForFunction(()=>!/Bitte|Trag|passen|wächst/.test(document.querySelector('.pu-r').innerText));}
  await q.fill('#puA','30');await q.evaluate(()=>document.querySelector('#puM').value='');await q.fill('#puR','60');await q.waitForSelector('.pu-z');await q.evaluate(()=>document.querySelector('.pu-z').scrollIntoView({block:'center'}));await shot(q,'pulse-'+L);await q.context().close();}
});
