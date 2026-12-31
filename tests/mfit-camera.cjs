// barcode camera: a fake camera shows an EAN-13, MFit reads it by itself and opens the product
const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path');
const CODE='9001234567896',file=path.join(os.tmpdir(),'mfit-ean.y4m');
/* draw the bars into a video file */
const L='0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' '),R=L.map(x=>[...x].map(b=>1-b).join('')),G=R.map(x=>[...x].reverse().join(''));
const P='LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split(' ')[+CODE[0]];
const bits='101'+[...CODE.slice(1,7)].map((d,i)=>(P[i]==='L'?L:G)[+d]).join('')+'01010'+[...CODE.slice(7)].map(d=>R[+d]).join('')+'101';
const W=1280,H=720,M=3,x0=(W-bits.length*M)>>1,Y=Buffer.alloc(W*H,235);
for(let y=230;y<490;y++)for(let i=0;i<bits.length;i++)if(bits[i]==='1')Y.fill(20,y*W+x0+i*M,y*W+x0+(i+1)*M);
const frame=Buffer.concat([Buffer.from('FRAME\n'),Y,Buffer.alloc(W*H/2,128)]);
fs.writeFileSync(file,Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F15:1 Ip A1:1 C420jpeg\n`),...Array(15).fill(frame)]));
const phones=require('./lib/phone.js');phones.args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+file];
phones('camera',async({phone,fit,shot,P:prof})=>{
 const own=JSON.stringify([{id:'a',code:CODE,name:'Testjoghurt',brand:'Probe',unit:'g',kcal:70,protein:10,carbs:4,fat:1,fiber:0,sugar:4}]);
 let p=await phone('de',390,{mfit_profile:prof(25),mfit_own_products_v289:own});
 await p.evaluate(()=>mfitScan.start('Snack'));await p.waitForSelector('.sn video');await shot(p,'camera');
 await p.waitForSelector('.sn.ok',{timeout:15000});assert.equal(await p.locator('.sn-c').textContent(),CODE);await shot(p,'found');
 await p.waitForSelector('.sn',{state:'detached'});await p.waitForFunction(()=>/Testjoghurt/.test(document.getElementById('m2Sheet')?.innerText||''));
 await p.context().close();
 /* every language fits, the X closes and the camera is released */
 for(const l of ['en','ru','es','fr','tr']){p=await phone(l,320,{mfit_profile:prof(25),mfit_large_text:'1'});
  await p.evaluate(()=>{window.BarcodeDetector=class{static async getSupportedFormats(){return ['ean_13']}async detect(){return []}};const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>(window.cam=await g(c));});
  await p.evaluate(()=>mfitScan.start('Snack'));await p.waitForFunction(()=>window.cam);const t=await fit(p,'.sn','camera '+l);assert.ok(!/Rahmen|Nummer|eintippen/.test(t),l+' '+t);await shot(p,'camera-'+l);
  await p.click('.sn-x');assert.equal(await p.locator('.sn').count(),0);assert.equal(await p.evaluate(()=>window.cam.getTracks()[0].readyState),'ended');await p.context().close();}
 /* no camera: the number can be typed */
 p=await phone('de',390,{mfit_profile:prof(25)});await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw Error('no')};mfitScan.start('Snack');});await p.waitForSelector('#scCode');assert.equal(await p.locator('.sn').count(),0);await p.context().close();
});
