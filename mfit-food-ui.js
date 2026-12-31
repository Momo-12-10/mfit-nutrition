/* MFit v230: fast food logging. Uses mfit_entries; new keys mfit_food_favs_v230, mfit_saved_meals_v230, mfit_pantry_v230. */
(function(){
'use strict';
const U=window.mfitUI,F=window.mfitFoods,{sheet,closeSheet,toast,ico,esc,num}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const KEYS=['kcal','protein','carbs','fat','fiber','sugar'],MEALS=['Frühstück','Mittagessen','Abendessen','Snack'];
/* only water and unsweetened tea fill the water goal */
const isWater=f=>{const n=' '+F.norm((f.name||'')+' '+(f.brand||''))+' ';return !(Number(f.kcal)>2)&&/wasser|water |voslauer|romerquelle|gasteiner|gerolsteiner|evian|volvic|vittel|pellegrino|tee /.test(n)&&!/cola|limo|eistee|energy|tonic|sirup|saft|tomate|kokos|vitamin/.test(n)};window.mfitIsWater=isWater;
/* the same name from two brands stays two foods */
const idOf=f=>F.norm(f.name)+'|'+F.norm(f.brand);
const favs=()=>read('mfit_food_favs_v230',[]),meals=()=>read('mfit_saved_meals_v230',[]);
const nowMeal=()=>{const h=new Date().getHours();return h<10?'Frühstück':h<15?'Mittagessen':h<17?'Snack':h<22?'Abendessen':'Snack'};
const r1=n=>Math.round(n*10)/10;
/* fna:1 = the pack or the source gives no fibre value. It stays 0 in every sum, but is shown as "keine Angabe" */
/* salt is only there when a pack or the source names it (0 counts as named). Missing = "keine Angabe", never 0 */
const hasSalt=x=>typeof x?.salt==='number'&&x.salt>=0,saltOf=n=>{const v=Number(n.salt_100g),s=Number(n.sodium_100g)*2.5,x=Number.isFinite(v)&&n.salt_100g!==''&&n.salt_100g!==null?v:s;return x>=0&&x<=100?{salt:Math.round(x*100)/100}:{}};
/* a food is always described per 100 g/ml, or per piece when unit is Stück */
function fromEntry(e){const a=Number(e.amount)||1,f=e.unit==='Stück'?a:a/100,o={name:e.name,unit:e.unit||'g',portion:e.unit==='Stück'?1:a,label:'zuletzt',last:a,drink:Number(e.drink)>0};if(e.brand)o.brand=e.brand;if(e.code)o.code=e.code;if(e.fna)o.fna=1;if(hasSalt(e))o.salt=e.salt/f;['kcal','protein','carbs','fat','fiber','sugar','addedSugar','vitc','vitd','calcium','iron','magnesium','potassium','zinc','b12'].forEach(k=>o[k]=(Number(e[k])||0)/f);return o;}
function toEntry(f,amount,meal,date){const x=f.unit==='Stück'?amount:amount/100,e={date,name:f.name,amount:r1(amount),unit:f.unit,meal};['kcal','protein','carbs','fat','fiber','sugar','addedSugar','vitc','vitd','calcium','iron','magnesium','potassium','zinc','b12'].forEach(k=>e[k]=Math.round((Number(f[k])||0)*x*100)/100);e.freeSugar=e.addedSugar;if(f.brand)e.brand=String(f.brand).slice(0,60);if(f.code)e.code=String(f.code);if(f.fna)e.fna=1;if(hasSalt(f))e.salt=Math.round(f.salt*x*100)/100;e.drink=f.unit==='ml'&&isWater(f)?Math.round(amount):0;return e;}
const isToday=d=>d===U.todayKey();
function addEntries(list){list.forEach(e=>{data.push(e);if(isToday(e.date))water+=e.drink||0;});save();}
function removeAt(i){const e=data[i];if(!e)return;removeEntry(i);toast(e.name+' gelöscht',{label:'Rückgängig',run:()=>{data.splice(i,0,e);if(isToday(e.date))water+=e.drink||0;save();}});}
function recents(){const seen=new Set(),o=[];for(let i=data.length-1;i>=0&&o.length<40;i--){const e=data[i],k=idOf(e);if(!F.norm(e.name)||seen.has(k))continue;seen.add(k);o.push(fromEntry(e));}return o;}
const amountText=(f,a)=>num(a,1)+' '+(f.unit==='Stück'?'Stück':f.unit);
const defAmount=f=>f.last||f.portion||(f.unit==='Stück'?1:100);
const kcalFor=(f,a)=>f.kcal*(f.unit==='Stück'?a:a/100);

/* sub: a list inside "Alle" is open (category, cut); late product data must not close it */
let meal='Snack',tab='recent',rows=[],online=null,sub=false;const P=()=>window.mfitProducts;
function open(m){
 meal=MEALS.includes(m)?m:nowMeal();online=null;tab=recents().length?'recent':'all';
 const b=sheet('Essen eintragen','<div class="f-meals" role="group" aria-label="Mahlzeit">'+MEALS.map(x=>'<button type="button" data-fm="'+x+'" aria-pressed="'+(x===meal)+'">'+x+'</button>').join('')+'</div><div class="m2-searchrow"><input id="fSearch" type="search" enterkeyhint="search" placeholder="Lebensmittel suchen" aria-label="Lebensmittel suchen" autocomplete="off" autocorrect="off"><button type="button" class="secondary m2-scan" data-fscan aria-label="Barcode scannen">'+ico('scan')+'</button></div><div class="f-tabs" role="group" aria-label="Liste">'+[['recent','Zuletzt'],['fav','Favoriten'],['meals','Mahlzeiten'],['all','Alle']].map(([k,l])=>'<button type="button" data-ft="'+k+'">'+l+'</button>').join('')+'</div><button type="button" class="p-link" data-fplate>'+ico('food')+'<span><b>Teller-Baukasten</b><small>Döner, Bowl, Burger und mehr zusammentippen</small></span>'+ico('right')+'</button>'+(window.mfitLean?.cutting()?'<button type="button" class="p-link" data-fcut><i class="p-em" aria-hidden="true">'+mfitSym('🔥')+'</i><span><b>Gut für deinen Cut</b><small>Macht satt und hat wenig Kalorien</small></span>'+ico('right')+'</button>':'')+'<div id="fList"></div><button type="button" class="secondary m2-block" data-fmanual>Selbst eingeben</button>',{tall:true});
 const inp=b.querySelector('#fSearch');inp.addEventListener('input',()=>{online=null;paint(b);});inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();inp.blur();}});
 P()?.load().then(()=>{if(b.isConnected&&!sub)paint(b);}).catch(()=>{});
 b.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.fm){meal=d.fm;b.querySelectorAll('[data-fm]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.fm===meal));}
  else if(d.ft){tab=d.ft;inp.value='';online=null;paint(b);}
  else if('fscan' in d)window.mfitScan.start(meal);
  else if('fcut' in d){inp.value='';online=null;tab='all';sub=true;rows=window.mfitLean.cutFoods();b.querySelectorAll('[data-fplate],[data-fcut]').forEach(x=>x.hidden=true);b.querySelector('#fList').innerHTML='<button type="button" class="m2-link" data-ft="all">Alle Kategorien</button><h3>Gut für deinen Cut</h3>'+list(rows);}
  else if('fplate' in d)window.mfitPlate.choose({keep:true,meal});
  else if('fown' in d)window.mfitScan.create({name:inp.value.trim()},meal);
  else if('fmanual' in d){const n=inp.value.trim();U.openManual(meal);if(n)$('foodName').value=n;}
  else if(d.fcat){inp.value='';tab='all';sub=true;rows=F.list.filter(f=>f.cat===d.fcat);b.querySelector('#fList').innerHTML='<button type="button" class="m2-link" data-ft="all">Alle Kategorien</button><h3>'+esc(d.fcat)+'</h3>'+list(rows);}
  else if(d.fgroup){inp.value='';online=null;tab='all';sub=true;const g=d.fgroup,L=b.querySelector('#fList'),draw=()=>{const S=F.group(g).map(x=>[...x]),br=P()?.byGroup(g)||[];if(br.length)S.push(['Markenprodukte',br]);rows=[];const h=S.map(([t,l])=>{const o=rows.length;rows.push(...l);return '<h3>'+esc(t)+'</h3>'+l.map((f,i)=>list([f]).replace(/"0"/g,'"'+(o+i)+'"')).join('');}).join('');L.dataset.g=g;L.innerHTML='<button type="button" class="m2-link" data-ft="all">Alle Kategorien</button><h2 class="f-gh">'+esc(g)+'</h2>'+h+(br.length?'<p class="m2-fine">Daten: Open Food Facts (ODbL), Stand 2026. Die Verpackung gilt.</p>':'')+'<p class="m2-fine">Deine Marke ist nicht dabei? Scanne den Barcode, dann kennt MFit sie.</p>';};draw();L.scrollIntoView({block:'nearest'});P()?.load().then(()=>{if(b.isConnected&&sub&&L.dataset.g===g&&L.querySelector('.f-gh'))draw();}).catch(()=>{});}
  else if(d.fshop){inp.value='';online=null;tab='all';rows=P().byShop(d.fshop);b.querySelector('#fList').innerHTML='<button type="button" class="m2-link" data-ft="all">Alle Kategorien</button><h3 translate="no">'+esc(d.fshop)+'</h3>'+(list(rows)||'<p class="m2-empty">Die Produktliste lädt noch. Tippe gleich noch einmal.</p>')+'<p class="m2-fine">Daten: Open Food Facts (ODbL), Stand 2026. Die Verpackung gilt.</p>';}
  else if(d.fbrand){inp.value=d.fbrand;online=null;paint(b);b.querySelector('#fList').scrollIntoView({block:'nearest'});}
  else if(d.fadd){const f=rows[d.fadd];quick(f);t.innerHTML=ico('check');t.classList.add('ok');}
  else if(d.fopen){portion(rows[d.fopen]);}
  else if('fonline' in d)searchOnline(b,inp.value.trim());
  else if(d.fmeal){const x=meals()[d.fmeal];addEntries(x.items.map(i=>({...i,date:selectedDate,meal})));closeSheet();toast(x.name+' eingetragen');}
  else if(d.fmealdel){const l=meals(),x=l.splice(d.fmealdel,1)[0];write('mfit_saved_meals_v230',l);paint(b);toast(x.name+' gelöscht',{label:'Rückgängig',run:()=>{const n=meals();n.push(x);write('mfit_saved_meals_v230',n);}});}
 });
 paint(b);
}
function list(r){return r.length?r.map((f,i)=>{const a=defAmount(f);return '<div class="f-row"><button type="button" class="f-main" data-fopen="'+i+'"><b>'+esc(f.name)+'</b><small>'+(f.brand?esc(f.brand)+' · ':'')+amountText(f,a)+' · '+num(kcalFor(f,a))+' kcal</small></button><button type="button" class="m2-icon" data-fadd="'+i+'" aria-label="'+esc(f.name)+' sofort eintragen">'+ico('plus')+'</button></div>'}).join(''):'';}
function paint(b){
 sub=false;
 const q=b.querySelector('#fSearch').value.trim(),pk=b.querySelectorAll('[data-fplate],[data-fcut]');pk.forEach(x=>x.hidden=!!q);const el=b.querySelector('#fList');b.querySelectorAll('[data-ft]').forEach(x=>x.setAttribute('aria-pressed',!q&&x.dataset.ft===tab));
 if(q){
  const own=window.mfitScan?.own()||[],mine=[...own,...favs(),...recents()].map(f=>({...f,key:F.norm(f.name+' '+(f.brand||'')),boost:14})),seen=new Set();rows=F.search(q,60,mine).filter(f=>{const k=idOf(f);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,30);
  const cut=rows.length,br=(P()?.search(q,30)||[]).filter(f=>!own.some(o=>o.code&&o.code===f.code)&&!seen.has(idOf(f)));rows=cut>12?[...rows.slice(0,12),...br]:[...rows,...br];const g=Math.min(cut,12),local=rows.length;if(online?.items)rows=[...rows,...online.items];const part=(a,z)=>rows.slice(a,z).map((f,i)=>list([f]).replace(/"0"/g,'"'+(a+i)+'"')).join('');
  el.innerHTML=part(0,g)+(br.length?'<h3>Markenprodukte</h3>'+part(g,local)+'<p class="m2-fine">Daten: Open Food Facts (ODbL), Stand 2026. Die Verpackung gilt.</p>':'')+(online?.items?'<h3>Online gefunden</h3>'+part(local)+(online.items.length?'<p class="m2-fine">Quelle: Open Food Facts. Bitte mit der Verpackung vergleichen.</p>':'<p class="m2-empty">Kein Markenprodukt gefunden.</p>'):online?.error?'<p class="m2-empty">'+esc(online.error)+'</p>':'')+(online?.busy?'<p class="m2-empty">Suche Markenprodukte …</p>':online?.items?'':'<button type="button" class="secondary m2-block" data-fonline>'+(br.length?'Noch mehr online suchen':'Online nach „'+esc(q)+'“ suchen')+'</button>')+(local?'':'<p class="m2-empty">In der Liste ist nichts Passendes. Such online oder leg es selbst an.</p>')+'<button type="button" class="m2-link" data-fown>Eigenes Produkt anlegen</button>';
  return;
 }
 if(tab==='recent'){rows=recents();el.innerHTML=list(rows)||'<p class="m2-empty">Was du einträgst, erscheint hier. Beim nächsten Mal reicht ein Tipp.</p>';}
 else if(tab==='fav'){rows=favs();el.innerHTML=list(rows)||'<p class="m2-empty">Tippe bei einem Lebensmittel auf den Stern, dann findest du es hier.</p>';}
 else if(tab==='meals'){const m=meals();el.innerHTML=m.map((x,i)=>'<div class="f-row"><button type="button" class="f-main" data-fmeal="'+i+'"><b>'+esc(x.name)+'</b><small>'+x.items.length+' Lebensmittel · '+num(x.items.reduce((s,e)=>s+(Number(e.kcal)||0),0))+' kcal</small></button><button type="button" class="m2-icon ghost" data-fmealdel="'+i+'" aria-label="'+esc(x.name)+' löschen">'+ico('trash')+'</button></div>').join('')||'<p class="m2-empty">Speichere im Tagebuch eine Mahlzeit, die du öfter isst. Dann trägst du sie hier komplett mit einem Tipp ein.</p>';}
 else{rows=window.mfitScan?.own()||[];el.innerHTML='<h3>Eigene Produkte</h3>'+(list(rows)||'<p class="m2-fine">Hier liegen Produkte, die du selbst anlegst oder korrigierst.</p>')+'<button type="button" class="m2-link" data-fown>Eigenes Produkt anlegen</button><div class="f-gr">'+F.groups.map(([n,i])=>'<button type="button" data-fgroup="'+n+'"><i aria-hidden="true">'+mfitSym(i)+'</i><span>'+n+'</span></button>').join('')+'</div>'+(P()?'<h3>Eigenmarken nach Laden</h3><div class="f-chips f-brands" translate="no">'+P().SHOPS.map(x=>'<button type="button" data-fshop="'+x+'">'+x+'</button>').join('')+'</div><h3>Beliebte Marken</h3><div class="f-chips f-brands">'+P().BRANDS.map(x=>'<button type="button" data-fbrand="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div><h3>Kategorien</h3>':'')+'<div class="f-cats">'+F.cats.map(c=>'<button type="button" data-fcat="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';}
}
function quick(f){const e=toEntry(f,defAmount(f),meal,selectedDate);addEntries([e]);toast(e.name+' eingetragen',{label:'Rückgängig',run:()=>{const i=data.indexOf(e);if(i>=0)removeEntry(i);}});}
async function searchOnline(b,q){
 if(window.mfitPrivate?.on())return toast('„Nichts senden“ ist an. Die Online-Suche ist deshalb aus.',{label:'Ändern',run:window.mfitPrivate.open});
 online={busy:true};paint(b);
 try{
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000),res=await fetch('https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&search_simple=1&page_size=30&sort_by=unique_scans_n&lc=de&fields=code,product_name,product_name_de,brands,quantity,serving_quantity,nutriments&search_terms='+encodeURIComponent(q),{signal:c.signal});clearTimeout(t);
  if(!res.ok)throw Error(String(res.status));const j=await res.json();
  online={items:(j.products||[]).map(p=>{const n=p.nutriments||{},g=k=>Number(n[k+'_100g']);return {code:String(p.code||'').replace(/\D/g,''),name:String(p.product_name_de||p.product_name||'').trim().slice(0,90),brand:String(p.brands||'').split(',')[0].slice(0,40),kcal:g('energy-kcal'),protein:g('proteins')||0,carbs:g('carbohydrates')||0,fat:g('fat')||0,fiber:g('fiber')||0,...(g('fiber')>=0?{}:{fna:1}),...saltOf(n),sugar:g('sugars')||0,unit:/\d\s*(ml|l|cl)\b/i.test(p.quantity||'')?'ml':'g',portion:Number(p.serving_quantity)>0&&Number(p.serving_quantity)<1000?Number(p.serving_quantity):100,label:'Portion',drink:/\d\s*(ml|l|cl)\b/i.test(p.quantity||'')};}).filter(f=>f.name&&f.kcal>=0&&f.kcal<=900&&f.protein<=100).slice(0,20)};
 }catch(e){online={error:navigator.onLine===false?'Du bist offline. Markenprodukte brauchen Internet.':'Die Produktsuche antwortet gerade nicht. Versuch es in einer Minute noch einmal oder scanne den Barcode.'};}
 if(b.isConnected&&b.querySelector('#fSearch').value.trim()===q)paint(b);
}
/* amount panel, for new and existing entries */
function portion(f,edit){
 let a=edit?Number(edit.amount)||1:defAmount(f),m=edit?edit.meal:meal;const pc=f.unit==='Stück',lab=f.label&&f.label!=='zuletzt'&&!pc?f.label:null;
 const chips=pc?[[.5,'½'],[1,'1'],[2,'2'],[3,'3']]:[...(f.pack>0&&!(lab&&f.pack===f.portion)?[[f.pack/2,'½ Packung'],[f.pack,'1 Packung ('+num(f.pack)+' '+f.unit+')']]:[]),...(lab?[[f.portion/2,'½ '+lab],[f.portion,'1 '+lab+' ('+num(f.portion)+' '+f.unit+')'],[f.portion*2,'2 × '+lab]]:[]),...(lab&&f.portion===100?[]:[[100,'100 '+f.unit]]),...(lab?[]:[[50,'50 '+f.unit],[150,'150 '+f.unit],[250,'250 '+f.unit]])];
 const star=()=>favs().some(x=>idOf(x)===idOf(f));
 const b=sheet(edit?'Eintrag ändern':f.name,(edit?'<h3 class="f-title">'+esc(f.name)+'</h3>':'')+(f.brand?'<p class="m2-fine">'+esc(f.brand)+'</p>':'')+(window.mfitDiet?.why(f)?'<p class="f-av">Steht auf deiner Liste „Was ich nicht esse“.</p>':'')+'<div class="f-amount"><button type="button" class="m2-icon" data-s="-1" aria-label="Weniger">−</button><label for="fAmount" class="mfit195-visually-hidden">Menge</label><input id="fAmount" class="m2-bignum" type="text" inputmode="decimal" value="'+num(a,1).replace(/\s/g,'')+'"><span>'+(pc?'Stück':f.unit)+'</span><button type="button" class="m2-icon" data-s="1" aria-label="Mehr">+</button></div><div class="f-chips">'+chips.map(([v,l])=>'<button type="button" data-a="'+v+'">'+esc(l)+'</button>').join('')+'</div><div class="f-nutri"></div><p class="m2-fine f-left" hidden></p><div class="f-meals" role="group" aria-label="Mahlzeit">'+MEALS.map(x=>'<button type="button" data-m="'+x+'">'+x+'</button>').join('')+'</div><button type="button" class="m2-block" data-ok>'+(edit?'Änderung speichern':'Eintragen')+'</button><div class="f-foot"><button type="button" class="m2-link" data-star></button>'+(edit?'<button type="button" class="m2-link" data-rm>Löschen</button>':f.code||f.own?'<button type="button" class="m2-link" data-fix>Werte ändern</button>':'')+'</div>');
 const inp=b.querySelector('#fAmount'),val=()=>Math.max(0,Number(String(inp.value).replace(',','.'))||0);
 /* average salt of a plain food, per 100 g; shown, not stored */
 const tableSalt=()=>pc||hasSalt(f)?null:window.mfitVita?.salt({name:f.name,unit:f.unit,brand:f.brand,code:f.code||f.own,amount:100,kcal:f.kcal})??null;
 const show=()=>{const x=pc?val():val()/100;b.querySelector('.f-nutri').innerHTML=[['kcal','kcal',0],['protein','Protein',1],['carbs','Kohlenhydrate',1],['fat','Fett',1],['fiber','Ballaststoffe',1]].map(([k,l,d])=>'<span>'+(k==='fiber'&&f.fna?'<b class="f-na">keine Angabe</b>':'<b>'+num((f[k]||0)*x,d)+(k==='kcal'?'':' g')+'</b>')+'<small>'+l+'</small></span>').join('')+(hasSalt(f)||f.code||f.own||tableSalt()!==null?'<span>'+(hasSalt(f)||tableSalt()!==null?'<b>'+num((hasSalt(f)?f.salt:tableSalt())*x,1)+' g</b>':'<b class="f-na">keine Angabe</b>')+'<small>Salz</small></span>':'');const L=window.mfitLean?.left((f.kcal||0)*x,(f.protein||0)*x,edit?edit.date:selectedDate,edit)||'',le=b.querySelector('.f-left');le.textContent=L;le.hidden=!L;b.querySelectorAll('[data-m]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.m===m));b.querySelectorAll('[data-a]').forEach(t=>t.setAttribute('aria-pressed',Math.abs(Number(t.dataset.a)-val())<.05));b.querySelector('[data-star]').textContent=star()?'★ Favorit':'☆ Zu Favoriten';};
 inp.addEventListener('input',show);inp.addEventListener('focus',()=>inp.select());
 const box=b.querySelector('.f-nutri');if(!hasSalt(f))window.mfitVita?.load().then(()=>{if(box.isConnected)show();},()=>{});
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.s){const st=pc?.5:val()<50?5:val()<200?10:25;inp.value=String(r1(Math.max(st,val()+st*d.s))).replace('.',',');show();}
  else if(d.a){inp.value=String(r1(Number(d.a))).replace('.',',');show();}
  else if(d.m){m=d.m;show();}
  else if('star' in d){const l=favs(),i=l.findIndex(x=>idOf(x)===idOf(f));if(i>=0)l.splice(i,1);else{const {key,boost,...o}=f;l.unshift({...o,last:val()});}write('mfit_food_favs_v230',l.slice(0,200));show();}
  else if('fix' in d)window.mfitScan.create(f,m);
  else if('rm' in d){closeSheet();removeAt(data.indexOf(edit));}
  else if('ok' in d){if(!(val()>0&&val()<=10000))return toast('Bitte eine Menge eingeben.');
   if(edit){const i=data.indexOf(edit);if(i<0)return closeSheet();const n=toEntry(f,val(),m,edit.date);if(isToday(edit.date))water=Math.max(0,water-(edit.drink||0)+n.drink);data[i]={...edit,...n};save();closeSheet();toast('Eintrag geändert');}
   else{const e2=toEntry(f,val(),m,selectedDate);addEntries([e2]);closeSheet();toast(e2.name+' eingetragen');}}
 });show();
}
function editAt(i){const e=data[i];if(e)portion(fromEntry(e),e);}
function yesterday(m,day){const y=mfitAddDays(day,-1);return data.filter(e=>e.date===y&&e.meal===m);}
function copyYesterday(m,day){const l=yesterday(m,day).map(e=>({...e,date:day}));addEntries(l);toast(m+' von gestern übernommen',{label:'Rückgängig',run:()=>{l.forEach(e=>{const i=data.indexOf(e);if(i>=0)removeEntry(i);});}});}
function saveMeal(m,day){
 const items=data.filter(e=>e.date===day&&e.meal===m);if(!items.length)return;
 const b=sheet('Mahlzeit speichern','<label for="fMealName">Name</label><input id="fMealName" maxlength="60" value="'+esc(m)+'" placeholder="z. B. Mein Frühstück"><p class="m2-fine">'+esc(items.map(x=>x.name).join(', '))+'</p><button type="button" class="m2-block" data-ok>Speichern</button>');
 b.querySelector('[data-ok]').onclick=()=>{const n=$('fMealName').value.trim();if(!n)return toast('Bitte einen Namen eingeben.');const l=meals();l.unshift({name:n,items:items.map(({date,...e})=>e)});if(write('mfit_saved_meals_v230',l.slice(0,100))){closeSheet();toast('Gespeichert. Du findest sie unter „Mahlzeiten“.');}};
}
/* what fits now: quick ideas first, then recipes */
let idTag='',idMore=false;
function ideas(){
 const t=U.todayKey();idMore=false;
 const b=sheet('Was passt noch?','<div class="m2-sum id-sum"></div><p class="id-say"></p><div class="f-chips id-tags">'+[['','Alles'],['s','Süß'],['h','Herzhaft'],['u','Zum Mitnehmen']].map(([k,l])=>'<button type="button" data-idt="'+k+'">'+l+'</button>').join('')+'</div><h3>Schnell gemacht</h3><div id="fQuick"></div><button type="button" class="secondary m2-block" data-plate>Teller selbst zusammenstellen</button><h3>Gerichte zum Kochen</h3><label for="fPantry">Was hast du zu Hause? (optional)</label><input id="fPantry" value="'+esc(read('mfit_pantry_v230',''))+'" placeholder="z. B. Eier, Reis, Topfen"><div id="fIdeas"></div>'+(window.mfitDiet?.link('ideas')||'')+'<p class="m2-fine">Dein Hunger zählt mehr als die Zahl. Wenn du nach dem Training mehr brauchst, iss mehr.</p>',{tall:true});
 let qk=[],left=0,pl=0;
 const show=()=>{const rowsT=data.filter(e=>e.date===t);left=Math.round(goals.kcal-rowsT.reduce((s,e)=>s+(Number(e.kcal)||0),0));pl=Math.max(0,Math.round(goals.protein-rowsT.reduce((s,e)=>s+(Number(e.protein)||0),0)));
  b.querySelector('.id-sum').innerHTML='<span><b>'+num(Math.max(0,left))+'</b><small>kcal bis zum Ziel</small></span><span><b>'+num(pl)+' g</b><small>Protein bis zum Ziel</small></span>';
  b.querySelector('.id-say').textContent=left<150?'Dein Ziel ist so gut wie erreicht. Hast du noch Hunger, dann iss trotzdem etwas.':window.mfitLean?.cutting()?'Zuerst kommt, was viel Protein hat und lange satt macht. Das passt zu deinem Cut.':pl>40?'Dir fehlt vor allem noch Protein. Diese Ideen helfen dabei.':'Das passt gut zu dem, was heute noch offen ist.';
  b.querySelectorAll('[data-idt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.idt===idTag));
  qk=(window.mfitPlate?.quick()||[]).filter(x=>(!idTag||x.tags.includes(idTag))&&(window.mfitDiet?.partsOk(x.parts.map(p=>p.n))??true)).map(x=>({x,s:(window.mfitLean?.score(x.kcal,x.protein)||0)+Math.min(x.protein,pl||15)*2+Math.min(x.kcal,Math.max(left,250))/14-Math.max(0,x.kcal-Math.max(left,250))/4})).sort((a,c)=>c.s-a.s).map(o=>o.x);
  $('fQuick').innerHTML=qk.slice(0,idMore?40:4).map((x,i)=>'<div class="f-row"><button type="button" class="f-main" data-qi="'+i+'"><b>'+esc(x.name)+'</b><small>'+esc(x.text)+'</small><small>'+num(x.kcal)+' kcal · '+num(x.protein)+' g Protein</small></button><button type="button" class="m2-icon" data-qa="'+i+'" aria-label="'+esc(x.name)+' eintragen">'+ico('plus')+'</button></div>').join('')+(!idMore&&qk.length>4?'<button type="button" class="m2-link" data-qmore>Alle '+qk.length+' Ideen zeigen</button>':'')||'<p class="m2-empty">Dazu passt gerade keine Idee. Stell dir unten selbst einen Teller zusammen.</p>';dishes();};
 const dishes=()=>{const h=$('fPantry').value;write('mfit_pantry_v230',h);const have=F.norm(h+' '+h.split(/[,;]/).map(x=>window.mfitDe?.(x)??x).join(' ')).split(' ').filter(x=>x.length>2),target=left>250?Math.min(left,800):400;
  const l=recipes.filter(r=>window.mfitDiet?.recipeOk(r)??true).map(r=>{const txt=F.norm((window.mfitBoth||String)(r.name+' · '+r.desc)),hit=have.filter(w=>txt.includes(w.slice(0,Math.max(3,w.length-1)))).length;return {r,hit,s:(window.mfitLean?.score(r.kcal,r.p)||0)+hit*60-Math.abs(r.kcal-target)/6+Math.min(r.p,pl||20)*1.2};}).sort((a,b)=>b.s-a.s).slice(0,6);
  $('fIdeas').innerHTML=l.map(({r,hit})=>'<div class="f-row"><button type="button" class="f-main" data-r="'+recipes.indexOf(r)+'"><b>'+esc(r.name)+'</b><small>'+esc(r.desc)+'</small><small>'+num(r.kcal)+' kcal · '+num(r.p)+' g Protein'+(hit?' · passt zu deinen Zutaten':'')+'</small></button><button type="button" class="m2-icon" data-ra="'+recipes.indexOf(r)+'" aria-label="'+esc(r.name)+' eintragen">'+ico('plus')+'</button></div>').join('')||'<p class="m2-empty">Kein Gericht passt zu deiner Liste.</p>';};
 $('fPantry').addEventListener('input',dishes);show();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if('idt' in d){idTag=d.idt;idMore=false;show();return;}
  if('qmore' in d){idMore=true;show();return;}
  if(d.qa){const x=qk[d.qa],es=x.parts.map(p=>{const f=window.mfitPlate.food(p.n);return toEntry({unit:'g',...f,name:f.name||p.n},p.g,nowMeal(),t);});addEntries(es);show();toast(x.name+' eingetragen',{label:'Rückgängig',run:()=>{es.forEach(e=>{const i=data.indexOf(e);if(i>=0)removeEntry(i);});if(b.isConnected)show();}});return;}
  if(d.qi){const x=qk[d.qi];meal=nowMeal();selectedDate=t;portion({name:x.name,...Object.fromEntries(KEYS.map(k=>[k,Math.round(x[k]*10)/10])),unit:'Stück',portion:1});return;}
  const r=recipes[d.r??d.ra];if(!r)return;meal=nowMeal();selectedDate=t;
  portion({name:r.name,kcal:r.kcal,protein:r.p,carbs:r.c||0,fat:r.f||0,fiber:r.fib||0,unit:'Stück',portion:1});});
}
window.mfitFood={hasSalt,saltOf,meal:nowMeal,/* [[food,amount]], gives back an undo */log(list,m){const n=list.map(([f,a])=>toEntry(f,a,MEALS.includes(m)?m:nowMeal(),U.todayKey()));addEntries(n);return ()=>n.forEach(e=>{const i=data.indexOf(e);if(i>=0)removeEntry(i);});},show(f,o={}){meal=o.keep&&MEALS.includes(o.meal)?o.meal:nowMeal();if(!o.keep)selectedDate=U.todayKey();portion(f);},open,editAt,removeAt,yesterday,copyYesterday,saveMeal,ideas};
})();
