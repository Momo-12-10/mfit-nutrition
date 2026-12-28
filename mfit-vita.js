/* MFit: vitamins and minerals from the diary, as an average of the last 7 days against the guiding values for the own age.
   Values: data/naehrstoffe.txt (Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut 2025, CC BY 4.0), loaded when needed, works offline.
   Guiding values: DGE/ÖGE, 3rd edition 2025. No value for a food is named as "keine Angabe", never counted as 0.
   Never says that somebody has a deficiency, never names pills or doses. Being pregnant can be a health detail: the key
   __mfit_vita_v1 {m:'sport',p:1} has no mfit_ prefix, which keeps it out of the backup file and the account. */
(function(){
'use strict';
const U=window.mfitUI,F=window.mfitFoods,{sheet,toast,ico,esc,num,todayKey}=U,KEY='__mfit_vita_v1',DAYS=7,MIN=3;
/* key, name, unit, [15-18, 19-24, 25-50, 51-64, 65+] for men, the same for women */
const same=(...v)=>[v,v],N=[
['a','Vitamin A','µg',[950,850,850,850,800],[800,700,700,700,700],'Für Augen, Haut und Abwehr.','Mit etwas Öl oder Butter nimmst du es aus Karotten und Spinat besser auf.'],
['d','Vitamin D','µg',...same(20,20,20,20,20),'Für Knochen und Muskeln.','Dein Körper bildet es vor allem selbst, wenn Sonne auf die Haut kommt. Mit Essen allein erreicht fast niemand den Richtwert. Er gilt für Zeiten ganz ohne Sonne.'],
['e','Vitamin E','mg',...same(8,8,8,8,8),'Schützt deine Zellen.',''],
['k','Vitamin K','µg',[70,70,70,80,80],[60,60,60,65,65],'Für Blutgerinnung und Knochen.','Nimmst du Blutverdünner? Dann ändere dein Essen nur nach Rücksprache mit deiner Ärztin oder deinem Arzt.'],
['b1','Vitamin B1','mg',[1.4,1.3,1.2,1.2,1.1],[1.1,1,1,1,1],'Hilft deinem Körper, aus Essen Energie zu machen.',''],
['b2','Vitamin B2','mg',[1.6,1.4,1.4,1.3,1.3],[1.2,1.1,1.1,1,1],'Hilft deinem Körper, aus Essen Energie zu machen.',''],
['b3','Niacin','mg',[17,16,15,15,14],[13,13,12,11,11],'Hilft deinem Körper, aus Essen Energie zu machen.',''],
['b6','Vitamin B6','mg',...[[1.6,1.6,1.6,1.6,1.6],[1.4,1.4,1.4,1.4,1.4]],'Für Nerven und die Verwertung von Eiweiß.',''],
['fo','Folat','µg',...same(300,300,300,300,300),'Für die Blutbildung und neue Zellen.','Beim langen Kochen geht ein Teil verloren.'],
['b12','Vitamin B12','µg',...same(4,4,4,4,4),'Für Blut und Nerven.','Es steckt fast nur in tierischen Lebensmitteln. Isst du vegan, besprich das mit deiner Ärztin oder deinem Arzt.'],
['vc','Vitamin C','mg',[105,110,110,110,110],[90,95,95,95,95],'Für die Abwehr. Hilft auch, Eisen aus Pflanzen aufzunehmen.','Beim Kochen geht ein Teil verloren. Wer raucht, braucht mehr davon.'],
['ca','Calcium','mg',...same(1200,1000,1000,1000,1000),'Für Knochen und Zähne.','Manches Mineralwasser enthält viel Calcium. Schau aufs Etikett.'],
['mg','Magnesium','mg',[330,350,350,350,350],[260,300,300,300,300],'Für Muskeln und Nerven.',''],
['fe','Eisen','mg',[11,11,11,11,11],[16,16,16,16,14],'Bringt Sauerstoff in deinen Körper.','Obst oder Gemüse mit Vitamin C dazu hilft bei Eisen aus Pflanzen.'],
['zn','Zink','mg',[14,14,14,14,14],[11,8,8,8,8],'Für Abwehr und Wundheilung.','Der Bedarf hängt vom Essen ab: Aus viel Vollkorn und Hülsenfrüchten nimmt der Körper weniger Zink auf.'],
['ka','Kalium','mg',...same(4000,4000,4000,4000,4000),'Für Muskeln, Herz und Blutdruck.','Bei einer Nierenkrankheit gelten andere Werte. Frag dann deine Ärztin oder deinen Arzt.'],
['jo','Jod','µg',...same(150,150,150,150,150),'Für die Schilddrüse.','Jodsalz kann MFit nicht mitzählen. Deine echte Menge ist deshalb oft höher.']
].map(([k,name,unit,m,f,what,note],i)=>({k,name,unit,m,f,what,note,i}));
const SPORT={fe:'Achte darauf besonders bei viel Ausdauertraining, in einer Diät und bei einseitigem Essen.',ca:'Achte darauf besonders in einer Diät und bei einseitigem Essen.',d:'Trainierst du viel drinnen, kommt wenig Sonne auf die Haut.',...Object.fromEntries(['b1','b2','b3'].map(k=>[k,'Wer viel Energie verbraucht, braucht auch mehr davon. Mit größeren Portionen kommt das meist von selbst.']))};
/* vitamin D comes from the sun and iodine from salt: the diary cannot judge them */
const OPEN=new Set(['d','jo']);

/* ---------- own settings and profile ---------- */
const get=()=>{let v;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}return {m:v?.m==='sport'?'sport':'',p:v?.p===1?1:0};};
const put=v=>{try{v.m||v.p?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY);return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const who=()=>{try{const p=JSON.parse(localStorage.getItem('mfit_profile')||'null');return {age:Number(p?.age)||0,sex:p?.sex==='female'||p?.sex==='male'?p.sex:''}}catch(e){return {age:0,sex:''}}};
/* why there is no guiding value: 'who' (age or sex unknown), 'young', 'preg', or '' */
const blocked=()=>{const w=who();return !w.age||!w.sex?'who':w.age<15?'young':w.sex==='female'&&get().p?'preg':''};
const band=a=>a<19?0:a<25?1:a<51?2:a<65?3:4;
function target(n){if(blocked())return null;const w=who(),b=band(w.age),t=(w.sex==='male'?n.m:n.f)[b];
 if(n.k==='zn'&&b)return w.sex==='male'?{t,lo:11,hi:16}:{t,lo:7,hi:10};return {t,lo:t,hi:t};}

/* ---------- values ---------- */
let table=null,salts=null,busy=null;const V=document.querySelector('meta[name=mfit-version]')?.content||'';
function load(){return busy||(busy=fetch('./data/naehrstoffe.txt?v='+V).then(r=>{if(!r.ok)throw Error(r.status);return r.text();}).then(t=>{const L=t.split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split('|')),h=L.shift(),at=N.map(n=>h.indexOf(n.k)),sa=h.indexOf('salz'),m=new Map(),s=new Map();for(const p of L){m.set(p[0],at.map(i=>!p[i]?null:Number(p[i])));if(p[sa])s.set(p[0],Number(p[sa]));}if(!m.size||at.includes(-1))throw Error('data');table=m;salts=s;return m;}).catch(e=>{busy=null;throw e;}));}
const food=n=>F.list.find(f=>f.name===n);
/* a recipe: sum of its ingredients; without a value as soon as more than a tenth of the energy has none */
function recipe(name){const r=window.mfitRecipes?.data?.[name];if(!r?.ing?.length)return null;const x=r.ing.map(i=>{const v=table.get(i.f),f=food(i.f);return {v,g:i.g/100,k:(f?.kcal||0)*i.g/100,known:!!f};}),all=x.reduce((s,i)=>s+i.k,0);
 return N.map((n,j)=>{let s=0,miss=0;for(const i of x)if(i.v&&i.v[j]!==null)s+=i.v[j]*i.g;else if(i.known)miss+=i.k;else miss+=all;return all>0&&miss<=all*.1?s:null;});}
/* how many times 100 g of a table food an entry holds; 0 = it is something else. A product with a brand or own numbers is not the food from the table */
function times(e){const a=Number(e.amount)||0,f=table?.has(e.name)&&food(e.name);if(!f||e.brand||e.code||!(a>0)||(e.unit||'g')!==f.unit)return 0;
 const k=(Number(e.kcal)||0)*100/a;return Math.abs(k-f.kcal)>f.kcal*.2+8?0:a/100;}
/* salt in g for a plain food, null = no value. Recipes have none: nobody knows how much was added while cooking */
const salt=e=>{const v=salts?.get(e.name),x=v===undefined?0:times(e);return x?v*x:null;};
/* the 17 amounts in one diary entry, null = no value */
function amounts(e){const none=N.map(()=>null);if(!table)return none;const a=Number(e.amount)||0;
 if(e.unit==='Portion'){const r=recipe(e.name);return r?r.map(v=>v===null?null:v*a):none;}
 const x=times(e);return x?table.get(e.name).map(v=>v===null?null:v*x):none;}
/* days with at least half of the usual energy; a half-empty diary would look like bad food */
function days(){const o=[];for(let i=0;i<DAYS;i++){const k=mfitAddDays(todayKey(),-i),l=data.filter(e=>(e.date||todayKey())===k);if(l.length&&l.reduce((s,e)=>s+(Number(e.kcal)||0),0)>=goals.kcal*.5)o.push({k,l});}return o;}
function result(){const D=days(),E=D.flatMap(d=>d.l).map(e=>({e,v:amounts(e),k:Number(e.kcal)||0})),all=E.reduce((s,x)=>s+x.k,0);
 return {n:D.length,rows:N.map((n,j)=>{let sum=0,k=0;const src=new Map(),miss=new Set();for(const x of E)if(x.v[j]===null){if(x.k>0)miss.add(x.e.name);}else{sum+=x.v[j];k+=x.k;if(x.v[j]>0)src.set(x.e.name,(src.get(x.e.name)||0)+x.v[j]);}
  const avg=D.length?sum/D.length:0,cov=all?k/all:0,t=target(n);let s='';
  if(!D.length)s='none';else if(cov<.6)s='few';else if(!t||OPEN.has(n.k))s='open';else if(avg>=t.lo)s='ok';else if(D.length<MIN)s='open';else if(cov<.85)s='part';else s=avg>=t.lo*.8?'near':'low';
  return {n,avg,cov,t,s,part:cov<.995,src:[...src].map(([a,b])=>[a,b/D.length]).sort((a,b)=>b[1]-a[1]),miss:[...miss]};})};}

/* ---------- foods that bring a lot of it ---------- */
const MORE=['Vollmilch 3,5 %','Buttermilch','Naturjoghurt 3,6 %','Skyr natur','Topfen mager','Hüttenkäse','Gouda','Emmentaler','Bergkäse','Parmesan','Feta','Camembert 45 %','Ei gekocht','Lachs gebraten','Räucherlachs','Hering','Matjes','Forelle','Kabeljau','Makrele geräuchert','Thunfisch im eigenen Saft','Sardinen in Öl','Garnelen','Miesmuscheln','Rindersteak mager','Rindfleisch gekocht','Hühnerbrust gebraten','Putenbrust gebraten','Schweinsfilet','Tofu natur','Sonnenblumenkerne','Sesam','Cashews','Erdnüsse geröstet','Erdnussbutter','Mandelmus','Rapsöl','Spinat frisch','Blattspinat tiefgekühlt','Mangold','Pak Choi','Karfiol','Kohlrabi','Vogerlsalat','Rucola','Champignons','Eierschwammerl','Zuckerschoten','Tomate','Johannisbeeren schwarz','Mango','Marillen getrocknet','Honigmelone','Weizenkeime'];
let pool=null;const POOL=()=>pool||(pool=[...new Set([...window.mfitNutri.pool.map(f=>f.name),...MORE])].filter(n=>table.has(n)).map(food).filter(Boolean));
const part=f=>f.portion||100,gain=(f,j)=>(table.get(f.name)[j]||0)*part(f)/100;
/* B12 in sauerkraut and the like is mostly a form the body cannot use: never suggest a plant for it */
const animal=f=>/^(Milch & Joghurt|Käse|Eier|Geflügel|Rind & Kalb|Schwein & Wild|Fisch & Meeresfrüchte)$/.test(f.cat);
/* what one portion brings against its energy, at most two from one group */
function suggest(j,n=4){const w=N[j],ref=target(w)?.t||w.m[2],l=POOL().filter(f=>gain(f,j)>=ref*.08&&(w.k!=='b12'||animal(f))&&(window.mfitDiet?.ok(f)??true)).map(f=>({f,g:gain(f,j),s:Math.min(gain(f,j)/ref,1)*100-f.kcal*part(f)/100/10})).sort((a,b)=>b.s-a.s),o=[],c={};
 for(const x of l){if(o.length>=n)break;if((c[x.f.cat]=(c[x.f.cat]||0)+1)<3)o.push(x);}for(const x of l){if(o.length>=n)break;if(!o.includes(x))o.push(x);}return o;}

/* ---------- screen ---------- */
/* no more digits than the guiding value itself needs */
const fmt=(v,n)=>num(v,n.m[2]>=100?0:1),label=f=>window.mfitPlate?.label(f.name)||f.name;
const TX={ok:'Richtwert erreicht',near:'Knapp darunter',low:'Eher wenig dabei',part:'Angaben fehlen zum Teil',few:'Zu wenige Angaben',open:'',none:''};
const goal=t=>t.lo!==t.hi?num(t.lo)+'–'+num(t.hi):num(t.t,t.t%1?1:0);
const amount=r=>r.s==='none'||r.s==='few'?'<b class="f-na">keine Angabe</b>':'<b>'+(r.part?'≥ ':'')+fmt(r.avg,r.n)+' '+r.n.unit+'</b>';
const bar=r=>r.t&&r.s!=='few'&&r.s!=='none'?'<span class="m2-bar"><span style="width:'+Math.min(100,r.avg/r.t.lo*100).toFixed(0)+'%"></span></span>':'';
const word=r=>r.s==='open'&&OPEN.has(r.n.k)?(r.n.k==='d'?'Kommt vor allem von der Sonne':'Ohne Jodsalz gerechnet'):TX[r.s];
const row=r=>'<button type="button" class="vt-r" data-vi="'+r.n.i+'" data-s="'+r.s+'"><span class="vt-n"><span>'+r.n.name+'</span>'+amount(r)+'</span>'+bar(r)+(word(r)||r.t?'<span class="vt-s"><small>'+word(r)+'</small>'+(r.t?'<small>Richtwert '+goal(r.t)+' '+r.n.unit+'</small>':'')+'</span>':'')+'</button>';
const NO={who:'Trag im Profil Alter und Geschlecht ein. Dann zeigt MFit dir auch die Richtwerte.',young:'Unter 15 zeigt MFit keine Richtwerte. Iss bunt und regelmäßig, das reicht meistens.',preg:'In Schwangerschaft und Stillzeit gelten eigene Werte. MFit zeigt deshalb keine Richtwerte. Frag deine Ärztin oder deine Hebamme.'};
const src='<p class="m2-fine">Das ist eine Schätzung aus deinen Einträgen, keine medizinische Aussage. Ob dir wirklich etwas fehlt, zeigt nur ein Bluttest.</p>';
function overview(){
 const R=result(),no=blocked(),low=R.rows.filter(r=>r.s==='low'||r.s==='near').sort((a,b)=>a.avg/a.t.lo-b.avg/b.t.lo).slice(0,3),set=get(),w=who();
 return '<p class="vt-top"><b>Durchschnitt pro Tag</b><span>'+(R.n?R.n+' von 7 Tagen gezählt':'Noch kein Tag gezählt')+'</span></p>'
 +(R.n<MIN?'<p>Trag an mindestens 3 Tagen dein Essen ein. Dann siehst du, wo mehr reindarf.</p>':'')
 +(no?'<p class="vt-no">'+NO[no]+'</p>':'')
 +(low.length?'<h3>Hier darf mehr rein</h3>'+low.map(row).join(''):R.n>=MIN&&!no&&R.rows.filter(r=>r.s==='ok').length>9?'<p>Sieht gut aus. Du isst abwechslungsreich.</p>':'')
 +'<h3>Vitamine</h3>'+R.rows.slice(0,11).map(row).join('')+'<h3>Mineralstoffe</h3>'+R.rows.slice(11).map(row).join('')
 +'<h3>Dein Alltag</h3><div class="m2-segctl" role="group" aria-label="Dein Alltag"><button type="button" data-vm="" aria-pressed="'+!set.m+'">Alltag</button><button type="button" data-vm="sport" aria-pressed="'+!!set.m+'">Viel Sport</button></div>'
 +(set.m?'<p>Die Richtwerte bleiben gleich. Du bekommst bei einigen Werten Hinweise für Sport. Nach langem Training mit viel Schweiß hilft eine normale Mahlzeit mit etwas Salz und genug Wasser.</p>':'')
 +(w.sex==='female'&&w.age>=15?'<button type="button" class="vt-p" data-vp aria-pressed="'+!!set.p+'"><span><b>Schwanger oder in der Stillzeit</b><small>Bleibt nur auf diesem Handy</small></span><i>'+ico('check')+'</i></button>':'')
 +(window.mfitDiet?.link('vita')||'')
 +'<h3>Gut zu wissen</h3><p>Gezählt werden Tage, an denen du mindestens die Hälfte deiner Kalorien eingetragen hast.</p><p>Markenprodukte nennen fast nie Vitamine. Sie stehen als „keine Angabe“ da. Mit ≥ ist deine echte Menge wahrscheinlich höher.</p>'+src
 +'<p class="m2-fine">Nährstoffe: Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut 2025, CC BY 4.0, bearbeitet. Richtwerte: DGE/ÖGE 2025.</p>';
}
let rows=[];
function detail(i){
 const r=result().rows[i],n=r.n,no=blocked(),set=get(),w=who();rows=no==='preg'?[]:suggest(i);
 const say={ok:'Im Schnitt erreichst du den Richtwert.',near:'Du bist im Schnitt knapp unter dem Richtwert.',low:rows.length?'In deinen Einträgen ist eher wenig davon. Diese Lebensmittel bringen dich weiter.':'In deinen Einträgen ist eher wenig davon.',part:'Bei einigen Lebensmitteln fehlt die Angabe. Deshalb kann MFit das nicht sicher sagen.',few:'Bei zu vielen Lebensmitteln fehlt die Angabe. Deshalb zeigt MFit hier keinen Wert.'}[r.s]||'';
 return '<button type="button" class="m2-link vt-b" data-vb>‹ Alle Werte</button><h3>'+n.name+'</h3><div class="fi-t" data-s="'+r.s+'"><div>'+(r.s==='few'||r.s==='none'?'<b class="vt-na">keine Angabe</b>':'<b>'+(r.part?'≥ ':'')+fmt(r.avg,n)+' '+n.unit+'</b>')+(r.t?'<span>Richtwert '+goal(r.t)+' '+n.unit+'</span>':'')+'</div>'+bar(r)+'</div>'
 +(say?'<p>'+say+'</p>':'')+(no?'<p>'+NO[no]+'</p>':'')+'<p>'+n.what+'</p>'+(n.note?'<p>'+n.note+'</p>':'')
 +(n.k==='fe'&&!no&&w.sex==='female'&&w.age<65?'<p>Nach den Wechseljahren sind es 14 mg, ohne Monatsblutung 11 mg.</p>':'')
 +(set.m&&SPORT[n.k]?'<p class="vt-sp"><b>Sport</b> <span>'+SPORT[n.k]+'</span></p>':'')
 +(rows.length?'<h3>Gute Quellen</h3>'+rows.map((x,j)=>'<div class="f-row"><button type="button" class="f-main" data-vf="'+j+'"><b>'+esc(label(x.f))+'</b><small>'+num(part(x.f))+' '+x.f.unit+' · '+num(x.f.kcal*part(x.f)/100)+' kcal</small></button><em class="nu-g">+'+fmt(x.g,n)+' '+n.unit+'</em><button type="button" class="m2-icon" data-va="'+j+'" aria-label="'+esc(label(x.f))+' eintragen">'+ico('plus')+'</button></div>').join(''):no==='preg'?'':'<p class="m2-empty">Zu deiner Liste passt gerade kein Vorschlag.</p>')
 +(r.src.length&&r.s!=='few'?'<h3>Kam bei dir vor allem aus</h3><div class="fi-l">'+r.src.slice(0,4).map(([a,v])=>'<div><span>'+esc(a)+'</span><b>'+fmt(v,n)+' '+n.unit+'</b></div>').join('')+'</div>':'')
 +(r.miss.length?'<h3>Keine Angabe</h3><div class="fi-l">'+r.miss.slice(0,5).map(a=>'<div><span>'+esc(a)+'</span><b class="f-na">keine Angabe</b></div>').join('')+(r.miss.length>5?'<p class="m2-fine">und '+(r.miss.length-5)+' weitere</p>':'')+'</div>':'')+src;
}
function open(at){
 const b=sheet('Vitamine und Mineralstoffe','<div class="nu vt"><p class="m2-empty">Einen Moment …</p></div>',{tall:true}),el=b.querySelector('.vt');let cur=typeof at==='number'?at:-1,top=0;
 const show=y=>{if(!b.isConnected)return;el.innerHTML=cur<0?overview():detail(cur);if(y!==undefined)b.scrollTop=y;};
 const go=()=>load().then(()=>show(),()=>{if(b.isConnected)el.innerHTML='<p class="m2-empty">Die Nährstoffe konnten nicht geladen werden. Prüf deine Verbindung.</p><button type="button" class="secondary m2-block" data-vr>Nochmal versuchen</button>';});go();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if('vr' in d)go();
  else if(d.vi){top=b.scrollTop;cur=+d.vi;show(0);}
  else if('vb' in d){cur=-1;show(top);}
  else if('vm' in d){const y=b.scrollTop;if(put({...get(),m:d.vm}))show(y);}
  else if('vp' in d){const y=b.scrollTop,s=get();if(put({...s,p:s.p?0:1}))show(y);}
  else if(d.va){const x=rows[d.va],y=b.scrollTop,undo=window.mfitFood.log([[x.f,part(x.f)]]);show(y);toast(label(x.f)+' eingetragen',{label:'Rückgängig',run:()=>{undo();show(b.scrollTop);}});}
  else if(d.vf)window.mfitFood.show(rows[d.vf].f);});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-vita]'))open();});
window.mfitVita={open,load,result,amounts,salt,target,suggest,list:N,get table(){return table}};
window.mfitSearch?.commands?.push(['Vitamine und Mineralstoffe','vitamin mineralstoff eisen calcium kalzium magnesium zink jod folat folsaure b12 kalium mikronahrstoffe spurenelemente mangel',()=>open(),'Ernährung']);
})();
