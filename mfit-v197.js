/* MFit v197 — dedicated navigation pages and genuinely consolidated views. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const pageDefs={
 training:{
  workout:{title:'Workout',ids:['mfitLiveWorkout','workoutTrackerCard'],selectors:['#fitness > .card:not(.workout-planner-card):has(h2)']},
  plan:{title:'Trainingsplan',ids:['mfitTrainingPlanControls']},
  exercises:{title:'Übungen',ids:['mfitExerciseLibrary']},
  tools:{title:'Werkzeuge',ids:['mfitIntervalTimer','mfitWarmup','mfit181Mobility','mfitPlateCalc']}
 },
 progress:{
  strength:{title:'Kraft',ids:['workoutHistoryCard','mfitPRCenter','mfitTrainingAnalytics','mfitMuscleBalance','mfitTrainingCommand','mfitWorkload','mfit181Gpx','mfit181Share']},
  endurance:{title:'Ausdauer',ids:['mfitEnduranceAnalytics','mfitEnduranceTracker','mfitWorkload']},
  body:{title:'Körper',ids:['weightHistory','bodyMeasurements','mfitBodyAnalytics','mfitBodyTrend']},
  recovery:{title:'Erholung',ids:['recoverySleep','mfitProRecovery','mfitRecoveryPro','mfit165Sleep','mfit165Goals','mfitRecoveryTrend']},
  goals:{title:'Ziele',ids:['profileGoals','mfitChallenges','mfit191Challenge','mfitAchievementCenter']},
  reports:{title:'Berichte',ids:['mfitProgressDashboard','mfitProWeek','mfitNutritionAnalytics','mfit165Weekly','mfit165NutritionWeek','mfitMonthlyReport','mfit191CoachReport']}
 }
};
const pageNodes={};
function sourceNode(id){
 const el=$(id);if(!el)return null;
 return el.matches('.card,.mfit193-merged-section')?el:el.closest('.mfit193-merged-section,.card')||el;
}
function headingOf(node){
 const h=node.querySelector(':scope > h2,:scope > .row h2,:scope h2');
 return h?.textContent?.trim()||node.getAttribute('aria-label')||'Details';
}
function moveIntoPage(node,page){
 if(!node||node===page||page.contains(node))return false;
 const title=headingOf(node),section=document.createElement('section');
 section.className='mfit197-section';
 const h=document.createElement('h3');h.textContent=title;section.appendChild(h);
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
 const page=document.createElement('section');page.className='mfit197-page card';page.id='mfit197-'+main+'-'+id;
 page.dataset.main=main;page.dataset.sub=id;page.hidden=true;
 const title=document.createElement('h2');title.textContent=def.title;page.appendChild(title);
 const moved=new Set();
 (def.ids||[]).forEach(id=>{const node=sourceNode(id);if(node&&!moved.has(node)){moved.add(node);moveIntoPage(node,page);}});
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
 const panel=document.createElement('section');panel.id='mfit197TodayPanel';panel.className='card mfit197-today';
 panel.innerHTML='<div class="mfit197-today-head"><span class="settings-kicker">MFIT DAILY PERFORMANCE</span><h2>Heute auf einen Blick</h2></div><div class="mfit197-today-grid"><div><small>Kalorien</small><b id="mfit197TodayKcal">0 kcal</b><span id="mfit197TodayKcalHint"></span></div><div><small>Protein</small><b id="mfit197TodayProtein">0 g</b><span id="mfit197TodayProteinHint"></span></div><div><small>Wasser</small><b id="mfit197TodayWater">0 ml</b><span>Dein heutiger Stand</span></div></div><div class="mfit197-today-workout"><div><b>Heutiges Training</b><p class="muted">Starte deine Einheit direkt von hier.</p></div><button type="button" id="mfit197StartWorkout">Workout starten</button></div><div class="mfit197-today-tip"><b>Tipp des Tages</b><p id="mfit197Tip">Plane heute eine Einheit, die zu deiner Energie und Erholung passt.</p></div>';
 home.prepend(panel);
 const sync=()=>{
  const text=(id,fallback)=>$(id)?.textContent?.trim()||fallback;
  $('mfit197TodayKcal').textContent=text('kcalTotal','0 kcal');
  $('mfit197TodayProtein').textContent=text('proteinTotal','0 g');
  $('mfit197TodayWater').textContent=text('waterTotal',text('waterAmount','0 ml'));
  $('mfit197TodayKcalHint').textContent=text('kcalLeft','');
  $('mfit197TodayProteinHint').textContent=text('proteinLeft','');
  const tip=$('tip');if(tip){const t=tip.textContent.trim();if(t)$('mfit197Tip').textContent=t;}
 };
 new MutationObserver(sync).observe(home,{subtree:true,childList:true,characterData:true});
 sync();
 $('mfit197StartWorkout').addEventListener('click',()=>window.mfit194Navigate?.('training','workout'));
}
function showPage(main,sub){
 ensurePages();makeToday();
 const all=['home','track','recipes','shop','fitness','profile','settings'];
 all.forEach(id=>{const el=$(id);if(el)el.classList.toggle('hidden',!((main==='today'&&id==='home')||(main==='nutrition'&&['track','recipes','shop'].includes(id))||(main==='training'&&id==='fitness')||(main==='progress'&&id==='home')||(main==='profile'&&id==='profile')));});
 if(main==='today'){
  const home=$('home');[...home.children].forEach(el=>{if(el.id!=='mfit197TodayPanel')el.hidden=true;});
  $('mfit197TodayPanel').hidden=false;
 }else if(main==='training'||main==='progress'){
  const host=$(main==='training'?'fitness':'home');
  [...host.children].forEach(el=>{if(!el.classList.contains('mfit197-page'))el.hidden=true;});
  Object.entries(pageNodes).forEach(([key,page])=>{if(page)page.hidden=key!==main+':'+sub;});
 }else if(main==='profile'){
  const profile=$('profile');if(profile){[...profile.children].forEach(el=>{el.hidden=true;});const target=sub==='account'?'mfitCloudAccount':'profileGoals';const node=sourceNode(target);if(node){node.hidden=false;node.classList.remove('mfit-card-collapsed');node.querySelectorAll('.mfit-card-collapse-body').forEach(x=>x.hidden=false);}}
 }else{
  const host=main==='nutrition'?$(sub==='recipes'?'recipes':sub==='shopping'?'shop':'track'):null;
  if(host){[...host.children].forEach(el=>{el.hidden=false;});}
 }
}
window.mfit197ShowPage=showPage;
window.mfit197Ready=()=>{ensurePages();makeToday();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{ensurePages();makeToday();showPage('today','');},{once:true});
else{ensurePages();makeToday();showPage('today','');}
const css=document.createElement('style');css.textContent=`
.mfit197-page{margin:12px 0 90px!important;padding:16px!important;display:block}
.mfit197-page[hidden],#home>*[hidden]{display:none!important}
.mfit197-page>h2{margin:0 0 14px}
.mfit197-section{padding:12px 0;border-top:1px solid var(--line,#333)}
.mfit197-section:first-of-type{border-top:0}
.mfit197-section>h3{font-size:1rem;margin:0 0 10px}
.mfit197-section>.card,.mfit197-section .mfit193-merged-section{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
.mfit197-today{margin:12px 0 100px!important;padding:16px!important}
.mfit197-today-head h2{margin:4px 0 14px}
.mfit197-today-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mfit197-today-grid>div{border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0}
.mfit197-today-grid small,.mfit197-today-grid span{display:block;color:var(--muted);font-size:.78rem}
.mfit197-today-grid b{display:block;font-size:1.2rem;margin:5px 0;overflow-wrap:anywhere}
.mfit197-today-workout{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-top:1px solid var(--line);margin-top:12px}
.mfit197-today-workout p,.mfit197-today-tip p{margin:4px 0 0}
.mfit197-today-tip{border-top:1px solid var(--line);padding-top:12px}
@media(max-width:390px){.mfit197-today-workout{align-items:stretch;flex-direction:column}.mfit197-today-workout button{width:100%}}
`;document.head.appendChild(css);
})();