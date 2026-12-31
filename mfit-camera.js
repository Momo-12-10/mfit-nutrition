/* MFit v309: the barcode camera. Full screen, reads on the phone itself, no pictures are kept or sent.
   Reader: the phone's own BarcodeDetector where it exists, else zxing-wasm from vendor/zxing (loaded when first needed). */
(function(){
'use strict';
const F=['ean_13','ean_8','upc_a','upc_e','code_128'],Z={ean_13:'EAN13',ean_8:'EAN8',upc_a:'UPCA',upc_e:'UPCE',code_128:'Code128'};
let lib=null,open=false;
const V=()=>document.querySelector('meta[name=mfit-version]')?.content||'';
/* the last digit of EAN and UPC-A checks the others: a misread does not pass */
const sum=c=>[...c].reverse().reduce((s,x,i)=>s+Number(x)*(i%2?3:1),0)%10===0;
async function reader(){
 if('BarcodeDetector' in window)try{const have=await window.BarcodeDetector.getSupportedFormats();if(have.includes('ean_13')){const d=new window.BarcodeDetector({formats:F.filter(f=>have.includes(f))});return async c=>(await d.detect(c)).map(x=>[x.rawValue,x.format]);}}catch(e){}
 lib=lib||new Promise((ok,no)=>{const s=document.createElement('script');s.src='./vendor/zxing/zxing-reader.min.js?v='+V();s.onload=ok;s.onerror=()=>{s.remove();lib=null;no(Error('reader'));};document.head.append(s);}).then(()=>window.ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,pre)=>p.endsWith('.wasm')?new URL('./vendor/zxing/zxing_reader.wasm?v='+V(),document.baseURI).href:pre+p},fireImmediately:true})).catch(e=>{lib=null;throw e;});
 await lib;
 const names=Object.fromEntries(Object.entries(Z).map(([k,v])=>[v,k]));
 return async c=>(await window.ZXingWASM.readBarcodes(c.getContext('2d').getImageData(0,0,c.width,c.height),{formats:Object.values(Z),tryHarder:true,tryRotate:true,tryDownscale:true,maxNumberOfSymbols:1})).map(x=>[x.text,names[x.format]||x.format]);
}
async function start(onCode,onFail,onType){
 if(typeof onCode!=='function'||open)return;
 if(!navigator.mediaDevices?.getUserMedia)return onFail?.();
 open=true;
 const o=document.createElement('div');o.className='sn';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Barcode scannen');
 o.innerHTML='<video playsinline muted autoplay></video><div class="sn-f" aria-hidden="true"><b></b><b></b><b></b><b></b><i></i></div><p class="sn-t" role="status">Barcode in den Rahmen halten</p><p class="sn-c" translate="no"></p><button type="button" class="sn-x" aria-label="Scanner schließen">×</button><div class="sn-b"><button type="button" data-light hidden aria-pressed="false">Licht</button><button type="button" data-zoom hidden translate="no"></button>'+(onType?'<button type="button" data-type>Nummer eintippen</button>':'')+'</div>';
 document.body.append(o);
 const video=o.querySelector('video'),frame=o.querySelector('.sn-f'),canvas=document.createElement('canvas');
 let stream=null,done=false,timer=0,last='';
 const close=()=>{if(done)return false;done=true;open=false;clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());document.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',away);o.remove();return true;};
 const key=e=>{if(e.key==='Escape'){e.stopPropagation();close();}},away=()=>{if(document.hidden)close();};
 document.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',away);
 o.querySelector('.sn-x').onclick=close;o.tabIndex=-1;o.focus({preventScroll:true});
 const typed=o.querySelector('[data-type]');if(typed)typed.onclick=()=>{if(close())onType();};
 try{
  const got=navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});
  const [s,read]=await Promise.all([got,reader().catch(e=>{got.then(s=>s.getTracks().forEach(t=>t.stop()),()=>{});throw e;})]);
  if(done){s.getTracks().forEach(t=>t.stop());return;}
  stream=s;video.srcObject=s;await video.play().catch(()=>{});
  const track=s.getVideoTracks()[0],can=track.getCapabilities?.()||{};
  const set=c=>track.applyConstraints({advanced:[c]});
  set({focusMode:'continuous'}).catch(()=>{});
  if(can.torch){const b=o.querySelector('[data-light]');b.hidden=false;b.onclick=async()=>{const on=b.getAttribute('aria-pressed')!=='true';try{await set({torch:on});b.setAttribute('aria-pressed',on);}catch(e){}};}
  /* many phones cannot focus very close: twice the zoom keeps the pack at a distance where the picture is sharp */
  if(can.zoom&&can.zoom.max>=2){const b=o.querySelector('[data-zoom]');let z=2;const zoom=()=>{set({zoom:z}).catch(()=>{});b.textContent=z+'×';};zoom();b.hidden=false;b.onclick=()=>{z=z===2?1:2;zoom();};}
  /* mostly only the part around the frame is read, every third time the whole picture */
  const grab=turn=>{const vw=video.videoWidth,vh=video.videoHeight;if(!vw)return false;const vb=video.getBoundingClientRect(),fb=frame.getBoundingClientRect(),k=Math.max(vb.width/vw,vb.height/vh),w=turn?vw:Math.min(vw,fb.width*1.15/k),h=turn?vh:Math.min(vh,fb.height*1.3/k),m=Math.min(1,1280/w);
   canvas.width=Math.round(w*m);canvas.height=Math.round(h*m);canvas.getContext('2d',{willReadFrequently:true}).drawImage(video,(vw-w)/2,(vh-h)/2,w,h,0,0,canvas.width,canvas.height);return true;};
  let n=0;
  const tick=async()=>{
   if(done)return;
   try{if(grab(++n%3===0))for(const [raw,fmt] of await read(canvas)){const code=String(raw).replace(/\D/g,'');
     if(done||!/^\d{8,14}$/.test(code))continue;
     const sure=fmt==='code_128'||fmt==='upc_e'?code===last:sum(code);last=code;if(!sure)continue;
     found(code);return;}}catch(e){}
   timer=setTimeout(tick,60);
  };
  const found=code=>{o.classList.add('ok');video.pause();o.querySelector('.sn-t').textContent='Barcode erkannt';o.querySelector('.sn-c').textContent=code;navigator.vibrate?.(60);timer=setTimeout(()=>{if(close())onCode(code);},450);};
  tick();
 }catch(e){if(close())onFail?.();}
}
window.startBarcode=start;
})();
