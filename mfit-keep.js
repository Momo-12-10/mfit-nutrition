/* MFit v264: staying on it. Ten-minute workout, joker for the streak, moving a missed session, gentle restart, steps from the iPhone.
   New keys: mfit_shift_v264 {w,m:{day:plan day or -1},no}, mfit_back_v264 {d:start,no:last training day} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,esc,num,todayKey,weekStart}=U,shift=mfitAddDays,parse=mfitParseDate,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},obj=k=>{const v=read(k,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const end=()=>{const v=read('mfit_endurance_v210',[]);return Array.isArray(v)?v.filter(x=>x&&x.date):[]},trained=()=>new Set([...workoutLogs,...end()].map(x=>x.date)),idx=k=>(parse(k).getDay()+6)%7,between=(a,b)=>Math.round((parse(b)-parse(a))/864e5),wd=k=>parse(k).toLocaleDateString('de-AT',{weekday:'long'});

/* ---------- ill ----------
   mfit_sick_v311 {l:[[first day ill, first day well or ""]]}. Ill days bring no training and do not break the streak. */
const sickList=()=>{const l=obj('mfit_sick_v311').l;return Array.isArray(l)?l.filter(r=>Array.isArray(r)&&/^\d{4}-\d{2}-\d{2}$/.test(r[0])):[]};
const sickDay=k=>sickList().some(r=>k>=r[0]&&(r[1]?k<r[1]:k<=todayKey())),sickNow=()=>sickDay(todayKey());
function sickSheet(){const b=sheet('Krank?','<p>Dann ist heute kein Training dran. Deine Serie bleibt erhalten, und dein Plan wartet auf dich.</p><button type="button" class="m2-block" data-keep="sickon">Ja, ich bin krank</button><p class="m2-fine">Bei Fieber nicht trainieren. Wird es schlimmer oder dauert es länger, geh zum Arzt.</p>');return b;}
function wellSheet(){sheet('Wieder gesund?','<p>Schön! Starte lieber leichter: neun Tage mit weniger Sätzen und Gewicht.</p><button type="button" class="m2-block" data-keep="wellsoft">Sanft starten</button><button type="button" class="secondary m2-block" data-keep="well">Normal weiter</button><p class="m2-fine">Nach Fieber warte, bis du ein paar Tage gesund bist.</p>');}
function sickOn(){const l=sickList(),t=todayKey();if(sickNow())return;const last=l.at(-1);if(last&&last[1]===t)last[1]='';else l.push([t,'']);if(write('mfit_sick_v311',{l:l.slice(-40)})){closeSheet();U.refresh();window.mfitFlex?.paint();toast('Gute Besserung!');}}
function wellNow(soft){const t=todayKey(),l=sickList().map(r=>r[1]?r:[r[0],t]).filter(r=>r[0]<r[1]);if(!write('mfit_sick_v311',{l}))return;write('mfit_back_v264',soft?{d:t}:{no:gap()?.last});closeSheet();U.refresh();window.mfitFlex?.paint();toast(soft?'Sanfter Einstieg ist an':'Willkommen zurück!');}
const sickCard=()=>'<section class="m2-train done"><small>Heutiges Training</small><h2>Gute Besserung</h2><p>Ruh dich aus und trink genug. Deine Serie bleibt erhalten.</p><button type="button" class="secondary" data-keep="wellask">Ich bin wieder gesund</button></section>';
/* under the training card: another workout of the plan, or ill */
const planList=()=>{const o=[];for(let i=0;i<7;i++){const p=U.planBase(i);if(p&&!p.rest&&p.ex?.length&&!o.some(x=>x.p.title===p.title))o.push({i,p});}return o;};
function otherSheet(){const b=sheet('Anderes Training','<p>Such dir aus, worauf du heute Lust hast.</p><div class="kk-list">'+planList().map(x=>'<button type="button" class="secondary" data-i="'+x.i+'"><b>'+esc(x.p.title)+'</b><small>'+x.p.ex.length+' Übungen</small></button>').join('')+'</div>',{tall:true});b.addEventListener('click',e=>{const x=e.target.closest('[data-i]');if(!x)return;const p=U.planBase(+x.dataset.i);closeSheet();window.mfitTrain.prestart(p.title,p.ex,{stretch:p.stretch});});}
function row(k){if(k!==todayKey()||sickNow()||window.mfitSession?.active())return '';const other=!trained().has(k)&&planList().length>1;return '<div class="kk-row">'+(other?'<button type="button" class="secondary" data-keep="other">Anderes Training</button>':'')+'<button type="button" class="secondary" data-keep="sick"><span aria-hidden="true">'+mfitSym('🤒')+'</span> Ich bin krank</button></div>';}

/* ---------- ten minutes, no equipment ---------- */
const POOL={voll:[['Kniebeugen','Beine'],['Liegestütze','Brust'],['Ausfallschritte','Beine'],['Bird Dog','Rücken'],['Plank','Bauch'],['Glute Bridge','Gesäß'],['Knieheben im Stehen','Beine'],['Crunches','Bauch']],ober:[['Liegestütze','Brust'],['Pike Push-ups','Schultern'],['Kobra','Rücken'],['Bird Dog','Rücken'],['Diamond Push-ups','Trizeps'],['Plank','Bauch'],['Scapular Push-ups','Rücken']],bein:[['Kniebeugen','Beine'],['Glute Bridge','Gesäß'],['Ausfallschritte','Beine'],['Wadenheben','Waden'],['Tiefe Hocke','Beine'],['Seitlicher Ausfallschritt','Beine']],bauch:[['Plank','Bauch'],['Dead Bug','Bauch'],['Crunches','Bauch'],['Side Plank','Bauch'],['Bird Dog','Bauch'],['Hollow Hold','Bauch']],locker:[['Katze-Kuh','Rücken'],['Bird Dog','Rücken'],['Glute Bridge','Gesäß'],['Armkreisen','Schultern'],['Kniebeugen','Beine'],['Dead Bug','Bauch']]};
const NAME={voll:'Ganzer Körper',ober:'Oberkörper',bein:'Beine',bauch:'Bauch',locker:'Ganz locker'};
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function choose(k){const ok=l=>l.filter(x=>window.mfitBody?.ok(x[0])!==false);let l=mix(ok(POOL[k])).slice(0,5);if(l.length<3)l=[...l,...mix(ok(POOL.locker)).filter(x=>!l.some(y=>y[0]===x[0]))].slice(0,5);return l;}
function ten(){
 let k='voll',l=choose(k);const b=sheet('Nur 10 Minuten','<p>5 Übungen, 2 Runden, ohne Geräte. Danach bist du fertig.</p><div class="f-chips"></div><div class="kt-l"></div><button type="button" class="m2-block" data-go>Los geht’s</button><button type="button" class="secondary m2-block" data-mix>Andere Übungen</button><p class="m2-fine">Mach es so leicht, wie du willst. Bei Schmerzen hör auf.</p>',{tall:true});
 const show=()=>{b.querySelector('.f-chips').innerHTML=Object.keys(NAME).map(x=>'<button type="button" data-k="'+x+'" aria-pressed="'+(x===k)+'">'+NAME[x]+'</button>').join('');b.querySelector('.kt-l').innerHTML=l.length?l.map(x=>'<div>'+mfitThumb(x[0])+'<b>'+x[0]+'</b></div>').join(''):'<p class="m2-empty">Heute ist Pause besser für dich.</p>';b.querySelector('[data-go]').disabled=!l.length;};show();
 b.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.k){k=d.k;l=choose(k);show();}else if('mix' in d){l=choose(k);show();}else if('go' in d){if(window.mfitSession?.active()||window.mfitCircuit.active())return toast('Es läuft bereits ein Training.');const g=l;closeSheet();window.mfitCircuit.quick({title:'10 Minuten: '+NAME[k],work:40,rest:20,n:Math.round(10/g.length),ex:g.map(x=>({name:x[0],muscle:x[1],reps:10}))});}});
}
const tenButton=k=>k===todayKey()&&!sickNow()&&!trained().has(k)&&!window.mfitSession?.active()?'<button type="button" class="secondary m2-block kt-b" data-keep="ten"><span aria-hidden="true">'+mfitSym('⏱️')+'</span> Keine Zeit? Nur 10 Minuten</button>':'';

/* ---------- joker ---------- */
function jokerSheet(){const s=U.streak(true);sheet('Dein Joker','<div class="kj"><span aria-hidden="true">'+mfitSym('🛡️')+'</span><p><b>'+s.n+(s.n===1?' Tag':' Tage')+' in Folge</b></p></div><p>Vergisst du einen Tag, rettet der Joker deine Serie. Das klappt einmal pro Woche und nie zweimal hintereinander.</p><p class="kj-s '+(s.week?'off':'on')+'">'+(s.week?'Diese Woche schon benutzt. Am Montag bekommst du einen neuen.':'Dein Joker für diese Woche ist bereit.')+'</p><p class="m2-fine">Für die Serie zählt jeder Tag mit einem Eintrag. Ein Ruhetag vom Training schadet ihr nicht.</p>');}

/* ---------- move a missed session ---------- */
const sh=()=>{const s=obj('mfit_shift_v264');return s.w===weekStart(todayKey())?s:{}},moved=k=>{const s=obj('mfit_shift_v264');return s.w===weekStart(k)&&s.m&&Number.isInteger(s.m[k])?s.m[k]:null;};
function proposal(){
 if(window.mfitFlex?.on()||sickNow())return null;
 const t=todayKey(),w=weekStart(t),T=trained(),past=[],rest=[];if(![...T].some(d=>d>=shift(t,-14)&&d<t))return null;
 /* the goal of the week is reached: nothing is missing */
 if([...T].filter(d=>d>=w&&d<=t).length>=Math.max(1,Math.min(7,Number(localStorage.getItem('mfit_weekly_training_goal_v192'))||3)))return null;
 const has=k=>{const p=U.planFor(k);return !!(p&&!p.rest&&!p.optional&&p.ex?.length)},at=k=>moved(k)??idx(k);let extra=0;
 for(let k=w;k<t;k=shift(k,1))if(has(k)){if(!T.has(k))past.push(at(k));}else if(T.has(k))extra++;
 past.splice(0,extra);if(!past.length)return null;
 const free=[];for(let k=T.has(t)?shift(t,1):t;k<=shift(w,6);k=shift(k,1)){free.push(k);if(has(k))rest.push(at(k));}
 const max=Math.min(free.length,Math.max(rest.length,Math.ceil(free.length*5/7))),l=[...past,...rest].slice(0,max);if(!l.length)return null;
 const m={};for(let k=w;k<=shift(w,6);k=shift(k,1))m[k]=k<free[0]&&T.has(k)?at(k):-1;l.forEach((x,i)=>m[free[Math.floor(i*free.length/l.length)]]=x);
 if(free.every(k=>(has(k)?at(k):-1)===m[k]))return null;return {m,l:free.filter(k=>m[k]>=0).map(k=>[k,U.planFor(k,m[k]).title]),miss:past.length};
}
function shiftCard(){
 if(backCard()||sh().no)return '';const p=proposal();if(!p)return '';
 return '<section class="m2-block-card lw-card lw-miss"><i aria-hidden="true">'+mfitSym('🔁')+'</i><span><b>'+(p.miss===1?'Ein Training ist ausgefallen':p.miss+' Trainings sind ausgefallen')+'</b><small>Kein Problem. So passt es noch in diese Woche:</small></span><ul class="ks-l">'+p.l.map(x=>'<li><b>'+(x[0]===todayKey()?'Heute':wd(x[0]))+'</b><span>'+esc(x[1])+'</span></li>').join('')+'</ul><div><button type="button" data-keep="shift">Verschieben</button><button type="button" class="secondary" data-keep="noshift">So lassen</button></div></section>';
}
/* ---------- gentle restart ---------- */
const LEN=9,bk=()=>obj('mfit_back_v264'),backOn=()=>{const d=bk().d;return !!d&&between(d,todayKey())>=0&&between(d,todayKey())<LEN;};
const gap=()=>{const l=[...trained()].filter(d=>d<=todayKey()).sort();return l.length<3?null:{last:l.at(-1),n:between(l.at(-1),todayKey())};};
function backCard(){
 if(sickNow())return '';
 if(backOn()){const n=LEN-between(bk().d,todayKey());return '<section class="m2-block-card lw-card on"><i aria-hidden="true">'+mfitSym('🌱')+'</i><span><b>Sanfter Einstieg</b><small>'+(n===1?'Noch heute':'Noch '+n+' Tage')+' mit weniger Sätzen und Gewicht.</small></span><button type="button" class="m2-link" data-keep="backoff">Beenden</button></section>';}
 const g=gap();if(!g||g.n<10||bk().no===g.last)return '';
 return '<section class="m2-block-card lw-card"><i aria-hidden="true">'+mfitSym('💚')+'</i><span><b>Schön, dass du wieder da bist!</b><small>Deine Pause war '+g.n+' Tage lang. Fang leichter an, dann geht es schnell wieder bergauf. Nach Fieber warte, bis du ein paar Tage gesund bist.</small></span><div><button type="button" data-keep="back">Sanft starten</button><button type="button" class="secondary" data-keep="noback">Normal weiter</button></div></section>';
}
const softer=ex=>{if(backOn())ex.forEach(e=>e.sets.forEach(x=>{const k=parseFloat(x.kg);if(k>0)x.kg=String(Math.max(.5,Math.round(k*.85*2)/2));}));return ex;};

/* ---------- steps from the iPhone ---------- */
function parseSteps(t){const m=String(t||'').trim().match(/^(\d{1,3}(?:[.,\s'’]\d{3})+|\d{1,6})(?:[.,]\d{1,2}(?!\d))?\s*(schritte|steps|count|шаг\S*)?$/i);if(!m)return null;const v=Number(m[1].replace(/\D/g,''));return v<=100000?v:null;}
async function paste(){let t='';try{t=await navigator.clipboard.readText();}catch(e){return toast('Bitte erlaube das Einfügen. Oder tippe die Zahl ein.');}const v=parseSteps(t);if(v===null)return toast('In der Zwischenablage ist keine Schrittzahl.');const i=$('m2Steps');if(i){i.value=v;i.dispatchEvent(new Event('input'));toast(num(v)+' Schritte eingefügt');}}
const stepsExtra=()=>'<button type="button" class="secondary m2-block" data-keep="paste">Aus der Zwischenablage einfügen</button><button type="button" class="m2-link" data-keep="steps">iPhone: Schritte mit einem Tipp holen</button>';
function stepsGuide(){sheet('Schritte vom iPhone','<p>Eine Web-App darf Apple Health nicht lesen. Mit der App „Kurzbefehle“ geht es trotzdem schnell. Du richtest das nur einmal ein.</p><ol class="m2-steps"><li>Öffne „Kurzbefehle“ und tippe auf +.</li><li>Suche nach „Health“ und wähle die Aktion, die Messwerte sucht.</li><li>Stell den Typ auf „Schritte“, das Startdatum auf „heute“ und gruppiere nach Tag.</li><li>Füge die Aktion „In Zwischenablage kopieren“ hinzu.</li><li>Nenne den Kurzbefehl „Schritte“ und leg ihn auf den Home-Bildschirm.</li></ol><p><b>Ab dann:</b> Kurzbefehl antippen, MFit öffnen, bei den Schritten auf „Einfügen“ tippen.</p><p class="m2-fine">Je nach iOS-Version heißen die Aktionen etwas anders. MFit bekommt nur die Zahl, die du einfügst.</p><button type="button" class="m2-block" data-keep="stepsback">Zu den Schritten</button>',{tall:true});}

const DO={sick:sickSheet,sickon:sickOn,wellask:wellSheet,well:()=>wellNow(false),wellsoft:()=>wellNow(true),other:otherSheet,ten,joker:jokerSheet,paste,steps:stepsGuide,stepsback:()=>U.act('steps'),
 shift:()=>{const p=proposal();if(!p)return U.refresh();const old=localStorage.getItem('mfit_shift_v264');if(write('mfit_shift_v264',{w:weekStart(todayKey()),m:p.m})){U.refresh();toast('Training verschoben',{label:'Rückgängig',run:()=>{old?localStorage.setItem('mfit_shift_v264',old):localStorage.removeItem('mfit_shift_v264');U.refresh();}});}},
 noshift:()=>{write('mfit_shift_v264',{...sh(),w:weekStart(todayKey()),no:1});U.refresh();},
 back:()=>{write('mfit_back_v264',{d:todayKey()});U.refresh();toast('Sanfter Einstieg ist an');},noback:()=>{write('mfit_back_v264',{no:gap()?.last});U.refresh();},backoff:()=>{write('mfit_back_v264',{no:gap()?.last});U.refresh();}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-keep]');if(b)DO[b.dataset.keep]?.();});
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Nur 10 Minuten','kurz schnell keine zeit training',ten,'Training'],['Schritte vom iPhone','health kurzbefehl apple schritte einfügen',stepsGuide,'Hilfe'],['Serien-Joker','serie tage in folge streak retten',jokerSheet,'Hilfe']);
window.mfitKeep={sickDay,sickNow,sickCard,row,ten,tenButton,shiftCard,backCard,backOn,softer,moved,proposal,parseSteps,stepsExtra,choose,pool:POOL};U.refresh();
})();
