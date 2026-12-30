// isotretinoin guide and "face and body": no deficit tips under 18, when slim, ill or without details; the medicine is never stored; all languages, 320 px
const assert=require('assert');
require('./lib/phone.js')('care look',async({phone,P,fit,shot})=>{
const text=p=>p.innerText('#m2Sheet'),LESS=/Langsam Fett verlieren|Cut ansehen|Wann sehe ich/;
let p=await phone('de',390,{mfit_profile:P(25)});
await p.evaluate(()=>mfitCare.look());let t=await text(p);assert.match(t,/Langsam Fett verlieren[\s\S]*Fatburner und Hormone/);await shot(p,'look');await p.click('#m2Sheet [data-cut]');assert.match(await text(p),/Cut starten/);await p.click('#m2Sheet [data-look]');assert.match(await text(p),/Das hilft/);await p.click('#m2Sheet [data-salt]');await p.waitForSelector('.sa');
/* from the supplement tips: hidden until care is ticked */
await p.evaluate(()=>mfitSupps.tips());assert.equal(await p.locator('#suT [data-iso]').count(),0);await p.click('#suCare');await p.click('#suT [data-iso]');t=await text(p);assert.match(t,/Vitamin A und Lebertran[\s\S]*Tetrazykline[\s\S]*Sofort zum Arzt[\s\S]*schwanger/);assert.equal(await p.locator('[data-care]').count(),0);await shot(p,'iso');
await p.evaluate(()=>mfitCare.look());t=await text(p);assert.match(t,/Bitte zuerst nachfragen/);assert.ok(!LESS.test(t));await p.context().close();
/* the button keeps the list, switches suggestions off and stores no name of the medicine */
p=await phone('de',390,{mfit_profile:P(25),mfit_supps_v256:'{"list":[{"id":"a","name":"Kreatin"}],"log":{}}'});await p.evaluate(()=>mfitCare.iso());await p.click('#m2Sheet [data-care]');assert.equal(await p.locator('[data-care]').count(),0);const s=await p.evaluate(()=>[mfitSupps.get().list.length,mfitSupps.get().care,mfitSupps.advice().yes.length,JSON.stringify(localStorage)]);assert.deepEqual(s.slice(0,3),[1,true,0]);assert.ok(!/isotret|ciscutan/i.test(s[3]));
await p.evaluate(()=>mfitUI.closeSheet());await p.context().close();
for(const [n,o,say] of [['teen',{mfit_profile:P(16)},/Lass Diäten weg/],['slim',{mfit_profile:P(25,{weight:66})},/schon schlank/],['none',{},/fehlen noch Angaben/]]){p=await phone('de',390,o);await p.evaluate(()=>mfitCare.look());t=await text(p);assert.match(t,say,n);assert.ok(!LESS.test(t),n);await p.context().close();}
for(const l of ['en','ru','es','fr','tr']){p=await phone(l,320,{mfit_profile:P(25),mfit_large_text:'1'});let a='';await p.evaluate(()=>mfitCare.look());a+=await fit(p,'#m2Sheet','look '+l);await p.evaluate(()=>mfitCare.iso());a+=await fit(p,'#m2Sheet','iso '+l);await shot(p,'iso-'+l);await p.evaluate(()=>mfitLean.intro(true));a+=await fit(p,'#m2Sheet','cut '+l);const bad=a.match(/.*(Gesicht|nicht|Sofort|Muskel|Leber|Arzt|Fett|Körper).*/);assert.ok(!bad,l+' '+bad?.[0]);await p.context().close();}
});
