/* MFit v254: food photos and the fridge. Photos stay in this browser (IndexedDB mfit-photos), the backup file can carry them since v259.
   New key: mfit_fridge_v254 [ingredient] */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,parse=mfitParseDate,MEALS=['Frühstück','Mittagessen','Abendessen','Snack'];
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let db=null,list=null;const urls=new Map();
const openDb=()=>db||(db=new Promise((ok,no)=>{const r=indexedDB.open('mfit-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{db=null;no(r.error)};}));
const run=(m,f)=>openDb().then(d=>new Promise((ok,no)=>{const t=d.transaction('p',m),q=f(t.objectStore('p'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error);}));
const load=()=>run('readonly',s=>s.getAll()).then(l=>list=l.sort((a,b)=>a.id-b.id));
const url=p=>{if(!urls.has(p.id))urls.set(p.id,URL.createObjectURL(new Blob([p.b],{type:'image/jpeg'})));return urls.get(p.id);};
const row=(k,m)=>(list||[]).filter(p=>p.date===k&&p.meal===m).map(p=>'<button type="button" class="ph-t" data-phv="'+p.id+'" aria-label="Foto ansehen"><img src="'+url(p)+'" alt=""></button>').join('')+'<button type="button" class="ph-add" data-pha="'+k+'|'+m+'">'+CAM+'<span>Foto</span></button>';
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>';
const repaint=()=>{tell();document.querySelectorAll('.ph-row').forEach(r=>{const [k,m]=r.dataset.ph.split('|');r.innerHTML=row(k,m);});};
async function small(file){
 const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,1100/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));return await b.arrayBuffer();}finally{URL.revokeObjectURL(u);}
}
function add(k,m){const i=document.createElement('input');i.type='file';i.accept='image/*';i.style.display='none';document.body.appendChild(i);i.addEventListener('cancel',()=>i.remove());i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;try{await store(f,k,m);toast('Foto gespeichert');}catch(e){toast('Das Foto konnte nicht gespeichert werden.');}};i.click();}
async function store(f,k,m){const p={id:Math.max(Date.now(),...(list||[]).map(x=>x.id+1)),date:k,meal:m,b:await small(f)};await run('readwrite',s=>s.put(p));if(!list)await load();else list.push(p);repaint();}
function view(id){
 const p=(list||[]).find(x=>x.id===Number(id));if(!p)return;const b=sheet(p.meal,'<img class="ph-big" src="'+url(p)+'" alt=""><p>'+parse(p.date).toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'long'})+'</p><button type="button" class="secondary m2-block" data-all>Alle Fotos</button><button type="button" class="m2-link" data-del>Foto löschen</button>',{tall:true});
 b.addEventListener('click',async e=>{const q=e.target.closest('button');if(!q)return;if('all' in q.dataset)gallery();else if('del' in q.dataset){try{await run('readwrite',s=>s.delete(p.id));}catch(x){return;}list=list.filter(x=>x!==p);closeSheet();repaint();toast('Foto gelöscht',{label:'Rückgängig',run:()=>run('readwrite',s=>s.put(p)).then(()=>{list.push(p);list.sort((a,b)=>a.id-b.id);repaint();})});}});
}
async function gallery(){
 try{if(!list)await load();}catch(e){list=[];}const by={};list.forEach(p=>(by[p.date]??=[]).push(p));
 const b=sheet('Foto-Tagebuch',(list.length?Object.keys(by).sort().reverse().map(k=>'<h3>'+parse(k).toLocaleDateString('de-AT',{weekday:'short',day:'numeric',month:'long'})+'</h3><div class="ph-g">'+by[k].map(p=>'<button type="button" data-phv="'+p.id+'" aria-label="Foto ansehen"><img src="'+url(p)+'" alt="" loading="lazy"><small>'+p.meal+'</small></button>').join('')+'</div>').join(''):'<p class="m2-empty">Mach ein Foto von deinem Essen. Du findest den Knopf im Tagebuch bei jeder Mahlzeit.</p>')+'<button type="button" class="m2-block" data-pha="'+todayKey()+'|'+window.mfitFood.meal()+'">'+CAM+'Foto hinzufügen</button><p class="m2-fine">Die Fotos bleiben nur auf diesem Handy. Beim Backup in den Einstellungen kannst du sie mitsichern.</p>',{tall:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pha],[data-phv],[data-kf]');if(!b)return;if(b.dataset.pha){const [k,m]=b.dataset.pha.split('|');if(b.closest('.m2-sheet'))closeSheet();add(k,m);}else if(b.dataset.phv)view(b.dataset.phv);else fridge();});

/* ---------- fridge: tap what is there, see what can be cooked ---------- */
const BASE=/^(Olivenöl|Honig|Sojasauce|Ahornsirup|Sesam)$/,own=()=>{const v=read('mfit_fridge_v254',[]);return Array.isArray(v)?v:[]};
function fridge(){
 const R=Object.values(window.mfitRecipes.data),C={};R.forEach(x=>new Set(x.ing.map(i=>i.s)).forEach(s=>{if(!BASE.test(s))C[s]=(C[s]||0)+1;}));const all=Object.keys(C).sort((a,b)=>C[b]-C[a]||a.localeCompare(b));let have=new Set(own().filter(x=>C[x])),more=false;
 const b=sheet('Kühlschrank','<p>Tippe an, was du zu Hause hast.</p><div class="f-chips kf-c"></div><h3>Das kannst du kochen</h3><div class="kf-r"></div><p class="m2-fine">Öl, Gewürze und Saucen zählen als vorhanden.</p>',{tall:true});
 const show=()=>{b.querySelector('.kf-c').innerHTML=all.filter((s,i)=>more||i<18||have.has(s)).map(s=>'<button type="button" data-k="'+esc(s)+'" aria-pressed="'+have.has(s)+'">'+esc(s)+'</button>').join('')+(more?'':'<button type="button" class="m2-link" data-more>Mehr anzeigen</button>');
  const l=R.map(x=>{const n=[...new Set(x.ing.map(i=>i.s))].filter(s=>!BASE.test(s)),m=n.filter(s=>!have.has(s));return {r:x.r,m,h:n.length-m.length};}).filter(x=>x.h).sort((a,c)=>a.m.length-c.m.length||c.h-a.h).slice(0,8);
  b.querySelector('.kf-r').innerHTML=l.map(x=>'<button type="button" class="kf-d" data-r="'+esc(x.r.name)+'"><img src="'+x.r.image+'" alt="" loading="lazy"><span><b>'+esc(x.r.name)+'</b><small class="'+(x.m.length?'':'ok')+'">'+(x.m.length?'Fehlt: '+esc(x.m.slice(0,4).join(', ')):'Alles da!')+'</small><small>'+num(x.r.min)+' Min. · '+num(x.r.p)+' g Protein</small></span></button>').join('')||'<p class="m2-empty">Tippe oben ein paar Zutaten an.</p>';};show();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.k){have.has(q.dataset.k)?have.delete(q.dataset.k):have.add(q.dataset.k);write('mfit_fridge_v254',[...have]);show();}else if('more' in q.dataset){more=true;show();}else if(q.dataset.r)window.mfitRecipes.detail(q.dataset.r);});
}
/* backup: photos as text, and back again without doubles */
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
const pack=()=>(list||[]).map(p=>({id:p.id,date:p.date,meal:p.meal,b:b64(p.b)}));
async function unpack(l){let lost=0;for(const p of l.slice(0,5000)){try{if(!Number.isFinite(p.id)||!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!MEALS.includes(p.meal)||typeof p.b!=='string'||p.b.length>4e6)continue;const s=atob(p.b);if(s.charCodeAt(0)!==255||s.charCodeAt(1)!==216)continue;await run('readwrite',q=>q.put({id:p.id,date:p.date,meal:p.meal,b:Uint8Array.from(s,c=>c.charCodeAt(0)).buffer}));}catch(e){lost++;}}await load().catch(()=>{});return lost;}
const tell=()=>{const r=document.getElementById('backupPhotosRow'),n=list?.length||0;if(!r)return;r.hidden=!n;document.getElementById('backupPhotosN').textContent=n?'('+n+' · '+num(Math.max(.1,list.reduce((a,p)=>a+p.b.byteLength,0)*1.34/1048576),1)+' MB)':'';};
window.mfitPhotos={pack,unpack,row:(k,m)=>MEALS.includes(m)?'<div class="ph-row" data-ph="'+k+'|'+m+'">'+row(k,m)+'</div>':'',store,gallery,fridge,count:()=>list?.length||0,clear:()=>{try{indexedDB.deleteDatabase('mfit-photos')}catch(e){}}};
if('indexedDB' in window)load().then(repaint).catch(()=>{list=[];});
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Foto-Tagebuch','bild essen kamera fotos',gallery,'Ernährung'],['Kühlschrank','zutaten zuhause was kochen reste',fridge,'Ernährung']);
U.refresh();
})();
