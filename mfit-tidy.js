/* MFit v268: tidy pages. Older cards sit behind one button per page, long lists show a few entries first,
   the training page shows one topic at a time, new people start with an easy full-body plan.
   New keys: mfit_starter_v268 "1" (easy plan for new people), mfit_fold_v268 "open" (always show everything) */
(function(){
'use strict';
const U=window.mfitUI,{ico}=U,$=id=>document.getElementById(id),always=()=>localStorage.getItem('mfit_fold_v268')==='open',open=new Set();
/* ---------- one button for the older cards of a page. [page, label, cards that stay in view] ---------- */
const PG=[['mfit197-progress-strength','Weitere Auswertungen',['workoutHistoryCard']],['mfit197-progress-body','Weitere Auswertungen',['bodyMeasurements']],['mfit197-progress-recovery','Weitere Auswertungen',['Check-in']],['mfit197-progress-goals','Weitere Ziele',[]],['mfit197-progress-reports','Weitere Berichte',[]],['mfit197-training-workout','Weitere Eingaben',[]]];
const title=s=>{const h=s.querySelector(':scope > h3');return (h?.querySelector('.rw-t>span')||h)?.textContent.trim()||'';};
function button(id,label){return '<span>'+label+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg>';}
function put(id,label,host,list){
 let b=host.querySelector(':scope > .td-b');if(!list.length){b?.remove();return;}const on=always()||open.has(id);if(!b){b=document.createElement('button');b.type='button';b.className='td-b';b.dataset.fold=id;b.innerHTML=button(id,label);}
 if(list[0].previousElementSibling!==b)list[0].before(b);b.hidden=always();b.setAttribute('aria-expanded',on);list.forEach(x=>x.classList.toggle('td-off',!on));
}
function fold(){
 PG.forEach(([id,label,stay])=>{const p=$(id);if(!p)return;const s=[...p.querySelectorAll(':scope > .mfit197-section')],keep=s.filter(x=>stay.includes(x.id)||stay.some(k=>x.dataset.tdStay===k||title(x)===k)),rest=s.filter(x=>!keep.includes(x));keep.forEach(k=>{if(rest[0]&&rest[0].compareDocumentPosition(k)&4)rest[0].before(k);k.classList.remove('td-off');});put(id,label,p,rest);});
 const t=$('track');if(t){const l=[...t.children].filter(x=>x.id!=='m2Diary'&&!x.matches('.td-b,.mfit-section-controls,.hidden'));put('track','Weitere Tagebuch-Details',t,l);}
 lists();
}
/* ---------- long lists ---------- */
const LI=[['recipeList',4,'Mehr Rezepte'],['shopCatalog',8,'Mehr Produkte'],['mfitExerciseCatalog',10,'Mehr Übungen'],['mfitBadgeGrid',12,'Alle Abzeichen']];
function lists(){LI.forEach(([id,n,label])=>{let e=$(id);if(!e)return;if(e.children[0]?.matches('.recipe-grid'))e=e.children[0];const c=[...e.children].filter(x=>!x.matches('.td-m')),on=always()||open.has(id);let b=e.nextElementSibling?.matches('.td-m')?e.nextElementSibling:null;if(c.length<=n+1){b?.remove();c.forEach(x=>x.classList.remove('td-off'));return;}c.forEach((x,i)=>x.classList.toggle('td-off',!on&&i>=n));if(on)return b?.remove();if(!b){b=document.createElement('button');b.type='button';b.className='secondary m2-block td-m';b.dataset.fold=id;b.textContent=label;e.after(b);}});}
/* ---------- training: one topic at a time ---------- */
const TT={v:['Vorlagen',['Meine Vorlagen','Fertige Vorlagen','Passend für heute']],d:['Dehnen',['Aufwärmen und Dehnen']],z:['Zirkel',['Zirkel und Intervalle']],f:['Fußball',['Fußball']],s:['Skills',['Skills']],m:['Spiele',['Mehr zum Ausprobieren','Mini-Spiele']],l:['Verlauf',['Letzte Einheiten']]};let tab='v';
function training(el){
 if(!el)return;const j=el.querySelector('.t-jump');if(!j)return;let g='';[...el.children].forEach(x=>{if(x.matches('.m2-rowhead.out')){const h=x.querySelector('h2')?.textContent||'';g=Object.keys(TT).find(k=>TT[k][1].includes(h))||(h==='Weitere Eingaben'?'x':'');}if(g)x.dataset.tg=g;});
 j.setAttribute('aria-label','Bereich auswählen');j.innerHTML=Object.keys(TT).map(k=>'<button type="button" data-tt="'+k+'">'+TT[k][0]+'</button>').join('');show(el);
}
function show(el=$('m2Training')){if(!el)return;el.querySelectorAll('[data-tt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tt===tab));el.querySelectorAll('[data-tg]').forEach(x=>x.classList.toggle('td-off',x.dataset.tg==='x'||!always()&&x.dataset.tg!==tab));}
/* something hidden is wanted from outside (search, coach, hints) */
function reveal(e){if(!e)return;const o=e.closest('.td-off');if(!o)return;const g=o.dataset.tg;if(g&&TT[g]){tab=g;show();return;}const h=o.parentElement,b=h?.querySelector(':scope > .td-b')||h?.nextElementSibling;if(b?.dataset.fold){open.add(b.dataset.fold);fold();}}
const old=window.mfitReveal;window.mfitReveal=e=>{reveal(e);old?.(e);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-fold],[data-tt]');if(!b)return;if(b.dataset.tt){tab=b.dataset.tt;show();return;}const f=b.dataset.fold;open.has(f)?open.delete(f):open.add(f);fold();});
/* ---------- easy plan for the first weeks ---------- */
const x=(name,muscle,sets,reps,unit='Wdh.',hint='')=>({name,muscle,sets,reps:String(reps),unit,dose:sets+' × '+reps+(unit==='Wdh.'?'':' '+unit),hint});
const DAY=[[x('Kniebeugen','Beine',3,10),x('Liegestütze','Brust',3,6,'Wdh.','Zu schwer? Geh auf die Knie oder an die Wand.'),x('Glute Bridge','Gesäß',3,12),x('Bird Dog','Rücken',2,8),x('Plank','Bauch',2,20,'Sek.')],[x('Ausfallschritte','Beine',2,8),x('Scapular Push-ups','Rücken',2,8),x('Wadenheben','Waden',2,15),x('Dead Bug','Bauch',2,8),x('Side Plank','Bauch',2,15,'Sek.')]];
const starter=()=>localStorage.getItem('mfit_starter_v268')==='1';
function day(i,raw){const n=new Set(workoutLogs.map(q=>q.date)).size;/* the very first workout is ready on any day */if(!n&&!raw)i=0;return i===0||i===4?{title:'Ganzkörper für den Anfang',focus:'Ohne Geräte',ex:DAY[0].map(e=>({...e}))}:i===2?{title:'Beine und Rumpf',focus:'Ohne Geräte',ex:DAY[1].map(e=>({...e}))}:{rest:true,title:'Ruhetag',focus:'Heute erholst du dich. Ein Spaziergang tut gut.'};}
const planCard=()=>'<section class="m2-block-card"><h2>Dein Start-Plan</h2><p>Montag, Mittwoch und Freitag trainierst du den ganzen Körper, ohne Geräte. Fühlst du dich sicher, wähl oben einen anderen Plan.</p></section>';
window.mfitTidy={fold,lists,training,starter,day,planCard,always,open,setTab:t=>{tab=t;show();}};
['renderRecipes','renderShopCatalog'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){const r=f.apply(this,arguments);lists();return r;};});
setTimeout(fold,900);setTimeout(fold,3200);U.refresh();
})();

/* v312: the side sections look like the main cards: coloured symbol, title, one line that says what is inside */
(function(){
'use strict';
const T=`Lebensmittel & Mahlzeiten-Favoriten|🍽|g|Gespeichertes schnell eintragen
Zucker am Tag|🍎|o|Gesamt, zugesetzt und frei
Mikronährstoffe am Tag|🌿|g|Vitamine und Mineralstoffe
Trinken|💧|b|Wasser für heute
Alles schnell finden|🧭|v|Direkt zur richtigen Stelle
Einfache Satz-Eingabe|📝|b|Sätze ohne Plan notieren
Training nachtragen|🗓|o|Ein Training von früher eintragen
Trainingsvorlagen|📋|v|Eigene Abläufe speichern
Kalender & Trainingsplanung|🗓|b|Trainings auf Tage legen
Übungsbibliothek|💪|b|Übungen suchen und ansehen
Intervalltimer|⏱|r|Arbeit und Pause im Takt
Warm-up|🔥|o|Aufwärmen vor dem Training
Mobility-Timer|🫁|g|Beweglichkeit nach Zeit
Scheibenrechner|🔢|v|Welche Scheiben auf die Stange
Fortschrittsübersicht|📈|b|Alles Wichtige auf einen Blick
7-Tage-Report|📊|v|Deine letzte Woche in Zahlen
Ernährungsanalyse|🥗|g|Was du wirklich isst
Wochenbericht|📋|o|Die Woche zum Nachlesen
Ernährungswoche|🍽|g|Sieben Tage Essen im Vergleich
Monatsbericht|🗓|b|Der ganze Monat
Coach-Bericht|💬|v|Hinweise zu deinen Daten
Trainingshistorie|🗓|b|Alle bisherigen Einheiten
Kraftverlauf & Bestleistungen|🏆|o|Deine Rekorde und Kurven
Trainingsanalyse|📊|v|Umfang und Häufigkeit
Muskelbalance|🎯|g|Welche Muskeln zu kurz kommen
Trainingssteuerung|🧭|b|Wie viel gerade passt
Wochenbelastung|⚡|r|Wie hart die Woche war
Fortschritt teilen|🚀|o|Als Bild weitergeben
Körpermaße|📈|g|Umfänge messen und vergleichen
Körperanalyse|🎯|v|Werte aus deinen Angaben
Gewichtstrend|📊|b|Wohin dein Gewicht geht
Körpergewicht|📝|o|Alle Einträge
Wochenziele|🎯|g|Was du diese Woche schaffen willst
4-Wochen-Challenge|🏆|o|Vier Wochen dranbleiben
Check-in|✅|g|Schlaf, Energie und Muskelkater
Schlafprotokoll|🌙|v|Deine Nächte
Schlafziel|🛡|b|Wie lange du schlafen willst
Erholungstrend|📈|g|Wie erholt du zuletzt warst
GPX-Datei importieren|📥|b|Strecken von Uhr oder Handy`.split('\n').map(l=>l.split('|'));
const SEL='.m2-sechead,.mfit193-merged-toggle,.mfit-card-collapse-title h2';
function dress(){document.querySelectorAll(SEL).forEach(el=>{
 if(el.querySelector(':scope > .rw-i'))return;
 const now=el.textContent.replace(/[⌄˅]/g,'').trim(),row=T.find(r=>r[0]===now||window.mfitTr?.(r[0])===now);if(!row)return;
 const box=document.createElement('span'),b=document.createElement('span'),s=document.createElement('small'),i=document.createElement('i');
 box.className='rw-t';const src=el.matches('.mfit193-merged-toggle')&&el.querySelector(':scope > span:not(.mfit193-chevron)')||el;[...src.childNodes].forEach(n=>{if(n.nodeType===3&&!/^[\s⌄˅]*$/.test(n.nodeValue))b.appendChild(n);});if(src!==el)src.remove();else [...el.children].forEach(n=>{if(!n.matches('.mfit193-chevron'))n.remove();});
 s.textContent=row[3];box.append(b,s);i.className='rw-i '+row[1+1];i.setAttribute('aria-hidden','true');i.innerHTML=mfitSym(row[1]);el.prepend(i,box);
});}
let due=0;const later=()=>{if(!due)due=requestAnimationFrame(()=>{due=0;dress();});};
new MutationObserver(later).observe(document.body,{childList:true,subtree:true});later();
})();
