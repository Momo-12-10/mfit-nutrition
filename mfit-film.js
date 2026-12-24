/* MFit v264: the month (or year) as a short upright video. Drawn on a canvas and recorded on the phone, nothing is uploaded. */
(function(){
'use strict';
const U=window.mfitUI,{toast,num}=U,W=720,H=1280,ONE=2500,D='"Sofia Sans Condensed",sans-serif',F='"Sofia Sans",sans-serif';
const type=()=>['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}});
const can=()=>typeof MediaRecorder==='function'&&!!HTMLCanvasElement.prototype.captureStream&&!!type();
const tr=t=>window.mfitTr?.(String(t))??String(t),out=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
let busy=false;
function frame(g,S,ms,o){
 const n=Math.min(S.length-1,Math.floor(ms/ONE)),t=(ms-n*ONE)/1000,x=S[n],last=n===S.length-1,li=n%4===1,bg=li?o.acc:n%4===3?'#1d2b38':'#0b0d0e',fg=li?'#0b0d0e':'#fff',a=out(t/.55);
 g.globalAlpha=1;g.fillStyle=bg;g.fillRect(0,0,W,H);
 /* soft shapes that drift */
 for(let i=0;i<3;i++){const px=W*(.15+.4*i)+Math.sin(ms/1300+i*2)*70,py=H*(.2+.3*i)+Math.cos(ms/1500+i)*80,r=210+60*i;g.globalAlpha=li?.12:.17;g.fillStyle=li?'#fff':[o.acc,'#4d8dff','#ff5f8a'][(i+n)%3];g.beginPath();g.arc(px,py,r,0,7);g.fill();}
 g.globalAlpha=1;const seg=(W-120-(S.length-1)*8)/S.length;for(let i=0;i<S.length;i++){g.globalAlpha=.3;g.fillStyle=fg;g.fillRect(60+i*(seg+8),64,seg,6);g.globalAlpha=1;g.fillRect(60+i*(seg+8),64,seg*(i<n?1:i>n?0:Math.min(1,t*1000/ONE)),6);}
 g.fillStyle=li?fg:o.acc;g.font='700 42px '+D;g.fillText('MFIT',60,136);
 let q=tr(x[0]);const m=q.match(/^(\+?)([\d.\s\u00a0,]*\d)(.*)$/);if(m&&t<.9&&!/^\d{4}$/.test(m[2])){const d=m[2].replace(/[.\s\u00a0,]/g,'');if(d.length<9&&!m[2].includes(',')&&!/\d{4}/.test(m[3]))q=m[1]+num(Math.round(Number(d)*out(t/.9)))+m[3];}
 let fs=190;const words=s=>s.split(' '),wrap=(s,f,max)=>{g.font=f;const l=[];let c='';words(s).forEach(w=>{if(c&&g.measureText(c+' '+w).width>max){l.push(c);c=w;}else c=c?c+' '+w:w;});l.push(c);return l;};
 const full=tr(x[0]);for(;;){g.font='700 '+fs+'px '+D;if(fs<60||Math.max(...words(full).map(w=>g.measureText(w).width))<=W-120&&wrap(full,g.font,W-120).length<=3)break;fs-=8;}
 const lines=wrap(q,'700 '+fs+'px '+D,W-120);let y=H*.5-(lines.length-1)*fs*.5;g.save();g.globalAlpha=a;g.translate((1-a)*-90,0);g.fillStyle=fg;lines.forEach((l,i)=>g.fillText(l,60,y+i*fs));g.restore();y+=(lines.length-1)*fs;
 const b=out((t-.25)/.55);g.save();g.globalAlpha=b;g.translate(0,(1-b)*40);const p=wrap(tr(x[1]),'600 46px '+F,W-120);p.forEach((l,i)=>g.fillText(l,60,y+84+i*56));y+=84+(p.length-1)*56;g.restore();
 const c=out((t-.5)/.55);g.save();g.globalAlpha=c*(li?.85:.72);wrap(tr(x[2]||''),'500 32px '+F,W-120).forEach((l,i)=>g.fillText(l,60,y+72+i*42));g.restore();
 if(last&&o.fig){const e=out((t-.15)/.6),h=430,w=h*o.fig.width/o.fig.height;g.globalAlpha=e;g.drawImage(o.fig,W-w-40,H-h*e-20,w,h);g.globalAlpha=1;}
}
async function make(label,S,end){
 if(busy)return;busy=true;const mime=type(),L=[...S.map((x,i)=>i?x:[x[0],x[1],'']).slice(0,9),[end.big,end.over,end.small]],T=L.length*ONE;
 const w=document.createElement('div');w.className='vi';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Video');w.innerHTML='<div class="vi-b"><canvas width="'+W+'" height="'+H+'"></canvas></div><p role="status">Dein Video entsteht. Lass die App kurz offen.</p><span class="m2-bar"><span></span></span><button type="button" class="secondary m2-block" data-x>Abbrechen</button>';document.body.appendChild(w);
 const c=w.querySelector('canvas'),g=c.getContext('2d'),bar=w.querySelector('.m2-bar span'),say=t=>w.querySelector('p').textContent=t;let stop=false,rec=null,url='';
 const close=()=>{stop=true;busy=false;try{if(rec?.state!=='inactive')rec?.stop();}catch(e){}w.remove();if(url)URL.revokeObjectURL(url);document.removeEventListener('keydown',key);},key=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',key);w.querySelector('[data-x]').onclick=close;
 try{await Promise.all([document.fonts.load('700 100px "Sofia Sans Condensed"'),document.fonts.load('500 40px "Sofia Sans"'),document.fonts.load('600 40px "Sofia Sans"')]);}catch(e){}
 const o={acc:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#a8f03a',fig:null};try{const p=JSON.parse(localStorage.getItem('mfit_figure_v254')||'{}').p,im=new Image();if(typeof p==='string'&&p.startsWith('data:image/')){im.src=p;await im.decode();o.fig=im;}}catch(e){}
 if(stop)return;frame(g,L,0,o);
 try{
  const stream=c.captureStream(30),parts=[];rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4e6});rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
  const done=new Promise((r,j)=>{rec.onstop=r;rec.onerror=()=>j(Error('rec'));});rec.start(500);
  /* time only runs while the picture is visible */
  let t=0,l=performance.now();await new Promise((r,j)=>{const step=n=>{try{if(stop)return r();t+=Math.max(0,Math.min(100,n-l));l=n;frame(g,L,Math.min(T-1,t),o);bar.style.width=Math.min(100,t/T*100)+'%';t<T+250?requestAnimationFrame(step):r();}catch(e){j(e);}};requestAnimationFrame(step);});
  if(stop)return;rec.stop();await done;if(stop)return;const kind=mime.split(';')[0],blob=new Blob(parts,{type:kind});if(blob.size<2000)throw Error('empty');
  const file=new File([blob],'mfit-video.'+(kind==='video/mp4'?'mp4':'webm'),{type:kind});url=URL.createObjectURL(blob);w.querySelector('.vi-b').innerHTML='<video playsinline muted loop autoplay controls></video>';w.querySelector('video').src=url;say('Fertig! Das Video liegt nur auf deinem Handy.');w.querySelector('.m2-bar').remove();
  const s=document.createElement('button');s.type='button';s.className='m2-block';s.textContent='Video teilen';w.querySelector('[data-x]').before(s);w.querySelector('[data-x]').textContent='Schließen';window.mfitMotion?.party();
  s.onclick=async()=>{try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const a=document.createElement('a');a.href=url;a.download=file.name;a.click();toast('Video gespeichert');}}catch(e){if(e?.name!=='AbortError')toast('Das Video konnte nicht geteilt werden.');}};window.mfitFilm.last=file;
 }catch(e){if(!stop){close();toast('Dein Handy kann das Video nicht erstellen. Nimm stattdessen das Bild.');}}
}
window.mfitFilm={can,make,frame,last:null};
})();
