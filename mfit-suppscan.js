/* MFit v258: read a supplement pack. The photo is read on the phone (Tesseract, Apache 2.0, vendor/ocr) and is not kept. Barcodes go to Open Food Facts.
   Everything found is shown for checking first. Limits: BfR amounts for supplements, creatine 3 g, caffeine 400 mg, beta-alanine below 1.2 g. */
(function(){
'use strict';
const U=window.mfitUI,S=window.mfitSupps,{sheet,closeSheet,toast,ico,esc,num}=U;
/* name | words on packs | most per day | unit | 18+ */
const N={
 kreatin:['Kreatin',/(?:kreatin|creatin|креатин)[a-zа-я]*(?:[ -]*mono ?h[yv]drat[a-z]*)?/,3000,'mg',1],
 koffein:['Koffein',/(?:koffein|[ck]affein[e]?|кофеин)/,400,'mg',1],
 vitd:['Vitamin D',/(?:vitamin|vit\.?|витамин)\s*[dд]\s*[23₃]?(?![a-zа-я])/,20,'µg'],
 b12:['Vitamin B12',/(?:vitamin|vit\.?|витамин)\s*[bв]\s*12/,25,'µg'],
 b6:['Vitamin B6',/(?:vitamin|vit\.?|витамин)\s*[bв]\s*6/,.9,'mg'],
 vitc:['Vitamin C',/(?:vitamin|vit\.?|витамин)\s*[cс](?![a-zа-я])/,250,'mg'],
 vite:['Vitamin E',/(?:vitamin|vit\.?|витамин)\s*[eе](?![a-zа-я])/,30,'mg'],
 k2:['Vitamin K2',/(?:vitamin|vit\.?|витамин)\s*[kк]\s*2/,25,'µg'],
 k1:['Vitamin K1',/(?:vitamin|vit\.?|витамин)\s*[kк]\s*1?(?![2a-zа-я])/,80,'µg'],
 folat:['Folsäure',/(?:folsäure|folsaure|folate?|folic acid|фолиев[а-я]* кислот[а-я]*)/,200,'µg'],
 magnesium:['Magnesium',/(?:magnesium|магни[йя])(?![a-zäöüа-я])/,250,'mg'],
 zink:['Zink',/(?:zink|zinc|цинк)(?![a-zäöüа-я])/,6.5,'mg'],
 eisen:['Eisen',/(?:eisen|iron|железо)(?![a-zäöüа-я])/,6,'mg'],
 calcium:['Calcium',/(?:[ck]al[cz]ium|кальци[йя])(?![a-zäöüа-я])/,500,'mg'],
 kalium:['Kalium',/(?:kalium|potassium|кали[йя])(?![a-zäöüа-я])/,500,'mg'],
 jod:['Jod',/(?:jod|iodine|йод)(?![a-zäöüа-я])/,100,'µg'],
 selen:['Selen',/(?:selen|selenium|селен)(?![a-zäöüа-я])/,40,'µg'],
 omega:['Omega-3',/(?:omega|омега)[- ]*3[^\d\n]{0,24}?(?=\d)/,1500,'mg'],
 betaala:['Beta-Alanin',/(?:beta|β|бета)[- ]*alanine?|бета[- ]*аланин/,1190,'mg',1],
 citrullin:['Citrullin',/(?:l-?)?citrulline?|цитруллин/,0,'mg',1],
 protein:['Protein',/(?:protein|eiweiß|eiweiss|белок)(?![a-zäöüа-я])/,0,'g']};
const UN={mg:'mg',rng:'mg',g:'g',kg:null,ie:'IE','i.e.':'IE','i.e':'IE',iu:'IE',ме:'IE',мг:'mg',г:'g',мкг:'µg',mcg:'µg'};
/* amount in the usual unit of the nutrient */
function norm(k,v,u){const d=N[k][3];let g;if(u==='IE'){if(k!=='vitd')return null;return v/40;}g=u==='g'?v*1e6:u==='mg'?v*1e3:v;return d==='g'?g/1e6:d==='mg'?g/1e3:g;}
const WORD={ein:1,eine:1,einer:1,eins:1,one:1,zwei:2,two:2,drei:3,three:3,vier:4,four:4,одна:1,одну:1,две:2,три:3},FORM='(?:kapsel|kapseln|tabletten?|presslinge?|dragees?|gummies|softgels?|capsules?|tablets?|капсул[а-я]*|таблет[а-я]*)',CNT='(\\d{1,2}|ein|eine|einer|zwei|drei|vier|one|two|three|four|одна|одну|две|три)';
const cnt=x=>x?Number(x)||WORD[x]||0:0;
/* small reading mistakes: "rägnesium" is magnesium */
const KNOWN=['magnesium','kreatin','creatin','koffein','caffeine','calcium','kalium','folsäure','tabletten','tablette','kapseln','kapsel','vitamin','täglich','monohydrat'],dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}return p[b.length];};
const mend=t=>t.replace(/[a-zäöüß]{6,}/g,w=>{if(KNOWN.includes(w))return w;return KNOWN.find(k=>Math.abs(k.length-w.length)<2&&dist(k,w)<=(k.length>8?2:1))||w;});
function parse(text){
 const raw=mend(String(text||'').toLowerCase()).replace(/[|]/g,' ').replace(/(\d)\s*,\s*(\d)/g,'$1.$2').replace(/(\d)\.(\d{3})(?!\d)(?=\s*(?:mg|ie|i\.e))/g,'$1$2').replace(/[ \t]+/g,' '),lines=raw.split('\n').map(x=>x.trim()).filter(Boolean),out={};
 for(const k in N){if(k==='omega')continue;for(let i=0;i<lines.length;i++){const m=lines[i].match(N[k][1]);if(!m)continue;let rest=lines[i].slice(m.index+m[0].length);
   if(!/\d/.test(rest)&&lines[i+1]&&!Object.values(N).some(n=>n[1].test(lines[i+1])))rest+=' '+lines[i+1];
   /* stop at the next nutrient in the same line */
   let cut=rest.length;for(const j in N)if(j!==k){const q=rest.match(N[j][1]);if(q&&q.index<cut)cut=q.index;}rest=rest.slice(0,cut);
   const v=[...rest.matchAll(/(\d+(?:\.\d+)?)\s*(rng|mg|mcg|мкг|мг|ie\b|i\.? ?e\.?|iu\b|ме|[uµμpyj]g\b|g\b|г)/g)].map(x=>{let u=x[2].replace(/\s/g,'');u=/^[uµμpyj]g$/.test(u)?'µg':/^i\.?e\.?$/.test(u)?'IE':UN[u];return u?norm(k,Number(x[1]),u):null;}).filter(x=>x>0);
   if(v.length){const x=Math.min(...v);if(!(k in out)||/davon|element/.test(lines[i]))out[k]=x;}}}
 /* omega 3: EPA and DHA together */
 const e=raw.match(/epa\)?[^\d\n]{0,30}(\d+(?:\.\d+)?)\s*(mg|g)\b/),d=raw.match(/dha\)?[^\d\n]{0,30}(\d+(?:\.\d+)?)\s*(mg|g)\b/);if(e||d)out.omega=[e,d].filter(Boolean).reduce((a,x)=>a+Number(x[1])*(x[2]==='g'?1000:1),0);else{const o=raw.match(/(?:omega|омега)[- ]*3[^\d\n]{0,40}(\d+(?:\.\d+)?)\s*(mg|g)\b/);if(o)out.omega=Number(o[1])*(o[2]==='g'?1000:1);}
 if(out.kreatin&&/mono ?h[yv]drat/.test(raw))out.mono=true;
 const f=raw.replace(/\n/g,' ');let per=0,day=0,m;
 if((m=f.match(new RegExp('(?:tagesdosis|tagesportion|tagesverzehr[a-z]*|portion|serving|порци[а-я]*)[^\\d.]{0,24}\\(?\\s*(?:=\\s*)?'+CNT+'\\s*'+FORM))))per=day=cnt(m[1]);
 if((m=f.match(new RegExp('(?:pro|je|per|на)\\s+'+CNT+'?\\s*'+FORM))))per=cnt(m[1])||1;
 if((m=f.match(new RegExp('(?:täglich|tag|daily|day|день|ежедневно|verzehrempfehlung|einnahme|dosierung)[^.\\d]{0,40}?'+CNT+'\\s*(?:-\\s*\\d\\s*)?(?:x\\s*)?'+FORM)))||(m=f.match(new RegExp(CNT+'\\s*(?:-\\s*\\d\\s*)?'+FORM+'\\s*(?:täglich|pro tag|am tag|daily|per day|a day|в день)')))||(m=f.match(new RegExp(FORM+'[^.\\d]{0,12}'+CNT+'\\s*(?:x|mal)\\s*(?:täglich|am tag)'))))day=cnt(m[1])||day;
 const bad=(f.match(/ostarin|ligandrol|\bsarms?\b|rad[- ]?140|mk[- ]?677|clenbuterol|dmaa|ephedrin|stanozolol|oxandrolon|yohimb|synephrin|bitterorange/)||[])[0],care=(f.match(/ashwagandha|withania|melatonin|johanniskraut|grünteeextrakt|grüntee-extrakt/)||[])[0];
 const med=/arzneimittel|verschreibungspflicht|rezeptpflicht|apothekenpflicht|packungsbeilage|gebrauchsinformation|zul\.? ?-?nr|z\.? ?nr\.?:? ?\d|filmtablett|ibuprofen|paracetamol|diclofenac|metformin|levothyrox|antibiotik|лекарственн/.test(f)&&!/nahrungsergänzung/.test(f);
 const mono=!!out.mono;delete out.mono;
 return {nut:out,per:per||0,day:day||0,bad,care,med,mono};
}
const limit=(k,mono)=>k==='kreatin'&&mono?3410:N[k][2];
/* never above a limit and never above the pack */
function plan(r,others={}){
 const per=Math.max(1,r.per||1),rows=Object.keys(r.nut).filter(k=>N[k]&&(r.nut[k]>0||r.nut[k]===0)).map(k=>({k,one:r.nut[k]/per,max:limit(k,r.mono),other:others[k]||0}));let n=r.day||null;
 rows.forEach(x=>{if(x.max&&x.one>0){const m=Math.floor((x.max-x.other)/x.one+.02);n=n===null?m:Math.min(n,m);}});
 return {n:n===null?null:Math.max(0,n),rows,over:rows.filter(x=>x.max&&x.one+x.other>x.max*1.02)};
}
/* ---------- text recognition ---------- */
let lib=null,worker=null,lang='',prog=()=>{};
const V=(document.currentScript?.src.match(/\?v=\d+/)||[''])[0];
const script=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>no(Error('load'));document.head.appendChild(e);});
async function read(canvas){
 const l=window.mfitLang?.()==='ru'?'rus+deu':'deu',base=new URL('./vendor/ocr/',location.href).href;
 if(!lib)lib=script('./vendor/ocr/tesseract.min.js'+V).catch(e=>{lib=null;throw e});await lib;
 if(worker&&lang!==l){await worker.terminate();worker=null;}
 if(!worker){const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]));worker=await Tesseract.createWorker(l.split('+'),1,{workerPath:base+'worker.min.js',corePath:base+(simd?'tesseract-core-simd-lstm.wasm.js':'tesseract-core-lstm.wasm.js'),langPath:base.replace(/\/$/,''),workerBlobURL:false,logger:m=>prog(m)});lang=l;await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});}
 const a=(await worker.recognize(canvas)).data.text;let p=parse(a);
 /* small print in columns: a second look with another layout */
 if(!Object.keys(p.nut).length){await worker.setParameters({tessedit_pageseg_mode:'11'});const b=(await worker.recognize(canvas)).data.text;await worker.setParameters({tessedit_pageseg_mode:'6'});return a+'\n'+b;}
 return a;
}
async function prepare(file){
 const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight,k=Math.min(2.200,Math.max(.1,2100/Math.max(w,h))),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,c.width,c.height);
  const W=c.width,Hh=c.height,d=x.getImageData(0,0,W,Hh),p=d.data,G=new Uint8Array(W*Hh);for(let j=0;j<G.length;j++){const g=(p[j*4]*77+p[j*4+1]*151+p[j*4+2]*28)>>8;G[j]=g;}
  /* shadows and light spots: compare every point with the paper around it */
  const B=Math.max(24,Math.round(Math.max(W,Hh)/44)),bw=Math.ceil(W/B),bh=Math.ceil(Hh/B),lo=new Float32Array(bw*bh),hi=new Float32Array(bw*bh),ht=new Uint32Array(256);let dark=0;
  for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){ht.fill(0);let n=0;for(let y=by*B;y<Math.min(Hh,by*B+B);y+=2)for(let q=bx*B;q<Math.min(W,bx*B+B);q+=2){ht[G[y*W+q]]++;n++;}const pc=f=>{let s=0,i=0;while(i<255&&s<n*f)s+=ht[i++];return i;};const l=pc(.08),m=pc(.5),u=pc(.85);lo[by*bw+bx]=l;hi[by*bw+bx]=u;if(u-l>45)dark+=(u-m>m-l)?1:-1;}
  const inv=dark>0;if(inv){for(let j=0;j<G.length;j++)G[j]=255-G[j];for(let j=0;j<lo.length;j++)hi[j]=255-lo[j];}
  const at=(X,Y)=>hi[Math.min(bh-1,Math.max(0,Y))*bw+Math.min(bw-1,Math.max(0,X))];
  for(let y=0;y<Hh;y++){const fy=y/B-.5,y0=Math.floor(fy),ty=fy-y0;for(let q=0;q<W;q++){const fx=q/B-.5,x0=Math.floor(fx),tx=fx-x0,bg=(at(x0,y0)*(1-tx)+at(x0+1,y0)*tx)*(1-ty)+(at(x0,y0+1)*(1-tx)+at(x0+1,y0+1)*tx)*ty,v=Math.max(0,Math.min(255,(G[y*W+q]/Math.max(20,bg)-.42)*490)),j=(y*W+q)*4;p[j]=p[j+1]=p[j+2]=v;}}
  x.putImageData(d,0,0);return c;}finally{URL.revokeObjectURL(u);}
}
/* ---------- windows ---------- */
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>';
function open(prev){
 const v=S.get();if(v.care){const b=sheet('Packung scannen','<div class="su-w"><b>Bitte zuerst nachfragen</b><p>Du hast angegeben, dass du krank bist, schwanger bist, stillst oder Medikamente nimmst. Dann rechne ich dir nichts aus. Frag bitte Arzt oder Apotheke.</p></div><button type="button" class="secondary m2-block" data-sux="tips">Angaben ändern</button>');return b;}
 const b=sheet('Packung scannen','<div class="sc-hero" aria-hidden="true">'+mfitSym('💊')+'</div><p>Fotografiere die Tabelle mit den Mengen, meistens auf der Rückseite. MFit liest sie und rechnet aus, wie viele Tabletten passen.</p><button type="button" class="m2-block" data-cam>'+CAM+'Tabelle fotografieren</button><button type="button" class="secondary m2-block" data-pic>Foto auswählen</button><button type="button" class="secondary m2-block" data-bar>Barcode scannen</button><ul class="sc-t"><li>Gerade von oben und ganz nah ran</li><li>Viel Licht, keine Spiegelung</li><li>Nur die Tabelle, ohne Hintergrund</li></ul><p class="m2-fine">Das Foto wird nur auf deinem Handy gelesen und danach verworfen. Beim ersten Mal lädt MFit dafür etwa 6 MB. Der Barcode wird an Open Food Facts geschickt. Nur für Nahrungsergänzung, nicht für Medikamente.</p>',{tall:true});
 const pick=cam=>{const i=document.createElement('input');i.type='file';i.accept='image/*';if(cam)i.capture='environment';i.style.display='none';document.body.appendChild(i);i.addEventListener('cancel',()=>i.remove());i.onchange=()=>{const f=i.files[0];i.remove();if(f)scan(f,prev);};i.click();};
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if('cam' in d)pick(true);else if('pic' in d)pick(false);else if('bar' in d){closeSheet();barcode();}});
}
async function scan(file,prev){
 const b=sheet('Packung scannen','<div class="sc-w"><i class="sc-scan" aria-hidden="true">'+mfitSym('💊')+'</i><b>MFit liest die Packung …</b><span class="m2-bar"><span style="width:4%"></span></span><small>Das dauert ein paar Sekunden.</small></div>'),bar=b.querySelector('.m2-bar span');prog=m=>{if(m.status==='recognizing text'&&bar.isConnected)bar.style.width=Math.round(30+m.progress*70)+'%';else if(bar.isConnected)bar.style.width=Math.max(parseFloat(bar.style.width),Math.min(30,6+(m.progress||0)*24))+'%';};
 let t='';try{t=await read(await prepare(file));}catch(e){if(b.isConnected){closeSheet();toast(navigator.onLine===false?'Beim ersten Mal brauchst du dafür Internet.':'Das Foto konnte nicht gelesen werden.');open(prev);}return;}
 if(!b.isConnected)return;const r=parse(t);if(prev){r.nut={...prev.nut,...r.nut};r.per=r.per||prev.per;r.day=r.day||prev.day;r.mono=r.mono||prev.mono;r.bad=r.bad||prev.bad;r.care=r.care||prev.care;r.med=r.med||prev.med;}result(r);
}
function barcode(){window.startBarcode(async code=>{toast('Suche Produkt …');let x=null;try{const ac=new AbortController();setTimeout(()=>ac.abort(),8000);const q=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields=product_name,product_name_de,brands,nutriments,serving_size,ingredients_text',{signal:ac.signal});const j=await q.json();if(j.status===1)x=j.product;}catch(e){}
  const r=x&&fromProduct(x);if(!r||!Object.keys(r.nut).length){open();toast(x?'Zu diesem Produkt fehlen die Mengen. Mach ein Foto von der Tabelle.':'Produkt nicht gefunden. Mach ein Foto von der Tabelle.');return;}result(r);},()=>{open();toast('Die Kamera ist nicht verfügbar.');});}
const OFF={koffein:'caffeine',vitd:'vitamin-d',b12:'vitamin-b12',b6:'vitamin-b6',vitc:'vitamin-c',vite:'vitamin-e',folat:'vitamin-b9',magnesium:'magnesium',zink:'zinc',eisen:'iron',calcium:'calcium',kalium:'potassium',jod:'iodine',selen:'selenium',omega:'omega-3-fat'};
function fromProduct(x){
 const n=x.nutriments||{},r=parse((x.serving_size?'pro '+x.serving_size+'\n':'')+(x.ingredients_text||''));r.name=((x.brands||'').split(',')[0]+' '+(x.product_name_de||x.product_name||'')).trim().slice(0,50);r.nut={};
 for(const k in OFF){const g=Number(n[OFF[k]+'_serving']);if(g>0)r.nut[k]=norm(k,g,'g');}const m=String(x.serving_size||'').toLowerCase().match(/(\d+)\s*(?:kapsel|tablet|capsul|pressling)/);r.per=m?Number(m[1]):1;r.day=r.day||r.per;return r;
}
const nameOf=r=>{if(r.name)return r.name;const k=Object.keys(r.nut).filter(x=>N[x]&&r.nut[x]>0&&x!=='protein');return !k.length?'':k.length>3?'Multivitamin':k.map(x=>N[x][0]).join(' + ');};
function others(name){const o={},w=[];S.names().forEach(x=>{if(x.name===name||!x.nut)return;for(const k in x.nut)if(N[k]){o[k]=(o[k]||0)+Number(x.nut[k]);w.push(k);}});return o;}
function result(r){
 r.per=r.per||1;const a=S.advice().a,keys=()=>Object.keys(r.nut).filter(k=>N[k]);
 if(r.med){sheet('Das sieht nach einem Medikament aus','<div class="su-w"><b>Hier rechne ich nichts aus</b><p>Bei Medikamenten gilt nur, was dein Arzt sagt und was im Beipackzettel steht. Frag bei Unsicherheit in der Apotheke.</p></div><button type="button" class="secondary m2-block" data-scx="open">Andere Packung scannen</button>');return;}
 if(!keys().length&&!r.bad){const b=sheet('Nichts erkannt','<p>Ich konnte keine Mengen lesen. Geh näher ran, sorg für mehr Licht und fotografiere nur die Tabelle.</p><button type="button" class="m2-block" data-scx="open">Nochmal versuchen</button><button type="button" class="secondary m2-block" data-sux="edit">Selbst eintragen</button>');return b;}
 const b=sheet('Das habe ich gelesen','<p>Bitte vergleiche die Zahlen mit der Packung.</p><div id="scR"></div>',{tall:true}),el=b.querySelector('#scR');
 const step=(l,k,v)=>'<div class="sc-s"><span>'+l+'</span><div class="z-step"><button type="button" data-st="'+k+'" data-n="-1" aria-label="Weniger">−</button><b>'+v+'</b><button type="button" data-st="'+k+'" data-n="1" aria-label="Mehr">+</button></div></div>';
 const verdict=()=>{const locked=keys().filter(k=>N[k][4]&&a!==true);if(r.bad)return '<div class="su-w bad"><b>Lass die Finger davon</b><p>Auf der Packung steht „'+esc(r.bad)+'“. Das kann gefährlich sein und zählt teilweise als Doping.</p></div>';
   if(locked.length)return '<div class="su-w"><b>Erst ab 18</b><p>'+locked.map(k=>N[k][0]).join(', ')+': Dafür rechne ich unter 18 keine Menge aus. Besprich es mit deinen Eltern und einem Arzt.</p></div>';
   const p=plan(r,others(nameOf(r)));r.plan=p;
   if(p.over.length)return '<div class="su-w"><b>Schon eine ist zu viel</b><p>'+p.over.map(x=>N[x.k][0]+': '+num(x.one+x.other,1)+' '+N[x.k][3]+', empfohlen sind höchstens '+num(x.max,1)+' '+N[x.k][3]).join('. ')+'. Frag in der Apotheke nach einem schwächeren Produkt.</p></div>';
   if(p.n===null)return '<div class="su-top"><b>Halte dich an die Packung</b><p>Dafür gibt es keine offizielle Höchstmenge.</p></div>';
   return '<div class="su-top sc-v"><strong>'+p.n+'</strong><div><b>'+(p.n===1?'Tablette am Tag':'Tabletten am Tag')+'</b><p>'+(r.day&&p.n===r.day?'So steht es auf der Packung und es passt.':r.day&&p.n<r.day?'Weniger als auf der Packung, sonst wird es zu viel.':'Mehr sollte es nicht sein.')+'</p></div></div>'+(a===true?'':'<p class="su-p">Unter 18: Besprich das bitte zuerst mit deinen Eltern.</p>')+(r.nut.eisen?'<p class="su-p">Eisen nur nach einem Bluttest und mit Arzt.</p>':'')+(r.nut.koffein?'<p class="su-p">Koffein höchstens 200 mg auf einmal und nicht am Abend. Kaffee zählt mit.</p>':'');};
 const rows=()=>{const p=plan(r,others(nameOf(r))),n=p.n||1;return p.rows.map(x=>{const t=x.one*n+x.other;return '<div class="sc-n"><label for="sc_'+x.k+'">'+N[x.k][0]+'</label><div><input id="sc_'+x.k+'" data-nk="'+x.k+'" inputmode="decimal" value="'+(r.nut[x.k]?String(Math.round(r.nut[x.k]*100)/100).replace('.',','):'')+'"><span>'+N[x.k][3]+'</span><button type="button" class="m2-icon ghost" data-rm="'+x.k+'" aria-label="'+N[x.k][0]+' entfernen">'+ico('x')+'</button></div>'+(x.max?'<span class="m2-bar"><span class="'+(t>x.max*1.02?'over':'')+'" style="width:'+Math.min(100,t/x.max*100)+'%"></span></span><small>'+num(t,1)+' von höchstens '+num(x.max,1)+' '+N[x.k][3]+' am Tag'+(x.other?' · mit deiner Liste zusammen':'')+'</small>':'')+'</div>';}).join('');};
 const show=()=>{el.innerHTML=(r.care?'<div class="su-w"><b>Vorsicht</b><p>Auf der Packung steht „'+esc(r.care)+'“. Frag bitte vorher in der Apotheke.</p></div>':'')+'<div id="scV">'+verdict()+'</div>'+(keys().length?step('Diese Mengen stecken in so vielen Tabletten','per',r.per)+step('Auf der Packung steht: Tabletten am Tag','day',r.day||'?')+'<h3>Inhalt</h3><div id="scN">'+rows()+'</div><label for="scA">Fehlt etwas auf der Liste?</label><select id="scA"><option value="">Inhaltsstoff hinzufügen</option>'+Object.keys(N).filter(k=>!(k in r.nut)).map(k=>'<option value="'+k+'">'+N[k][0]+'</option>').join('')+'</select>':'')+'<button type="button" class="m2-block" data-put'+(r.bad||keys().some(k=>N[k][4]&&a!==true)||r.plan?.over.length?' hidden':'')+'>Auf meine Liste</button><button type="button" class="secondary m2-block" data-more>Noch ein Foto dazu</button><p class="m2-fine">Eine Rechenhilfe, keine medizinische Beratung. Es gilt immer die Packung. Höchstmengen vom Bundesinstitut für Risikobewertung (BfR) für gesunde Erwachsene.</p>';};show();
 el.addEventListener('change',e=>{if(e.target.id==='scA'){const z=e.target.value;if(z){r.nut[z]=0;show();el.querySelector('#sc_'+z).focus();}return;}const k=e.target.dataset.nk;if(!k)return;const v=parseFloat(e.target.value.replace(',','.'));if(v>0)r.nut[k]=v;show();});
 el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.st){r[d.st]=Math.max(1,Math.min(20,(r[d.st]||0)+Number(d.n)));show();}else if(d.rm){delete r.nut[d.rm];keys().length?show():open();}else if('more' in d)open(r);
  else if('put' in d){const p=r.plan,n=p?.n,name=nameOf(r),x=S.add(name,n?n+(n===1?' Tablette':' Tabletten'):'');if(!x)return;const v=S.get(),y=v.list.find(z=>z.id===x.id);y.dose=n?n+(n===1?' Tablette':' Tabletten'):y.dose;y.nut=Object.fromEntries((p?.rows||[]).filter(q=>q.one>0).map(q=>[q.k,Math.round(q.one*(n||1)*100)/100]));S.save(v);closeSheet();window.mfit194Navigate('nutrition','diary');setTimeout(()=>document.querySelector('#m2Diary .su-card')?.scrollIntoView({block:'center'}),200);toast(name+' ist auf deiner Liste');}});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-scx]');if(b)open();});
window.mfitSuppScan={open,prepare,parse,plan,result,fromProduct,scan,read:async f=>read(await prepare(f))};
window.mfitSearch?.commands.push(['Packung scannen','supplement tabletten kapseln foto barcode menge lesen',()=>open(),'Ernährung']);
})();
