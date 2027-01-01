// iPhone app whose page is shorter than the screen: nothing is pushed below the edge, the strip below has the colour of the bar; the bar above is of the same colour
const assert=require('assert');
require('./lib/phone.js')('edges',async({phone})=>{
 const p=await phone('de',375),M=()=>p.evaluate(()=>({b:document.querySelector('.mfit194-nav').getBoundingClientRect().bottom,h:innerHeight}));
 let m=await M();assert.equal(Math.round(m.b),m.h);
 await p.evaluate(()=>{const r=document.documentElement;r.style.setProperty('--edge-gap','41px');r.classList.add('edge-short')});m=await M();assert.equal(Math.round(m.b),m.h,'the bar is not cut off');
 const c=()=>p.evaluate(()=>['html','.mfit194-nav','header.mfit-app-header','#mfitTop'].map(q=>getComputedStyle(document.querySelector(q)).backgroundColor));
 const [page,nav,head,top]=await c();assert.equal(head,top,'top bar in one colour');assert.equal(page,head,'strip below like the bars');assert.ok(nav.includes('0.97')||nav===page,nav);
 await p.evaluate(()=>mfitOpen3D('Ring Rows','Rücken'));assert.equal(Math.round(await p.evaluate(()=>document.getElementById('m2Sheet').getBoundingClientRect().bottom)),m.h);
 await p.context().close();
});
