/* MFit v256: supplements. A daily tick list and careful suggestions that follow goal, food, season and age.
   New key: mfit_supps_v256 {list:[{id,name,dose}],log:{day:[id]},food:'alles|veggie|vegan',adult:bool,care:bool}
   Amounts: BfR (vitamin D 20 µg, magnesium 250 mg, zinc 6.5 mg per day from supplements), EFSA (caffeine 200 mg at once, 400 mg a day), EU health claim creatine 3 g. */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,shift=mfitAddDays,KEY='mfit_supps_v256';
const get=()=>{let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}v=v&&typeof v==='object'&&!Array.isArray(v)?v:{};return {...v,list:Array.isArray(v.list)?v.list.filter(x=>x&&x.id&&x.name):[],log:v.log&&typeof v.log==='object'?v.log:{}};};
const put=v=>{Object.keys(v.log).sort().slice(0,-800).forEach(k=>delete v.log[k]);try{localStorage.setItem(KEY,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const prof=()=>{try{return JSON.parse(localStorage.getItem('mfit_profile'))||{}}catch(e){return {}}};
/* 18 or older: the age in the profile counts, otherwise the answer here. Not known = careful answer */
const adult=v=>{const a=Number(prof().age);return a>0?a>=18:v.adult===undefined?null:!!v.adult;};
/* name | what it does | amount */
const C={
 protein:['Proteinpulver','Praktisch, wenn du dein Protein mit normalem Essen nicht schaffst. Besser als Topfen, Eier oder Bohnen ist es nicht.','Eine Portion laut Packung, etwa 25 g'],
 kreatin:['Kreatin','Am besten untersucht. Hilft ein wenig bei kurzen, harten Sätzen und Sprints.','3 g am Tag, einfaches Kreatin-Monohydrat'],
 vitd:['Vitamin D','Im Winter bildet die Haut hier kaum Vitamin D. Sinnvoll, wenn du wenig draußen bist. Ein Bluttest zeigt, ob du es brauchst.','Höchstens 20 µg (800 IE) am Tag'],
 b12:['Vitamin B12','Steckt fast nur in tierischen Lebensmitteln. Wer vegan isst, muss es ergänzen.','Menge mit Arzt oder Ernährungsberatung klären'],
 koffein:['Koffein','Macht wacher und hilft bei Ausdauer. Stört aber den Schlaf, also nicht am Abend.','Höchstens 200 mg auf einmal und 400 mg am Tag, Kaffee mitgezählt'],
 salz:['Elektrolyte','Nur bei langem, schweißtreibendem Sport über 90 Minuten. Sonst reicht Wasser.','Laut Packung, während dem Sport'],
 ruebe:['Rote-Rüben-Saft','Enthält Nitrat und kann bei Ausdauer ein bisschen helfen.','Ein Glas, 2 bis 3 Stunden vorher'],
 omega:['Omega-3','Nur wenn du kaum Fisch isst. Ein- bis zweimal Fisch pro Woche reicht. Algenöl geht auch vegan.','Laut Packung, höchstens 1,5 g am Tag'],
 magnesium:['Magnesium','Bringt nur etwas, wenn dir Magnesium fehlt. Nüsse, Vollkorn und Bohnen haben viel davon.','Höchstens 250 mg am Tag, auf zweimal verteilt'],
 eisen:['Eisen','Nur nach einem Bluttest und mit Arzt. Zu viel ist schädlich.','Nur nach Absprache'],
 zink:['Zink','Nur bei nachgewiesenem Mangel.','Höchstens 6,5 mg am Tag']};
const NO=[['BCAA','Unnötig, wenn du genug Protein isst.'],['Pre-Workout-Booster','Oft sehr viel Koffein und unklare Mischungen.'],['Fatburner','Bringen nichts und können gefährlich sein.'],['Testosteron-Booster','Wirken nicht oder sind verunreinigt. Finger weg.']];
/* average protein of the last seven days with at least two foods */
function protein(){const t=todayKey(),d={};data.forEach(e=>{if(e.date>shift(t,-7)&&e.date<=t){d[e.date]??=[0,0];d[e.date][0]+=Number(e.protein)||0;d[e.date][1]++;}});const l=Object.values(d).filter(x=>x[1]>1).map(x=>x[0]);return l.length>=3?l.reduce((a,x)=>a+x,0)/l.length:null;}
function advice(v=get(),d=mfitParseDate(todayKey())){
 const g=prof().goal||'',a=adult(v),winter=[9,10,11,0,1,2].includes(d.getMonth()),p=protein(),low=p!==null&&p<goals.protein*.85,run=/endurance/.test(g),lift=/lean|muscle|strength|mass|recomp|performance/.test(g)||!g,yes=[],maybe=[];
 if(v.care)return {stop:true,yes,maybe,p,low,a};
 if(v.food==='vegan')yes.push('b12');
 if(a){if(low)yes.push('protein');if(lift)yes.push('kreatin');if(winter)yes.push('vitd');if(run)yes.push('koffein','ruebe');
  maybe.push(...['salz','omega','magnesium','eisen','zink'],...(low?[]:['protein']),...(run?[]:['koffein']),...(winter?[]:['vitd']));}
 else maybe.push('vitd','eisen');
 return {yes,maybe,p,low,a,winter};
}
const row=(x,k,on,ws)=>'<button type="button" class="h-row su-r" data-su="'+esc(x.id)+'" data-k="'+k+'" aria-pressed="'+on.includes(x.id)+'"><i>'+ico('check')+'</i><span>'+esc(x.name)+(x.dose?'<small>'+esc(x.dose)+'</small>':'')+'</span><em aria-hidden="true">'+ws.map(l=>'<u class="'+(l.includes(x.id)?'on':'')+'"></u>').join('')+'</em></button>';
function card(k,full){
 const v=get();if(!v.list.length)return full?'<section class="m2-block-card"><div class="m2-rowhead"><h2>Supplements</h2></div><p class="m2-empty">Hak ab, was du nimmst, oder schau, ob du überhaupt etwas brauchst.</p><div class="kf-two"><button type="button" class="secondary" data-sux="edit">Eintragen</button><button type="button" class="secondary" data-sux="tips">Was brauche ich?</button></div></section>':'';
 const on=v.log[k]||[],s=shift(k,-((mfitParseDate(k).getDay()+6)%7)),ws=Array.from({length:7},(_,i)=>v.log[shift(s,i)]||[]);
 return '<section class="m2-block-card h-card su-card"><div class="m2-rowhead"><h2>Supplements</h2><button type="button" class="m2-link" data-sux="edit">Ändern</button></div>'+v.list.map(x=>row(x,k,on,ws)).join('')+(full?'<button type="button" class="secondary m2-block" data-sux="tips">Was brauche ich?</button>':'')+'</section>';
}
function toggle(id,k,val){const v=get(),l=v.log[k]||[],has=l.includes(id),n=val??!has;v.log[k]=n?[...new Set([...l,id])]:l.filter(x=>x!==id);if(!v.log[k].length)delete v.log[k];put(v);U.refresh();return n;}
function addItem(name,dose){const v=get(),n=name.trim().slice(0,50);if(!n)return null;const old=v.list.find(x=>x.name.toLowerCase()===n.toLowerCase());if(old)return old;if(v.list.length>=12){toast('Höchstens 12 Supplements.');return null;}const x={id:'s'+Date.now().toString(36)+v.list.length,name:n,dose:(dose||'').trim().slice(0,40)};v.list.push(x);put(v);U.refresh();return x;}
function edit(){
 const b=sheet('Meine Supplements','<div id="suL"></div><h3>Hinzufügen</h3><div class="f-chips su-q"></div><label for="suN">Name</label><input id="suN" maxlength="50" placeholder="z. B. Kreatin" autocomplete="off"><label for="suD">Menge (optional)</label><input id="suD" maxlength="40" placeholder="z. B. 3 g" autocomplete="off"><button type="button" class="m2-block" data-ok>Hinzufügen</button><button type="button" class="secondary m2-block" data-sux="tips">Was brauche ich?</button><p class="m2-fine">Halte dich an die Menge auf der Packung. Proteinpulver trägst du zusätzlich beim Essen ein, damit das Protein zählt.</p>',{tall:true}),q=s=>b.querySelector(s);
 const show=()=>{const l=get().list;q('#suL').innerHTML=l.map(x=>'<div class="m2-entry"><span><b>'+esc(x.name)+'</b>'+(x.dose?'<small>'+esc(x.dose)+'</small>':'')+'</span><button type="button" class="m2-icon ghost" data-x="'+esc(x.id)+'" aria-label="'+esc(x.name)+' entfernen">'+ico('trash')+'</button></div>').join('')||'<p class="m2-empty">Noch nichts auf deiner Liste.</p>';q('.su-q').innerHTML=Object.values(C).filter(c=>!l.some(x=>x.name===c[0])).map(c=>'<button type="button" data-n="'+c[0]+'">'+c[0]+'</button>').join('');};show();
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.x){const v=get(),i=v.list.findIndex(x=>x.id===d.x),o=v.list.splice(i,1)[0];put(v);U.refresh();show();toast(o.name+' entfernt',{label:'Rückgängig',run:()=>{const n=get();n.list.splice(i,0,o);put(n);U.refresh();if(b.isConnected)show();}});}
  else if(d.n){q('#suN').value=window.mfitTr?.(d.n)||d.n;q('#suD').focus();}else if('ok' in d){const n=q('#suN').value,known=Object.values(C).find(c=>c[0]===(window.mfitDe?.(n.trim())??n.trim()));if(!n.trim())return toast('Bitte einen Namen eingeben.');if(addItem(known?known[0]:n,q('#suD').value)){q('#suN').value=q('#suD').value='';show();toast('Hinzugefügt');}}});
}
function tips(){
 const b=sheet('Was brauche ich?','<div id="suT"></div>',{tall:true}),el=b.querySelector('#suT');
 const item=k=>{const c=C[k],have=get().list.some(x=>x.name===c[0]);return '<div class="su-i"><div><b>'+c[0]+'</b><p>'+c[1]+'</p><small>'+c[2]+'</small></div><button type="button" class="m2-icon'+(have?' on':'')+'" data-add="'+k+'"'+(have?' disabled':'')+' aria-label="'+c[0]+' hinzufügen">'+ico(have?'check':'plus')+'</button></div>';};
 const show=()=>{const v=get(),r=advice(v),age=Number(prof().age)>0,a=r.a,f=v.food||'alles';
  el.innerHTML='<div class="su-top"><b>Zuerst kommen Training, Essen und Schlaf.</b><p>Kein Supplement ist Pflicht. Die meisten Leute erreichen ihr Ziel ganz ohne.</p></div><h3>Wie isst du?</h3><div class="f-chips">'+[['alles','Ich esse alles'],['veggie','Vegetarisch'],['vegan','Vegan']].map(x=>'<button type="button" data-food="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>').join('')+'</div>'+(age?'':'<h3>Bist du schon 18?</h3><div class="f-chips"><button type="button" data-ad="1" aria-pressed="'+(v.adult===true)+'">Ja</button><button type="button" data-ad="0" aria-pressed="'+(v.adult===false)+'">Nein</button></div>')
  +'<label class="t-check"><input type="checkbox" id="suCare"'+(v.care?' checked':'')+'><span><b>Ich bin krank, schwanger, stille oder nehme Medikamente</b></span></label>'
  +(r.stop?'<div class="su-w"><b>Bitte zuerst nachfragen</b><p>Supplements können mit Krankheiten und Medikamenten nicht zusammenpassen. Sprich vorher mit deinem Arzt oder in der Apotheke. Darum schlage ich dir hier nichts vor.</p></div>'
   :(a?'':'<div class="su-w"><b>'+(a===null?'Sag mir noch, ob du 18 bist':'Unter 18 brauchst du das nicht')+'</b><p>Dein Körper wächst noch. Kinderärzte raten bei Kreatin, Koffein und Boostern zur Vorsicht. Normales Essen reicht für deinen Muskelaufbau. Willst du trotzdem etwas nehmen, besprich es mit deinen Eltern und einem Arzt.</p></div>')
   +(r.p!==null?'<p class="su-p">Dein Protein: im Schnitt '+num(r.p)+' von '+num(goals.protein)+' g am Tag. '+(r.low?'Da geht noch was, am besten mit Essen.':'Das passt gut.')+'</p>':'')
   +(r.yes.length?'<h3>Könnte dir helfen</h3>'+r.yes.map(item).join(''):a?'<h3>Könnte dir helfen</h3><p class="m2-empty">Für dein Ziel fällt mir gerade nichts ein, das du brauchst. Gut so!</p>':'')
   +'<h3>Nur wenn wirklich nötig</h3>'+r.maybe.map(item).join('')+'<h3>Spar dir das Geld</h3>'+NO.map(x=>'<div class="su-i"><div><b>'+x[0]+'</b><p>'+x[1]+'</p></div></div>').join(''))
  +'<p class="m2-fine">Allgemeine Infos, keine medizinische Beratung. Quellen: Bundesinstitut für Risikobewertung (BfR), EFSA und Australian Institute of Sport. Bei Wettkämpfen: Nimm nur auf Doping geprüfte Produkte.</p>';
  el.querySelector('#suCare').onchange=e=>{const n=get();n.care=e.target.checked;put(n);show();};};show();
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset,v=get();if(d.food){v.food=d.food;put(v);show();}else if(d.ad){v.adult=d.ad==='1';put(v);show();}else if(d.add){const c=C[d.add];if(addItem(c[0],'')){show();toast(c[0]+' ist auf deiner Liste');}}});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-su],[data-sux]');if(!b)return;const d=b.dataset;if(d.su){if(toggle(d.su,d.k))setTimeout(()=>{const x=document.querySelector('[data-su="'+CSS.escape(d.su)+'"]');if(x)window.mfitMotion?.burst(x.querySelector('i'));},40);}else if(d.sux==='tips')tips();else edit();});
window.mfitSupps={card,edit,tips,advice,toggle,add:addItem,get,names:()=>get().list,known:C};
window.mfitSearch?.commands.push(['Supplements','nahrungsergänzung kreatin vitamin d magnesium protein pulver eintragen',edit,'Ernährung'],['Supplement-Tipps','welche supplements brauche ich empfehlung ziel',tips,'Ernährung']);
U.refresh();
})();
