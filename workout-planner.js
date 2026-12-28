/* MFit Performance v97 — reliable weekly planner and polished training UI */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const storeKey='mfit_workout_plan_v79';
const methods={
 hypertrophy:{name:'Hypertrophietraining',sets:3,reps:'6–12',rest:'90–150 Sek.',method:['Klassische Arbeitssätze','Kontrollierte Wiederholungen','Letzter Satz mit sauberer Nähe zur technischen Grenze'],hint:'Muskelaufbau durch ausreichend fordernde, technisch saubere Arbeitssätze und schrittweise Steigerung.'},
 endurance:{name:'Kraftausdauertraining',sets:2,reps:'15–25',rest:'45–75 Sek.',method:['Zirkeltraining','Supersätze für passende Muskelgruppen','Gleichmäßiges Tempo mit kurzer Pause'],hint:'Längere Belastungen mit leichterem bis mittlerem Widerstand. Technik und gleichmäßige Bewegung bleiben wichtiger als Tempo.'},
 maxstrength:{name:'Maximalkrafttraining',sets:3,reps:'3–5',rest:'2–3 Min.',method:['Wenige saubere Wiederholungen','Lange Satzpausen','Kleine Laststeigerungen bei stabiler Technik'],hint:'Kraftorientiertes Training mit kontrollierter Ausführung und ausreichend Erholung. Keine 1RM-Tests oder erzwungenen Wiederholungen.'},
 reactive:{name:'Reaktivkrafttraining',sets:3,reps:'3–5',rest:'90–150 Sek.',method:['Kurze Sprungserien','Wurf- und Abdruckvarianten','Volle Erholung zwischen den Serien'],hint:'Explosive, kurze Aktionen mit leisen, stabilen Landungen. Sofort beenden, wenn Sprunghöhe, Kontrolle oder Landetechnik nachlassen.'},
 adaptation:{name:'Gewöhnungstraining',sets:2,reps:'10–15',rest:'60–90 Sek.',method:['Techniklernen mit leichtem Widerstand','Ganzkörper-Grundübungen','Belastung schrittweise erhöhen'],hint:'Einstieg und Anpassung: Bewegungen lernen, Bewegungsumfang kontrollieren und erst nach und nach mehr Belastung hinzufügen.'},
 mixed:{name:'Kombinationstraining',sets:2,reps:'8–12',rest:'75–120 Sek.',method:['Kombination aus Muskelaufbau und Grundkraft','Abwechslung über die Woche','Erholung gezielt einplanen'],hint:'Eine ausgewogene Mischung. Die Einheiten wechseln den Schwerpunkt, statt alle Trainingsreize gleichzeitig maximal auszureizen.'}
};
const exercises={
 upper:[
  ['Brustpresse','Brust','Maschine'],['Schrägbankdrücken mit Kurzhanteln','Brust','Kurzhanteln'],['Kabel-Flys','Brust','Kabelzug'],['Latzug zur Brust','Rücken','Maschine / Kabelzug'],['Brustgestütztes Rudern','Rücken','Maschine'],['Sitzendes Kabelrudern','Rücken','Kabelzug'],['Schulterdrücken','Schultern','Maschine / Kurzhanteln'],['Seitheben','Schultern','Kurzhanteln'],['Bizepscurls','Bizeps','Kurzhanteln'],['Trizepsdrücken am Kabel','Trizeps','Kabelzug']
 ],
 lower:[
  ['Beinpresse','Beine','Maschine'],['Goblet Squat','Beine','Kurzhantel'],['Rumänisches Kreuzheben','Beinrückseite','Kurzhanteln'],['Sitzender Beinbeuger','Beinrückseite','Maschine'],['Beinstrecker','Quadrizeps','Maschine'],['Hip Thrust','Gesäß','Maschine / Langhantel'],['Wadenheben','Waden','Maschine'],['Ausfallschritte','Beine','Kurzhanteln']
 ],
 body:[
  ['Kniebeuge','Beine','Langhantel / Körpergewicht'],['Liegestütze','Brust','Körpergewicht'],['Latzug oder assistierter Klimmzug','Rücken','Maschine'],['Rudern','Rücken','Maschine / Kurzhantel'],['Hip Hinge / rumänisches Kreuzheben','Beinrückseite','Kurzhanteln'],['Schulterdrücken','Schultern','Kurzhanteln'],['Plank','Rumpf','Körpergewicht'],['Glute Bridge','Gesäß','Körpergewicht']
 ],
 reactive:[
  ['Countermovement Jump','Beine','Körpergewicht'],['Standweitsprung mit stabiler Landung','Beine','Körpergewicht'],['Niedrige Pogos / Fußgelenkssprünge','Waden','Körpergewicht'],['Medizinball-Brustpass','Brust','Medizinball'],['Medizinball-Rotationswurf','Rumpf','Medizinball'],['Explosiver Liegestütz an erhöhter Ablage','Brust','Körpergewicht']
 ]
};
const splitDays={
 full:[['Ganzkörper', 'body'],['Ganzkörper', 'body'],['Ganzkörper', 'body'],['Ganzkörper', 'body'],['Ganzkörper', 'body']],
 upperlower:[['Oberkörper','upper'],['Unterkörper','lower'],['Oberkörper','upper'],['Unterkörper','lower'],['Ganzkörper','body']],
 pushpull:[['Push','upper'],['Pull','upper'],['Beine','lower'],['Push','upper'],['Pull','upper']]
};
const dayNames=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
function pick(arr,n,offset){const out=[];for(let i=0;i<n;i++)out.push(arr[(i+offset)%arr.length]);return out;}
function equipmentOK(ex,equip){if(equip==='body')return /Körpergewicht|Plank|Liegestütz|Glute Bridge/i.test(ex[2]);if(equip==='machines')return /Maschine|Kabelzug/i.test(ex[2]);if(equip==='free')return /Kurzhantel|Langhantel|Körpergewicht|Kabelzug/i.test(ex[2]);return true;}
function prescription(type){const m=methods[type]||methods.hypertrophy;return {sets:m.sets,reps:m.reps,rest:m.rest};}
function methodsForDay(type,index){const m=methods[type]||methods.hypertrophy;return m.method[index%m.method.length];}
function phasePlan(months,goal,type){
 if(months==='steady')return [{t:'Startphase',d:'Technik und Regelmäßigkeit festigen.'},{t:'Aufbauphase',d:'Belastung langsam und passend zur Erholung steigern.'},{t:'Regelmäßiger Check-in',d:'Alle 6–8 Wochen Fortschritt, Motivation und Belastbarkeit prüfen und den Plan bei Bedarf anpassen.'}];
 const muscle=goal==='muscle', strength=goal==='strength', ath=goal==='athletic';
 if(months==='3')return [{t:'Monat 1',d:'Technik festigen und passende Belastung finden.'},{t:'Monat 2',d:'Wiederholungen oder Sätze vorsichtig steigern.'},{t:'Monat 3',d:'Fortschritt vergleichen und Plan angepasst fortführen.'}];
 if(months==='12')return [{t:'Monate 1–3',d:'Grundlage und saubere Technik aufbauen.'},{t:'Monate 4–6',d:'Trainingsumfang schrittweise entwickeln.'},{t:'Monate 7–9',d:'Schwerpunkte gezielt variieren und Fortschritt prüfen.'},{t:'Monate 10–12',d:'Belastung konsolidieren, Erholung sichern und neu planen.'}];
 return [{t:'Monate 1–2',d:'Technik, Regelmäßigkeit und Erholung etablieren.'},{t:'Monate 3–4',d:'Belastung langsam erhöhen und Übungen sinnvoll variieren.'},{t:'Monate 5–6',d:'Fortschritt auswerten und den nächsten Trainingsblock planen.'}];
}
function build(){
 const type=$('mfitTrainingType')?.value||'hypertrophy',goal=$('mfitTrainingGoal')?.value||'muscle',horizon=$('mfitGoalHorizon')?.value||'6',count=Number($('mfitTrainingDays')?.value)||3,split=$('mfitTrainingSplit')?.value||'full',equip=$('mfitTrainingEquipment')?.value||'gym';
 const days=splitDays[split]||splitDays.full,activeSlots=count===2?[0,3]:count===3?[0,2,4]:count===4?[0,1,3,5]:[0,1,3,4,5];
 let plan=[];
 for(let i=0;i<7;i++){
  const slot=activeSlots.indexOf(i);
  if(slot<0){plan.push({day:dayNames[i],rest:true,title:'Regeneration',note:i===6?'Erholung, lockere Bewegung oder Spaziergang':'Ruhetag – Muskeln und Nervensystem erholen sich'});continue;}
  const pair=days[slot%days.length],focus=pair[1];
  const base=type==='reactive'?exercises.reactive:focus==='lower'?exercises.lower:focus==='upper'?exercises.upper:exercises.body;
  let pool=base.filter(e=>equipmentOK(e,equip));
  if(type==='reactive'&&equip!=='gym'&&equip!=='body')pool=exercises.reactive.filter(e=>equipmentOK(e,equip));
  if(pool.length<3)pool=base;
  const take=type==='reactive'?3:(type==='endurance'?5:4);
  const chosen=pick(pool,take,(slot*2)%pool.length);
  const rx=prescription(type);
  plan.push({day:dayNames[i],rest:false,title:pair[0],type,method:methodsForDay(type,slot),exercises:chosen.map((e,j)=>({name:e[0],muscle:e[1],equipment:e[2],sets:rx.sets,reps:rx.reps,rest:rx.rest}))});
 }
 const data={type,goal,horizon,count,split,equip,plan,created:new Date().toISOString()};
 render(data);try{localStorage.setItem(storeKey,JSON.stringify(data));}catch(e){} const out=$('mfitTrainingPlanOutput');if(out){out.setAttribute('data-generated','true');out.scrollIntoView({behavior:'smooth',block:'start'});}
}
window.mfitBuildTrainingPlan=function(){const out=$('mfitTrainingPlanOutput');try{build();if(!out||!out.innerHTML.trim())throw new Error('Der Plan konnte nicht dargestellt werden.');}catch(error){if(out)out.innerHTML='<div class="notice" role="alert"><b>Der Trainingsplan konnte nicht erstellt werden.</b><p>Bitte prüfe deine Auswahl und versuche es erneut. Deine gespeicherten Trainingsdaten bleiben erhalten.</p></div>';console.error('MFit training plan:',error);}};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function normalizePlan(data){
 const source=Array.isArray(data?.plan)?data.plan:[];
 const safeType=methods[data?.type]?data.type:'hypertrophy';
 const plan=Array.from({length:7},(_,i)=>{
  const d=source[i]&&typeof source[i]==='object'?source[i]:{};
  const rest=!!d.rest;
  const exercises=(Array.isArray(d.exercises)?d.exercises:[]).filter(e=>e&&typeof e==='object').map(e=>({name:String(e.name||'Übung'),muscle:String(e.muscle||'Ganzkörper'),equipment:String(e.equipment||'Nicht angegeben'),sets:Math.max(1,Number(e.sets)||3),reps:String(e.reps||'8–12'),rest:String(e.rest||'90 Sek.'),secondary:Array.isArray(e.secondary)?e.secondary:[],kneeCare:!!e.kneeCare,custom:!!e.custom}));
  return {day:String(d.day||dayNames[i]),rest,title:String(d.title||(rest?'Regeneration':'Training')),note:String(d.note||(rest?'Erholung und lockere Bewegung.':'Plane deine Einheit passend zu deiner Erholung.')),type:String(d.type||safeType),method:String(d.method||methods[safeType].method[0]),exercises};
 });
 const n=Number(data?.count);
 return {...data,type:safeType,goal:String(data?.goal||'muscle'),horizon:String(data?.horizon||'6'),count:Number.isFinite(n)&&n>=2&&n<=5?n:plan.filter(d=>!d.rest).length,plan};
}
function render(data){
 const out=$('mfitTrainingPlanOutput');if(!out)return;
 data=normalizePlan(data);
 const type=methods[data.type]||methods.hypertrophy;
 const goalNames={muscle:'Muskelaufbau',strength:'Kraft steigern',endurance:'Kraftausdauer',athletic:'Athletik & Explosivität',balanced:'Allgemeine Fitness'};
 const horizon=data.horizon==='steady'?'fortlaufend':data.horizon+' Monate';
 const phase=phasePlan(data.horizon,data.goal,data.type);
 const phaseHtml='<details class="workout-phases-details"><summary>Trainingsphasen anzeigen</summary><div class="workout-phase-list">'+phase.map(p=>'<div class="workout-phase"><b>'+esc(p.t)+'</b>'+esc(p.d)+'</div>').join('')+'</div></details>';
 const daysHtml=data.plan.map((d,di)=>{
  const title=esc(d.day)+(d.rest?' · Regeneration':' · '+esc(d.title));
  const badge=d.rest?'ERHOLUNG':'TRAINING';
  const count=d.rest?'Pause':d.exercises.length+' Übungen';
  let content='';
  if(d.rest){
   content='<div class="workout-day-content"><p class="workout-rest-note">'+esc(d.note)+'</p></div>';
  }else{
   const exerciseHtml=d.exercises.map((e,ei)=>{
    const secondary=esc((e.secondary||secondaryForExercise(e.name)).join('|'));
    return '<div class="workout-exercise-item mfit-exercise-card"><div class="workout-exercise-copy"><b>'+esc(e.name)+'</b><small>'+esc(e.muscle)+' · '+esc(e.equipment)+' · '+e.sets+' Sätze × '+esc(e.reps)+' Wdh. · Pause '+esc(e.rest)+(e.kneeCare?' · Knie/Kreuzband beachten':'')+'</small></div>'+mfitFigure(e.name,e.muscle)+'<div class="workout-exercise-actions"><button type="button" class="secondary smallbtn" onclick="mfitLoadPlanExercise('+di+','+ei+')">Tracken</button><button type="button" class="secondary exercise-detail-toggle" data-name="'+esc(e.name)+'" data-muscle="'+esc(e.muscle)+'" data-secondary="'+secondary+'" onclick="mfitToggleExerciseDetail(this)">Details</button></div></div>';
   }).join('');
   content='<div class="workout-day-content"><div class="workout-method-line">'+esc(type.name)+' · '+esc(d.method)+'</div>'+exerciseHtml+'</div>';
  }
  return '<details class="workout-day-card'+(d.rest?' is-rest':'')+'"><summary class="workout-day-summary"><span class="workout-day-name"><b>'+title+'</b><small>'+count+'</small></span><span class="workout-day-meta"><em>'+badge+'</em><i aria-hidden="true">⌄</i></span></summary>'+content+'</details>';
 }).join('');
 out.innerHTML='<div class="workout-goal-card"><div class="workout-goal-heading"><div><span class="workout-kicker">DEIN TRAININGSFOKUS</span><h3>'+esc(goalNames[data.goal]||goalNames.muscle)+'</h3></div><span class="workout-goal-period">'+esc(horizon)+'</span></div><p><b>'+esc(type.name)+'</b> · '+esc(type.hint)+'</p>'+phaseHtml+'</div><div class="workout-week-head"><div><span class="workout-kicker">DEINE WOCHE</span><h3>7-Tage-Trainingsplan</h3></div><span class="pill">'+data.count+' Trainingstage</span></div><p class="workout-week-hint">Tippe auf einen Wochentag, um Übungen und Details zu öffnen.</p><div class="workout-week-list">'+daysHtml+'</div><div class="workout-plan-actions"><button type="button" class="secondary" onclick="mfitSavePlan()">Plan speichern</button><button type="button" class="secondary" onclick="mfitBuildTrainingPlan()">Neue Variante</button></div><p class="muted" style="font-size:10px;margin-top:9px">Passe Umfang und Intensität an dein tatsächliches Sportpensum und deine Erholung an.</p>';
 window.mfitCurrentTrainingPlan=data;
}


const exerciseCatalog=[
{name:'Kniebeuge (Körpergewicht)',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'bodyweight-squat',equipment:'Körpergewicht',note:'Füße etwa schulterbreit, Fußspitzen leicht nach außen. Hüfte und Knie kontrolliert beugen, Knie folgen der Richtung der Zehen. Fersen bleiben am Boden; nur so tief gehen, wie du stabil bleibst.'},
{name:'Goblet Squat',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'goblet-squat',equipment:'Kurzhantel',note:'Kurzhantel nah vor der Brust halten. Rumpf stabilisieren, kontrolliert absenken und über den ganzen Fuß wieder aufstehen.'},
{name:'Kniebeuge an der Multipresse',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'smith-squat',equipment:'Multipresse',note:'Füße etwas vor die Stange stellen, Rumpf anspannen. Kontrolliert beugen, Knie folgen den Zehen. Vorher die Sicherung passend einstellen.'},
{name:'Split Squat',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'split-squat',equipment:'Körpergewicht / Kurzhanteln',note:'Schrittstellung einnehmen und stehen bleiben. Hinteres Knie gerade nach unten senken und über den vorderen Fuß hochdrücken. Beide Seiten trainieren.'},
{name:'Kniebeuge mit Langhantel',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf','oberer Rücken'],id:'barbell-squat',equipment:'Langhantel',note:'Stange sicher ablegen, Rumpf anspannen und mit kontrollierter Tiefe beugen. Erst mit leichtem Gewicht und guter Anleitung lernen.'},
{name:'Front Squat',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf','oberer Rücken'],id:'front-squat',equipment:'Langhantel',note:'Stange vorne auf den Schultern ablegen und mit gekreuzten Armen sichern. Ellbogen oben halten und aufrecht kontrolliert beugen.'},
{name:'Box Squat',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'box-squat',equipment:'Körpergewicht / Langhantel',note:'Kontrolliert zu einer passenden Box zurücksetzen, kurz kontrollieren und ohne Schwung aufstehen.'},
{name:'Bulgarian Split Squat',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'bulgarian-split-squat',equipment:'Körpergewicht / Kurzhanteln',note:'Hinteren Fuß erhöht ablegen, vorderes Bein stabil halten und kontrolliert absenken. Beide Seiten trainieren.'},
{name:'Ausfallschritte',muscle:'Quadrizeps',secondary:['Gesäß','Rumpf'],id:'lunges',equipment:'Körpergewicht / Kurzhanteln',note:'Einen ausreichend großen Schritt setzen, Oberkörper stabil halten und kontrolliert absenken. Vorderes Knie folgt den Zehen.'},
{name:'Step-ups',muscle:'Quadrizeps',secondary:['Gesäß','Waden'],id:'step-ups',equipment:'Körpergewicht / Kurzhanteln',note:'Auf eine stabile, niedrige Erhöhung steigen. Über das obere Bein kontrolliert hochdrücken, nicht vom hinteren Fuß abspringen.'},
{name:'Beinpresse',muscle:'Quadrizeps',secondary:['Gesäß','Beinrückseite'],id:'leg-press',equipment:'Maschine',note:'Rücken am Polster lassen, Knie kontrolliert beugen und nicht ruckartig durchdrücken.'},
{name:'Beinstrecker',muscle:'Quadrizeps',secondary:[],id:'leg-extension',equipment:'Maschine',note:'Polster passend einstellen und das Knie kontrolliert strecken und beugen.'},
{name:'Beinbeuger sitzend',muscle:'Beinrückseite',secondary:[],id:'seated-leg-curl',equipment:'Maschine',note:'Hüfte am Sitz halten und das Polster kontrolliert nach unten ziehen.'},
{name:'Beinbeuger liegend',muscle:'Beinrückseite',secondary:[],id:'lying-leg-curl',equipment:'Maschine',note:'Hüfte auf der Bank lassen, Polster knapp über den Fersen. Fersen Richtung Gesäß ziehen und langsam wieder senken.'},
{name:'Beinbeugen mit Gymnastikball',muscle:'Beinrückseite',secondary:['Gesäß','Rumpf'],id:'ball-leg-curl',equipment:'Gymnastikball',note:'Rückenlage, Fersen auf den Ball, Becken anheben. Ball mit den Fersen heranrollen und langsam zurückrollen. Das Becken bleibt oben.'},
{name:'Nordic Hamstring Curls',muscle:'Beinrückseite',secondary:['Gesäß','Rumpf'],id:'nordic-curl',equipment:'Körpergewicht',reps:4,note:'Knie gut polstern und die Füße sicher fixieren. Körper gerade halten, langsam nach vorne ablassen und mit den Händen abfangen. Mit wenigen Wiederholungen anfangen, das gibt leicht Muskelkater.'},
{name:'Rumänisches Kreuzheben',muscle:'Beinrückseite',secondary:['Gesäß','Rumpf','unterer Rücken'],id:'romanian-deadlift',equipment:'Langhantel / Kurzhanteln',note:'Knie leicht beugen, Hüfte nach hinten schieben und Gewicht eng am Körper führen. Rücken neutral halten.'},
{name:'Kreuzheben',muscle:'Gesäß',secondary:['Beinrückseite','Rumpf','unterer Rücken'],id:'deadlift',equipment:'Langhantel',note:'Gewicht nah am Körper, Rücken neutral und Rumpf fest. Vom Boden kontrolliert aufrichten; Technik zuerst mit leichtem Gewicht lernen.'},
{name:'Hip Thrust',muscle:'Gesäß',secondary:['Beinrückseite','Rumpf'],id:'hip-thrusts',equipment:'Langhantel / Maschine',note:'Schulterblätter auf der Bank, Kinn leicht zur Brust und Hüfte kontrolliert strecken, ohne den unteren Rücken zu überstrecken.'},
{name:'Glute Bridge',muscle:'Gesäß',secondary:['Beinrückseite','Rumpf'],id:'glute-bridge',equipment:'Körpergewicht',note:'Rückenlage, Füße aufstellen und Becken anheben, bis Hüfte und Oberkörper eine Linie bilden.'},
{name:'Wadenheben stehend',muscle:'Waden',secondary:[],id:'standing-calf-raise',equipment:'Maschine / Körpergewicht',note:'Über den Fußballen anheben, oben kurz halten und die Fersen kontrolliert absenken.'},
{name:'Wadenheben sitzend',muscle:'Waden',secondary:[],id:'seated-calf-raise',equipment:'Kurzhanteln / Maschine',note:'Gewicht auf die Knie legen, Fußballen auf eine Stufe. Fersen tief senken und ganz hochdrücken. Trainiert vor allem den tiefen Wadenmuskel und ergänzt das Wadenheben im Stehen.'},
{name:'Wadenheben an der Beinpresse',muscle:'Waden',secondary:[],id:'calf-press',equipment:'Maschine',note:'Fußballen unten auf die Platte stellen, Knie fast gestreckt lassen. Platte nur mit den Füßen wegdrücken und langsam zurückkommen. Die Sicherung bleibt eingerastet.'},
{name:'Fußspitzen heben',muscle:'Schienbein',secondary:[],id:'toe-raise',equipment:'Band / Kabelzug / Kettlebell',note:'Fersen bleiben am Boden, die Fußspitzen langsam Richtung Schienbein ziehen und langsam wieder senken. Mit wenig Widerstand anfangen.'},
{name:'Seitliche Ausfallschritte',muscle:'Adduktoren',secondary:['Quadrizeps','Gesäß'],id:'side-lunge',equipment:'Körpergewicht / Kurzhanteln',note:'Weit zur Seite steigen, Hüfte nach hinten schieben und das Knie beugen. Das andere Bein bleibt gestreckt, beide Füße ganz am Boden. Beide Seiten trainieren.'},
{name:'Sumo-Kniebeuge',muscle:'Quadrizeps',secondary:['Adduktoren','Gesäß','Rumpf'],id:'sumo-squat',equipment:'Körpergewicht / Kurzhanteln',note:'Füße deutlich weiter als schulterbreit, Fußspitzen nach außen. Knie in Richtung der Zehen führen und nur so tief gehen, wie die Fersen am Boden bleiben.'},
{name:'Adduktoren-Maschine',muscle:'Adduktoren',secondary:[],id:'hip-adduction-machine',equipment:'Maschine',note:'Weite so einstellen, dass es an der Innenseite nicht unangenehm zieht. Beine ruhig zusammendrücken und langsam wieder öffnen.'},
{name:'Bein heranführen',muscle:'Adduktoren',secondary:[],id:'standing-adduction',equipment:'Kabelzug / Band',note:'Seitlich zum Kabel oder Band stehen und dich festhalten. Das Bein gestreckt vor dem Standbein vorbeiführen, Oberkörper ruhig halten. Beide Seiten trainieren.'},
{name:'Abduktoren-Maschine',muscle:'Abduktoren',secondary:['Gesäß'],id:'hip-abduction-machine',equipment:'Maschine',note:'Rücken am Polster lassen, Knie ruhig nach außen drücken und langsam zurückführen. Nicht mit Schwung arbeiten.'},
{name:'Bein abspreizen',muscle:'Abduktoren',secondary:['Gesäß'],id:'standing-abduction',equipment:'Kabelzug / Band',note:'Festhalten und das äußere Bein gestreckt zur Seite führen. Oberkörper aufrecht lassen und nicht zur anderen Seite kippen. Beide Seiten trainieren.'},
{name:'Beinheben in Seitenlage',muscle:'Abduktoren',secondary:['Gesäß'],id:'side-lying-leg-raise',equipment:'Körpergewicht',note:'Auf der Seite liegen, unteres Bein anwinkeln. Das obere Bein nur so hoch heben, dass die Hüfte nicht nach hinten kippt. Beide Seiten trainieren.'},
{name:'Bankdrücken',muscle:'Brust',secondary:['Trizeps','Schultern'],id:'bench-press',equipment:'Langhantel',note:'Schulterblätter stabil, Füße fest am Boden. Gewicht kontrolliert zur Brust führen und ohne Abprallen hochdrücken.'},
{name:'Bankdrücken mit Kurzhanteln',muscle:'Brust',secondary:['Trizeps','Schultern'],id:'dumbbell-bench-press',equipment:'Kurzhanteln',note:'Schulterblätter zusammenziehen, Füße fest am Boden. Hanteln neben der Brust senken und über der Brust zusammenführen, ohne sie aneinanderzuschlagen.'},
{name:'Schrägbankdrücken',muscle:'Brust',secondary:['Trizeps','Schultern'],id:'incline-bench-press',equipment:'Kurzhanteln',note:'Bank leicht schräg einstellen, Hanteln kontrolliert absenken und über der Brust hochdrücken.'},
{name:'Brustpresse',muscle:'Brust',secondary:['Trizeps','Schultern'],id:'chest-press',equipment:'Maschine',note:'Sitz und Griffe einstellen, Schulterblätter stabil halten und gleichmäßig drücken.'},
{name:'Liegestütze',muscle:'Brust',secondary:['Trizeps','Schultern','Rumpf'],id:'push-up',equipment:'Körpergewicht',note:'Körper bildet eine Linie. Hände ungefähr unter den Schultern, Brust kontrolliert absenken und den Boden wegdrücken.'},
{name:'Kabel-Flys',muscle:'Brust',secondary:['Schultern'],id:'cable-fly',equipment:'Kabelzug',note:'Ellbogen leicht gebeugt lassen und Arme in einem Bogen vor dem Körper zusammenführen.'},
{name:'Fliegende mit Kurzhanteln',muscle:'Brust',secondary:['Schultern'],id:'dumbbell-fly',equipment:'Kurzhanteln',note:'Leichtes Gewicht nehmen, Ellbogen leicht gebeugt lassen. Arme im weiten Bogen öffnen, nur so tief, wie es in der Schulter angenehm ist, und wieder schließen.'},
{name:'Butterfly',muscle:'Brust',secondary:['Schultern'],id:'pec-deck',equipment:'Maschine',note:'Rücken am Polster, Griffe auf Brusthöhe. Arme im Bogen vor der Brust zusammenführen, kurz halten und langsam öffnen.'},
{name:'Dips',muscle:'Brust',secondary:['Trizeps','Schultern'],id:'dips',equipment:'Körpergewicht',note:'Schultern tief halten, leicht nach vorne lehnen und nur so tief gehen, wie es in der Schulter angenehm ist.'},
{name:'Latzug zur Brust',muscle:'Rücken',secondary:['Bizeps'],id:'lat-pulldown',equipment:'Kabelzug',note:'Brust aufrichten und Stange kontrolliert vor dem Körper Richtung obere Brust ziehen.'},
{name:'Klimmzüge',muscle:'Rücken',secondary:['Bizeps','Unterarme'],id:'pull-up',equipment:'Klimmzugstange',note:'Aus kontrolliertem Hang hochziehen, ohne zu schwingen. Bei Bedarf mit Unterstützung arbeiten.'},
{name:'Chin-ups',muscle:'Rücken',secondary:['Bizeps','Unterarme'],id:'chin-up',equipment:'Klimmzugstange',note:'Handflächen zeigen zu dir, Hände etwa schulterbreit. Aus dem Hang hochziehen, bis das Kinn über der Stange ist, und langsam ablassen.'},
{name:'Klimmzug mit Unterstützung',muscle:'Rücken',secondary:['Bizeps','Unterarme'],id:'assisted-pull-up',equipment:'Klimmzugstange + Band / Maschine',note:'Band über die Stange legen und ein Knie oder beide hineinstellen, oder die Maschine nutzen. Ruhig hochziehen und langsam ablassen. Mit der Zeit weniger Hilfe wählen.'},
{name:'Australian Rows',muscle:'Rücken',secondary:['Bizeps','hintere Schulter'],id:'australian-row',equipment:'Tiefe Stange / Ringe',reps:8,note:'Unter eine Stange auf Hüfthöhe hängen, Körper gerade wie ein Brett. Brust zur Stange ziehen, Schulterblätter zusammenziehen und langsam ablassen. Je aufrechter du stehst, desto leichter ist es.'},
{name:'Brustgestütztes Rudern',muscle:'Rücken',secondary:['Bizeps','hintere Schulter'],id:'chest-supported-row',equipment:'Maschine / Kurzhanteln',note:'Brust am Polster lassen, Ellbogen nach hinten führen und Schulterblätter kontrolliert bewegen.'},
{name:'Sitzendes Kabelrudern',muscle:'Rücken',secondary:['Bizeps','hintere Schulter'],id:'seated-cable-row',equipment:'Kabelzug',note:'Aufrecht sitzen, Griff zum Bauch ziehen und den Oberkörper nicht nach hinten reißen.'},
{name:'Breites Rudern',muscle:'Rücken',secondary:['hintere Schulter','Bizeps'],id:'wide-row',equipment:'Kabelzug',note:'Stange breit greifen und zur unteren Brust ziehen, Ellbogen zeigen nach außen. Schulterblätter zusammenziehen, Oberkörper ruhig halten.'},
{name:'Einarmiges Kurzhantelrudern',muscle:'Rücken',secondary:['Bizeps','hintere Schulter'],id:'one-arm-row',equipment:'Kurzhantel',note:'Mit einer Hand abstützen, Rücken stabil halten und Hantel kontrolliert zur Hüfte ziehen.'},
{name:'Schulterdrücken',muscle:'Schultern',secondary:['Trizeps'],id:'shoulder-press',equipment:'Kurzhanteln / Maschine',note:'Rumpf stabilisieren und Hanteln kontrolliert über Kopf drücken, ohne ins Hohlkreuz auszuweichen.'},
{name:'Pike Push-ups',muscle:'Schultern',secondary:['Trizeps','Rumpf'],id:'pike-push-up',equipment:'Körpergewicht',reps:6,note:'Hüfte hoch, Arme und Rücken in einer Linie. Kopf langsam vor den Händen absenken und wieder hochdrücken. Bei Schulterschmerzen auslassen.'},
{name:'Seitheben',muscle:'Schultern',secondary:['oberer Rücken'],id:'lateral-raise',equipment:'Kurzhanteln',note:'Arme leicht gebeugt seitlich bis etwa Schulterhöhe anheben, ohne Schwung.'},
{name:'Frontheben',muscle:'Schultern',secondary:['Brust'],id:'front-raise',equipment:'Kurzhanteln',note:'Arme fast gestreckt nach vorne bis Schulterhöhe heben und langsam senken. Nicht ins Hohlkreuz gehen und keinen Schwung holen.'},
{name:'Reverse Fly',muscle:'hintere Schulter',secondary:['Rücken'],id:'reverse-fly',equipment:'Kurzhanteln / Maschine',note:'Oberkörper stabil nach vorne neigen und Arme kontrolliert seitlich öffnen.'},
{name:'Bizepscurls',muscle:'Bizeps',secondary:['Unterarme'],id:'biceps-curl',equipment:'Kurzhanteln',note:'Ellbogen nah am Körper halten und Hanteln ohne Schwung beugen und senken.'},
{name:'Hammer Curls',muscle:'Bizeps',secondary:['Unterarme'],id:'hammer-curl',equipment:'Kurzhanteln',note:'Hanteln neutral halten, Ellbogen ruhig lassen und kontrolliert beugen.'},
{name:'Curls mit SZ-Stange',muscle:'Bizeps',secondary:['Unterarme'],id:'ez-curl',equipment:'SZ-Stange',note:'Stange an den schrägen Griffen fassen, Ellbogen nah am Körper. Beugen, ohne den Oberkörper zu schwingen, und langsam senken.'},
{name:'Preacher Curls',muscle:'Bizeps',secondary:['Unterarme'],id:'preacher-curl',equipment:'SZ-Stange / Kurzhantel',note:'Oberarme ganz auf das Polster legen. Gewicht hochführen und langsam senken, den Arm unten nicht ganz durchstrecken.'},
{name:'Trizepsdrücken am Kabel',muscle:'Trizeps',secondary:[],id:'triceps-pushdown',equipment:'Kabelzug',note:'Ellbogen am Körper halten und Unterarme kontrolliert nach unten strecken.'},
{name:'Enges Bankdrücken',muscle:'Trizeps',secondary:['Brust','Schultern'],id:'close-grip-bench-press',equipment:'Langhantel',note:'Stange etwa schulterbreit greifen, nicht enger. Ellbogen nah am Körper zur unteren Brust senken und hochdrücken. Bei schwerem Gewicht mit Sicherung oder Partner.'},
{name:'Überkopf-Trizepsstrecken',muscle:'Trizeps',secondary:[],id:'overhead-triceps-extension',equipment:'Kurzhantel / Kabelzug',note:'Oberarme ruhig neben dem Kopf halten und Ellbogen kontrolliert beugen und strecken.'},
{name:'Plank',muscle:'Bauch',secondary:['Schultern','Gesäß'],id:'plank',equipment:'Körpergewicht',note:'Unterarme am Boden, Körper in einer Linie und Bauch sowie Gesäß anspannen. Nicht ins Hohlkreuz sinken.'},
{name:'Crunches',muscle:'Bauch',secondary:[],id:'crunch',equipment:'Körpergewicht',note:'Bauch anspannen und Schulterblätter leicht vom Boden lösen. Nicht am Nacken ziehen.'},
{name:'Crunch am Kabel',muscle:'Bauch',secondary:[],id:'cable-crunch',equipment:'Kabelzug',note:'Vor dem Kabel knien, Seil neben dem Kopf halten. Den Oberkörper mit dem Bauch einrollen, die Hüfte bleibt ruhig. Nicht mit den Armen ziehen.'},
{name:'Crunch-Maschine',muscle:'Bauch',secondary:[],id:'crunch-machine',equipment:'Maschine',note:'Sitz passend einstellen. Brustkorb Richtung Becken einrollen, kurz halten und langsam zurück. Der Schwung kommt nicht aus den Armen.'},
{name:'Hanging Knee Raises',muscle:'Bauch',secondary:['Hüftbeuger','Unterarme'],id:'hanging-knee-raise',equipment:'Klimmzugstange',note:'Becken kontrolliert einrollen und Knie anheben, ohne stark zu schwingen.'},
{name:'Russian Twists',muscle:'Bauch',secondary:['schräge Bauchmuskeln'],id:'russian-twist',equipment:'Körpergewicht / Medizinball',note:'Aufrecht und stabil sitzen, Oberkörper kontrolliert rotieren und nicht aus dem unteren Rücken reißen.'},
{name:'Rotation am Kabel',muscle:'Bauch',secondary:['schräge Bauchmuskeln','Schultern'],id:'cable-rotation',equipment:'Kabelzug',note:'Seitlich zum Kabel stehen, Griff mit gestreckten Armen vor dem Körper halten. Den Rumpf ruhig zur anderen Seite drehen. Beide Seiten trainieren.'},
{name:'Back Extensions',muscle:'unterer Rücken',secondary:['Gesäß','Beinrückseite'],id:'back-extension',equipment:'Rückenstrecker',note:'Hüfte stabil am Polster, Oberkörper kontrolliert bewegen und nicht überstrecken.'},
{name:'Farmer’s Walk',muscle:'Unterarme',secondary:['Rumpf','Schultern','Trapez'],id:'farmers-walk',equipment:'Kurzhanteln',note:'Gewichte seitlich tragen, aufrecht gehen und Rumpf stabil halten.'},
{name:'Countermovement Jump',muscle:'Quadrizeps',secondary:['Gesäß','Waden'],id:'countermovement-jump',equipment:'Körpergewicht',note:'Nur mit sicherer Sprung- und Landetechnik. Explosiv abspringen und leise, stabil landen.'},
{name:'Standweitsprung',muscle:'Quadrizeps',secondary:['Gesäß','Waden','Rumpf'],id:'broad-jump',equipment:'Körpergewicht',note:'Explosiv abspringen und mit beiden Füßen kontrolliert und stabil landen.'},
{name:'Medizinball-Brustpass',muscle:'Brust',secondary:['Trizeps','Rumpf'],id:'medicine-ball-chest-pass',equipment:'Medizinball',note:'Ball aus Brusthöhe explosiv nach vorne werfen und kontrolliert auffangen.'}
];
function muscleKey(s){return ({'Brust':'chest','Rücken':'back','Schultern':'shoulders','Bizeps':'biceps','Trizeps':'triceps','Beine':'quads','Quadrizeps':'quads','Beinrückseite':'hamstrings','Gesäß':'glutes','Bauch':'core','Rumpf':'core','Waden':'calves','unterer Rücken':'lowerback','hintere Schulter':'shoulders','Unterarme':'forearms','Trapez':'traps','oberer Rücken':'back','schräge Bauchmuskeln':'core','Hüftbeuger':'core'})[s]||'core';}
function secondaryForExercise(name){const n=String(name).toLowerCase();const item=exerciseCatalog.find(x=>x.name.toLowerCase()===n)||readCustomExercises().find(x=>x.name.toLowerCase()===n);if(item?.secondary)return item.secondary;if(/kniebeuge|squat|ausfallschritt|lunge|beinpresse|step.?up/.test(n))return ['Gesäß','Beinrückseite','Rumpf'];if(/kreuzheben|deadlift|rumänisch|hip hinge|beinbeuger/.test(n))return ['Gesäß','Rumpf','unterer Rücken'];if(/brust|bankdrück|liegestütz|push.?up|fly/.test(n))return ['Trizeps','Schultern'];if(/latzug|klimmzug|rudern|row/.test(n))return ['Bizeps','hintere Schulter'];if(/schulterdrück|seitheben/.test(n))return ['Trizeps','oberer Rücken'];if(/bizeps|curl/.test(n))return ['Unterarme'];if(/trizeps/.test(n))return ['Schultern'];if(/plank|rumpf/.test(n))return ['Schultern','Gesäß'];if(/waden/.test(n))return ['Fußgelenk'];return [];}
function exerciseImageId(name){const n=String(name).toLowerCase();if(/goblet/.test(n))return 'goblet-squat';if(/kniebeuge|squat/.test(n))return 'bodyweight-squat';if(/kreuzheben|deadlift|hinge/.test(n))return 'deadlift';if(/bankdrücken|brustpresse|bench/.test(n))return 'bench-press';if(/liegestütz|push.?up/.test(n))return 'push-up';if(/latzug|klimmzug|pulldown/.test(n))return 'lat-pulldown';if(/rudern|row/.test(n))return 'chest-supported-dumbbell-row';if(/bizeps|curl/.test(n))return 'biceps-curl';if(/schulterdrücken|shoulder press/.test(n))return 'dumbbell-shoulder-press';if(/beinpresse|leg press/.test(n))return 'leg-press';if(/hip thrust|glute bridge/.test(n))return 'hip-thrusts';if(/plank/.test(n))return 'plank';return '';}
const anatomyGroups=[
 {id:'lower',label:'Unterkörper',subs:[['quadriceps','Vorderer Oberschenkel','Quadriceps femoris'],['hamstrings','Beinbeuger','Ischiocrurale Muskulatur'],['glutes','Gesäß','Musculus gluteus maximus'],['adductors','Innenschenkel','Adduktorengruppe'],['abductors','Abduktoren','Musculus gluteus medius et minimus'],['calves','Waden','Triceps surae'],['shin','Schienbein','Musculus tibialis anterior']]},
 {id:'chest',label:'Brust',subs:[['chestUpper','Obere Brust','Musculus pectoralis major – Pars clavicularis'],['chestMid','Mittlere Brust','Musculus pectoralis major – Pars sternocostalis'],['chestLower','Untere Brust','Musculus pectoralis major – Pars abdominalis']]},
 {id:'back',label:'Rücken',subs:[['lats','Breiter Rücken','Musculus latissimus dorsi'],['traps','Trapezmuskel','Musculus trapezius'],['lowerback','Unterer Rücken','Musculus erector spinae'],['rhomboids','Rautenmuskeln','Musculi rhomboidei']]},
 {id:'shoulders',label:'Schultern',subs:[['frontDelts','Vordere Schulter','Musculus deltoideus – Pars clavicularis'],['sideDelts','Seitliche Schulter','Musculus deltoideus – Pars acromialis'],['rearDelts','Hintere Schulter','Musculus deltoideus – Pars spinalis']]},
 {id:'arms',label:'Arme',subs:[['biceps','Bizeps','Musculus biceps brachii'],['triceps','Trizeps','Musculus triceps brachii'],['forearms','Unterarme','Musculi antebrachii']]},
 {id:'core',label:'Bauch & Rumpf',subs:[['abs','Gerader Bauchmuskel','Musculus rectus abdominis'],['obliques','Schräge Bauchmuskeln','Musculi obliqui abdominis']]}
];
const muscleExerciseTerms={
 quadriceps:['kniebeuge','squat','beinpresse','beinstrecker','ausfallschritt','lunge','step-up','bulgarian','goblet','front squat','countermovement','standweitsprung'],
 hamstrings:['nordic','beinbeuger','beinbeugen','leg curl','rumänisches kreuzheben','kreuzheben','deadlift','back extension','hip hinge'],
 glutes:['hip thrust','glute bridge','kniebeuge','squat','ausfallschritt','lunge','step-up','kreuzheben','deadlift','bulgarian'],
 adductors:['kniebeuge','squat','adduktor'],
 abductors:['abduktor'],
 shin:['schienbein'],
 calves:['waden','pogo','sprung','jump'],
 chestUpper:['schrägbank','incline'],
 chestMid:['bankdrücken','brustpresse','liegestütz','push-up','kabel-flys','brust'],
 chestLower:['dips','decline'],
 lats:['chin-up','latzug','klimmzug','klimmzüg','rudern','row'],
 traps:['farmer','shrug','rudern','row'],
 lowerback:['kreuzheben','deadlift','back extension','rumänisches'],
 rhomboids:['rudern','row','reverse fly'],
 frontDelts:['pike','frontheben','schulterdrücken','front raise','bankdrücken','schrägbank'],
 sideDelts:['seitheben','lateral raise','schulterdrücken'],
 rearDelts:['reverse fly','face pull','rudern','row'],
 biceps:['bizeps','curl','klimmzug','klimmzüg','latzug','rudern'],
 triceps:['trizeps','dips','bankdrücken','liegestütz','push-up','schulterdrücken','brustpresse'],
 forearms:['farmer','curl','kreuzheben','deadlift','handgelenk'],
 abs:['plank','crunch','hanging knee','sit-up','bauch'],
 obliques:['russian twist','rotation','seitstütz','woodchop']
};
function anatomyMuscleSvg(primary,secondary,atlasMode=false){
 const main=new Set(primary||[]),support=new Set(secondary||[]);
 const palette={chestUpper:'#f07836',chestMid:'#f07836',chestLower:'#e96b31',frontDelts:'#e94e32',sideDelts:'#e94e32',rearDelts:'#e94e32',biceps:'#f2cf45',triceps:'#f2cf45',forearms:'#79bd3d',abs:'#f18a3c',obliques:'#247e67',lowerback:'#f2eee9',lats:'#ef7b35',traps:'#e94e32',rhomboids:'#d88a36',quadriceps:'#3939a6',hamstrings:'#5b20a0',adductors:'#183f88',glutes:'#176f83',calves:'#a32688'};
 const fill=k=>main.has(k)?'#d7ff83':support.has(k)?'#79d9f4':(palette[k]||'#c9cdd2');
 const alpha=k=>(main.has(k)||support.has(k))?1:1;
 const muscle=(k,d)=>'<path class="mfit-muscle-hit" data-muscle-key="'+k+'" role="button" tabindex="0" aria-label="Muskel auswählen: '+k+'" d="'+d+'" fill="'+fill(k)+'" fill-opacity="'+alpha(k)+'" stroke="#242a30" stroke-opacity=".96" stroke-width="1.35" stroke-linejoin="round"/>';
 const front=[
  muscle('frontDelts','M105 78 Q91 73 86 87 Q82 101 95 111 L108 104 Q115 91 105 78Z'),
  muscle('frontDelts','M175 78 Q189 73 194 87 Q198 101 185 111 L172 104 Q165 91 175 78Z'),
  muscle('sideDelts','M101 79 Q91 76 86 88 Q81 99 91 108 L104 101 Q108 89 101 79Z'),
  muscle('sideDelts','M179 79 Q189 76 194 88 Q199 99 189 108 L176 101 Q172 89 179 79Z'),
  muscle('chestUpper','M111 105 Q126 94 140 106 Q154 94 169 105 L164 123 Q151 128 140 120 Q129 128 116 123Z'),
  muscle('chestMid','M116 124 Q129 119 140 126 Q151 119 164 124 L161 143 Q149 148 140 141 Q131 148 119 143Z'),
  muscle('chestLower','M120 144 Q131 139 140 145 Q149 139 160 144 L154 157 Q140 163 126 157Z'),
  muscle('biceps','M91 112 Q82 119 84 137 Q85 150 93 158 Q101 145 100 129Z'),
  muscle('biceps','M189 112 Q198 119 196 137 Q195 150 187 158 Q179 145 180 129Z'),
  muscle('forearms','M83 159 Q76 168 74 188 L79 207 Q87 202 91 186 L94 164Z'),
  muscle('forearms','M197 159 Q204 168 206 188 L201 207 Q193 202 189 186 L186 164Z'),
  muscle('abs','M131 159 Q140 155 149 159 L151 204 Q140 211 129 204Z'),
  muscle('obliques','M117 158 Q126 161 128 174 L126 203 Q116 198 112 184Z'),
  muscle('obliques','M163 158 Q154 161 152 174 L154 203 Q164 198 168 184Z'),
  muscle('quadriceps','M112 216 Q126 211 137 220 L134 264 Q128 278 119 281 Q110 266 108 245Z'),
  muscle('quadriceps','M168 216 Q154 211 143 220 L146 264 Q152 278 161 281 Q170 266 172 245Z'),
  muscle('adductors','M137 222 Q140 218 143 222 L143 267 Q140 278 137 267Z'),
  muscle('adductors','M143 222 Q140 218 137 222 L137 267 Q140 278 143 267Z'),
  muscle('calves','M116 286 Q126 280 132 291 L130 326 Q125 337 117 331 L112 306Z'),
  muscle('calves','M164 286 Q154 280 148 291 L150 326 Q155 337 163 331 L168 306Z')
 ].join('');
 const back=[
  muscle('rearDelts','M326 78 Q312 73 307 88 Q304 102 318 111 L331 104Z'),
  muscle('rearDelts','M394 78 Q408 73 413 88 Q416 102 402 111 L389 104Z'),
  muscle('traps','M339 83 Q360 72 381 83 L376 119 Q360 132 344 119Z'),
  muscle('rhomboids','M344 119 Q360 112 376 119 L372 145 L360 151 L348 145Z'),
  muscle('lats','M341 128 Q329 124 328 142 L334 178 Q346 190 357 177 L357 143Z'),
  muscle('lats','M379 128 Q391 124 392 142 L386 178 Q374 190 363 177 L363 143Z'),
  muscle('lowerback','M351 151 Q360 146 369 151 L373 192 Q360 202 347 192Z'),
  muscle('triceps','M312 111 Q303 118 306 140 L315 157 Q324 147 322 127Z'),
  muscle('triceps','M408 111 Q417 118 414 140 L405 157 Q396 147 398 127Z'),
  muscle('forearms','M304 158 Q297 171 297 190 L303 207 Q311 202 314 185 L316 164Z'),
  muscle('forearms','M416 158 Q423 171 423 190 L417 207 Q409 202 406 185 L404 164Z'),
  muscle('glutes','M343 199 Q360 192 377 199 L380 225 Q370 239 360 231 Q350 239 340 225Z'),
  muscle('hamstrings','M342 235 Q352 230 358 238 L356 280 Q348 290 340 278Z'),
  muscle('hamstrings','M378 235 Q368 230 362 238 L364 280 Q372 290 380 278Z'),
  muscle('calves','M342 287 Q352 282 357 293 L354 328 Q348 338 340 330Z'),
  muscle('calves','M378 287 Q368 282 363 293 L366 328 Q372 338 380 330Z')
 ].join('');
 const body=(x)=>'<g transform="translate('+x+' 0)"><g fill="#e7e9ec" stroke="#242a30" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M126 38 Q126 18 140 18 Q154 18 154 38 L153 56 Q151 65 146 68 L146 79 L157 83 Q173 86 179 99 L185 145 Q185 163 173 181 L166 207 L164 264 L161 331 Q160 343 150 346 Q141 347 140 337 L140 269 L134 337 Q132 347 123 346 Q113 344 114 331 L110 264 L114 207 L107 181 Q95 163 95 145 L101 99 Q107 86 123 83 L134 79 L134 68 Q129 65 127 56Z"/><path d="M102 91 Q91 86 85 98 L68 151 Q64 166 73 176 Q80 183 87 174 L95 158 L111 113Z"/><path d="M178 91 Q189 86 195 98 L212 151 Q216 166 207 176 Q200 183 193 174 L185 158 L169 113Z"/><path d="M68 151 Q60 159 63 174 L67 188 Q72 195 77 188 L80 175 M212 151 Q220 159 217 174 L213 188 Q208 195 203 188 L200 175"/><path d="M112 264 L107 333 Q105 348 117 352 L132 354 Q140 353 140 343 L140 269 M168 264 L173 333 Q175 348 163 352 L148 354 Q140 353 140 343"/><path d="M116 347 Q104 351 103 360 Q117 366 137 360 L140 351 M164 347 Q176 351 177 360 Q163 366 143 360 L140 351"/><path d="M125 61 Q140 69 155 61 M134 79 Q140 84 146 79"/></g><g>'+ (x===0?front:'<g transform="translate(-220 0)">'+back+'</g>')+'</g><g class="mfit-anatomy-detail-lines" fill="none" stroke="#5b514b" stroke-opacity=".35" stroke-width="1.05" stroke-linecap="round"><path d="M140 80V207 M112 158Q140 168 168 158 M116 211Q140 218 164 211 M140 236V329 M102 106L88 158 M178 106L192 158 M118 91Q140 101 162 91"/><path d="M126 68Q140 73 154 68 M132 121Q140 125 148 121 M132 139Q140 143 148 139 M132 177Q140 181 148 177 M132 190Q140 194 148 190"/></g><g class="mfit-muscle-fibers" fill="none" stroke="#402c22" stroke-opacity=".24" stroke-width=".85" stroke-linecap="round" pointer-events="none"><path d="M113 109Q128 115 136 120 M116 116Q129 122 135 127 M145 120Q154 114 167 109 M145 127Q155 121 164 116 M94 91Q92 104 99 112 M186 91Q188 104 181 112 M132 162L133 199 M140 160V203 M148 162L147 199 M119 222Q125 244 120 266 M128 223Q132 245 126 270 M161 222Q155 244 160 266 M152 223Q148 245 154 270 M344 100Q355 109 357 124 M366 124Q369 109 380 100 M332 139Q342 151 347 174 M388 139Q378 151 373 174 M350 157L350 187 M370 157L370 187 M345 243Q350 260 346 278 M375 243Q370 260 374 278"/></g></g>';
 const latin=[
 ['chestUpper','Obere Brust','Pectoralis major · Pars clavicularis'],['chestMid','Mittlere Brust','Pectoralis major · Pars sternocostalis'],['chestLower','Untere Brust','Pectoralis major · Pars abdominalis'],
 ['frontDelts','Vordere Schulter','Deltoideus · Pars clavicularis'],['sideDelts','Seitliche Schulter','Deltoideus · Pars acromialis'],['rearDelts','Hintere Schulter','Deltoideus · Pars spinalis'],
 ['biceps','Bizeps','Biceps brachii'],['triceps','Trizeps','Triceps brachii'],['forearms','Unterarme','Musculi antebrachii'],
 ['abs','Gerader Bauch','Rectus abdominis'],['obliques','Schräge Bauchmuskeln','Obliquus externus abdominis'],['lowerback','Unterer Rücken','Erector spinae'],
 ['lats','Breiter Rücken','Latissimus dorsi'],['traps','Trapezmuskel','Trapezius'],['rhomboids','Rautenmuskeln','Rhomboidei'],
 ['quadriceps','Vorderer Oberschenkel','Quadriceps femoris'],['hamstrings','Beinbeuger','Ischiocrurales'],['adductors','Innenschenkel','Adductores'],['glutes','Gesäß','Gluteus maximus'],['calves','Waden','Triceps surae']
 ];
 const key=latin.map(([id,de,la])=>'<div class="anatomy-key-item '+(main.has(id)?'is-primary':support.has(id)?'is-support':'')+'"><span class="anatomy-key-dot"></span><span><b>'+de+'</b><small>'+la+'</small></span></div>').join('');
 return '<div class="mfit-anatomy-graphic"><div class="mfit-anatomy-legend"><span><i class="mfit-dot-primary"></i>Hauptmuskel</span><span><i class="mfit-dot-support"></i>Unterstützend</span></div><svg class="anatomy-body-svg mfit-muscle-atlas" viewBox="0 0 500 380" role="img" aria-label="Anatomische Muskelübersicht, Vorder- und Rückansicht"><text x="140" y="16" text-anchor="middle" class="mfit-anatomy-viewlabel">VORDERANSICHT</text><text x="360" y="16" text-anchor="middle" class="mfit-anatomy-viewlabel">RÜCKANSICHT</text>'+body(0)+body(220)+'<path d="M250 27V345" stroke="#c5c5c5" stroke-dasharray="3 6" opacity=".7"/></svg><div class="anatomy-muscle-key">'+key+'</div></div>';
}
function renderNaturalBodyOverviews(){document.querySelectorAll('.mfit-body-overview').forEach(host=>{const g=selectedAnatomyGroup;if(host.dataset.group===g)return;host.dataset.group=g;host.innerHTML=mfitMusBox('Vorder- und Rückansicht, ausgewählte Muskeln farbig');const h={};({lower:[11,12,13,14],chest:[1],back:[8,9,10],shoulders:[2,15],arms:[3,4,5],core:[6,7]}[g]||[]).forEach(i=>h[i]='#f0301c');mfitMusFill(host,h);});}function exerciseIllustrationSvg(name){
 const n=String(name).toLowerCase();
 const tests=[
  [/kniebeuge|squat|step.?up|ausfallschritt|split squat|lunge/,'squat'],
  [/kreuzheben|deadlift|hip hinge|rumänisch|good morning/,'hinge'],
  [/hip thrust|glute bridge|beckenheben/,'bridge'],
  [/bankdrück|brustpresse|liegestütz|push.?up|shoulder press|schulterdrück|dip/,'push'],
  [/rudern|row|klimmzug|pull.?up|latzug|pulldown/,'pull'],
  [/bizeps|curl/,'curl'],[/trizeps|pushdown|strecken/,'triceps'],
  [/seitheben|lateral raise|frontheben/,'raise'],[/fly|fliegende|reverse/,'fly'],
  [/plank|crunch|russian|dead bug|knee raise|hollow|sit.?up/,'core'],
  [/waden|calf/,'calf'],[/farmer|carry|walk/,'carry'],[/jump|sprung|countermovement/,'jump'],
  [/back extension|rückenstrecker/,'back'],[/mobil|dehn|stretch/,'mobility']
 ];
 let kind=(tests.find(([re])=>re.test(n))||[])[1]||'general';
 if(kind==='general'){
  const m=String((exerciseCatalog.find(x=>x.name.toLowerCase()===n)||readCustomExercises().find(x=>x.name.toLowerCase()===n)||{}).muscle||'').toLowerCase();
  kind=/brust/.test(m)?'push':/rücken/.test(m)?'pull':/bizeps/.test(m)?'curl':/trizeps/.test(m)?'triceps':/schulter/.test(m)?'raise':/bein|gesäß|wade/.test(m)?'squat':/bauch|rumpf/.test(m)?'core':'general';
 }
 const figures={
 squat:['<circle cx="48" cy="27" r="8"/><path d="M48 36V78L27 98L17 124M48 78L69 96L82 121M48 48L23 58L11 82M48 48L72 58L87 81M27 98L46 112L69 96M46 112L40 146L27 171M69 96L76 129L94 147"/>','<circle cx="48" cy="48" r="8"/><path d="M48 57L49 91L29 111L17 140M49 91L69 111L82 139M48 67L24 79L12 103M48 67L72 79L88 103M29 111L46 124L69 111M46 124L43 155L29 175M69 111L77 148L95 163"/>'],
 hinge:['<circle cx="47" cy="36" r="8"/><path d="M51 45L70 76L45 100L20 117M70 76L92 104L105 126M58 57L30 68L12 92M58 57L84 62L106 84M45 100L56 137L42 174M56 137L79 170"/>','<circle cx="45" cy="50" r="8"/><path d="M49 59L73 88L48 112L20 130M73 88L96 115L109 137M58 69L30 82L12 104M58 69L84 76L107 98M48 112L56 148L42 177M56 148L80 177"/>'],
 bridge:['<circle cx="23" cy="119" r="7"/><path d="M30 120L65 120L85 145L103 145M65 120L81 104L105 104M85 145H110"/>','<circle cx="23" cy="119" r="7"/><path d="M30 120L64 88L85 145L103 145M64 88L81 104L105 104M85 145H110"/>'],
 push:['<circle cx="22" cy="77" r="8"/><path d="M31 81L66 98L91 113H105M66 98L48 122L28 145M66 98L82 125L101 145M35 83L20 107L12 130"/>','<circle cx="22" cy="77" r="8"/><path d="M31 81L66 98L91 113H105M66 98L48 122L28 145M66 98L82 125L101 145M35 83L20 107L12 130"/>'],
 pull:['<circle cx="48" cy="34" r="8"/><path d="M48 43V91M48 55L24 69L14 95M48 55L72 69L82 95M48 91L29 137L25 171M48 91L68 137L73 171M8 18H88"/>','<circle cx="48" cy="48" r="8"/><path d="M48 57V91M48 64L29 77L23 91M48 64L67 77L73 91M48 91L29 137L25 171M48 91L68 137L73 171M8 18H88"/>'],
 curl:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L25 69L22 106L15 119M48 56L71 69L74 106L81 119M48 100L31 145L29 174M48 100L65 145L67 174"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L25 69L34 88L15 96M48 56L71 69L62 88L81 96M48 100L31 145L29 174M48 100L65 145L67 174"/>'],
 triceps:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L24 67L25 91L16 108M48 56L72 67L76 91L84 108M48 100L31 145L29 174M48 100L65 145L67 174"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L24 67L16 92L13 116M48 56L72 67L80 92L83 116M48 100L31 145L29 174M48 100L65 145L67 174"/>'],
 raise:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L25 66L16 91M48 56L71 66L80 91M48 100L31 145L29 174M48 100L65 145L67 174"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L20 42L8 38M48 56L76 42L88 38M48 100L31 145L29 174M48 100L65 145L67 174"/>'],
 fly:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L22 64L10 90M48 56L74 64L86 90M48 100L31 145L29 174M48 100L65 145L67 174"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L32 75L45 90M48 56L64 75L51 90M48 100L31 145L29 174M48 100L65 145L67 174"/>'],
 core:['<circle cx="22" cy="83" r="8"/><path d="M30 87L62 100L91 112H105M62 100L45 124L27 145M62 100L83 125L101 145"/>','<circle cx="22" cy="83" r="8"/><path d="M30 87L62 100L91 112H105M62 100L45 124L27 145M62 100L83 125L101 145M62 100L71 77"/>'],
 calf:['<circle cx="48" cy="32" r="8"/><path d="M48 41V97M48 97L35 140V170M48 97L61 140V170M30 171H41M55 171H67"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V97M48 97L35 132V160M48 97L61 132V160M30 160H41M55 160H67"/>'],
 carry:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L25 68V112M48 56L71 68V112M48 100L31 145L29 174M48 100L65 145L67 174M19 112H31M65 112H77"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L25 68V112M48 56L71 68V112M48 100L36 145L34 174M48 100L60 145L62 174M19 112H31M65 112H77"/>'],
 jump:['<circle cx="48" cy="32" r="8"/><path d="M48 41V93M48 55L25 70L15 90M48 55L71 70L81 90M48 93L29 135L20 170M48 93L67 135L76 170"/>','<circle cx="48" cy="22" r="8"/><path d="M48 31V79M48 45L25 56L15 76M48 45L71 56L81 76M48 79L28 117L17 144M48 79L68 117L79 144"/>'],
 back:['<circle cx="48" cy="35" r="8"/><path d="M48 44L66 82L45 108L22 126M66 82L89 110L103 132M57 60L30 74L14 99M57 60L83 68L104 91M45 108L55 143L43 174M55 143L77 174"/>','<circle cx="48" cy="35" r="8"/><path d="M48 44L58 84L45 108L22 126M58 84L81 110L95 132M53 60L30 74L14 99M53 60L79 68L100 91M45 108L55 143L43 174M55 143L77 174"/>'],
 mobility:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L22 69L12 92M48 56L74 69L84 92M48 100L31 145L29 174M48 100L65 145L67 174"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L18 60L8 82M48 56L78 60L88 82M48 100L31 145L29 174M48 100L65 145L67 174"/>'],
 general:['<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L22 69L13 94M48 56L74 69L83 94M48 100L31 145L29 174M48 100L65 145L67 174"/>','<circle cx="48" cy="32" r="8"/><path d="M48 41V100M48 56L22 69L13 94M48 56L74 69L83 94M48 100L31 145L29 174M48 100L65 145L67 174"/>']
 };
 const pose=figures[kind]||figures.general;
 const equipment=kind==='pull'?'<path d="M5 18H91"/>':kind==='push'||kind==='bridge'?'<path d="M8 151H92"/>':kind==='hinge'||kind==='squat'?'<path d="M15 88H82"/>':'';
 const panel=(x,p,label)=>'<g transform="translate('+x+' 0)"><rect x="3" y="5" width="104" height="190" rx="15" fill="#172638"/><g fill="none" stroke="#9ba8b7" stroke-width="3" stroke-linecap="round">'+equipment+'</g><g fill="none" stroke="#cbd5e1" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">'+p+'</g><text x="55" y="185" text-anchor="middle" fill="#d8e7f4" font-size="9">'+label+'</text></g>';
 return '<svg class="exercise-original-svg" viewBox="0 0 230 205" role="img" aria-label="Schematische Übungsillustration: '+esc(name)+'">'+panel(0,pose[0],'START')+'<path d="M108 100h14m-5 -5 5 5-5 5" stroke="#d8e7f4" stroke-width="2" fill="none"/>'+panel(123,pose[1],'BEWEGUNG')+'</svg>';
}function detailHtml(name,muscle,secondary,id){
 const item=exerciseCatalog.find(x=>x.name.toLowerCase()===String(name).toLowerCase())||readCustomExercises().find(x=>x.name.toLowerCase()===String(name).toLowerCase())||{};
 const note=item.note||'Bewege das Gewicht kontrolliert, halte die Körperposition stabil und vermeide Schwung. Wähle eine Variante, die du technisch sicher ausführen kannst.';
 const n=String(name).toLowerCase(),m=String(muscle).toLowerCase();
 let groupId=/brust/.test(m)?'chest':/schulter/.test(m)?'shoulders':/rücken/.test(m)?'back':/bizeps|trizeps|unterarm/.test(m)?'arms':/bauch|rumpf/.test(m)?'core':'lower';
 let ids=[];
 if(groupId==='chest')ids=[/schräg|incline/.test(n)?'chestUpper':/decline|dips/.test(n)?'chestLower':'chestMid'];
 if(groupId==='shoulders')ids=[/seitheben|lateral/.test(n)?'sideDelts':/reverse|rear|face pull/.test(n)?'rearDelts':'frontDelts'];
 if(groupId==='back')ids=[/kreuzheben|deadlift|back extension/.test(n)?'lowerback':/shrug|farmer/.test(n)?'traps':'lats'];
 if(groupId==='arms')ids=[/trizeps/.test(m)?'triceps':/unterarm/.test(m)?'forearms':'biceps'];
 if(groupId==='core')ids=[/russian|rotation|woodchop/.test(n)?'obliques':'abs'];
 if(groupId==='lower')ids=[/waden/.test(m)?'calves':/beinrückseite|beinbeuger|hamstring|rumänisch|kreuzheben/.test(m+' '+n)?'hamstrings':/gesäß|hip thrust|glute/.test(m+' '+n)?'glutes':'quadriceps'];
 const group=anatomyGroups.find(g=>g.id===groupId)||anatomyGroups[0];
 const secondaryIds=(secondary||[]).flatMap(s=>{const sm=s.toLowerCase();if(/schulter/.test(sm))return ['frontDelts'];if(/trizeps/.test(sm))return ['triceps'];if(/bizeps/.test(sm))return ['biceps'];if(/gesäß/.test(sm))return ['glutes'];if(/beinrückseite/.test(sm))return ['hamstrings'];if(/quadrizeps|beine/.test(sm))return ['quadriceps'];if(/rücken/.test(sm))return ['lats'];if(/rumpf|bauch/.test(sm))return ['abs'];if(/waden/.test(sm))return ['calves'];return [];});
 const latin=group.subs.find(x=>ids.includes(x[0]))?.[2]||group.subs[0][2];
 return '<div class="exercise-detail-panel"><div class="anatomy-detail-visual"><div class="muscle-map-title">MUSKELATLAS · '+esc(muscle)+' <small>'+esc(latin)+'</small></div>'+anatomyMuscleSvg(ids,secondaryIds)+'<div class="anatomy-legend"><span><i class="primary-dot"></i>Hauptbeanspruchung</span><span><i class="secondary-dot"></i>Unterstützend</span></div></div><div class="exercise-demo-frames">'+exerciseIllustrationSvg(name)+'<small>Originale MFit-Bewegungsskizze · schematische Orientierung</small></div><div class="exercise-detail-copy"><b>Ausführung</b><br>'+esc(note)+'<br><br>Die Muskelkarte zeigt die ungefähre Beteiligung. Sie ist eine Lernhilfe, keine medizinische oder biomechanische Messung.</div></div>';
}
window.mfitToggleExerciseDetail=function(btn){return window.mfitOpen3D(btn.dataset.name||'',btn.dataset.muscle||'Ganzkörper');
const card=btn.closest('.mfit-exercise-card,.workout-exercise-item');if(!card)return;let panel=card.querySelector('.workout-exercise-detail');if(panel){panel.remove();btn.textContent='Details';return;}panel=document.createElement('div');panel.className='workout-exercise-detail';panel.innerHTML=detailHtml(btn.dataset.name||'',btn.dataset.muscle||'Ganzkörper',(btn.dataset.secondary||'').split('|').filter(Boolean),btn.dataset.image||'');card.appendChild(panel);btn.textContent='Schließen';};
function allLibraryExercises(){return exerciseCatalog.concat(readCustomExercises().map(e=>({...e,id:'custom',secondary:e.secondary||[]})));}
let selectedAnatomyGroup='lower',selectedAnatomySub='all';
const anatomyMuscleTargets={
 chestUpper:['chest','chestUpper'],chestMid:['chest','chestMid'],chestLower:['chest','chestLower'],
 frontDelts:['shoulders','frontDelts'],sideDelts:['shoulders','sideDelts'],rearDelts:['shoulders','rearDelts'],
 biceps:['arms','biceps'],triceps:['arms','triceps'],forearms:['arms','forearms'],
 abs:['core','abs'],obliques:['core','obliques'],lowerback:['back','lowerback'],
 lats:['back','lats'],traps:['back','traps'],rhomboids:['back','rhomboids'],
 quadriceps:['lower','quadriceps'],hamstrings:['lower','hamstrings'],adductors:['lower','adductors'],abductors:['lower','abductors'],shin:['lower','shin'],
 glutes:['lower','glutes'],calves:['lower','calves']
};
window.mfitSelectMuscleFromAtlas=function(id){
 const target=anatomyMuscleTargets[id];if(!target)return;
 selectedAnatomyGroup=target[0];selectedAnatomySub=target[1];
 renderAnatomyFilters();window.mfitRenderExerciseLibrary();
 document.querySelectorAll('.mfit-muscle-hit').forEach(path=>path.classList.toggle('is-selected',path.dataset.muscleKey===id));
 const results=$('mfitExerciseCatalog');results?.scrollIntoView({behavior:'smooth',block:'start'});
};
document.addEventListener('click',event=>{const path=event.target.closest?.('.mfit-muscle-hit');if(path)window.mfitSelectMuscleFromAtlas(path.dataset.muscleKey);});
document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches?.('.mfit-muscle-hit')){event.preventDefault();window.mfitSelectMuscleFromAtlas(event.target.dataset.muscleKey);}});
/* calf raises on the leg press are no exercise for the thigh */
function exerciseMatchesSub(e,sub){if(sub==='all')return true;if(sub==='quadriceps'&&e.muscle==='Waden')return false;const terms=muscleExerciseTerms[sub]||[];const n=(e.name+' '+e.muscle+' '+(e.secondary||[]).join(' ')).toLowerCase();return terms.some(t=>n.includes(t.toLowerCase()))||e.muscle.toLowerCase().includes(sub.toLowerCase());}
function renderAnatomyFilters(){renderNaturalBodyOverviews();
 const groupHost=$('mfitAnatomyGroups'),subHost=$('mfitAnatomySubgroups');if(!groupHost||!subHost)return;
 const at=[groupHost.scrollLeft,subHost.scrollLeft];
 groupHost.innerHTML=anatomyGroups.map(g=>'<button type="button" class="anatomy-filter-chip '+(selectedAnatomyGroup===g.id?'active':'')+'" onclick="mfitSelectAnatomyGroup(\''+g.id+'\')">'+g.label+'</button>').join('');
 const group=anatomyGroups.find(g=>g.id===selectedAnatomyGroup)||anatomyGroups[0];
 subHost.innerHTML='<button type="button" class="anatomy-sub-chip '+(selectedAnatomySub==='all'?'active':'')+'" onclick="mfitSelectAnatomySub(\'all\')">Alle '+group.label+'</button>'+group.subs.map(([id,de,la])=>'<button type="button" class="anatomy-sub-chip '+(selectedAnatomySub===id?'active':'')+'" onclick="mfitSelectAnatomySub(\''+id+'\')"><b>'+de+'</b><small>'+la+'</small></button>').join('');
 groupHost.scrollLeft=at[0];subHost.scrollLeft=group.id===subHost.dataset.group?at[1]:0;subHost.dataset.group=group.id;
}
window.mfitSelectAnatomyGroup=function(id){selectedAnatomyGroup=id;selectedAnatomySub='all';renderAnatomyFilters();window.mfitRenderExerciseLibrary();};
window.mfitSelectAnatomySub=function(id){selectedAnatomySub=id;renderAnatomyFilters();window.mfitRenderExerciseLibrary();};
window.mfitRenderExerciseLibrary=function(){
 const host=$('mfitExerciseCatalog');if(!host)return;
 const q=($('mfitExerciseSearch')?.value||'').trim().toLowerCase(),group=anatomyGroups.find(g=>g.id===selectedAnatomyGroup)||anatomyGroups[0],all=allLibraryExercises();
 const groupNames={lower:['Beine','Quadrizeps','Beinrückseite','Gesäß','Waden','Adduktoren','Abduktoren','Schienbein'],chest:['Brust'],back:['Rücken','unterer Rücken','oberer Rücken'],shoulders:['Schultern','hintere Schulter'],arms:['Bizeps','Trizeps','Unterarme'],core:['Bauch','Rumpf','unterer Rücken']};
 let list=all.filter(e=>{
  const txt=(window.mfitBoth||String)(e.name+' · '+e.muscle+' · '+(e.secondary||[]).join(', ')+' · '+e.equipment).toLowerCase();
  if(q&&!txt.includes(q))return false;
  if(q)return true; /* a search looks at every muscle group */
  const names=groupNames[group.id]||[];
  const groupMatch=names.some(n=>e.muscle.toLowerCase().includes(n.toLowerCase())||(e.secondary||[]).some(x=>x.toLowerCase().includes(n.toLowerCase())));
  if(!groupMatch)return false;
  return exerciseMatchesSub(e,selectedAnatomySub);
 });
 const box=host.closest('.mfit197-page,.workout-library-card')?.querySelector('.anatomy-browser');if(box)box.hidden=!!q;
 host.innerHTML=list.map(e=>'<button type="button" class="ex-row" onclick="mfitCatalogExercise('+all.indexOf(e)+')">'+mfitThumb(e.name)+'<span><b>'+esc(e.name)+'</b><small>'+esc(e.muscle)+' · '+esc(e.equipment)+(e.custom?' · Eigene Übung':'')+'</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg></button>').join('')||'<p class="muted">Keine passenden Übungen gefunden. Wähle eine andere Muskelgruppe oder ändere die Suche.</p>';
 window.mfitTidy?.lists();
};

function loadExerciseToTracker(name,muscle,sets,reps){const set=(id,v)=>{const el=$(id);if(el)el.value=v;};set('workoutExercise',name);set('workoutMuscle',window.mfitUI.mapMuscle(muscle));set('workoutSets',sets||3);set('workoutReps',reps||10);set('workoutWeight',0);const status=$('workoutStatus');if(status)status.textContent='Übung übernommen: '+name+'. Gewicht passend zu deiner Technik eintragen.';$('workoutTrackerCard')?.scrollIntoView({behavior:'smooth',block:'start'});}
window.mfitLoadCatalogExercise=function(i){const e=allLibraryExercises()[i];if(e)loadExerciseToTracker(e.name,e.muscle,e.sets||3,e.reps||10);};
/* one exercise: 3D, how it is done, and what to do with it */
window.mfitCatalogExercise=function(i){const e=allLibraryExercises()[i];if(e)window.mfitOpen3D(e.name,e.muscle,[['Im Workout tracken',()=>window.mfitLoadCatalogExercise(i)],['Zum Wochenplan hinzufügen',()=>window.mfitAddCatalogToPlan(i)]]);};
window.mfitAddCatalogToPlan=function(i){const e=allLibraryExercises()[i],plan=window.mfitCurrentTrainingPlan;if(!e)return;if(!plan?.plan?.some(d=>!d.rest)){mfitSay('Erstelle zuerst deinen 7-Tage-Plan. Danach kannst du die Übung direkt hinzufügen.');return;}const day=plan.plan.find(d=>!d.rest);day.exercises.push({name:e.name,muscle:e.muscle,equipment:e.equipment,sets:e.sets||3,reps:String(e.reps||10),rest:'90 Sek.',secondary:e.secondary||[],custom:!!e.custom});render(plan);try{localStorage.setItem(storeKey,JSON.stringify(plan));}catch(err){}mfitSay('Die Übung steht jetzt in deinem Wochenplan.');};
function readCustomExercises(){try{return JSON.parse(localStorage.getItem('mfit_custom_exercises_v80')||'[]');}catch(e){return [];}}
function saveCustomExercises(items){try{localStorage.setItem('mfit_custom_exercises_v80',JSON.stringify(items));}catch(e){}}
window.mfitAddCustomExercise=function(){const name=$('mfitCustomExerciseName')?.value.trim(),muscle=$('mfitCustomExerciseMuscle')?.value||'Ganzkörper';if(!name){mfitSay('Bitte gib zuerst einen Übungsnamen ein.');return;}const item={name:name,muscle:muscle,equipment:$('mfitCustomExerciseEquipment')?.value||'Sonstiges',sets:Math.max(1,Number($('mfitCustomExerciseSets')?.value)||3),reps:Math.max(1,Number($('mfitCustomExerciseReps')?.value)||10),secondary:[],custom:true};const items=readCustomExercises();items.unshift(item);saveCustomExercises(items);if(window.mfitCurrentTrainingPlan?.plan?.some(d=>!d.rest)){const target=window.mfitCurrentTrainingPlan.plan.find(d=>!d.rest);target.exercises.push({name:item.name,muscle:item.muscle,equipment:item.equipment,sets:item.sets,reps:String(item.reps),rest:'90 Sek.',custom:true,kneeCare:item.kneeCare});render(window.mfitCurrentTrainingPlan);try{localStorage.setItem(storeKey,JSON.stringify(window.mfitCurrentTrainingPlan));}catch(e){}}$('mfitCustomExerciseName').value='';window.mfitRenderCustomExercises();window.mfitRenderExerciseLibrary();const msg=$('mfitCustomExerciseList');if(msg){const p=document.createElement('p');p.className='muted';p.textContent=window.mfitCurrentTrainingPlan?'Übung gespeichert und zum ersten Trainingstag hinzugefügt.':'Übung gespeichert. Erstelle einen Plan, um sie einem Trainingstag zuzuordnen.';msg.prepend(p);}};
window.mfitRenderCustomExercises=function(){const host=$('mfitCustomExerciseList');if(!host)return;const items=readCustomExercises();host.innerHTML=items.length?'<p class="muted">Deine eigenen Übungen findest du auch oben in der Übungsbibliothek.</p>':'';};
window.mfitLoadCustomExercise=function(i){const e=readCustomExercises()[i];if(e)loadExerciseToTracker(e.name,e.muscle,e.sets,e.reps);};

window.mfitAllExercises=allLibraryExercises;
window.generateWorkoutPlan=window.mfitBuildTrainingPlan;
window.mfitLoadPlanExercise=function(dayIndex,exerciseIndex){
 const d=window.mfitCurrentTrainingPlan?.plan?.[dayIndex],e=d?.exercises?.[exerciseIndex];if(!e)return;
 const set=(id,v)=>{const el=$(id);if(el)el.value=v;};
 set('workoutExercise',e.name);set('workoutMuscle',window.mfitUI.mapMuscle(e.muscle));
 set('workoutSets',e.sets);set('workoutReps',parseInt(e.reps,10)||10);set('workoutWeight',0);
 const status=$('workoutStatus');if(status)status.textContent='Übernommen: '+e.name+' · '+e.sets+' Sätze × '+e.reps+' Wiederholungen. Gewicht passend zur sauberen Technik wählen.';
 $('workoutExercise')?.scrollIntoView({behavior:'smooth',block:'center'});
};
window.mfitSavePlan=function(){const data=window.mfitCurrentTrainingPlan;if(!data)return;try{localStorage.setItem(storeKey,JSON.stringify(data));const status=$('mfitTrainingPlanOutput');if(status){const note=document.createElement('p');note.className='muted';note.textContent='✓ Dein Trainingsplan ist auf diesem Gerät gespeichert.';status.appendChild(note);}}catch(e){mfitSay('Der Plan konnte auf diesem Gerät nicht gespeichert werden.');}};
try{const saved=JSON.parse(localStorage.getItem(storeKey)||'null');if(saved&&Array.isArray(saved.plan)&&saved.plan.length===7){render(saved);}}catch(e){const out=$('mfitTrainingPlanOutput');if(out)out.innerHTML='<div class="workout-load-error"><b>Dein gespeicherter Plan konnte nicht geladen werden.</b><p>Deine übrigen App-Daten bleiben unberührt. Erstelle einfach eine neue Trainingswoche.</p></div>';}
renderAnatomyFilters();window.mfitRenderExerciseLibrary();window.mfitRenderCustomExercises();
})();
