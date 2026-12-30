// iPhone app whose page is shorter than the screen: page and windows go on to the lower edge; the bar behind the clock shows the same light as the page
const assert=require('assert');
require('./lib/phone.js')('edges',async({phone})=>{
 const p=await phone('de',375),M=()=>p.evaluate(()=>({b:document.querySelector('.mfit194-nav').getBoundingClientRect().bottom,h:innerHeight}));
 let m=await M();assert.equal(Math.round(m.b),m.h);
 await p.evaluate(()=>document.documentElement.style.setProperty('--edge-gap','41px'));m=await M();assert.equal(Math.round(m.b),m.h+41);
 await p.evaluate(()=>mfitOpen3D('Ring Rows','Rücken'));assert.equal(Math.round(await p.evaluate(()=>document.getElementById('m2Sheet').getBoundingClientRect().bottom)),m.h+41);
 const s=await p.evaluate(()=>{const g=getComputedStyle(document.getElementById('mfitTop')),b=getComputedStyle(document.body,'::before');return [g.backgroundImage===b.backgroundImage,g.backgroundImage.includes('gradient'),parseFloat(b.height)>300,g.backgroundColor===getComputedStyle(document.documentElement).backgroundColor]});assert.deepEqual(s,[true,true,true,true]);
 /* a second light may not stay when content moves below the bar */
 assert.equal(await p.evaluate(()=>{document.body.classList.add('fx-scrolled');return getComputedStyle(document.getElementById('mfitTop')).backgroundImage}),'none');
 await p.context().close();
});
