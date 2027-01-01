/* MFit v210 — new app experience: Today, diary, quick add, training hub, progress charts, profile.
   Reads and writes the existing MFit data keys. New keys: mfit_active_plan_v210, mfit_endurance_v210. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const num=(n,d=0)=>Number(n||0).toLocaleString('de-AT',{maximumFractionDigits:d});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const key=d=>mfitDateKey(d),todayKey=()=>key(new Date());
const parse=k=>mfitParseDate(k);
const shift=(k,n)=>mfitAddDays(k,n);
const WATER_GOAL=2000;
const I={
 plus:'<path d="M12 5v14M5 12h14"/>',food:'<path d="M5 3v7a2 2 0 0 0 4 0V3M7 12v9M17 3c-2 2-3 5-3 8h3m0-8v18"/>',
 drop:'<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.500 10 12 3 12 3z"/>',dumb:'<path d="M6.500 7v10M3.500 9.500v5M17.500 7v10M20.500 9.500v5M6.500 12h11"/>',
 scale:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 9a5 5 0 0 1 7 0l-2.500 2.500"/>',moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',
 steps:'<path d="M8 3c2 0 3 2 3 4.500S10 12 8.500 12 5 10 5 7s1-4 3-4zM6 15h4c0 3-.5 5-2 5s-2-2-2-5zM16.500 6c2 0 3 1.500 3 4s-1.500 5-3 5-2.500-2-2.500-4.500S15 6 16.500 6zM14.500 18h4"/>',
 flame:'<path d="M12 3c1 4 5 5.500 5 10.500A5 5 0 0 1 7 14c0-2 1-3 1.500-4 .8 1 1.500 1.500 2 1.500C10 8.500 10.500 5.500 12 3z"/>',
 chat:'<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.500 3.500V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',left:'<path d="m14.500 6-6 6 6 6"/>',right:'<path d="m9.500 6 6 6-6 6"/>',
 check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',run:'<circle cx="15" cy="4.500" r="1.800"/><path d="m8 21 3-5-3-3 2.500-5 4 2 1 3 3 .5M10.500 8 7 9.500 6 13m6 0 3 3v5"/>',
 trash:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>',scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8v8M12 8v8M16 8v8"/>',
 gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',cloud:'<path d="M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 17.500 18z"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
};
const ico=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>';

/* ---------- toast & bottom sheet ---------- */
let toastTimer;
function toast(text,action){
 let t=$('m2Toast');if(!t){t=document.createElement('div');t.id='m2Toast';t.setAttribute('role','status');document.body.appendChild(t);}
 t.textContent=text;t.classList.toggle('act',!!action);if(action){const b=document.createElement('button');b.type='button';b.textContent=action.label;b.onclick=()=>{t.classList.remove('on');action.run();};t.appendChild(b);}t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),action?5500:Math.min(7000,Math.max(2600,text.length*60)));
}
let lastFocus=null;
function sheet(title,html,opts={}){
 closeSheet();lastFocus=document.activeElement;
 const w=document.createElement('div');w.id='m2Sheet';w.className='m2-sheet-wrap';
 w.innerHTML='<div class="m2-sheet'+(opts.tall?' tall':'')+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="m2-sheet-head"><b>'+esc(title)+'</b><button type="button" class="m2-icon" data-close aria-label="Schließen">'+ico('x')+'</button></div><div class="m2-sheet-body">'+html+'</div></div>';
 w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-close]'))closeSheet();});
 document.body.appendChild(w);document.body.classList.add('m2-lock');
 w.querySelector('[data-close]').focus({preventScroll:true});
 return w.querySelector('.m2-sheet-body');
}
function closeSheet(){const w=$('m2Sheet');if(w)w.remove();$('m2FoodSheet')?.classList.remove('on');if(!document.querySelector('.m2-session.on'))document.body.classList.remove('m2-lock');if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();});

/* ---------- data helpers ---------- */
let viewDate=todayKey();
const entriesOf=k=>data.filter(e=>(e.date||todayKey())===k);
const logsOf=k=>workoutLogs.filter(x=>x.date===k);
const enduranceLogs=()=>{const v=read('mfit_endurance_v210',[]);return Array.isArray(v)?v.filter(x=>x&&typeof x.date==='string'):[]};
const trainedOn=k=>logsOf(k).length>0||enduranceLogs().some(x=>x.date===k);
const waterOf=k=>k===todayKey()?water:Number(read('mfit_water_history',{})[k])||0;
const total=(rows,f)=>rows.reduce((s,e)=>s+(Number(e[f])||0),0);
const weekStart=k=>shift(k,-((parse(k).getDay()+6)%7));
const volume=rows=>rows.reduce((s,x)=>s+(Number(x.sets)||0)*(Number(x.reps)||0)*(Number(x.weight)||0),0);
const weekGoal=()=>clamp(Number(localStorage.getItem('mfit_weekly_training_goal_v192'))||3,1,7);
function streak(full){let n=0,k=todayKey(),hit=false,used='',wk0=weekStart(k);const ill=d=>!!window.mfitKeep?.sickDay(d),days=new Set([...data.map(e=>e.date||k),...workoutLogs.map(x=>x.date),...enduranceLogs().map(x=>x.date)]),on=d=>days.has(d);if(!on(k))k=shift(k,-1);/* joker: one missed day per week is bridged, never two in a row */
 while(n<999){if(on(k)){n++;k=shift(k,-1);continue;}if(ill(k)){k=shift(k,-1);continue;}const w=weekStart(k);if(!n&&k!==shift(todayKey(),-1)||w===used||!on(shift(k,-1)))break;used=w;if(w===wk0)hit=true;k=shift(k,-1);}return full?{n,week:hit}:n;}
function readiness(k){
 const r=recoveryLogs.find(x=>x.date===k);if(!r)return null;
 const s=Math.round(clamp(r.sleep/8,0,1)*40+clamp(r.energy/10,0,1)*35+clamp((10-r.soreness)/9,0,1)*25);
 return {score:s,label:s>=75?'Bereit für Belastung':s>=50?'Normal trainieren':'Heute locker angehen',r};
}

/* ---------- plans ---------- */
/* muscle groups of the log; the finer names of the exercise list belong to one of them */
const mapMuscle=m=>({'Beinrückseite':'Beine','Quadrizeps':'Beine','Adduktoren':'Beine','Schienbein':'Beine','Abduktoren':'Gesäß','Rumpf':'Bauch'}[m]||m||'Ganzkörper');
function parseDose(name,dose,muscle,hint){
 const m=String(dose).match(/^(\d+)\s*[×x]\s*([\d–-]+)/),sek=/Sek/.test(dose),min=!m&&/Min/.test(dose);
 const reps=m?m[2]:(String(dose).match(/[\d–-]+/)||['1'])[0];
 return {name,muscle:mapMuscle(muscle),sets:m?Number(m[1]):1,reps,unit:sek?'Sek.':min?'Min.':'Wdh.',dose,hint};
}
function activePlan(){
 const pref=localStorage.getItem('mfit_active_plan_v210');
 const own=read('mfit_workout_plan_v79',null),hasOwn=Array.isArray(own?.plan)&&own.plan.length===7;
 if(pref==='vier')return 'vier';
 if(!pref&&!hasOwn&&window.mfitTidy?.starter())return 'start';
 if((pref==='own'||!pref)&&hasOwn)return 'own';
 return window.mfitCalisthenicsDays?'cali':hasOwn?'own':null;
}
/* one day of the active plan by its number, no matter what is moved */
const planBase=i=>planFor(todayKey(),i);
function planFor(k,force){
 if(force===undefined&&window.mfitKeep?.sickDay(k))return {rest:true,title:'Ruhetag',focus:'Gute Besserung'};
 const fx=force===undefined?window.mfitFlex?.at(k):null;if(typeof fx==='string')return {rest:true,title:'Ruhetag',focus:fx};if(Number.isInteger(fx))force=fx;
 const which=activePlan(),mv=force??window.mfitKeep?.moved(k),i=Number.isInteger(mv)&&mv>=0?mv:(parse(k).getDay()+6)%7;if(mv===-1&&which)return {rest:true,title:'Ruhetag',focus:'Dein Training ist diese Woche verschoben.'};
 if(which==='start')return window.mfitTidy.day(i,force!==undefined);
 if(which==='vier'&&window.mfitPlan4)return window.mfitPlan4.day(i);
 if(which==='own'){const d=read('mfit_workout_plan_v79',null).plan[i];return d.rest?{rest:true,title:'Ruhetag',focus:d.note||'Erholung'}:{title:d.title,focus:d.method||'',ex:d.exercises.map(e=>({name:e.name,muscle:mapMuscle(e.muscle),sets:Number(e.sets)||3,reps:String(e.reps),unit:'Wdh.',dose:e.sets+' × '+e.reps}))};}
 if(which==='cali'){const d=window.mfitCalisthenicsDays[i];return d.rest?{rest:true,title:'Ruhetag',focus:'Spaziergang und lockere Bewegung sind optional.'}:{title:d.focus,focus:'Calisthenics & Core',optional:!!d.optional,ex:d.exercises.map(x=>parseDose(x[0],x[1],x[3],x[2]))};}
 return null;
}
const planMinutes=p=>Math.round((p.ex.reduce((s,e)=>s+e.sets,0)*2.2+6)/5)*5;

/* ---------- today ---------- */
function gauge(p){
 const r=88,c=2*Math.PI*r,arc=c*.7,f=clamp(p,0,1)*arc;
 return '<svg class="m2-gauge" viewBox="0 0 200 172" aria-hidden="true"><g transform="rotate(144 100 100)"><circle cx="100" cy="100" r="'+r+'" class="track" stroke-dasharray="'+arc+' '+c+'"/>'+(p>0?'<circle cx="100" cy="100" r="'+r+'" class="fill" stroke-dasharray="'+f+' '+c+'"/>':'')+'</g></svg>';
}
function ring(p){const r=30,c=2*Math.PI*r;return '<svg class="m2-ring" viewBox="0 0 72 72" aria-hidden="true"><g transform="rotate(-90 36 36)"><circle cx="36" cy="36" r="'+r+'" class="track"/>'+(p>0?'<circle cx="36" cy="36" r="'+r+'" class="fill" stroke-dasharray="'+clamp(p,0,1)*c+' '+c+'"/>':'')+'</g></svg>';}
function macros(rows){
 const mg=window.mfitLean?.macros()||{carbs:Math.round(goals.kcal*.5/4),fat:Math.round(goals.kcal*.25/9)},goalsM=[['protein','Protein',goals.protein,'mfit197TodayProtein'],['carbs','Kohlenhydrate',mg.carbs],['fat','Fett',mg.fat],['fiber','Ballaststoffe',window.mfitFiber?.goal()||30]];
 return '<div class="m2-macros">'+goalsM.map(([f,l,g,id])=>{const v=total(rows,f);return '<div class="m-'+f+'"'+(f==='fiber'?' data-fiber role="button" tabindex="0"':'')+'><small>'+l+'</small><b><span'+(id?' data-id="'+id+'"':'')+'>'+(f==='fiber'&&window.mfitFiber?.gaps(rows).length?'≥ ':'')+num(v)+'</span><i>/ '+num(g)+' g</i></b><span class="m2-bar"><span style="width:'+clamp(v/Math.max(1,g)*100,0,100)+'%"></span></span></div>'}).join('')+'</div>';
}
function weekStrip(sel){
 const start=weekStart(todayKey()),t=todayKey();
 return '<div class="m2-week" role="group" aria-label="Tag auswählen">'+Array.from({length:7},(_,i)=>{const k=shift(start,i),d=parse(k),f=k>t,tr=trainedOn(k),fo=entriesOf(k).length>0;
  return '<button type="button" data-day="'+k+'"'+(f?' disabled':'')+' aria-pressed="'+(k===sel)+'" class="'+(k===t?'today':'')+'" aria-label="'+d.toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'long'})+(tr?', trainiert':'')+(fo?', Essen erfasst':'')+'"><small>'+d.toLocaleDateString('de-AT',{weekday:'short'}).replace('.','')+'</small><b>'+d.getDate()+'</b><span class="dots"><i class="'+(tr?'t':'')+'"></i><i class="'+(fo?'f':'')+'"></i></span></button>'}).join('')+'</div>';
}
const MEALS=['Frühstück','Mittagessen','Abendessen','Snack'];
const heroOf=p=>{const ids=p.ex.map(e=>window.mfit3D?.find(e.name)).filter(x=>x&&!['mobility','walk','stand'].includes(x));const t=window.mfit3D?.find(p.title);return ids.includes(t)||t==='handstand'?t:ids[0]||'stand';};
function trainingCard(k){
 const s=window.mfitSession?.active();
 if(s)return '<section class="m2-train"><small>Training läuft</small><h2>'+esc(s.title)+'</h2><p>'+s.done+' von '+s.total+' Sätzen erledigt</p><button type="button" id="mfit197StartWorkout" data-act="resume">'+ico('play')+'Weiter trainieren</button></section>';
 const logs=logsOf(k);
 if(logs.length){const ex=new Set(logs.map(x=>x.exercise)).size,sets=total(logs,'sets'),v=volume(logs);
  return '<section class="m2-train done"><small>'+(k===todayKey()?'Heute trainiert':'Trainiert')+'</small><h2>'+esc([...new Set(logs.map(x=>x.muscle))].slice(0,3).join(', '))+'</h2><p>'+ex+' '+(ex===1?'Übung':'Übungen')+' · '+sets+' '+(sets===1?'Satz':'Sätze')+(v?' · '+num(v)+' kg bewegt':'')+'</p>'+(k===todayKey()?'<button type="button" class="secondary" id="mfit197StartWorkout" data-act="empty">'+ico('plus')+'Weitere Einheit</button>':'')+'</section>';}
 if(k!==todayKey())return '';
 if(window.mfitKeep?.sickNow())return window.mfitKeep.sickCard();
 const p=planFor(k);
 if(!p||p.rest)return '<section class="m2-train done"><small>Heutiges Training</small><h2>'+(p?'Ruhetag':'Noch kein Plan')+'</h2><p>'+esc(p?p.focus:'Starte ein freies Training oder lege einen Wochenplan an.')+'</p><button type="button" class="secondary" id="mfit197StartWorkout" data-act="empty">'+ico('play')+'Freies Training starten</button>'+(p&&window.mfitFlex?.foot(k,true)||'')+'</section>';
 return '<section class="m2-train hero"><div><small>Heutiges Training'+(p.optional?' (optional)':'')+'</small><h2>'+esc(p.title)+'</h2><p>'+p.ex.length+' Übungen · ca. '+(window.mfitTrain?.minutes(p.ex)||planMinutes(p))+' Min.</p></div><img src="'+mfitImg()+'hero/'+(heroOf(p))+'.webp?v=311" alt="" decoding="async" onerror="this.remove()"><button type="button" id="mfit197StartWorkout" data-act="plan">'+ico('play')+'Training starten</button>'+(window.mfitFlex?.foot(k)||'')+'</section>';
}
const blocks=m=>window.mfitHome?window.mfitHome.build(m):['coach','main','prog','sleep','friends','pet','boss','ny','meals','week','mission','habits','supps','fun'].map(x=>m[x]||'').join('');
function renderToday(){
 const el=$('mfit197TodayPanel');if(!el)return;
 const k=viewDate,isT=k===todayKey(),rows=entriesOf(k),kc=total(rows,'kcal'),left=goals.kcal-kc,w=waterOf(k),h=new Date().getHours(),rd=readiness(k),st=streak();
 const ws=weekStart(k),days=Array.from({length:7},(_,i)=>shift(ws,i)),done=days.filter(trainedOn).length,goal=weekGoal();
 const vol=volume(workoutLogs.filter(x=>x.date>=ws&&x.date<=shift(ws,6))),prev=volume(workoutLogs.filter(x=>x.date>=shift(ws,-7)&&x.date<ws));
 const wt=weightHistory.slice().sort((a,b)=>a.date.localeCompare(b.date)),wl=wt.at(-1),wp=wt.at(-2);
 const greet=h>=23||h<4?'Noch wach?':h<11?'Guten Morgen':h<18?(planFor(k)?.rest||trainedOn(k)?'Hallo':'Los geht’s'):'Guten Abend',tp=planFor(k),lastT=[...workoutLogs,...enduranceLogs()].reduce((m,x)=>x.date>m?x.date:m,'');
 const wg=isT&&window.mfitWinter?.greet(),wl0=isT&&h>=6&&h<22&&!trainedOn(k)&&window.mfitWinter?.line(k),ill=isT&&!!window.mfitKeep?.sickNow(),say=ill?'':wl0||(isT&&window.mfitWords?mfitWords.line({day:k,hour:h,match:window.mfitTrain?.match()?.n===0,done:trainedOn(k),goal:done>=goal,rest:!!tp?.rest,never:!lastT,gap:lastT?Math.round((parse(k)-parse(lastT))/864e5):0}):'');
 const tip=($('tip')?.textContent||'').trim()||'Plane heute eine Einheit, die zu deiner Energie und Erholung passt.';
 const B=window.mfitBasics,sh=isT&&!!B?.short();
 const html=(window.mfitWinter?.lights()||'')+'<div class="m2-hello"><div><small>'+parse(k).toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'long'})+'</small><h1>'+(isT?wg?wg[0]:greet:'Rückblick')+(isT?'<span class="fx-hi" aria-hidden="true">'+(wg?wg[1]:h>=20||h<5?'🌙':h<11?'☀️':trainedOn(k)?'💪':'👋')+'</span>':'')+'</h1>'+(say?'<p class="m2-say">'+esc(say)+'</p>':'')+'</div>'+'<div class="cal-h"><span class="ho-t">'+(isT&&window.mfitHome?.button()||'')+'<button type="button" class="m2-icon" data-cal="'+k+'" aria-label="Kalender öffnen"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/></svg></button></span>'+(st>1?'<button type="button" class="m2-streak" data-keep="joker" title="Tage in Folge erfasst">'+ico('flame')+'<b>'+st+'</b> Tage in Folge</button>':'')+'</div></div>'
 +installCard()+weekStrip(k)+(window.mfitCalendar?.todayCard(k)||'')+/* one hint at a time, the most important first */(isT&&(window.mfitKeep?.backCard()||window.mfitKeep?.shiftCard()||!ill&&B?.lightCard())||!sh&&window.mfitMore?.todayExtra(k,true)||!sh&&isT&&!window.mfitTidy?.starter()&&window.mfitPlan4?.hint()||'')+(isT&&B?.cycleCard()||'')
 +blocks({coach:!sh&&!ill&&isT&&window.mfitCoach?.card()||'',
 main:'<div class="m2-cols"><section class="m2-energy"><div class="m2-gaugewrap">'+gauge(kc/goals.kcal)+'<div><b>'+num(Math.abs(left))+'</b><small>'+(left>=0?'kcal übrig':'kcal über dem Ziel')+'</small></div></div><div class="m2-energy-row"><span><b id="mfit197TodayKcal">'+num(kc)+'</b> gegessen</span><span><b>'+num(goals.kcal)+'</b> Tagesziel</span></div>'+(isT&&window.mfitLean?.badge()||'')+macros(rows).replace('data-id="','id="')+(isT?'<button type="button" class="secondary m2-block" data-act="ideas">Was passt noch?</button>':'')+'</section>'
 +'<div class="m2-side">'+trainingCard(k)+(window.mfitKeep?.tenButton(k)||'')+(window.mfitKeep?.row(k)||'')
 +'<div class="m2-duo"><button type="button" class="m2-tile" data-act="checkin"'+(isT?'':' disabled')+'><small>Bereitschaft</small>'+(rd?'<span class="m2-ringwrap">'+ring(rd.score/100)+'<b>'+rd.score+'</b></span><span class="m2-tile-note">'+rd.label+'</span>':'<span class="m2-ringwrap">'+ring(0)+'<b>–</b></span><span class="m2-tile-note">'+(isT?'Kurz einchecken':'Kein Check-in')+'</span>')+'</button>'
 +'<div class="m2-tile m2-water" style="--fill:'+clamp(w/WATER_GOAL*100,0,100)+'%"><small>Wasser</small><b class="m2-big" id="mfit197TodayWater">'+num(w/1000,2)+' l</b><span class="m2-tile-note">von '+num(WATER_GOAL/1000,1)+' l</span>'+(isT?'<button type="button" data-act="water" aria-label="250 ml Wasser hinzufügen">'+ico('plus')+'250 ml</button>':'')+'</div></div></div></div>',
 prog:isT&&(window.mfitTrainer?.asks()||'')+(window.mfitGames?.programCard()||'')||'',sleep:isT&&window.mfitHome?.sleepCard()||'',friends:!sh&&isT&&window.mfitCircle?.row()||'',pet:!sh&&isT&&window.mfitPet?.row()||'',boss:!sh&&isT&&window.mfitPlay?.row()||'',ny:!sh&&isT&&window.mfitStart30?.card(k)||'',
 meals:'<section class="m2-block-card"><div class="m2-rowhead"><h2>Mahlzeiten</h2><button type="button" class="m2-link" data-act="diary">Tagebuch</button></div>'+MEALS.map(m=>{const r=rows.filter(e=>e.meal===m);return '<div class="m2-meal"><i class="fx-e" aria-hidden="true">'+mfitSym({'Frühstück':'🥣','Mittagessen':'🍝','Abendessen':'🥗','Snack':'🍎'}[m]||'🍽️')+'</i><span><b>'+m+'</b><small>'+(r.length?esc(r.map(e=>e.name).join(', ')):'Noch nichts erfasst')+'</small></span>'+(r.length?'<em>'+num(total(r,'kcal'))+' kcal</em>':'')+'<button type="button" class="m2-icon" data-meal="'+m+'" aria-label="'+m+' hinzufügen">'+ico('plus')+'</button></div>'+(window.mfitRecipes?.todayMeal(k,m)||'')}).join('')+'</section>',
 week:sh?'':'<section class="m2-block-card"><div class="m2-rowhead"><h2>'+(ws===weekStart(todayKey())?'Diese Woche':'Woche')+'</h2><span>'+done+' von '+goal+' Einheiten</span></div><div class="m2-seg" aria-hidden="true">'+Array.from({length:Math.max(goal,done)},(_,i)=>'<i class="'+(i<done?'on':'')+'"></i>').join('')+'</div><div class="m2-stats"><div><b>'+num(vol)+' kg</b><small>bewegt'+(prev?' · Vorwoche '+num(prev)+' kg':'')+'</small></div><button type="button" data-act="weight"><b>'+(wl?num(wl.weight,1)+' kg':'Eintragen')+'</b><small>Gewicht'+(wl&&wp?' · '+(wl.weight-wp.weight>0?'+':'')+num(wl.weight-wp.weight,1)+' kg':'')+'</small></button><button type="button" data-act="steps"><b>'+num(stepCount)+'</b><small>Schritte heute</small></button></div></section>',
 mission:!sh&&isT&&window.mfitMission?.card()||'',habits:!sh&&window.mfitMore?.habitsCard(k)||'',supps:!sh&&window.mfitSupps?.card(k)||'',fun:!sh&&isT&&window.mfitFun?.surpriseCard()||''})
 +(isT&&B?.more()||'')+(isT&&!sh&&window.mfitHome?.link||'')+'<p class="m2-tip" id="mfit197Tip">'+esc(tip)+'</p>'+(window.mfitWinter?.scene()||'');
 /* nothing changed: leave the page alone */if(el._h===html&&el.childElementCount)return;el._h=html;el.innerHTML=html;
}
function setDay(k){if(k>todayKey())return;viewDate=k;selectedDate=k;window.render();}

/* ---------- diary ---------- */
function renderDiary(){
 const el=$('m2Diary');if(!el)return;
 const k=viewDate,rows=entriesOf(k),kc=total(rows,'kcal'),t=todayKey(),label=k===t?'Heute':k===shift(t,-1)?'Gestern':parse(k).toLocaleDateString('de-AT',{weekday:'short',day:'numeric',month:'short'});
 const extra=rows.filter(e=>!MEALS.includes(e.meal));
 el.innerHTML='<div class="m2-datenav"><button type="button" class="m2-icon" data-shift="-1" aria-label="Vorheriger Tag">'+ico('left')+'</button><h1>'+label+'</h1><button type="button" class="m2-icon" data-shift="1" aria-label="Nächster Tag"'+(k===t?' disabled':'')+'>'+ico('right')+'</button></div>'
 +'<section class="m2-energy flat"><div class="m2-sum"><span><b>'+num(kc)+'</b><small>gegessen</small></span><span><b>'+num(Math.abs(goals.kcal-kc))+'</b><small>'+(kc<=goals.kcal?'übrig':'über dem Ziel')+'</small></span><span><b>'+num(goals.kcal)+'</b><small>Ziel in kcal</small></span></div>'+(window.mfitLean?.badge()||'')+'<span class="m2-bar big"><span style="width:'+clamp(kc/goals.kcal*100,0,100)+'%"></span></span>'+macros(rows).replace(/ data-id="[^"]*"/g,'')+'</section>'
 +'<div class="m2-addrow"><button type="button" data-meal="">'+ico('plus')+'Lebensmittel</button><button type="button" class="secondary" data-act="scan">'+ico('scan')+'Barcode</button></div><div class="kf-two"><button type="button" class="secondary f-idea" data-act="ideas">Was passt noch?</button><button type="button" class="secondary f-idea" data-plate="day">Teller-Baukasten</button><button type="button" class="secondary" data-kf>Kühlschrank</button><button type="button" class="secondary" data-act="photos">Foto-Tagebuch</button>'+(viewDate===todayKey()?'<button type="button" class="secondary nu-b" data-missing>Was fehlt mir?</button>':'')+'</div>'+(window.mfitDiet?.link()||'')+(window.mfitLean?.row()||'')
 +[...MEALS,...(extra.length?['Getränke & Weiteres']:[])].map(m=>{const r=MEALS.includes(m)?rows.filter(e=>e.meal===m):extra;return '<section class="m2-block-card m2-mealcard"><div class="m2-rowhead"><h2>'+esc(m)+'</h2><span>'+(r.length?num(total(r,'kcal'))+' kcal':'')+'</span>'+(MEALS.includes(m)?'<button type="button" class="m2-icon" data-meal="'+m+'" aria-label="'+m+' hinzufügen">'+ico('plus')+'</button>':'')+'</div>'+r.map(e=>{const i=data.indexOf(e);return '<div class="m2-entry"><button type="button" class="f-main" data-edit="'+i+'" aria-label="'+esc(e.name)+' ändern"><b>'+esc(e.name)+'</b><small>'+(e.brand?esc(e.brand)+' · ':'')+num(e.amount,1)+' '+esc(e.unit)+' · '+num(e.protein,1)+' g Protein</small></button><em>'+num(e.kcal)+'</em><button type="button" class="m2-icon ghost" data-del="'+i+'" aria-label="'+esc(e.name)+' löschen">'+ico('trash')+'</button></div>'}).join('')+(MEALS.includes(m)?(!r.length&&window.mfitFood?.yesterday(m,k).length?'<button type="button" class="m2-link f-extra" data-copy="'+m+'">Wie am Vortag eintragen</button>':r.length>1?'<button type="button" class="m2-link f-extra" data-savemeal="'+m+'">Als Mahlzeit speichern</button>':''):'')+(window.mfitPhotos?.row(k,m)||'')+'</section>'}).join('')+(window.mfitSupps?.card(k,true)||'');
}
function setupFood(){
 const form=$('m2FoodForm');if(!form||$('m2FoodSheet'))return;
 const w=document.createElement('div');w.id='m2FoodSheet';w.className='m2-sheet-wrap';
 w.innerHTML='<div class="m2-sheet tall" role="dialog" aria-modal="true" aria-label="Lebensmittel erfassen"><div class="m2-sheet-head"><b>Lebensmittel erfassen</b><button type="button" class="m2-icon" data-close aria-label="Schließen">'+ico('x')+'</button></div><div class="m2-sheet-body"></div></div>';
 w.querySelector('.m2-sheet-body').appendChild(form);
 w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-close]'))closeSheet();});
 document.body.appendChild(w);
 const orig=window.addFood;
 window.addFood=function(){const n=data.length;selectedDate=viewDate;const back=main==='today'?['today','']:['nutrition','diary'];orig();if(data.length>n){const e=data.at(-1);['kcal','protein','carbs','fat','fiber','sugar','addedSugar','drink'].forEach(id=>{if($(id))$(id).value=0});$('amount').value='';closeSheet();window.mfit194Navigate(...back);toast(e.name+' gespeichert');}};
 // Vorlagen und Favoriten füllen das Formular: dann direkt öffnen.
 document.addEventListener('click',e=>{const before=$('foodName').value;if(e.target.closest('#m2FoodSheet'))return;setTimeout(()=>{if($('foodName').value&&$('foodName').value!==before&&!w.classList.contains('on'))openManual();},60);},true);
}
function openManual(meal){
 const w=$('m2FoodSheet');if(!w)return;closeSheet();
 $('meal').value=meal||$('meal').value||'Snack';if(!meal&&meal!==undefined){const h=new Date().getHours();$('meal').value=h<10?'Frühstück':h<15?'Mittagessen':h<17?'Snack':h<22?'Abendessen':'Snack';}
 lastFocus=document.activeElement;w.classList.add('on');document.body.classList.add('m2-lock');$('foodName').focus({preventScroll:true});
}

const openFood=meal=>window.mfitFood?window.mfitFood.open(meal):openManual(meal);

/* ---------- small input sheets ---------- */
function checkinSheet(){
 const r=recoveryLogs.find(x=>x.date===todayKey())||{sleep:8,energy:7,soreness:3};
 const b=sheet('Wie geht es dir heute?','<label class="m2-slider"><span>Schlaf <b></b></span><input type="range" min="3" max="12" step="0.5" value="'+clamp(r.sleep,3,12)+'" data-k="sleep"></label><label class="m2-slider"><span>Energie <b></b></span><input type="range" min="1" max="10" value="'+r.energy+'" data-k="energy"></label><label class="m2-slider"><span>Muskelkater <b></b></span><input type="range" min="1" max="10" value="'+r.soreness+'" data-k="soreness"></label><button type="button" class="m2-block" data-save>Check-in speichern</button><p class="m2-fine">So entsteht der Wert: Schlaf zählt 40 %, Energie 35 % und wenig Muskelkater 25 %. Er ist eine grobe Orientierung, keine medizinische Bewertung.</p>');
 const show=()=>b.querySelectorAll('[data-k]').forEach(i=>i.closest('label').querySelector('b').textContent=i.dataset.k==='sleep'?num(i.value,1)+' Std.':i.value+' / 10');show();b.addEventListener('input',show);
 b.querySelector('[data-save]').onclick=()=>{const v=q=>Number(b.querySelector('[data-k="'+q+'"]').value),entry={date:todayKey(),sleep:v('sleep'),soreness:v('soreness'),energy:v('energy')},i=recoveryLogs.findIndex(x=>x.date===entry.date);if(i>=0)recoveryLogs[i]=entry;else recoveryLogs.push(entry);if(!write('mfit_recovery_logs',recoveryLogs.slice(-MFIT_KEEP)))return;renderRecovery();closeSheet();refresh();toast('Check-in gespeichert');};
}
/* the goals that belong to a weight: from the running Lean Bulk or cut, else from the profile */
function goalsAt(w,p){
 if(!(p.age>=14&&p.height>=120&&w>=30))return null;const l=window.mfitLeanGoals?.(w);if(l)return l;
 const r=calcTargets(+p.age,p.sex||'male',+p.height,w,+p.activity||1.375,p.goal||'maintain',+p.sessions||0,+p.gym||0);return {kcal:Math.max(1200,r.kcal),protein:r.protein};
}
/* a new weight goes into the profile, and goals that MFit worked out follow it. A goal that does not match the old weight was set by hand and stays. */
function followWeight(v,before){
 const p=read('mfit_profile',null);if(!p||typeof p!=='object'||Array.isArray(p)||!(v>=30))return null;
 const was={goals:{...goals},weight:p.weight},now=goalsAt(v,p),old=[+p.weight,...before].filter(w=>w>=30).map(w=>goalsAt(w,p)).filter(Boolean),next={...goals};
 const show=(g,w)=>{goals={...g};const q=read('mfit_profile',null)||p;q.weight=w;write('mfit_goals',goals);write('mfit_profile',q);[['goalKcal',goals.kcal],['goalProtein',goals.protein],['weight',w??'']].forEach(([id,x])=>{if($(id))$(id).value=x;});window.render();};
 if(now)['kcal','protein'].forEach(k=>{if(old.some(o=>o[k]===goals[k]))next[k]=now[k];});
 show(next,v);const changed=next.kcal!==was.goals.kcal||next.protein!==was.goals.protein,own=!!now&&!changed&&!old.some(o=>o.kcal===was.goals.kcal||o.protein===was.goals.protein);
 return {text:changed?'Gewicht gespeichert. Dein neues Tagesziel: '+num(goals.kcal)+' kcal und '+num(goals.protein)+' g Protein.':own?'Gewicht gespeichert. Deine eigenen Tagesziele bleiben.':'',keep:changed?()=>{show(was.goals,v);toast('Deine bisherigen Tagesziele bleiben.');}:null,undo:()=>show(was.goals,was.weight)};
}
const weightSaved=u=>toast(u.info?.text||'Gewicht gespeichert',u.info?.keep?{label:'Altes behalten',run:u.info.keep}:undefined);
/* all changes of the weight history: one value per day, sorted. Only a change of the newest value touches profile and goals. */
function changeWeight(day,v){
 const before=[weightHistory.at(-1)?.weight,weightHistory.filter(x=>x.date<=(read('mfit_lean_v288',null)?.at||'')).at(-1)?.weight].map(Number),newest=weightHistory.at(-1)?.date||'',old=weightHistory.filter(x=>x.date===day);
 const put=rows=>{const next=[...weightHistory.filter(x=>x.date!==day),...rows].sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-MFIT_KEEP);if(!write('mfit_weight_history',next))return false;weightHistory.splice(0,weightHistory.length,...next);renderWeightHistory();refresh();return true;};
 const none=()=>{};none.info=null;if(!put(v===null?[]:[{date:day,weight:v}])){none.failed=true;return none;}
 const last=weightHistory.at(-1),info=last&&day>=newest?followWeight(+last.weight,before):null,undo=()=>{if(put(old))info?.undo();};undo.info=info;return undo;
}
/* saves a weight, for today or another day, gives back an undo */
const setWeight=(v,day)=>changeWeight(day||todayKey(),v);
const weightDay=(k,o)=>parse(k).toLocaleDateString('de-AT',o||{weekday:'short',day:'numeric',month:'short',year:'numeric'});
function weightSheet(day){
 const old=typeof day==='string'?weightHistory.findLast(x=>x.date===day):null,last=old||weightHistory.at(-1),t=todayKey();
 const b=sheet(old?'Gewicht ändern':'Gewicht eintragen',(old?'<p>'+weightDay(day)+'</p>':'')+'<label for="m2Weight">Gewicht in kg</label><input id="m2Weight" class="m2-bignum" type="number" inputmode="decimal" step="0.1" min="25" max="300" value="'+(last?last.weight:'')+'">'+(old?'':'<label for="m2WDate">Datum</label><input id="m2WDate" type="date" max="'+t+'" value="'+t+'">')+'<button type="button" class="m2-block" data-save>Speichern</button>'+(old?'<button type="button" class="secondary m2-block" data-wdel>Eintrag löschen</button>':'<p class="m2-fine">Schwankungen von Tag zu Tag sind normal. Aussagekräftig ist der Verlauf über Wochen.</p>'));
 b.querySelector('[data-save]').onclick=()=>{const v=Number(String($('m2Weight').value).replace(',','.')),k=old?day:$('m2WDate').value;if(!(v>=25&&v<=300))return toast('Bitte ein Gewicht zwischen 25 und 300 kg eintragen.');if(!/^20\d\d-\d\d-\d\d$/.test(k)||k>todayKey())return toast('Bitte das Datum prüfen.');const u=setWeight(v,k);if(u.failed)return;closeSheet();if(old)weightList();weightSaved(u);};
 const del=b.querySelector('[data-wdel]');if(del)del.onclick=()=>{const u=changeWeight(day,null);if(u.failed)return;closeSheet();if(weightHistory.length)weightList();toast(u.info?.keep?'Gewicht gelöscht. Dein Tagesziel passt sich an.':'Gewicht gelöscht',{label:'Rückgängig',run:()=>{u();if($('m2WList'))weightList();}});};
}
/* every weight, newest first; a tap changes or deletes it */
function weightList(n=60){
 const l=[...new Map(weightHistory.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x.date)&&+x.weight>0).map(x=>[x.date,x])).values()].sort((a,b)=>b.date.localeCompare(a.date));if(!l.length)return weightSheet();
 const b=sheet('Alle Gewichte','<p class="m2-fine">Tippe auf einen Eintrag, um ihn zu ändern oder zu löschen.</p><div id="m2WList">'+l.slice(0,n).map(x=>'<button type="button" class="f-main m2-wrow" data-wday="'+x.date+'"><span>'+weightDay(x.date)+'</span><b>'+num(x.weight,1)+' kg</b></button>').join('')+'</div>'+(l.length>n?'<button type="button" class="secondary m2-block" data-wmore>Mehr anzeigen</button>':''));
 b.querySelectorAll('[data-wday]').forEach(q=>q.onclick=()=>weightSheet(q.dataset.wday));const m=b.querySelector('[data-wmore]');if(m)m.onclick=()=>{weightList(n+120);const q=document.querySelectorAll('#m2WList [data-wday]')[n];q?.scrollIntoView({block:'center'});q?.focus({preventScroll:true});};
}
function stepsSheet(){
 const b=sheet('Schritte heute','<label for="m2Steps">Schritte insgesamt</label><input id="m2Steps" class="m2-bignum" type="number" inputmode="numeric" min="0" max="100000" value="'+(stepCount||'')+'"><button type="button" class="m2-block" data-save>Speichern</button>'+(window.mfitKeep?.stepsExtra()||'')+'<p class="m2-fine">Eine Web-App darf nicht auf Apple Health oder Google Fit zugreifen. Lies den Wert dort ab und trag ihn hier ein.</p>');
 b.querySelector('[data-save]').onclick=()=>{const v=Math.round(Number($('m2Steps').value));if(!(v>=0&&v<=100000))return toast('Bitte eine gültige Schrittzahl eintragen.');stepCount=v;persistSteps();closeSheet();refresh();toast('Schritte gespeichert');};
}
const SPORTS=['Laufen','Radfahren','Fußball','Schwimmen','Gehen','Rudern','Anderes'];
function enduranceSheet(){
 const b=sheet('Ausdauer eintragen','<label for="m2Sport">Sportart</label><select id="m2Sport">'+SPORTS.map(s=>'<option>'+s+'</option>').join('')+'</select><div class="grid m2-keep2"><div><label for="m2Min">Dauer (Min.)</label><input id="m2Min" type="number" inputmode="numeric" min="1" max="1440"></div><div><label for="m2Km">Distanz (km)</label><input id="m2Km" type="number" inputmode="decimal" min="0" step="0.1" placeholder="optional"></div></div><label for="m2EDate">Datum</label><input id="m2EDate" type="date" max="'+todayKey()+'" value="'+todayKey()+'"><button type="button" class="m2-block" data-save>Speichern</button><button type="button" class="m2-link" data-pulse>Puls-Bereiche ausrechnen</button>');
 b.querySelector('[data-save]').onclick=()=>{const min=Number($('m2Min').value),km=Number($('m2Km').value)||0,date=$('m2EDate').value;if(!(min>=1&&min<=1440)||!date||date>todayKey())return toast('Bitte Dauer und Datum prüfen.');const l=enduranceLogs();l.push({id:Date.now(),date,sport:$('m2Sport').value,min,km});if(write('mfit_endurance_v210',l)){closeSheet();refresh();toast('Einheit gespeichert');}};
}
function quickSheet(){
 const items=[['food','Essen','food'],['scan','Barcode','scan'],['water','250 ml Wasser','drop'],['train','Training','dumb'],['endurance','Ausdauer','run'],['weight','Gewicht','scale'],['checkin','Check-in','moon'],['steps','Schritte','steps'],['coach','Coach fragen','chat']];
 sheet('Schnell eintragen','<div class="m2-quick">'+items.map(([a,l,i])=>'<button type="button" data-act="'+a+'">'+ico(i)+'<span>'+l+'</span></button>').join('')+'</div>');
}

/* ---------- training hub ---------- */
const TEMPLATES={Push:[['Bankdrücken','Brust'],['Schulterdrücken','Schultern'],['Seitheben','Schultern'],['Trizepsdrücken am Kabel','Trizeps']],Pull:[['Latzug zur Brust','Rücken'],['Sitzendes Kabelrudern','Rücken'],['Bizepscurls','Bizeps']],Beine:[['Kniebeuge','Beine'],['Rumänisches Kreuzheben','Beine'],['Beinpresse','Beine'],['Wadenheben','Waden']],Ganzkörper:[['Kniebeuge','Beine'],['Bankdrücken','Brust'],['Rudern','Rücken'],['Plank','Bauch','Sek.','30']]};
const tpl=n=>TEMPLATES[n].map(([name,muscle,unit='Wdh.',reps='10'])=>({name,muscle,sets:3,reps,unit}));
function sessions(){
 const m=new Map();workoutLogs.forEach(x=>{const id=x.sessionId||x.date;if(!m.has(id))m.set(id,{id,date:x.date,title:x.sessionTitle,min:x.minutes,rows:[]});m.get(id).rows.push(x);});
 return [...m.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.id).localeCompare(String(a.id)));
}
function renderTraining(){
 const page=$('mfit197-training-workout');if(!page)return;
 let el=$('m2Training');if(!el){el=document.createElement('div');el.id='m2Training';page.prepend(el);}
 const t=todayKey(),p=planFor(t),s=window.mfitSession?.active();
 const hero=s?trainingCard(t).replace('id="mfit197StartWorkout"',''):p&&!p.rest?'<section class="m2-train"><small>Heute im Plan</small><h2>'+esc(p.title)+'</h2>'+(p.stretch?'<p class="p4-pre">Davor '+window.mfitCircuit.stretchMin(p.stretch)+' Min. dehnen</p>':'')+'<ol class="m2-exlist">'+p.ex.map(e=>'<li>'+mfitFigure(e.name,e.muscle,'xs')+'<span>'+esc(e.name)+'</span><em>'+esc(e.dose.replace(/ je .*/,''))+'</em></li>').join('')+'</ol><button type="button" data-act="plan">'+ico('play')+'Training starten</button>'+(window.mfitFlex?.foot(t)||'')+'</section>':'<section class="m2-train done"><small>Heute im Plan</small><h2>'+(p?'Ruhetag':'Noch kein Plan')+'</h2><p>'+esc(p?p.focus:'Unter „Plan“ legst du deine Woche an.')+'</p>'+(p&&window.mfitFlex?.foot(t,true)||'')+'</section>';
 el.innerHTML='<h1 class="m2-pagetitle">Training</h1>'+(window.mfitTrainer?.asks()||'')+(s?'':window.mfitTrainer?.train()||'')+hero+(s?'':'<button type="button" class="secondary m2-block" data-act="empty">'+ico('plus')+'Freies Training starten</button>')+(s?'':window.mfitPlateau?.hint()||'')+(s?'':'<div class="m2-chips t-jump" role="group" aria-label="Zum Abschnitt springen">'+[['Meine Vorlagen','Vorlagen'],['Aufwärmen und Dehnen','Dehnen'],['Zirkel und Intervalle','Zirkel'],['Fußball','Fußball'],['Skills','Skills'],['Letzte Einheiten','Verlauf']].map(x=>'<button type="button" data-jump="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>')
 
 +'<div class="m2-rowhead out"><h2>Meine Vorlagen</h2><button type="button" class="m2-link" data-act="newtpl">Neue Vorlage</button></div>'+((window.mfitTrain?.templates()||[]).map(t=>'<section class="m2-sessionrow"><button type="button" class="f-main" data-own="'+esc(t.id)+'"><b>'+esc(t.name)+'</b><small>'+t.ex.length+' '+(t.ex.length===1?'Übung':'Übungen')+' · ca. '+window.mfitTrain.minutes(t.ex)+' Min.</small></button><button type="button" class="secondary" data-owned="'+esc(t.id)+'">Bearbeiten</button></section>').join('')||'<p class="m2-empty">Bau dir dein eigenes Training oder speichere nach einer Einheit deine Übungen als Vorlage.</p>')+'<div class="m2-rowhead out"><h2>Fertige Vorlagen</h2></div><div class="m2-tpls">'+Object.keys(TEMPLATES).map(n=>'<button type="button" data-tpl="'+n+'"><b>'+n+'</b><small>'+TEMPLATES[n].length+' Übungen</small></button>').join('')+'</div>'
 +(s?'':window.mfitBody?.card()||'')+(s?'':window.mfitCircuit?.card()||'')+(s?'':window.mfitFootball?.card()||'')+(window.mfitSkills?.card()||'')+(s?'':window.mfitGames?.card()||'')+(s?'':window.mfitFun?.gamesCard()||'')+'<div class="m2-rowhead out"><h2>Letzte Einheiten</h2><button type="button" class="m2-link" data-cal="">Kalender</button></div>'+(sessions().slice(0,4).map((x,i)=>{const ex=[...new Set(x.rows.map(r=>r.exercise))],v=volume(x.rows);return '<section class="m2-sessionrow"><span><small>'+parse(x.date).toLocaleDateString('de-AT',{weekday:'short',day:'numeric',month:'short'})+(x.min?' · '+x.min+' Min.':'')+'</small><b>'+esc(x.title||ex.slice(0,2).join(', ')+(ex.length>2?' +'+(ex.length-2):''))+'</b><small>'+total(x.rows,'sets')+' Sätze'+(v?' · '+num(v)+' kg':'')+'</small></span><button type="button" class="secondary" data-repeat="'+i+'">Wiederholen</button></section>'}).join('')||'<p class="m2-empty">Deine abgeschlossenen Trainings erscheinen hier. Du kannst sie dann mit einem Tipp wiederholen.</p>')
 +(window.mfitImport?.row()||'')+'<div class="m2-rowhead out"><h2>Weitere Eingaben</h2></div>';window.mfitTidy?.training(el);
}
function setupPlan(){
 const page=$('mfit197-training-plan'),cal=$('mfitCalisthenicsPlan');if(!page)return;
 let sw=$('m2PlanSwitch');if(!sw){sw=document.createElement('div');sw.id='m2PlanSwitch';page.prepend(sw);sw.addEventListener('click',e=>{const b=e.target.closest('[data-plan]');if(!b)return;if(b.dataset.plan==='own'&&!read('mfit_workout_plan_v79',null)?.plan){localStorage.setItem('mfit_active_plan_v210','own');setupPlan();toast('Erstelle unten zuerst deinen Wochenplan.');return;}localStorage.setItem('mfit_active_plan_v210',b.dataset.plan);refresh();setupPlan();toast('Plan für „Heute“ gewechselt');});}
 if(cal&&cal.parentElement!==page){cal.hidden=false;sw.after(cal);cal.dataset.today='';const btn=cal.querySelector('[data-day="'+['mon','tue','wed','thu','fri','sat','sun'][(new Date().getDay()+6)%7]+'"]');btn?.click();}
 const a=localStorage.getItem('mfit_active_plan_v210')||activePlan();
 sw.innerHTML='<h1 class="m2-pagetitle">Plan</h1><div class="m2-segctl" role="group" aria-label="Aktiver Plan"><button type="button" data-plan="vier" aria-pressed="'+(a==='vier')+'">4-Tage-Plan</button><button type="button" data-plan="cali" aria-pressed="'+(a==='cali')+'">Calisthenics</button><button type="button" data-plan="own" aria-pressed="'+(a==='own')+'">Eigener</button></div>'+(a==='start'?window.mfitTidy.planCard():'');
 if(cal)cal.hidden=a!=='cali';
 let v4=$('m2Plan4');if(!v4){v4=document.createElement('div');v4.id='m2Plan4';sw.after(v4);}v4.hidden=a!=='vier';if(a==='vier')window.mfitPlan4?.render(v4);else v4.innerHTML='';
 window.mfitFlex?.paint();window.mfitBasics?.paintLight?.();window.mfitKnow?.plan(page);page.querySelectorAll('.mfit197-section').forEach(s=>s.classList.toggle('m2-off',a!=='own'&&!/Kalender/.test(s.querySelector('h3')?.textContent||'')));
}

/* ---------- progress ---------- */
let chartEx='';
function lineChart(pts,unit,minPad=2){
 const W=340,H=180,L=34,R=12,T=16,B=26,vs=pts.map(p=>p.v),lo=Math.min(...vs),hi=Math.max(...vs),pad=Math.max((hi-lo)*.2,minPad),mn=Math.max(0,lo-pad),mx=hi+pad;
 const x=i=>pts.length===1?(L+W-R)/2:L+i*(W-L-R)/(pts.length-1),y=v=>T+(mx-v)/(mx-mn)*(H-T-B),d=k=>parse(k).toLocaleDateString('de-AT',{day:'numeric',month:'numeric'});
 return '<svg class="m2-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Verlauf von '+num(pts[0].v,1)+' auf '+num(pts.at(-1).v,1)+' '+unit+'">'+[0,.5,1].map(f=>{const v=mn+(mx-mn)*f;return '<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="'+(L-7)+'" y="'+(y(v)+4)+'" text-anchor="end">'+num(v,minPad<1?1:0)+'</text>'}).join('')+(pts.length>1?'<defs><linearGradient id="arG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".34"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs><path class="ar" fill="url(#arG)" d="M'+x(0)+','+(H-B)+' '+pts.map((p,i)=>'L'+x(i).toFixed(1)+','+y(p.v).toFixed(1)).join(' ')+' L'+x(pts.length-1)+','+(H-B)+'Z"/>':'')+'<polyline points="'+pts.map((p,i)=>x(i)+','+y(p.v)).join(' ')+'"/>'+pts.map((p,i)=>'<circle cx="'+x(i)+'" cy="'+y(p.v)+'" r="'+(i===pts.length-1?5:3)+'"/>').join('')+'<text x="'+(pts.length===1?x(0):L)+'" y="'+(H-6)+'"'+(pts.length===1?' text-anchor="middle"':'')+'>'+d(pts[0].date)+'</text>'+(pts.length>1?'<text x="'+(W-R)+'" y="'+(H-6)+'" text-anchor="end">'+d(pts.at(-1).date)+'</text>':'')+'</svg>';
}
function series(name){
 const rows=workoutLogs.filter(x=>x.exercise===name&&/^\d{4}-/.test(x.date)),weighted=rows.some(x=>Number(x.weight)>0),m={};
 rows.forEach(x=>{const w=Number(x.weight)||0,r=Number(x.reps)||0,v=weighted?(w>0?(r<=12?w*(r>1?1+r/30:1):w):0):r;if(v>0)m[x.date]=Math.max(m[x.date]||0,v);});
 return {weighted,unit:weighted?'kg':(rows.at(-1)?.unit||'Wdh.'),pts:Object.keys(m).sort().map(date=>({date,v:Math.round(m[date]*10)/10})).slice(-20)};
}
function mount(pageId,id){const page=$(pageId);if(!page)return null;let el=$(id);if(!el){el=document.createElement('div');el.id=id;page.prepend(el);}return el;}
/* how many sessions the endurance page shows, grows with the button */
let endShown=20;
function renderProgress(){
 let el=mount('mfit197-progress-strength','m2Strength');
 if(el){
  const count={};workoutLogs.forEach(x=>{if(x.exercise)count[x.exercise]=(count[x.exercise]||0)+1});const names=Object.keys(count).sort((a,b)=>count[b]-count[a]).slice(0,12);
  if(!names.includes(chartEx))chartEx=names[0]||'';
  const s=chartEx?series(chartEx):null,p=s?.pts||[],diff=p.length>1?p.at(-1).v-p[0].v:0;
  const t=todayKey(),start=shift(weekStart(t),-77);
  el.innerHTML='<h1 class="m2-pagetitle">Kraft</h1>'+(names.length?'<div class="m2-chips" role="group" aria-label="Übung auswählen">'+names.map(n=>'<button type="button" data-ex="'+esc(n)+'" aria-pressed="'+(n===chartEx)+'">'+esc(n)+'</button>').join('')+'</div><section class="m2-block-card">'+(p.length?'<div class="m2-charthead"><div><small>'+(s.weighted?'Geschätztes Maximum (1RM)':'Bester Satz')+'</small><b>'+num(p.at(-1).v,1)+' '+esc(s.unit)+'</b></div>'+(p.length>1?'<span class="'+(diff>=0?'up':'')+'">'+(diff>=0?'+':'')+num(diff,1)+' '+esc(s.unit)+' seit '+parse(p[0].date).toLocaleDateString('de-AT',{day:'numeric',month:'short'})+'</span>':'')+'</div>'+lineChart(p,s.unit)+(s.weighted?'<p class="m2-fine">Berechnet aus Gewicht und Wiederholungen. Das ist eine Schätzung, kein Maximaltest.</p>':''):'<p class="m2-empty">Für diese Übung fehlen noch Werte.</p>')+'</section>':'<p class="m2-empty">Nach deinem ersten Training siehst du hier, wie deine Kraft pro Übung wächst.</p>')
  +(window.mfitPlateau?.card()||'')+(workoutLogs.length<40?window.mfitImport?.row()||'':'')
  +'<section class="m2-block-card"><div class="m2-rowhead"><h2>12 Wochen Aktivität</h2><span>'+new Set([...workoutLogs,...enduranceLogs()].filter(x=>x.date>=start&&x.date<=t).map(x=>x.date)).size+' Trainingstage</span></div><div class="m2-heat" aria-hidden="true">'+Array.from({length:84},(_,i)=>{const k=shift(start,i),n=total(logsOf(k),'sets')+enduranceLogs().filter(x=>x.date===k).reduce((a,x)=>a+x.min/5,0);return '<i class="'+(k>t?'f':n>15?'l3':n>7?'l2':n?'l1':'')+(k===t?' now':'')+'"></i>'}).join('')+'</div><div class="m2-heatlegend"><span>weniger</span><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><span>mehr</span></div></section>';
 }
 el=mount('mfit197-progress-recovery','m2Ready');if(el){const t=$('mfit197-progress-recovery').querySelector(':scope > .m2-pagetitle');if(t&&t.nextElementSibling!==el)t.after(el);el.innerHTML=window.mfitFun?.recoveryCard()||'';}
 el=mount('mfit197-progress-endurance','m2Endurance');
 if(el){
  const l=enduranceLogs().slice().sort((a,b)=>b.date.localeCompare(a.date)),ws=weekStart(todayKey()),w=l.filter(x=>x.date>=ws);
  el.innerHTML='<h1 class="m2-pagetitle">Ausdauer</h1><section class="m2-block-card"><div class="m2-sum"><span><b>'+num(total(w,'min'))+'</b><small>Min. diese Woche</small></span><span><b>'+num(total(w,'km'),1)+'</b><small>km diese Woche</small></span><span><b>'+w.length+'</b><small>'+(w.length===1?'Einheit':'Einheiten')+'</small></span></div></section><button type="button" class="m2-block" data-act="endurance">'+ico('plus')+'Einheit eintragen</button>'+(window.mfitPulse?.row()||'')
  +(l.length?'<section class="m2-block-card">'+l.slice(0,endShown).map(x=>'<div class="m2-entry"><span><b>'+esc(x.sport)+'</b><small>'+parse(x.date).toLocaleDateString('de-AT',{weekday:'short',day:'numeric',month:'short',...(x.date.slice(0,4)===todayKey().slice(0,4)?{}:{year:'numeric'})})+(x.km?' · '+num(x.km,1)+' km'+(['Laufen','Gehen'].includes(x.sport)?' · '+Math.floor(x.min/x.km)+':'+String(Math.floor(x.min/x.km*60%60)).padStart(2,'0')+' /km':''):'')+'</small></span><em>'+num(x.min)+' Min.</em><button type="button" class="m2-icon ghost" data-delend="'+esc(x.id)+'" aria-label="Einheit löschen">'+ico('trash')+'</button></div>').join('')+(l.length>endShown?'<button type="button" class="secondary m2-block" data-emore>Mehr anzeigen</button>':'')+'</section>':'<p class="m2-empty">Trag Läufe, Radtouren oder Fußballtraining ein. Sie zählen auch für dein Wochenziel.</p>');
 }
}

/* ---------- collapsible sections on long pages ---------- */
const OPEN_FIRST={'mfit197-progress-strength':0,'mfit197-progress-endurance':0,'mfit197-training-workout':0,'mfit197-training-tools':0,'mfit197-training-exercises':9,'mfit197-training-plan':1};
function accordions(){
 const titles={'mfit197-progress-body':'Körper','mfit197-progress-recovery':'Erholung','mfit197-progress-friends':'Freunde','mfit197-progress-goals':'Ziele','mfit197-progress-reports':'Berichte','mfit197-training-exercises':'Übungen','mfit197-training-tools':'Werkzeuge'};
 Object.entries(titles).forEach(([p,t])=>{const n=$(p);if(n&&!n.querySelector(':scope > .m2-pagetitle')){const h=document.createElement('h1');h.className='m2-pagetitle';h.textContent=t;n.prepend(h);}});
 {const t=$('mfit197-training-tools');if(t&&window.mfitPulse&&!t.querySelector('[data-pulse]'))t.insertAdjacentHTML('beforeend',window.mfitPulse.row());}
 document.querySelectorAll('.mfit197-page').forEach(page=>page.querySelectorAll(':scope > .mfit197-section').forEach((s,i)=>{
  if(s.dataset.m2)return;const h=s.querySelector(':scope > h3');if(!h)return;s.dataset.m2='1';
  const body=document.createElement('div');body.className='m2-secbody';while(h.nextSibling)body.appendChild(h.nextSibling);s.appendChild(body);
  // Doppelte Überschrift direkt darunter entfernen
  const dup=body.querySelector('h2,h3');if(dup&&[...body.children].slice(0,2).some(c=>c.contains(dup)))dup.remove();
  body.querySelectorAll('span,i').forEach(x=>{if(/^[✦◈↗]$/.test(x.textContent.trim())&&!x.closest('button'))x.remove();});
  const b=document.createElement('button');b.type='button';b.className='m2-sechead';b.dataset.actionRole='toggle';b.textContent=h.textContent.trim();b.setAttribute('aria-expanded','true');h.textContent='';h.appendChild(b);
  const set=o=>{b.setAttribute('aria-expanded',String(o));body.hidden=!o;};b.onclick=()=>set(body.hidden);
  set(i<(OPEN_FIRST[page.id]??1));
 }));
}
function openSection(el){const s=el?.closest('.mfit197-section');const b=s?.querySelector(':scope > h3 > .m2-sechead');if(b?.getAttribute('aria-expanded')==='false')b.click();}

/* ---------- profile ---------- */
function renderProfile(){
 const root=$('profile');if(!root)return;
 let el=$('m2Profile');if(!el){el=document.createElement('div');el.id='m2Profile';el.dataset.m2Profile='details';root.prepend(el);}
 const p=read('mfit_profile',null)||{},g=weightHistory.at(-1)?.weight||p.weight;
 el.innerHTML='<h1 class="m2-pagetitle">Profil</h1><section class="m2-block-card"><div class="m2-sum"><span><b>'+new Set(workoutLogs.map(x=>x.sessionId||x.date)).size+'</b><small>Trainings</small></span><span><b>'+streak()+'</b><small>Tage in Folge</small></span><span><b>'+(g?num(g,1):'–')+'</b><small>kg Gewicht</small></span></div></section>';
}

/* ---------- navigation shell ---------- */
let main='today';
function shell(){
 const nav=document.querySelector('.mfit194-nav');
 if(nav&&!$('m2Plus')){const b=document.createElement('button');b.type='button';b.id='m2Plus';b.setAttribute('aria-label','Schnell eintragen');b.innerHTML=ico('plus');b.addEventListener('click',e=>{e.stopPropagation();quickSheet();});nav.insertBefore(b,nav.children[2]);}
 const act=document.querySelector('.mfit-header-actions');
 if(act&&!$('m2CoachBtn')){const b=document.createElement('button');b.type='button';b.id='m2CoachBtn';b.className='mfit-header-profile';b.setAttribute('aria-label','Coach öffnen');b.innerHTML=ico('chat');b.onclick=()=>$('mfitFreeCoachFab')?.click();act.prepend(b);
  const s=act.querySelector('.header-settings');if(s){s.innerHTML=ico('gear');s.removeAttribute('aria-controls');s.removeAttribute('aria-expanded');s.setAttribute('aria-label','Einstellungen öffnen');s.title='Einstellungen';s.onclick=()=>window.mfit194Navigate('profile','settings');}}
}
/* only main scrolls: jumping to a card must never push the header out of the picture */
document.addEventListener('scroll',e=>{if(e.target===document.body&&document.body.scrollTop)document.body.scrollTop=0;},true);
window.mfitAfterNavigate=(m,s)=>{main=m;document.body.dataset.main=m;document.body.dataset.sub=s||'';closeSheet();{const c=$('mfitFreeCoachClose');if(c?.closest('.open'))c.click();}const sc=document.querySelector('main');if(sc){sc.scrollTop=0;sc.classList.remove('m2-enter');void sc.offsetWidth;sc.classList.add('m2-enter');}document.querySelector('.mfit194-subnav button.active')?.scrollIntoView({block:'nearest',inline:'center'});if(m==='training'&&s==='plan')setupPlan();refresh();};

/* ---------- app shell ---------- */
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let installEvt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;});
['gesturestart','gesturechange'].forEach(k=>document.addEventListener(k,e=>e.preventDefault(),{passive:false}));
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,a[href^="http"]'))e.preventDefault();});
document.addEventListener('dragstart',e=>e.preventDefault());
function installSheet(){
 const b=sheet('Als App installieren',(ios?'<p>So verschwindet die Browserleiste und MFit öffnet sich im Vollbild:</p><ol class="m2-steps"><li>Öffne MFit in Safari.</li><li>Tippe unten auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).</li><li>Wähle „Zum Home-Bildschirm“ und dann „Hinzufügen“.</li><li>Öffne MFit ab jetzt über das neue Symbol.</li></ol>':'<p>So verschwindet die Browserleiste und MFit öffnet sich im Vollbild.</p>'+(installEvt?'<button type="button" class="m2-block" data-go>Jetzt installieren</button>':'<ol class="m2-steps"><li>Öffne das Browser-Menü.</li><li>Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.</li></ol>'))+(ios?'<p class="m2-fine"><b>Wichtig:</b> Am iPhone hat die installierte App einen eigenen Speicher. Lade vorher ein Backup herunter und stelle es in der App unter Einstellungen, Datenschutz &amp; Daten wieder her.</p><button type="button" class="secondary m2-block" data-bk>Backup herunterladen</button>':''));
 b.querySelector('[data-go]')?.addEventListener('click',()=>{installEvt.prompt();installEvt=null;closeSheet();});b.querySelector('[data-bk]')?.addEventListener('click',()=>window.downloadMfitBackup?.());
}
const installCard=()=>standalone||localStorage.getItem('mfit_install_hint_v220')?'':'<section class="m2-install"><span><b>MFit als App nutzen</b><small>Vollbild, ohne Browserleiste</small></span><button type="button" data-act="install">Installieren</button><button type="button" class="m2-icon ghost" data-act="noinstall" aria-label="Hinweis ausblenden">'+ico('x')+'</button></section>';
// Android-Zurücktaste schließt zuerst offene Fenster statt die App
if(/android/i.test(navigator.userAgent)){history.pushState({m:1},'');window.addEventListener('popstate',()=>{if(mfitAskDone){history.pushState({m:1},'');mfitAskDone(false);return;}const food=$('m2FoodSheet')?.classList.contains('on'),ses=document.querySelector('.m2-session.on');if($('m2Sheet')||food)closeSheet();else if(ses)ses.querySelector('[data-a=min]')?.click();else if(main!=='today')window.mfit194Navigate('today','');else return;history.pushState({m:1},'');});}

const acts={
 install:installSheet,noinstall:()=>{localStorage.setItem('mfit_install_hint_v220','1');renderToday()},
 water:()=>{addWater(250);closeSheet();toast('250 ml Wasser eingetragen')},checkin:checkinSheet,weight:()=>weightSheet(),weights:()=>weightList(),steps:stepsSheet,endurance:enduranceSheet,
 newtpl:()=>window.mfitTrain.saveTemplate('',[]),ideas:()=>window.mfitFood.ideas(),photos:()=>window.mfitPhotos.gallery(),diary:()=>window.mfit194Navigate('nutrition','diary'),food:()=>openFood(''),scan:()=>window.mfitScan.start(''),
 train:()=>{closeSheet();window.mfit194Navigate('training','workout')},coach:()=>{closeSheet();$('mfitFreeCoachFab')?.click()},
 plan:()=>{const p=planFor(todayKey());window.mfitTrain.prestart(p.title,p.ex,{stretch:p.stretch})},empty:()=>window.mfitSession.start('Freies Training',[]),resume:()=>window.mfitSession.open()
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!b.closest('.m2-today,#m2Diary,#m2Sheet,#m2Training,#m2Strength,#m2Endurance'))return;const d=b.dataset;
 if(d.act)acts[d.act]?.();
 else if(d.jump)[...document.querySelectorAll('#m2Training .m2-rowhead h2')].find(h=>h.textContent===d.jump||h.textContent===window.mfitTr?.(d.jump))?.parentElement.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
 else if(d.day)setDay(d.day);
 else if(d.shift)setDay(shift(viewDate,Number(d.shift)));
 else if('meal' in d)openFood(d.meal);
 else if('del' in d){const i=Number(d.del),x=data[i];if(!x)return;window.mfitFood.removeAt(i);}
 else if(d.edit)window.mfitFood.editAt(Number(d.edit));
 else if(d.copy)window.mfitFood.copyYesterday(d.copy,viewDate);
 else if(d.savemeal)window.mfitFood.saveMeal(d.savemeal,viewDate);
 else if(d.delend){const l=enduranceLogs(),gone=l.filter(x=>String(x.id)===d.delend);if(!write('mfit_endurance_v210',l.filter(x=>String(x.id)!==d.delend)))return;refresh();toast('Einheit gelöscht',{label:'Rückgängig',run:()=>{if(write('mfit_endurance_v210',[...enduranceLogs(),...gone]))refresh();}});}
 else if('emore' in d){const n=endShown;endShown+=40;refresh();requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('#m2Endurance [data-delend]')[n]?.focus({preventScroll:true})));}
 else if(d.tpl)window.mfitTrain.prestart(d.tpl,tpl(d.tpl));
 else if(d.own||d.owned){const t=window.mfitTrain.templates().find(x=>String(x.id)===(d.own||d.owned));if(t)d.own?window.mfitTrain.prestart(t.name,t.ex):window.mfitTrain.saveTemplate(t.name,t.ex,t.id);}
 else if(d.repeat){const s=sessions()[d.repeat],m=new Map();s.rows.forEach(x=>{const o=m.get(x.exercise)||{name:x.exercise,muscle:x.muscle,sets:0,reps:String(x.reps),unit:x.unit||'Wdh.'};o.sets+=Number(x.sets)||1;m.set(x.exercise,o);});window.mfitTrain.prestart(s.title||'Training',[...m.values()]);}
 else if(d.ex){chartEx=d.ex;renderProgress();}
});
function setupAccount(){
 const f=$('mfitCloudForm');if(!f||f.dataset.on)return;f.dataset.on='1';let mode='in';
 const paint=()=>{f.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));$('mfitCloudSubmit').textContent=mode==='in'?'Anmelden':'Konto erstellen';$('mfitCloudPassword').autocomplete=mode==='in'?'current-password':'new-password';$('mfitCloudReset').hidden=mode!=='in';document.querySelector('.mfit-health-consent').hidden=mode==='in'&&$('mfitCloudSignedIn').hidden;$('mfitCloudStatus').textContent='';};
 f.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;paint();});
 $('mfitCloudEye').onclick=()=>{const p=$('mfitCloudPassword'),s=p.type==='password';p.type=s?'text':'password';$('mfitCloudEye').textContent=s?'Verbergen':'Anzeigen';};
 f.addEventListener('submit',e=>{e.preventDefault();document.activeElement?.blur();(mode==='in'?window.mfitCloudSignIn:window.mfitCloudSignUp)();});
 new MutationObserver(()=>{document.querySelector('.mfit-health-consent').hidden=mode==='in'&&$('mfitCloudSignedIn').hidden;}).observe($('mfitCloudSignedIn'),{attributes:true,attributeFilter:['hidden']});paint();
}
let queued=false;
let drawn=false;
function refresh(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(lastDay!==todayKey()){newDay();return;}mfitRollWaterDay();/* only the open page, everything once at the start */
 const m=drawn?main:'all',on=x=>m==='all'||m===x;drawn=!!window.mfitSearch;renderToday();if(on('nutrition')){renderDiary();window.mfitRecipes?.planCard();}if(on('training'))renderTraining();if(on('progress')){renderProgress();window.mfitMore?.render();window.mfitDuel?.page();}window.mfitTidy?.fold();if(on('profile'))renderProfile();accordions();});}
window.mfitRenderToday=renderToday;
/* bar colour around the app follows the design */
const barColor=()=>{const c=getComputedStyle(document.documentElement).getPropertyValue('--surface').trim(),m=document.querySelector('meta[name=theme-color]');if(c&&m&&m.content!==c)m.content=c;};new MutationObserver(barColor).observe(document.documentElement,{attributes:true,attributeFilter:['data-mfit-theme','data-winter','data-season']});barColor();
/* the older form for the weight does the same */
window.saveWeightLog=function(){const v=Number($('weightLogInput').value);if(!(v>=25&&v<=300))return toast('Bitte ein Gewicht zwischen 25 und 300 kg eintragen.');$('weightLogInput').value='';weightSaved(setWeight(v));};
window.mfitUI={weekStart,weekGoal,streak,readiness,setWeight,weightSaved,lineChart,planFor,planBase,setDay,act:n=>acts[n]?.(),parseDose,openManual,sheet,closeSheet,toast,ico,esc,num,mapMuscle,refresh,todayKey};
['render','renderFitness','saveRecovery','saveWeightLog','saveFitnessProfile'].forEach(n=>{const o=window[n];if(typeof o==='function')window[n]=function(){const r=o.apply(this,arguments);if(selectedDate!==viewDate&&selectedDate<=todayKey())viewDate=selectedDate;refresh();return r;};});
// Alte Sprungziele öffnen den passenden (eingeklappten) Bereich.
['mfitLoadCatalogExercise','mfitLoadPlanExercise','mfitLoadCustomExercise','useWorkoutTemplate'].forEach(n=>{const o=window[n];if(typeof o==='function')window[n]=function(){window.mfit194Navigate('training','workout');openSection($('workoutExercise'));return o.apply(this,arguments);};});
document.addEventListener('click',e=>{if(e.target.closest('#mfitCalisthenicsPlan [data-track]'))setTimeout(()=>{window.mfit194Navigate('training','workout');openSection($('workoutExercise'));$('workoutExercise')?.scrollIntoView({block:'center'});},150);});
/* a new day while the app is open: move on before anything is saved, but stay on an older day somebody chose. The tap comes first, the timer moves the screen. */
let lastDay=todayKey();function newDay(back){const t=todayKey(),was=lastDay;if(t===was)return;lastDay=t;mfitRollWaterDay();mfitRollSteps();if(back||viewDate===was||viewDate>t)viewDate=selectedDate=t;window.render();}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)newDay(true);});document.addEventListener('click',()=>newDay(),true);setInterval(()=>{if(!document.hidden)newDay();},20000);
function tidyDiary(){
 $('todayList')?.closest('.card')?.setAttribute('hidden','');
 document.querySelectorAll('#mfit194NutritionDetails .card:not([data-m2])').forEach(c=>{c.dataset.m2='1';const saved=read('mfit_collapsed_sections_v2',{});if(!(c.dataset.mfitCollapseKey in saved)&&!c.classList.contains('mfit-card-collapsed'))c.querySelector('.mfit-card-collapse-toggle')?.click();});
 document.querySelectorAll('main .card').forEach(c=>{const b=c.querySelector(':scope>.mfit-card-collapse-body');if(b&&!b.textContent.trim()&&!b.querySelector('input,button,svg,img'))c.hidden=true;});
}
function start(){shell();setTimeout(()=>{document.getElementById('m2Splash')?.classList.add('off');setTimeout(()=>document.getElementById('m2Splash')?.remove(),350);},/* the logo needs a second in all, not a second on top */Math.max(60,1000-performance.now()));setupFood();refresh();setupAccount();setTimeout(()=>{shell();setupPlan();tidyDiary();refresh();},700);setTimeout(()=>{accordions();tidyDiary();refresh();},2400);const go=new URLSearchParams(location.search).get('go');if(go)setTimeout(()=>acts[go==='food'?'food':'train']?.(),800);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
/* say once when a new version is active */
(()=>{/* a full phone must not stop the rest of the app here */try{const v=document.querySelector('meta[name=mfit-version]')?.content,o=localStorage.getItem('mfit_seen_version');if(!v||o===v)return;localStorage.setItem('mfit_seen_version',v);if(localStorage.getItem('mfit_setup_done'))if(!localStorage.getItem('mfit_news_from_v263'))localStorage.setItem('mfit_news_from_v263',String(Number(o)||262));}catch(e){}})();
if(typeof dictionaries!=='undefined'){Object.assign(dictionaries.en,{'kcal übrig':'kcal left','kcal über dem Ziel':'kcal over goal','gegessen':'eaten','Tagesziel':'Daily goal','übrig':'left','über dem Ziel':'over goal','Ziel in kcal':'goal in kcal','Tage in Folge':'day streak','Heutiges Training':'Today\'s workout','Heute trainiert':'Trained today','Training läuft':'Workout in progress','Training starten':'Start workout','Weiter trainieren':'Continue workout','Weitere Einheit':'Another session','Freies Training starten':'Start empty workout','Freies Training':'Empty workout','Ruhetag':'Rest day','Noch kein Plan':'No plan yet','Bereitschaft':'Readiness','Kurz einchecken':'Quick check-in','Bereit für Belastung':'Ready to push','Normal trainieren':'Train as usual','Heute locker angehen':'Take it easy today','Diese Woche':'This week','Einheiten':'sessions','Vorwoche':'last week','bewegt':'lifted','Schritte heute':'Steps today','Mahlzeiten':'Meals','Noch nichts erfasst':'Nothing logged yet','Heute im Plan':'Today\'s plan','Vorlagen':'Templates','Letzte Einheiten':'Recent sessions','Weitere Eingaben':'More ways to log','Wiederholen':'Repeat','Schnell eintragen':'Quick add','Training nachtragen':'Log past workout','Einfache Satz-Eingabe':'Simple set entry','Eigener Wochenplan':'My weekly plan','Geschätztes Maximum (1RM)':'Estimated max (1RM)','12 Wochen Aktivität':'12 weeks of activity','Trainingstage':'training days','Einheit eintragen':'Log session','Übung hinzufügen':'Add exercise','Satz hinzufügen':'Add set','Letzten entfernen':'Remove last','Zuletzt':'Previous','Beenden':'Finish','Training verwerfen':'Discard workout','Training speichern':'Save workout','Training abschließen':'Finish workout','Neue Bestleistung':'New personal best','Ausführung':'How to','Lebensmittel erfassen':'Log food','Nährwerte für deine Menge':'Nutrition for your portion','Wie geht es dir heute?':'How are you today?','Check-in speichern':'Save check-in','Gewicht eintragen':'Log weight','Ausdauer eintragen':'Log cardio','Coach fragen':'Ask coach','Gestern':'Yesterday'});Object.assign(dictionaries.ru,{'kcal übrig':'ккал осталось','kcal über dem Ziel':'ккал сверх цели','gegessen':'съедено','Tagesziel':'Цель на день','übrig':'осталось','über dem Ziel':'сверх цели','Ziel in kcal':'цель, ккал','Tage in Folge':'дней подряд','Heutiges Training':'Тренировка сегодня','Heute trainiert':'Сегодня тренировка была','Training läuft':'Тренировка идёт','Training starten':'Начать тренировку','Weiter trainieren':'Продолжить','Weitere Einheit':'Ещё одна тренировка','Freies Training starten':'Свободная тренировка','Freies Training':'Свободная тренировка','Ruhetag':'День отдыха','Noch kein Plan':'Плана пока нет','Bereitschaft':'Готовность','Kurz einchecken':'Быстрая отметка','Bereit für Belastung':'Готов к нагрузке','Normal trainieren':'Обычная тренировка','Heute locker angehen':'Сегодня полегче','Diese Woche':'Эта неделя','Einheiten':'тренировок','Vorwoche':'прошлая неделя','bewegt':'поднято','Schritte heute':'Шаги сегодня','Mahlzeiten':'Приёмы пищи','Noch nichts erfasst':'Пока ничего нет','Heute im Plan':'План на сегодня','Vorlagen':'Шаблоны','Letzte Einheiten':'Последние тренировки','Weitere Eingaben':'Другие способы записи','Wiederholen':'Повторить','Schnell eintragen':'Быстрая запись','Training nachtragen':'Добавить прошедшую тренировку','Einfache Satz-Eingabe':'Простой ввод подходов','Eigener Wochenplan':'Мой недельный план','Geschätztes Maximum (1RM)':'Расчётный максимум (1ПМ)','12 Wochen Aktivität':'Активность за 12 недель','Trainingstage':'дней тренировок','Einheit eintragen':'Добавить тренировку','Übung hinzufügen':'Добавить упражнение','Satz hinzufügen':'Добавить подход','Letzten entfernen':'Удалить последний','Zuletzt':'Прошлый раз','Beenden':'Завершить','Training verwerfen':'Отменить тренировку','Training speichern':'Сохранить тренировку','Training abschließen':'Завершить тренировку','Neue Bestleistung':'Новый рекорд','Ausführung':'Техника','Lebensmittel erfassen':'Добавить продукт','Nährwerte für deine Menge':'Пищевая ценность порции','Wie geht es dir heute?':'Как ты сегодня?','Check-in speichern':'Сохранить отметку','Gewicht eintragen':'Записать вес','Ausdauer eintragen':'Записать кардио','Coach fragen':'Спросить тренера','Gestern':'Вчера'});}
})();
