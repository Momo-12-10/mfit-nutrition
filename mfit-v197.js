/* MFit v197 — dedicated navigation pages and genuinely consolidated views. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const pageDefs={
 training:{
  workout:{title:'Workout',ids:['mfitLiveWorkout','workoutTrackerCard'],selectors:[]},
  plan:{title:'Trainingsplan',ids:['mfitTrainingPlanControls']},
  exercises:{title:'Übungen',ids:['mfitExerciseLibrary']},
  tools:{title:'Werkzeuge',ids:['mfitIntervalTimer','mfitWarmup','mfit181Mobility','mfitPlateCalc']}
 },
 progress:{
  friends:{title:'Freunde',ids:[]},
  strength:{title:'Kraft',ids:['workoutHistoryCard','mfitPRCenter','mfitTrainingAnalytics','mfitMuscleBalance','mfitTrainingCommand','mfitWorkload','mfit181Share']},
  endurance:{title:'Ausdauer',ids:['mfit181Gpx']},
  body:{title:'Körper',ids:['mfitBodyAnalytics','mfitBodyTrend','weightHistory','bodyMeasurements']},
  recovery:{title:'Erholung',ids:['recoverySleep','mfit165Sleep','mfit165Goals','mfitRecoveryTrend']},
  goals:{title:'Ziele',ids:['mfitChallenges','mfit191Challenge','mfitAchievementCenter']},
  reports:{title:'Berichte',ids:['mfitProgressDashboard','mfitProWeek','mfitNutritionAnalytics','mfit165Weekly','mfit165NutritionWeek','mfitMonthlyReport','mfit191CoachReport']}
 }
};
const pageNodes={};
function sourceNode(id){
 const el=$(id);if(!el||el.closest('.mfit197-page'))return null;
 return el.matches('.card,.mfit193-merged-section')?el:el.closest('.mfit193-merged-section,.card')||el;
}
function headingOf(node){
 const h=node.querySelector(':scope > h2,:scope > .row h2,:scope h2');
 return h?.textContent?.trim()||node.getAttribute('aria-label')||'Details';
}
function moveIntoPage(node,page,wantedId){
 if(!node||node===page||page.contains(node))return false;
 const fixedTitles={mfitTrainingAnalytics:'Trainingsanalyse',mfitMuscleBalance:'Muskelbalance',mfitTrainingCommand:'Trainingssteuerung',mfitWorkload:'Wochenbelastung',mfit181Gpx:'GPX-Datei importieren',mfit181Share:'Fortschritt teilen',mfitBodyAnalytics:'Körperanalyse',mfitBodyTrend:'Gewichtstrend',recoverySleep:'Check-in',mfit165Sleep:'Schlafprotokoll',mfit165Goals:'Schlafziel',mfitRecoveryTrend:'Erholungstrend',mfitChallenges:'Wochenziele',mfit191Challenge:'4-Wochen-Challenge',mfitAchievementCenter:'Meilensteine',mfitProWeek:'7-Tage-Report',mfitNutritionAnalytics:'Ernährungsanalyse',mfit165Weekly:'Wochenbericht',mfit165NutritionWeek:'Ernährungswoche',mfit191CoachReport:'Coach-Bericht',mfitIntervalTimer:'Intervalltimer',mfitWarmup:'Warm-up',mfit181Mobility:'Mobility-Timer',mfitPlateCalc:'Scheibenrechner',mfitTrainingPlanControls:'Eigenen Wochenplan erstellen',workoutHistoryCard:'Trainingshistorie',mfitLiveWorkout:'Einfache Satz-Eingabe',workoutTrackerCard:'Training nachtragen',mfitExerciseLibrary:'Übungsbibliothek',mfitPRCenter:'Kraftverlauf & Bestleistungen',weightHistory:'Körpergewicht',bodyMeasurements:'Körpermaße',mfitRecoveryPro:'Erholung & Belastung',mfitProgressDashboard:'Fortschrittsübersicht',mfitMonthlyReport:'Monatsbericht'};const title=fixedTitles[node.id]||fixedTitles[wantedId]||(node.dataset.mfit193Group||'')||headingOf(node),section=document.createElement('section');
 section.className='mfit197-section';if(node.id)section.id=node.id;
 const h=document.createElement('h3');h.textContent=title;section.appendChild(h);
 const mergedToggle=node.querySelector(':scope > .mfit193-merged-toggle');if(mergedToggle)mergedToggle.remove();
 const mergedContent=node.querySelector(':scope > .mfit193-merged-content');if(mergedContent){mergedContent.hidden=false;while(mergedContent.firstChild)node.insertBefore(mergedContent.firstChild,mergedContent);mergedContent.remove();}
 const children=[...node.childNodes];
 children.forEach(child=>{
  if(child.nodeType===1&&child.matches('h2'))return;
  if(child.nodeType===1&&child.matches('.row')&&child.querySelector('h2')){
   child.querySelector('h2').remove();
   if(!child.textContent.trim()&&!child.querySelector('button,span'))return;
  }
  section.appendChild(child);
 });
 node.remove();
 section.querySelectorAll('.mfit-card-collapse-head,.mfit-card-collapse-body').forEach(el=>{
  if(el.classList.contains('mfit-card-collapse-head'))el.remove();
  else{while(el.firstChild)el.parentNode.insertBefore(el.firstChild,el);el.remove();}
 });
 section.querySelectorAll('.card,.mfit193-merged-section,.mfit-card-collapsed').forEach(el=>{
  el.classList.remove('card','mfit193-merged-section','mfit-card-collapsed');
  el.removeAttribute('data-mfit-collapsed');
 });
 page.appendChild(section);return true;
}
function buildPage(main,id,def){
 const host=$(main==='training'?'fitness':'home');if(!host)return null;
 const page=document.createElement('section');page.className='mfit197-page';page.id='mfit197-'+main+'-'+id;
 page.dataset.main=main;page.dataset.sub=id;page.hidden=true;
 const title=document.createElement('h2');title.textContent=def.title;page.appendChild(title);
 const moved=new Set();
 (def.ids||[]).forEach(id=>{const node=sourceNode(id);if(node&&!moved.has(node)){moved.add(node);moveIntoPage(node,page,id);}});
 if(main==='training'&&id==='plan'){const calendar=document.querySelector('.mfit193-merged-card[data-mfit193-group="Kalender & Trainingsplanung"]');if(calendar&&!calendar.closest('.mfit197-page'))moveIntoPage(calendar,page);}
 if(main==='training'&&id==='workout'){const heading=[...document.querySelectorAll('#fitness h2')].find(h=>h.textContent.includes('Trainingsvorlagen'));const node=heading?.closest('.mfit193-merged-section,.card');if(node&&!node.closest('.mfit197-page'))moveIntoPage(node,page);}
 if(!page.querySelector('.mfit197-section')){
  const empty=document.createElement('p');empty.className='muted';empty.textContent=id==='endurance'?'Deine Ausdauer-Einheiten und Trainingsbelastung erscheinen hier, sobald du sie dokumentierst.':'Dieser Bereich wird mit deinen gespeicherten Daten gefüllt.';page.appendChild(empty);
 }
 host.appendChild(page);return page;
}
function ensurePages(){
 Object.keys(pageDefs).forEach(main=>Object.entries(pageDefs[main]).forEach(([id,def])=>{
  const key=main+':'+id;if(!pageNodes[key])pageNodes[key]=buildPage(main,id,def);
 }));
 cleanupEmptyGroups();
}
function cleanupEmptyGroups(){
 document.querySelectorAll('.mfit193-merged-card').forEach(group=>{
  const content=group.querySelector(':scope > .mfit193-merged-content');
  if(content&&!content.children.length)group.remove();
 });
}
function makeToday(){
 const home=$('home');if(!home||$('mfit197TodayPanel'))return;
 const panel=document.createElement('div');panel.id='mfit197TodayPanel';panel.className='m2-today';
 home.prepend(panel);window.mfitRenderToday?.();
}
/* true as soon as any page was opened */
let opened=false;
function showPage(main,sub){
 opened=true;ensurePages();makeToday();
 const all=['home','track','recipes','shop','fitness','profile','settings'];
 all.forEach(id=>{const el=$(id);if(el)el.classList.toggle('hidden',!((main==='today'&&id==='home')||(main==='nutrition'&&id===(sub==='recipes'?'recipes':sub==='shopping'?'shop':'track'))||(main==='training'&&id==='fitness')||(main==='progress'&&id==='home')||(main==='profile'&&id===(sub==='settings'?'settings':'profile'))));});
 if(main==='today'){
  const home=$('home');[...home.children].forEach(el=>{if(el.id!=='mfit197TodayPanel')el.hidden=true;});
  $('mfit197TodayPanel').hidden=false;
 }else if(main==='training'||main==='progress'){
  const host=$(main==='training'?'fitness':'home');
  [...host.children].forEach(el=>{if(!el.classList.contains('mfit197-page'))el.hidden=true;});
  host.querySelectorAll('.mfit193-merged-card,details.mfit-compact-accordion,.mfit-compact-accordion').forEach(el=>{if(!el.closest('.mfit197-page'))el.hidden=true;});
  Object.entries(pageNodes).forEach(([key,page])=>{if(page)page.hidden=key!==main+':'+sub;});
 }else if(main==='profile'){
  if(sub==='settings'){const settings=$('settings');if(settings)[...settings.children].forEach(el=>{el.hidden=false;});window.mfitInitSettings?.();}
  else{
   const profile=$('profile'),node=$(sub==='account'?'mfitCloudAccount':'profileGoals')?.closest('.card,.mfit193-merged-section')||$(sub==='account'?'mfitCloudAccount':'profileGoals');
   if(profile)[...profile.children].forEach(el=>{el.hidden=!(el===node||el.contains(node)||el.dataset.m2Profile===sub);});
   const box=node?.closest('details');if(box)box.open=true;
   if(node)node.classList.remove('mfit-card-collapsed');
  }
 }else{
  const host=main==='nutrition'?$(sub==='recipes'?'recipes':sub==='shopping'?'shop':'track'):null;
  if(host){[...host.children].forEach(el=>{el.hidden=false;});}
 }
 window.mfitAfterNavigate?.(main,sub);
 document.documentElement.scrollTop=0;document.body.scrollTop=0;window.scrollTo({top:0,behavior:'instant'});
}
function syncWeeklyGoal(){
 const select=$('mfitTrainingDays'),hidden=$('mfit191WorkoutGoal'),display=$('mfit191WorkoutGoalDisplay');
 if(!select||!hidden)return;
 let saved=Number(localStorage.getItem('mfit_weekly_training_goal_v192'));
 if(!Number.isInteger(saved)||saved<1||saved>7){
  try{const old=JSON.parse(localStorage.getItem('mfit191_challenge')||'null');saved=Number(old?.workouts)||Number(select.value)||3;}catch(e){saved=Number(select.value)||3;}
  try{localStorage.setItem('mfit_weekly_training_goal_v192',String(saved));}catch(e){}
 }
 select.value=String(saved);hidden.value=String(saved);if(display)display.textContent=String(saved);
 try{const old=JSON.parse(localStorage.getItem('mfit191_challenge')||'null');if(old&&old.workouts!==saved){old.workouts=saved;localStorage.setItem('mfit191_challenge',JSON.stringify(old));}}catch(e){}
 if(!select.dataset.mfit197GoalBound){select.dataset.mfit197GoalBound='1';select.addEventListener('change',()=>{
  const n=Math.max(1,Math.min(7,Number(select.value)||3));localStorage.setItem('mfit_weekly_training_goal_v192',String(n));hidden.value=String(n);if(display)display.textContent=String(n);
  try{const old=JSON.parse(localStorage.getItem('mfit191_challenge')||'null');if(old){old.workouts=n;localStorage.setItem('mfit191_challenge',JSON.stringify(old));}}catch(e){}
 });}
}
window.mfit197ShowPage=showPage;
window.mfit197Ready=()=>{ensurePages();makeToday();};
/* the start opens "today", but never over a page that is already open (a quick tap, back in the settings after a language change) */
const startViews=()=>setTimeout(()=>{ensurePages();makeToday();if(!opened)showPage('today','');syncWeeklyGoal();},350);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startViews,{once:true});else startViews();
const goalTimer=setInterval(()=>{if($('mfit191WorkoutGoal')&&$('mfitTrainingDays')){syncWeeklyGoal();clearInterval(goalTimer);}},250);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncWeeklyGoal,{once:true});else syncWeeklyGoal();
const css=document.createElement('style');css.textContent=`
@layer legacy{
.mfit197-page{margin:12px 0 90px;padding:16px;display:block}
.mfit197-page[hidden],#home>*[hidden]{display:none!important}
.mfit197-page>h2{margin:0 0 14px}
.mfit197-section{padding:12px 0;border-top:1px solid var(--line,#333)}
.mfit197-section:first-of-type{border-top:0}
.mfit197-section>h3{font-size:1rem;margin:0 0 10px}
.mfit197-section>.card,.mfit197-section .mfit193-merged-section{background:transparent;border:0;box-shadow:none;padding:0;margin:0}
.mfit197-today{margin:12px 0 100px;padding:16px}
.mfit197-today-head h2{margin:4px 0 14px}
.mfit197-today-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mfit197-today-grid>div{border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0}
.mfit197-today-grid small,.mfit197-today-grid span{display:block;color:var(--muted);font-size:.78rem}
.mfit197-today-grid b{display:block;font-size:1.2rem;margin:5px 0;overflow-wrap:anywhere}
.mfit197-today-workout{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-top:1px solid var(--line);margin-top:12px}
.mfit197-today-workout p,.mfit197-today-tip p{margin:4px 0 0}
.mfit197-today-tip{border-top:1px solid var(--line);padding-top:12px}
@media(max-width:390px){.mfit197-today-workout{align-items:stretch;flex-direction:column}.mfit197-today-workout button{width:100%}}
}
`;document.head.appendChild(css);
if(typeof dictionaries!=='undefined'){
 Object.assign(dictionaries.en,{'Heute auf einen Blick':'Today at a glance','Heute':'Today','Kalorien':'Calories','Protein':'Protein','Wasser':'Water','Dein heutiges Training':'Your workout today','Heutiges Training':'Workout today','Starte deine Einheit direkt von hier.':'Start your session right here.','Workout starten':'Start workout','Tipp des Tages':'Tip of the day','Plane heute eine Einheit, die zu deiner Energie und Erholung passt.':'Plan a session that matches your energy and recovery today.','Trainingsplan':'Training plan','Kraft':'Strength','Ausdauer':'Endurance','Körper':'Body','Erholung':'Recovery','Berichte':'Reports','Trainingseinheiten pro Woche':'Workouts per week','Wird im Trainingsplan festgelegt':'Set in the training plan'});
 Object.assign(dictionaries.ru,{'Heute auf einen Blick':'Сегодня вкратце','Kalorien':'Калории','Protein':'Белок','Wasser':'Вода','Heutiges Training':'Тренировка сегодня','Starte deine Einheit direkt von hier.':'Начните тренировку прямо здесь.','Workout starten':'Начать тренировку','Tipp des Tages':'Совет дня','Plane heute eine Einheit, die zu deiner Energie und Erholung passt.':'Запланируйте тренировку с учётом энергии и восстановления.','Trainingsplan':'План тренировок','Kraft':'Сила','Ausdauer':'Выносливость','Körper':'Тело','Erholung':'Восстановление','Berichte':'Отчёты','Trainingseinheiten pro Woche':'Тренировок в неделю','Wird im Trainingsplan festgelegt':'Настраивается в плане тренировок'});
}
})();