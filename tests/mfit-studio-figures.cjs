// exercise pictures: every exercise has its files, muscles and the right kind of view; no picture is said so
const fs=require('fs'),assert=require('assert');
require('./lib/phone.js')('studio figures',async({phone})=>{
 for(const L of ['de','tr']){const p=await phone(L,320);
  const r=await p.evaluate(async()=>{const M=(await mfit3D.load()).m.MOVES,o=[];for(const id in M){const a=mfit3D.MUS[id];if(!a)o.push(id+' muscles');else if(JSON.stringify(a)!==JSON.stringify([M[id].pri||[],M[id].sec||[]]))o.push(id+' other muscles');}return {o,ids:Object.keys(M).map(i=>[i,mfit3D.moves(i)])}});
  assert.deepEqual(r.o,[]);for(const [i,mv] of r.ids){const f=k=>fs.readFileSync('img/ex/'+i+'-'+k+'.webp');assert.ok(fs.existsSync('img/hero/'+i+'.webp'),i);assert.equal(f(0).equals(f(1)),!mv,i+' moves '+mv);}
  for(const [n,two,none] of [['Klimmzüge',1,0],['Unterarmstütz',0,0],['Tuck Front Lever',0,1],['Meine eigene Übung',0,1]]){await p.evaluate(n=>{mfitUI.closeSheet();mfitOpen3D(n,'Rücken')},n);await p.waitForSelector('.m3-stage');
   assert.equal(await p.locator('.m3-play').count(),two,n);assert.equal(await p.locator('.m3-stage.no').count(),none,n);assert.ok(await p.locator('.m3-legend div').count(),n);
   const o=await p.evaluate(()=>{const e=document.querySelector('#m2Sheet');return [e.innerText,[...e.querySelectorAll('*')].some(x=>x.getClientRects().length&&x.getBoundingClientRect().right>innerWidth+1)]});assert.ok(!o[1],n+' too wide');if(L==='tr')assert.ok(!/Anfang|Ende\b|noch kein Bild/.test(o[0]),o[0]);}
  await p.context().close();}
});
