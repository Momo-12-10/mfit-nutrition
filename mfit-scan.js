/* MFit v294: scan a barcode and get straight to the amount. Own and corrected products are kept with brand and barcode.
   Order: own products, Open Food Facts, list on the phone. Only the barcode is sent, and nothing with "send nothing" on.
   New key: mfit_own_products_v289 [{id,code,name,brand,unit,pack,kcal,protein,carbs,fat,fiber,sugar,salt?}], values per 100 g or ml */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num}=U,KEY='mfit_own_products_v289',NK=['kcal','protein','carbs','fat','fiber','sugar'];
const bare=c=>String(c||'').replace(/\D/g,'').replace(/^0+/,''),txt=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n),val=(v,m)=>{v=Number(v);return v>0?Math.min(m,Math.round(v*100)/100):0};
/* every product passes here, also those from a restored backup */
const clean=x=>x&&typeof x==='object'&&txt(x.name,90)?{id:txt(x.id,40),code:/^\d{8,14}$/.test(x.code||'')?x.code:'',name:txt(x.name,90),brand:txt(x.brand,60),unit:x.unit==='ml'?'ml':'g',pack:val(x.pack,10000),kcal:val(x.kcal,900),...Object.fromEntries(NK.slice(1).map(k=>[k,val(x[k],100)])),...(x.fna&&!val(x.fiber,100)?{fna:1}:{}),...(typeof x.salt==='number'&&x.salt>=0&&x.salt<=100?{salt:Math.round(x.salt*100)/100}:{})}:null;
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v.map(clean).filter(Boolean):[]}catch(e){return []}};
const write=l=>{try{localStorage.setItem(KEY,JSON.stringify(l.slice(0,500)));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
/* as a food for the lists and the amount panel */
const food=p=>({...p,own:true,portion:100,...(p.pack&&p.pack<=250?{portion:p.pack,label:'Packung'}:{})});
const own=()=>read().map(food),byCode=c=>{const k=bare(c);return k?own().find(p=>bare(p.code)===k)||null:null};
function remember(x){const p=clean(x);if(!p)return null;const l=read(),i=l.findIndex(o=>p.id&&o.id===p.id||p.code&&bare(o.code)===bare(p.code));p.id=i>=0?l[i].id:Date.now().toString(36)+Math.random().toString(36).slice(2,6);if(i>=0)l.splice(i,1);l.unshift(p);return write(l)?food(p):null;}

function lastAmount(code){for(let i=data.length-1;i>=0;i--)if(data[i].code&&bare(data[i].code)===bare(code)&&data[i].unit!=='Stück')return Number(data[i].amount)||0;return 0;}
function history(code,name){try{const v=JSON.parse(localStorage.getItem('mfit_recent_scans')||'[]'),l=(Array.isArray(v)?v:[]).filter(x=>x&&x.code!==code);l.push({code,name,date:U.todayKey()});localStorage.setItem('mfit_recent_scans',JSON.stringify(l.slice(-20)));}catch(e){}}
/* {food} | {part:what is known} | {net:true} no connection | {} unknown */
async function find(code){
 const mine=byCode(code);if(mine)return {food:mine};
 let net=!!window.mfitPrivate?.on(),part=null;
 const local=async()=>{try{await window.mfitProducts?.load();return window.mfitProducts?.byCode(code)||null;}catch(e){return null;}};
 if(!net)try{
  const c=new AbortController();let t=setTimeout(()=>c.abort(),7000),r,j;
  /* slow net: after 1.5 s a product from the phone list is shown at once */
  const quick=setTimeout(async()=>{if(await local())c.abort();},1500);
  try{r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields=product_name,product_name_de,generic_name,brands,quantity,product_quantity,product_quantity_unit,serving_quantity,nutriments',{cache:'no-store',signal:c.signal});if(r.ok)j=await r.json();else if(r.status!==404)net=true;}finally{clearTimeout(t);clearTimeout(quick);}
  const x=j?.status===1&&j.product;
  if(x){const n=x.nutriments||{},g=k=>Number(n[k+'_100g']),name=txt(x.product_name_de||x.product_name||x.generic_name,90),pk=window.getPackAmount?.(x)||null,liq=/\d\s*(ml|cl|l)\b/i.test(x.quantity||'')||pk?.unit==='ml',e=g('energy-kcal'),kj=g('energy-kj'),kcal=Number.isFinite(e)?e:Number.isFinite(kj)?kj/4.184:NaN,sv=Number(x.serving_quantity);
   const p={code,name,brand:txt(String(x.brands||'').split(',')[0],60),unit:liq?'ml':'g',pack:val(pk?.amount,10000),...Object.fromEntries(NK.slice(1).map(k=>[k,val(g({protein:'proteins',carbs:'carbohydrates',fat:'fat',fiber:'fiber',sugar:'sugars'}[k]),100)])),kcal:Math.round(val(kcal,9999)*10)/10,...(g('fiber')>=0?{}:{fna:1}),...window.mfitFood.saltOf(n)};
   if(name&&Number.isFinite(kcal)&&kcal>=0&&kcal<=900)return {food:{...p,...(sv>0&&sv<1000?{portion:sv,label:'Portion'}:p.pack&&p.pack<=250?{portion:p.pack,label:'Packung'}:{portion:100})}};
   part={...p,kcal:kcal<=900?p.kcal:0};}
 }catch(e){net=true;}
 const l=await local();if(l)return {food:{...l}};
 return part?{part}:net?{net:true}:{};
}
let run=0;
async function look(code,meal){
 code=String(code||'').replace(/\D/g,'');const me=++run,b=sheet('Produkt suchen','<p class="m2-empty" role="status">Suche Produkt …</p>');
 const r=await find(code);if(me!==run||!b.isConnected)return;
 if(r.food){const a=lastAmount(code);history(code,r.food.name);window.mfitFood.show({...r.food,code,...(a?{last:a}:{})},{keep:true,meal});return;}
 if(r.part)return create({...r.part,code},meal,'Zu diesem Produkt fehlen noch Angaben. Ergänze sie von der Packung.');
 const off=window.mfitPrivate?.on(),n=sheet(r.net?'Keine Verbindung':'Produkt nicht gefunden','<p>'+(off?'„Nichts senden“ ist an. Deshalb sucht MFit nur auf deinem Handy, und dort ist dieses Produkt nicht dabei.':r.net?'Auf deinem Handy ist dieses Produkt nicht dabei, und die Online-Suche antwortet gerade nicht.':'Leg es einmal an. Beim nächsten Scan ist es sofort da.')+'</p><p class="m2-fine">Barcode <span translate="no">'+esc(code)+'</span></p>'+(r.net&&!off?'<button type="button" class="m2-block" data-again>Noch einmal versuchen</button>':'')+'<button type="button" class="m2-block'+(r.net&&!off?' secondary':'')+'" data-new>Produkt anlegen</button><button type="button" class="secondary m2-block" data-scan>Anderen Barcode scannen</button>');
 n.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if('again' in d)look(code,meal);else if('new' in d)create({code},meal);else if('scan' in d)start(meal);});
}
function start(meal){closeSheet();run++;window.mfitProducts?.load().catch(()=>{});window.startBarcode?.(c=>look(c,meal),()=>type(meal,true),()=>type(meal));}
/* number by hand; the last digit of an EAN-13 shows typing mistakes */
const eanOk=c=>c.length!==13||[...c].reduce((s,x,i)=>s+Number(x)*(i%2?3:1),0)%10===0;
function type(meal,fail){
 const b=sheet('Barcode eintippen',(fail?'<p>Die Kamera geht gerade nicht. Erlaube sie in den Einstellungen deines Handys oder tippe die Nummer ein.</p>':'')+'<label for="scCode">Nummer unter dem Strichcode</label><input id="scCode" class="m2-bignum" type="text" inputmode="numeric" autocomplete="off" maxlength="18"><button type="button" class="m2-block" data-ok>Suchen</button>'),i=b.querySelector('#scCode');
 const go=()=>{const c=i.value.replace(/\D/g,'');if(c.length<8||c.length>14)return toast('Die Nummer hat 8 bis 14 Ziffern.');if(!eanOk(c))return toast('Da stimmt eine Ziffer nicht. Vergleiche sie mit der Packung.');look(c,meal);};
 b.querySelector('[data-ok]').onclick=go;i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});i.focus({preventScroll:true});
}
/* new product, or other values for a known one */
function create(f={},meal,note){
 const old=read().find(p=>f.own&&p.id===f.id||f.code&&bare(p.code)===bare(f.code)),dec=v=>v||v===0?String(Math.round(v*100)/100).replace('.',','):'',known=f.kcal>0||old,L={kcal:'Kalorien (kcal)',protein:'Protein (g)',carbs:'Kohlenhydrate (g)',fat:'Fett (g)',fiber:'Ballaststoffe (g)',sugar:'Zucker (g)'};
 let unit=f.unit==='ml'?'ml':'g';
 const b=sheet(known?'Produkt ändern':'Eigenes Produkt',(note?'<p>'+note+'</p>':'')+'<label for="opName">Name</label><input id="opName" maxlength="90" autocomplete="off" value="'+esc(f.name||'')+'"><label for="opBrand">Marke (optional)</label><input id="opBrand" maxlength="60" autocomplete="off" value="'+esc(f.brand||'')+'"><h3>Nährwerte von der Packung</h3><div class="f-chips" role="group" aria-label="Einheit"><button type="button" data-u="g">Je 100 g</button><button type="button" data-u="ml">Je 100 ml</button></div><div class="grid m2-keep2">'+NK.map(k=>'<div><label for="op_'+k+'">'+L[k]+'</label><input id="op_'+k+'" type="text" inputmode="decimal" autocomplete="off" value="'+(k==='fiber'&&f.fna?'':known?dec(f[k]):f[k]>0?dec(f[k]):'')+'"></div>').join('')+'<div><label for="op_salt">Salz (g)</label><input id="op_salt" type="text" inputmode="decimal" autocomplete="off" value="'+(typeof f.salt==='number'?dec(f.salt):'')+'"></div></div><p class="m2-fine">Steht kein Wert für Ballaststoffe oder Salz auf der Packung, lass das Feld leer.</p><label for="opPack">Inhalt der Packung (optional)</label><input id="opPack" type="text" inputmode="decimal" autocomplete="off" value="'+(f.pack>0?dec(f.pack):'')+'"><label for="opCode">Barcode (optional)</label><input id="opCode" type="text" inputmode="numeric" autocomplete="off" maxlength="14" value="'+esc(f.code||'')+'"><button type="button" class="m2-block" data-ok>Speichern und weiter</button>'+(old?'<button type="button" class="m2-link" data-opdel>Eigenes Produkt löschen</button>':''),{tall:true});
 const $=i=>b.querySelector('#'+i),nr=i=>{const s=$(i).value.trim().replace(',','.');return s===''?0:Number(s)},show=()=>b.querySelectorAll('[data-u]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.u===unit));show();
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.u){unit=d.u;show();}
  else if('opdel' in d){const l=read(),i=l.findIndex(p=>p.id===old.id);if(i<0)return;l.splice(i,1);if(!write(l))return;closeSheet();toast(old.name+' gelöscht',{label:'Rückgängig',run:()=>remember(old)});}
  else if('ok' in d){
   const name=$('opName').value.trim(),code=$('opCode').value.replace(/\D/g,''),v=Object.fromEntries(NK.map(k=>[k,nr('op_'+k)])),pack=nr('opPack'),salt=nr('op_salt');
   if(!name)return toast('Bitte einen Namen eingeben.');
   if($('op_kcal').value.trim()===''||!(v.kcal>=0&&v.kcal<=900))return toast('Bitte die Kalorien je 100 '+unit+' eintragen, höchstens 900.');
   if(NK.slice(1).some(k=>!(v[k]>=0&&v[k]<=100))||v.protein+v.carbs+v.fat>105||v.sugar>v.carbs+1||!(salt>=0&&salt<=100))return toast('Die Nährwerte passen nicht zusammen. Bitte mit der Packung vergleichen.');
   if(!(pack>=0&&pack<=10000))return toast('Bitte den Inhalt in g oder ml eintragen.');
   if(code&&(code.length<8||!eanOk(code)))return toast('Da stimmt eine Ziffer nicht. Vergleiche sie mit der Packung.');
   const p=remember({...v,...($('op_fiber').value.trim()===''?{fna:1}:{}),...($('op_salt').value.trim()===''?{}:{salt}),id:old?.id,code,name,brand:$('opBrand').value,unit,pack});if(!p)return;
   const a=code?lastAmount(code):0;window.mfitFood.show({...p,...(a?{last:a}:{})},{keep:true,meal});toast('Produkt gespeichert');
  }});
}
window.mfitScan={start,look,type,create,own,byCode,remember,eanOk};
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Eigenes Produkt anlegen','lebensmittel marke barcode selbst',()=>create({}),'Ernährung']);
})();
