/* MFit v247: 4-day calisthenics plan with stretching before and extra rhomboid work.
   New key: mfit_plan4_extra_v247 {weekday 0-6:[own exercises]} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,parseDose,mapMuscle}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const KEY='mfit_plan4_extra_v247',WD=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
/* [name, dose, note, muscle, rest, rhomboids: 1 plan, 2 extra] */
const NORD=['Nordic Hamstring Curls','3 × 4–5','Knie gut polstern und die Füße sicher fixieren. Langsam nach vorne ablassen, mit den Händen abfangen und zurückdrücken.','Beinrückseite',120],REV='Knie zur Brust ziehen und das Becken langsam vom Boden abrollen. Ohne Schwung wieder ablegen.';
const D={
 0:{t:'Upper A',f:'Brust, Rücken & Arme',s:'ober',ex:[
  ['Pull-ups','3 × 5–10','Aus dem aktiven Hang ohne Schwung hochziehen, bis das Kinn über der Stange ist. Langsam ablassen.','Rücken',120],
  ['Pseudo Planche Push-ups','2 × 6–10','Hände auf Höhe der unteren Rippen, Finger leicht nach außen. Schultern bleiben die ganze Zeit vor den Händen.','Brust',120],
  ['Dips','2 × 6–10','Schultern tief halten, leicht nach vorne lehnen und nur so tief gehen, wie es in der Schulter angenehm ist.','Brust',120],
  ['Australian Rows mit Pause','3 × 8–12','Körper gerade, Brust zur Stange. Oben die Schulterblätter zwei Sekunden fest zusammendrücken, dann langsam ablassen.','Rücken',90,2],
  ['Prone W Raises','3 × 12–15','Bauchlage, Arme als W. Erst die Schulterblätter zusammenziehen, dann Arme und Ellbogen heben. Eine Sekunde halten, Nacken bleibt lang.','Rücken',60,1],
  ['Pike Push-ups','2 × 6–10','Hüfte hoch. Den Kopf kontrolliert vor die Hände absenken, Ellbogen zeigen schräg nach hinten.','Schultern',90],
  ['Dead Bug Heel Taps','2 × 10 je Seite','Beine in Tischposition. Eine Ferse langsam zum Boden tippen, der untere Rücken bleibt am Boden.','Bauch',60]]},
 1:{t:'Lower A',f:'Beine & Core',s:'unter',ex:[
  ['Assisted Pistol Squats','3 × 5–8 je Bein','Halte dich an einem Pfosten oder Türrahmen fest. Langsam absenken, das Knie folgt der Fußspitze.','Beine',120],
  ['Reverse Lunges','3 × 10 je Bein','Großer Schritt nach hinten, das hintere Knie sinkt fast zum Boden. Über die vordere Ferse hochdrücken.','Beine',90],
  NORD,
  ['Single Leg Calf Raises','3 × 12–20 je Bein','Fußballen auf eine Stufe, Ferse tief senken und ganz hochdrücken. Oben kurz halten.','Waden',60],
  ['Bird Dog','2 × 10 je Seite','Arm und Gegenbein langsam strecken, das Becken bleibt ruhig. Kurz halten.','Bauch',45],
  ['Reverse Crunches','3 × 12–15',REV,'Bauch',60]]},
 3:{t:'Upper B',f:'Rücken, Schultern & Skills',s:'ober',ex:[
  ['Tuck Front Lever Hold','3 × 5–8 Sek.','Arme gestreckt, Knie eng an die Brust, Rücken parallel zum Boden. Schulterblätter nach hinten unten ziehen.','Rücken',120,1],
  ['Close-Grip Push-ups','3 × 8–12','Hände eng unter der Brust, Ellbogen dicht am Körper.','Trizeps',90],
  ['Scapular Rows','3 × 10–12','Hänge schräg unter der Stange, die Arme bleiben gestreckt. Nur die Schulterblätter zusammenziehen und zwei Sekunden halten.','Rücken',60,2],
  ['Prone T Raises','3 × 12–15','Bauchlage, Arme zur Seite, Daumen nach oben. Schulterblätter zusammenziehen, Arme heben, eine Sekunde halten.','Rücken',60,1],
  ['Decline Push-ups','2 × 8–12','Füße auf eine stabile Erhöhung. Körper bleibt eine gerade Linie.','Brust',90],
  ['Scapular Pull-ups','2 × 8–12','Im Hang die Arme gestreckt lassen. Schulterblätter nach unten und hinten ziehen, der Körper hebt sich leicht.','Rücken',60,1],
  ['Handstand – Bauch zur Wand','3 × 10–20 Sek.','Nur so nah an die Wand laufen, wie du sicher wieder herunterkommst. Boden aktiv wegdrücken.','Schultern',120],
  ['Seated Knee Raises','3 × 8–12','An der Bankkante sitzen und festhalten. Knie zur Brust ziehen, Füße langsam wieder senken.','Bauch',60]]},
 5:{t:'Lower B',f:'Beine, Gesäß & Core',s:'unter',ex:[
  ['Bulgarian Split Squats','3 × 8–12 je Bein','Hinterer Fuß auf die Bank. Zwei bis drei Sekunden absenken, der vordere Fuß bleibt ganz am Boden.','Beine',120],
  ['Single Leg RDL','3 × 10 je Bein','Hüfte nach hinten schieben, Rücken und hinteres Bein bilden eine Linie. Standknie leicht gebeugt.','Beinrückseite',90],
  NORD.map((x,i)=>i===1?'2 × 4–5':x),
  ['Calf Raises','3 × 15–20','Fersen langsam senken und ganz hochdrücken, oben eine Sekunde halten.','Waden',60],
  ['Dead Bug','2 × 10 je Seite','Arm und Gegenbein langsam strecken, der untere Rücken bleibt am Boden.','Bauch',60],
  ['Reverse Crunches','2 × 12–15',REV,'Bauch',60]]}};
const extras=()=>{const v=read(KEY,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}},own=i=>(Array.isArray(extras()[i])?extras()[i]:[]).filter(e=>e&&e.name);
const unitT=e=>e.sets+' × '+e.reps+(e.unit&&e.unit!=='Wdh.'?' '+e.unit:'');
const exOf=i=>[...D[i].ex.map(x=>({...parseDose(x[0],x[1],x[3],x[2]),rest:x[4],rh:x[5]||0})),...own(i).map(e=>({name:e.name,muscle:mapMuscle(e.muscle),sets:Number(e.sets)||3,reps:String(e.reps||'10'),unit:e.unit||'Wdh.',rest:90,dose:unitT(e),hint:'',own:true}))];
const day=i=>D[i]?{title:D[i].t,focus:D[i].f,stretch:D[i].s,ex:exOf(i)}:{rest:true,title:'Ruhetag',focus:i===6?'Heute ist Ruhetag. Dein Körper wird jetzt stärker.':'Erholung. Ein Spaziergang oder die Abendroutine passen gut.'};
const today=()=>(new Date().getDay()+6)%7,active=()=>localStorage.getItem('mfit_active_plan_v210')==='vier';
let openDay=null;
function html(){
 if(openDay===null)openDay=window.mfitFlex?.nextIndex()??(D[today()]?today():[0,1,3,5].find(x=>x>today())??0);const d=day(openDay),st=window.mfitCircuit?.stretchMin(d.stretch)||11,min=window.mfitTrain?.minutes(d.ex)||45;
 return '<div class="p4-days" role="group" aria-label="Trainingstag">'+[0,1,3,5].map(i=>'<button type="button" data-pfd="'+i+'" aria-pressed="'+(i===openDay)+'"><small>'+(window.mfitFlex?.on()?window.mfitFlex.isDone(i)?'Geschafft':i===window.mfitFlex.nextIndex()?'Als Nächstes':'Offen':WD[i].slice(0,2)+(i===today()?' · heute':''))+'</small><b>'+D[i].t+'</b></button>').join('')+'</div>'
 +'<section class="m2-block-card p4-card"><div class="m2-rowhead"><div><h2>'+d.title+'</h2><small>'+esc(d.focus)+'</small></div><span>ca. '+(min+st)+' Min.</span></div>'
 +'<button type="button" class="p4-st" data-guide="'+d.stretch+'"><img src="'+mfitImg()+'hero/'+(d.stretch==='ober'?'threadTwist':'sideLunge')+'.webp?v=291" alt="" loading="lazy"><span><small>Zuerst</small><b>'+(d.stretch==='ober'?'Oberkörper dehnen':'Unterkörper dehnen')+'</b><small>'+st+' Min. mit Figur und Stimme</small></span>'+ico('right')+'</button>'
 +'<ol class="p4-list">'+d.ex.map(e=>'<li>'+window.mfitFigure(e.name,e.muscle,'xs')+'<span><b>'+esc(e.name)+'</b><small>'+esc(e.dose)+'</small>'+(e.rh?'<em>'+(e.rh===2?'Rhomboiden extra':'Rhomboiden')+'</em>':e.own?'<em class="o">Von dir</em>':'')+'</span>'+(e.own?'<button type="button" class="m2-icon ghost" data-pfe="'+own(openDay).findIndex(x=>x.name===e.name)+'" aria-label="'+esc(e.name)+' ändern"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.2"/></svg></button>':'')+'</li>').join('')+'</ol>'
 +'<button type="button" class="secondary m2-block" data-pfa>'+ico('plus')+'Eigene Übung, z. B. Bizeps</button><button type="button" class="m2-block" data-pfs>'+ico('play')+d.title+' starten</button></section>'
 +(window.mfitFlex?.on()?'':'<section class="m2-block-card"><h2>Deine Woche</h2><ul class="p4-week">'+WD.map((w,i)=>'<li class="'+(i===today()?'on':'')+'"><b>'+w.slice(0,2)+'</b><span>'+(D[i]?D[i].t+' · '+D[i].f:i===6?'Ruhetag':'Erholung')+'</span></li>').join('')+'</ul></section>')
 +'<section class="m2-block-card"><h2>So holst du mehr raus</h2><ul class="p4-tips"><li><b>Rhomboiden:</b> Bei jeder markierten Übung zuerst die Schulterblätter zusammenziehen, dann bewegen. Zwei Sekunden halten zählt mehr als viele Wiederholungen.</li><li><b>Steigern:</b> Schaffst du in allen Sätzen die obere Zahl, nimm eine schwerere Variante oder mehr Wiederholungen.</li><li><b>Pausen:</b> 60 bis 120 Sekunden. MFit stellt sie für jede Übung ein.</li><li><b>Dehnen:</b> Vor dem Training kurz und sanft. Lange Dehnungen machst du besser danach oder am Ruhetag.</li><li><b>Erholung:</b> 7 bis 9 Stunden Schlaf, genug Protein und viel Wasser.</li></ul></section>';
}
function render(el){el.innerHTML=html();}
const again=()=>{U.refresh();const el=$('m2Plan4');if(el&&active())render(el);};
function edit(i,e,k){
 const b=sheet(e.name,'<div class="z-nums p4-n"><div><label for="pfS">Sätze</label><input id="pfS" inputmode="numeric" value="'+esc(e.sets)+'"></div><div><label for="pfR">'+(e.unit==='Sek.'?'Sekunden':'Wiederholungen')+'</label><input id="pfR" value="'+esc(e.reps)+'"></div></div><button type="button" class="m2-block" data-ok>'+(k==null?'Zu '+D[i].t+' hinzufügen':'Speichern')+'</button>'+(k==null?'':'<button type="button" class="m2-link" data-rm>Aus dem Plan entfernen</button>')+'<p class="m2-fine">Die Übung ist ab jetzt jede Woche an diesem Tag dabei.</p>');
 const put=l=>{const a=extras();a[i]=l;if(!write(KEY,a))return false;again();return true;};
 b.querySelector('[data-ok]').onclick=()=>{const s=parseInt($('pfS').value),r=$('pfR').value.trim();if(!(s>=1&&s<=10)||!/^\d{1,3}(\s*[–-]\s*\d{1,3})?$/.test(r))return toast('Bitte Sätze und Wiederholungen prüfen, z. B. 3 und 8–12.');const n={name:e.name,muscle:e.muscle,unit:e.unit||'Wdh.',sets:s,reps:r.replace(/\s*[–-]\s*/,'–')},l=own(i);if(k==null)l.push(n);else l[k]=n;if(put(l.slice(0,8))){closeSheet();toast(k==null?e.name+' ist im Plan':'Gespeichert');}};
 const rm=b.querySelector('[data-rm]');if(rm)rm.onclick=()=>{const l=own(i),o=l.splice(k,1)[0];put(l);closeSheet();toast(o.name+' entfernt',{label:'Rückgängig',run:()=>{const n=own(i);n.splice(k,0,o);put(n);}});};
}
function add(i){
 if(own(i).length>=8)return toast('Höchstens 8 eigene Übungen pro Tag.');
 window.mfitSession.pick(x=>{if(exOf(i).some(e=>e.name.toLowerCase()===x.name.toLowerCase()))return toast('Die Übung ist an dem Tag schon dabei.');edit(i,{name:x.name,muscle:x.muscle,unit:x.unit==='Sek.'?'Sek.':'Wdh.',sets:3,reps:x.reps&&/^\d/.test(x.reps)?x.reps:x.unit==='Sek.'?'20':'8–12'});},{first:'Bizeps',title:'Eigene Übung'});
}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.pfd){openDay=+d.pfd;const el=$('m2Plan4');if(el)render(el);}
 else if('pfa' in d)add(openDay);
 else if(d.pfe)edit(openDay,own(openDay)[d.pfe],+d.pfe);
 else if('pfs' in d){const p=day(openDay);window.mfitTrain.prestart(p.title,p.ex,{stretch:p.stretch});}
 else if(d.pf4==='on'){localStorage.setItem('mfit_active_plan_v210','vier');localStorage.setItem('mfit_plan4_hint_v247','1');openDay=null;again();window.mfit194Navigate('training','plan');document.querySelector('#m2PlanSwitch [data-plan=vier]')?.click();toast('Dein 4-Tage-Plan ist aktiv');}
 else if(d.pf4==='off'){localStorage.setItem('mfit_plan4_hint_v247','1');U.refresh();}
});
const hint=()=>active()||localStorage.getItem('mfit_plan4_hint_v247')?'':'<section class="m2-block-card p4-hint"><small>Neuer Plan</small><b>4-Tage Calisthenics</b><p>Mit Dehnen vor jedem Training und extra Übungen für die Rhomboiden.</p><div class="ms-foot"><button type="button" data-pf4="on">Plan verwenden</button><button type="button" class="m2-link" data-pf4="off">Nicht jetzt</button></div></section>';
const NOTES=Object.fromEntries(Object.values(D).flatMap(d=>d.ex.map(x=>[x[0].toLowerCase(),x[2]])));
window.mfitPlan4={day,render,hint,active,note:k=>NOTES[k],libDays:Object.values(D).map(d=>({exercises:d.ex}))};
if(typeof dictionaries!=='undefined'){const T=[['Deine Woche','Your week','Твоя неделя'],['Plan verwenden','Use this plan','Использовать план'],['Zuerst dehnen','Stretch first','Сначала растяжка'],['Oberkörper dehnen','Stretch upper body','Растяжка верха'],['Unterkörper dehnen','Stretch lower body','Растяжка низа']];T.forEach(([d,e,r])=>{dictionaries.en[d]??=e;if(dictionaries.ru)dictionaries.ru[d]??=r;});}
U.refresh();
})();
