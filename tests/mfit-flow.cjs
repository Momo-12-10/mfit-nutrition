// smooth movement: every sheet exists with 32 pictures, the figure moves, stops at start and end; without the sheet or with reduced motion the two pictures stay
const fs=require('fs'),assert=require('assert');
require('./lib/phone.js')('flow',async({phone})=>{
 const p=await phone('de',320),ids=await p.evaluate(()=>Object.keys(mfit3D.MUS).filter(mfit3D.flows));assert.ok(ids.length>=19);
 assert.deepEqual(ids.map(i=>i+'.webp').sort(),fs.readdirSync('img/move').sort());for(const i of ids)assert.ok(await p.evaluate(i=>mfit3D.moves(i),i),i);
 const bad=await p.evaluate(async ids=>{const o=[];for(const i of ids){const m=new Image();m.src='./img/move/'+i+'.webp';await m.decode().catch(()=>0);if(m.naturalWidth!==3840||m.naturalHeight!==2880)o.push(i);}return o;},ids);assert.deepEqual(bad,[]);
 const open=async n=>{await p.evaluate(n=>{mfitUI.closeSheet();mfitOpen3D(n,'Brust')},n);await p.waitForSelector('.m3-stage');},X=()=>p.evaluate(()=>+document.querySelector('.m3-stage canvas').dataset.x);
 const tick=async f=>{for(let i=0;i<60;i++){if(await p.evaluate(f))return;await new Promise(r=>setTimeout(r,60));}throw Error('never: '+f);};
 await open('Liegestütze');await new Promise(r=>setTimeout(r,600));assert.equal(await p.locator('.m3-stage canvas').count(),0,'reduced motion');await p.emulateMedia({reducedMotion:'no-preference'});
 await open('Liegestütze');await tick(()=>!!document.querySelector('.m3-stage.flow canvas'));
 await p.click('#m2Sheet [data-pos="1"]');await tick(()=>document.querySelector('.m3-stage canvas').dataset.x==='1.00');assert.equal(await p.getAttribute('.m3-play','aria-label'),'Abspielen');
 const shot=()=>p.evaluate(()=>{const c=document.querySelector('.m3-stage canvas');return [...c.getContext('2d').getImageData(0,0,640,480).data].filter((_,i)=>i%4===0)});const e=await shot();
 await p.click('#m2Sheet [data-pos="0"]');await tick(()=>document.querySelector('.m3-stage canvas').dataset.x==='0.00');const a=await shot();let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-e[i])>60)n++;assert.ok(n>3000,'moves '+n);
 await p.click('.m3-play');await tick(()=>{const x=+document.querySelector('.m3-stage canvas').dataset.x;return x>.1&&x<.95});
 await open('Klimmzüge');await new Promise(r=>setTimeout(r,500));assert.equal(await p.locator('.m3-stage canvas').count(),0);assert.equal(await p.locator('.m3-play').count(),1);
 await p.route('**/img/move/**',r=>r.abort());await open('Dips an der Stange');await new Promise(r=>setTimeout(r,500));assert.equal(await p.locator('.m3-stage>img').count(),2);
 await p.context().close();
});
