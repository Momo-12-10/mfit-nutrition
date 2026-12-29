// exercise pictures: every exercise has its files, muscles and the right kind of view; no picture is said so
const fs=require('fs'),assert=require('assert');
require('./lib/phone.js')('studio figures',async({phone})=>{
 for(const L of ['de','tr']){const p=await phone(L,320);
  const ids=await p.evaluate(()=>Object.entries(mfit3D.MUS).map(([i,m])=>[i,mfit3D.moves(i),m]));assert.ok(ids.length>100);
  for(const [i,mv,m] of ids){assert.ok(m.flat().every(x=>x>=1&&x<=18),i);const f=k=>fs.readFileSync('img/ex/'+i+'-'+k+'.webp');assert.ok(fs.existsSync('img/hero/'+i+'.webp'),i);assert.equal(f(0).equals(f(1)),!mv,i+' moves '+mv);}
  for(const [n,two,none] of [['Klimmzüge',1,0],['Unterarmstütz',0,0],['Tuck Front Lever',0,0],['Breites Rudern',1,0],['Meine eigene Übung',0,1]]){await p.evaluate(n=>{mfitUI.closeSheet();mfitOpen3D(n,'Rücken')},n);await p.waitForSelector('.m3-stage');
   assert.equal(await p.locator('.m3-play').count(),two,n);assert.equal(await p.locator('.m3-stage.no').count(),none,n);assert.ok(await p.locator('.m3-legend div').count(),n);
   const o=await p.evaluate(()=>{const e=document.querySelector('#m2Sheet');return [e.innerText,[...e.querySelectorAll('*')].some(x=>x.getClientRects().length&&x.getBoundingClientRect().right>innerWidth+1)]});assert.ok(!o[1],n+' too wide');if(L==='tr')assert.ok(!/Anfang|Ende\b|noch kein Bild/.test(o[0]),o[0]);}
  /* muscle figure: chosen muscles are coloured, the rest stays grey; week map, recovery and library use it */
  const px=await p.evaluate(async()=>{const o={};for(const i of [0,1,8,11,14,16,17,18]){const c=document.createElement('canvas');await mfitMusDraw(c,i?{[i]:'#f0301c'}:{});const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>200&&d[k]-d[k+1]>60)n++;o[i]=n;}return o;});assert.equal(px[0],0);for(const i of [1,8,11,14])assert.ok(px[i]>1500&&px[i]<60000,i+': '+px[i]);
  await p.evaluate(()=>{mfitUI.closeSheet();mfitOpen3D('Klimmzüge','Rücken')});await p.waitForFunction(()=>document.querySelector('#m2Sheet .mb canvas')?.dataset.m);assert.equal(await p.getAttribute('#m2Sheet .mb canvas','data-m'),await p.evaluate(()=>mfit3D.MUS.pullUp.flat().sort((a,b)=>a-b).join(' ')));
  await p.evaluate(()=>{mfitUI.closeSheet();workoutLogs.push({id:'x1',date:mfitUI.todayKey(),exercise:'Bankdrücken',muscle:'Brust',sets:6,reps:8,weight:60});mfitFun.recovery()});await p.waitForFunction(()=>/\b1\b/.test(document.querySelector('#m2Sheet .mb canvas')?.dataset.m||''));
  assert.equal(await p.evaluate(()=>[...document.scripts].some(s=>/mfit-3d\.js/.test(s.src))),false);
  await p.context().close();}
});
