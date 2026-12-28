// lighter week: can be started any time, now or from next Monday, starts and ends by itself, translated
const assert=require('assert');require('./lib/phone.js')('light week',async({phone,P,fit,shot})=>{
 const at=async(p,t)=>{await p.clock.setFixedTime(new Date(t));await p.evaluate(()=>{mfitUI.refresh();mfit194Navigate('training','plan');});await p.waitForSelector('#mfitLightRow');};
 const row=(p,re)=>p.waitForFunction(r=>new RegExp(r).test(document.getElementById('mfitLightRow')?.textContent),re.source);
 const open=async p=>{await p.locator('#mfitLightRow').tap();await p.waitForSelector('#m2Sheet .ln-x');},sets=p=>p.evaluate(()=>mfitBasics.lighten([{name:'a',sets:5}])[0].sets);
 const p=await phone('de',390,{mfit_profile:P(25)});await at(p,'2027-03-10T10:00:00');/* a Wednesday */
 await row(p,/Weniger Sätze/);assert.equal(await sets(p),5);await open(p);assert.match(await fit(p,'#m2Sheet','sheet'),/früher auf[\s\S]*Pause brauchst du dafür nicht/);await shot(p,'light1');
 /* now */
 await p.locator('#m2Sheet [data-bs=light]').tap();await p.waitForFunction(()=>!document.getElementById('m2Sheet'));await row(p,/Läuft bis Sonntag/);assert.equal(await sets(p),3);
 await p.evaluate(()=>mfit194Navigate('today'));await p.waitForSelector('.lw-card.on');assert.match(await p.locator('.lw-card.on').innerText(),/gewohntes Gewicht/);await shot(p,'light2');
 await at(p,'2027-03-15T08:00:00');await row(p,/Weniger Sätze/);assert.equal(await sets(p),5,'over on Monday');
 /* next Monday */
 await open(p);await p.locator('#m2Sheet [data-bs=lightnext]').tap();await row(p,/Startet am Montag/);assert.equal(await sets(p),5,'not yet');await p.reload();await p.waitForFunction(()=>window.mfitStarted&&!document.getElementById('m2Splash'));
 await at(p,'2027-03-21T20:00:00');await row(p,/Startet am Montag/);assert.equal(await sets(p),5);await open(p);assert.equal(await p.locator('#m2Sheet [data-bs=light]').count(),0,'no start for the last hours of a Sunday');await p.evaluate(()=>mfitUI.closeSheet());
 await at(p,'2027-03-22T08:00:00');await row(p,/Läuft bis Sonntag/);assert.equal(await sets(p),3,'starts by itself');assert.equal(await p.evaluate(()=>mfitBasics.need()),'');
 await open(p);await p.locator('#m2Sheet [data-bs=lightoff]').tap();await row(p,/Weniger Sätze/);assert.equal(await sets(p),5);
 /* planned and cancelled: MFit may still offer one later */
 await open(p);await p.locator('#m2Sheet [data-bs=lightnext]').tap();await row(p,/Startet am Montag/);await open(p);await p.locator('#m2Sheet [data-bs=lightdrop]').tap();await row(p,/Weniger Sätze/);assert.equal(await p.evaluate(()=>JSON.parse(localStorage.mfit_light_v263).w),undefined);
 /* found by search */
 assert.ok(await p.evaluate(()=>mfitSearch.find('deload').some(g=>g.items.some(x=>x.t==='Leichte Woche'))));await p.context().close();
 for(const L of ['en','ru','es','fr','tr']){const q=await phone(L,320,{mfit_profile:P(25)});await at(q,'2027-03-10T10:00:00');await q.waitForFunction(()=>!/Leichte|Sätze/.test(document.getElementById('mfitLightRow').textContent));await open(q);await q.waitForFunction(()=>!/Woche|Sätze|Montag/.test(document.getElementById('m2Sheet').innerText));const t=await fit(q,'#m2Sheet',L);assert.ok(!/ (und|der|dein|nicht|du) /.test(t),L+' '+t);await shot(q,'light-'+L);
  await q.locator('#m2Sheet [data-bs=light]').tap();await q.waitForFunction(()=>mfitBasics.lightOn()&&!/Läuft|Sonntag/.test(document.getElementById('mfitLightRow').textContent));await q.context().close();}
});
