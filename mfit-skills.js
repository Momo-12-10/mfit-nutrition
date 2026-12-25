/* MFit v231: calisthenics skill paths and the 3D muscle map. New key: mfit_skills_v231 {skill:doneLevels} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
/* [exercise, muscle, goal, unit, practice sets, practice dose, how to] */
const SKILLS={
 handstand:{name:'Handstand',pic:'Freier Handstand',levels:[
  ['Pike Hold','Schultern',30,'Sek.',3,'20','Hände schulterbreit, Hüfte hoch, Kopf zwischen den Armen. Drück den Boden weg.'],
  ['Wand-Handstand · Bauch zur Wand','Schultern',30,'Sek.',3,'15','Geh mit den Füßen die Wand hoch, bis der Körper fast gerade ist. Rippen einziehen, Gesäß anspannen.'],
  ['Wand-Handstand · Bauch zur Wand','Schultern',60,'Sek.',3,'30','Gleiche Position, länger halten. Hände möglichst nah an die Wand.'],
  ['Schulterheben im Handstand','Schultern',10,'Wdh.',3,'6','Arme bleiben gestreckt. Schieb die Schultern zu den Ohren und lass sie langsam zurück.'],
  ['Freier Handstand','Schultern',5,'Sek.',6,'3','Bauch zur Wand, dann einen Fuß nach dem anderen lösen. Die Balance kommt aus den Fingern.'],
  ['Freier Handstand','Schultern',15,'Sek.',6,'8','Schwing locker auf und halte. Übe vorher das seitliche Abdrehen, damit du sicher herauskommst.']]},
 klimmzug:{name:'Klimmzug',pic:'Klimmzug',levels:[
  ['Active Hang','Rücken',20,'Sek.',3,'15','Häng an der Stange und zieh die Schultern aktiv nach unten.'],
  ['Scapular Pull-ups','Rücken',8,'Wdh.',3,'6','Arme bleiben gestreckt. Nur die Schulterblätter bewegen sich nach unten.'],
  ['Australian Rows','Rücken',10,'Wdh.',3,'8','Körper gerade wie ein Brett. Brust zur Stange ziehen.'],
  ['Negative Klimmzüge','Rücken',5,'Wdh.',3,'3','Mit einem Schritt oder Sprung nach oben und dann 5 Sekunden lang ablassen.'],
  ['Klimmzüge','Rücken',1,'Wdh.',5,'1','Aus dem ruhigen Hang starten und das Kinn über die Stange bringen. Kein Schwung.'],
  ['Klimmzüge','Rücken',8,'Wdh.',4,'5','Jede Wiederholung sauber von ganz unten bis Kinn über die Stange.']]},
 muscleup:{name:'Muscle-up',pic:'Muscle-up',levels:[
  ['Klimmzüge','Rücken',8,'Wdh.',4,'5','Die Basis. Erst wenn 8 saubere Klimmzüge gehen, lohnt sich der nächste Schritt.'],
  ['Dips','Trizeps',10,'Wdh.',3,'6','Schultern tief halten und nur so weit runter, wie es sich gut anfühlt.'],
  ['Explosive Klimmzüge','Rücken',5,'Wdh.',5,'3','Zieh so schnell wie möglich, bis die Brust die Stange erreicht. Lange Pausen.'],
  ['Dips an der Stange','Trizeps',8,'Wdh.',3,'5','Stütz auf der geraden Stange. Lehn dich leicht vor, die Beine gleichen aus.'],
  ['Negative Muscle-ups','Rücken',3,'Wdh.',4,'2','Starte oben im Stütz und lass dich langsam durch den Übergang in den Hang ab.'],
  ['Muscle-up','Rücken',1,'Wdh.',5,'1','Explosiv ziehen, die Hüfte nah an der Stange, dann den Oberkörper schnell darüber bringen.']]},
 lsit:{name:'L-Sit',pic:'L-Sit',levels:[
  ['Stützhalte','Trizeps',20,'Sek.',3,'15','Arme durchgestreckt, Schultern weg von den Ohren.'],
  ['Tuck L-Sit','Bauch',15,'Sek.',4,'8','Knie zur Brust ziehen und halten. Rücken bleibt möglichst gerade.'],
  ['L-Sit · ein Bein gestreckt','Bauch',10,'Sek.',4,'6','Ein Bein strecken, das andere bleibt angezogen. Seiten wechseln.'],
  ['L-Sit','Bauch',5,'Sek.',5,'3','Beide Beine gestreckt auf Hüfthöhe. Drück dich hoch.'],
  ['L-Sit','Bauch',15,'Sek.',5,'8','Knie gestreckt, Zehen lang.'],
  ['L-Sit','Bauch',30,'Sek.',4,'15','Die volle Halbminute. Atme ruhig weiter.']]}
};
const state=()=>{const v=read('mfit_skills_v231',{});return v&&typeof v==='object'?v:{}},lvl=k=>Math.max(0,Math.min(SKILLS[k].levels.length,Number(state()[k])||0));
const goalText=l=>num(l[2])+' '+(l[3]==='Sek.'?'Sek. halten':l[2]===1?'saubere Wiederholung':'saubere Wdh.');
const best=l=>Math.max(0,...workoutLogs.filter(x=>String(x.exercise).toLowerCase()===l[0].toLowerCase()).map(x=>Number(x.reps)||0));
function card(){return '<div class="m2-rowhead out"><h2>Skills</h2></div><div class="k-grid">'+Object.keys(SKILLS).map(k=>{const s=SKILLS[k],n=lvl(k);return '<button type="button" data-skill="'+k+'">'+mfitThumb(s.pic)+'<b>'+s.name+'</b><small>'+(n>=s.levels.length?'Geschafft':'Stufe '+(n+1)+' von '+s.levels.length)+'</small><span class="k-dots" aria-hidden="true">'+s.levels.map((_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></button>'}).join('')+'</div>';}
function open(k){
 const s=SKILLS[k],n=lvl(k),b=sheet(s.name,'<ol class="k-path">'+s.levels.map((l,i)=>{const cur=i===n,done=i<n,h=best(l);return '<li class="'+(done?'done':cur?'cur':'')+'"><i>'+(done?ico('check'):i+1)+'</i><div>'+(cur?mfitFigure(l[0],l[1]):'')+'<b>'+esc(l[0])+'</b><small>Ziel: '+goalText(l)+(h&&!done?' · dein bester Satz: '+num(h):'')+'</small>'+(cur?'<p>'+esc(l[6])+'</p>'+(h>=l[2]?'<p class="k-ready">Laut deinem Protokoll hast du dieses Ziel erreicht.</p>':'')+'<div class="k-act"><button type="button" data-do>'+ico('play')+'Üben</button><button type="button" class="secondary" data-ok>Geschafft</button></div>':'')+'</div></li>'}).join('')+'</ol>'+(n?'<button type="button" class="m2-link" data-back>Letzte Stufe zurücknehmen</button>':'')+'<p class="m2-fine">Übe ausgeruht und nach dem Aufwärmen. Bei Schmerzen in Schulter, Ellbogen oder Handgelenk hör auf.</p>',{tall:true});
 b.querySelector('.cur')?.scrollIntoView({block:'center'});
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const set=v=>{write('mfit_skills_v231',{...state(),[k]:v});U.refresh();open(k);};
  if('ok' in t.dataset){set(n+1);toast(n+1>=s.levels.length?s.name+' geschafft. Stark!':'Stufe '+(n+1)+' geschafft');window.mfitMore?.checkBadges();}
  else if('back' in t.dataset)set(n-1);
  else if('do' in t.dataset){const mk=l=>({name:l[0],muscle:l[1],unit:l[3],sets:l[4],reps:l[5],hint:l[6],rest:120}),ex=[mk(s.levels[n])];if(n&&s.levels[n-1][0]!==s.levels[n][0])ex.push({...mk(s.levels[n-1]),sets:2});closeSheet();if(window.mfitSession.active())ex.forEach(x=>window.mfitSession.add(x));else window.mfitSession.start(s.name+' üben',ex);}
 });
}
window.mfitSkills={card,open,done:k=>lvl(k),total:()=>Object.keys(SKILLS).reduce((a,k)=>a+lvl(k),0),complete:()=>Object.keys(SKILLS).filter(k=>lvl(k)>=SKILLS[k].levels.length).length,note:n=>{for(const s of Object.values(SKILLS))for(const l of s.levels)if(l[0].toLowerCase()===n)return l[6];return null;}};

/* ---------- muscle map ---------- */
let el=null,v=null,az=20,sig='',seen=false,busy=false;
const MAIN=[1,2,8,9,3,4,6,11,12,13,14];
function scores(m,days=7){const from=mfitAddDays(U.todayKey(),-(days-1)),o={};workoutLogs.filter(x=>x.date>=from&&x.date<=U.todayKey()).forEach(x=>{const id=mfit3D.find(x.exercise),mv=id&&m.MOVES[id],p=mv?.pri||m.musclesFor(x.muscle)||[],s=mv?.sec||[],n=Number(x.sets)||1;p.forEach(r=>o[r]=(o[r]||0)+n);s.forEach(r=>o[r]=(o[r]||0)+n*.5);});return o;}
function map(){
 const page=$('mfit197-progress-strength'),after=$('m2Strength');if(!page||!after)return;
 if(!el){el=document.createElement('section');el.id='m2Map';el.className='m2-block-card';el.innerHTML='<div class="m2-rowhead"><h2>Muskeln der letzten 7 Tage</h2></div><div class="k-map"><canvas aria-label="3D-Figur mit den trainierten Muskeln. Zum Drehen wischen."></canvas><div class="k-turn"><button type="button" class="secondary" data-az="20">Vorne</button><button type="button" class="secondary" data-az="200">Hinten</button></div></div><div class="k-scale"><span>wenig</span><i></i><span>viel</span></div><div class="k-bars"></div>';
  after.after(el);const c=el.querySelector('canvas');let d=null;
  c.addEventListener('pointerdown',e=>{d=[e.clientX,az];c.setPointerCapture(e.pointerId);});c.addEventListener('pointermove',e=>{if(d){az=d[1]-(e.clientX-d[0])*.6;draw();}});['pointerup','pointercancel'].forEach(k=>c.addEventListener(k,()=>d=null));
  el.querySelectorAll('[data-az]').forEach(x=>x.onclick=()=>{az=Number(x.dataset.az);draw();});
  new IntersectionObserver(r=>{seen=r.some(x=>x.isIntersecting);if(seen)paint();}).observe(el);
  new ResizeObserver(()=>{if(v){const b=el.querySelector('.k-map');if(b.clientWidth){v.size(b.clientWidth,b.clientHeight);draw();}}}).observe(el);
 }else if(seen)paint();
}
function draw(){if(!v)return;v.az=az;v.el=5;v.draw();}
let shown=null;
async function paint(){
 const s=workoutLogs.length+'|'+(workoutLogs.at(-1)?.id||'')+'|'+U.todayKey()+'|'+window.mfitWoman();if(busy||s===sig)return;busy=true;
 try{
  const {m,buf}=await mfit3D.load(),sc=scores(m),b=el.querySelector('.k-map'),heat={};Object.keys(sc).forEach(r=>heat[r]=Math.min(1,sc[r]/12));
  const list=MAIN.map(r=>[mfit3D.NAMES[r],sc[r]||0]).sort((a,b)=>b[1]-a[1]),none=list.filter(x=>x[1]<2).map(x=>x[0]);
  el.querySelector('.k-bars').innerHTML=list.some(x=>x[1])?list.filter(x=>x[1]).slice(0,6).map(x=>'<div><span>'+x[0]+'</span><i style="--w:'+Math.min(100,x[1]/Math.max(12,list[0][1])*100)+'%"></i><b>'+num(x[1],1)+'</b></div>').join('')+'<p class="m2-fine">Gewertete Sätze. Muskeln, die nur mithelfen, zählen halb.</p>'+(none.length&&none.length<MAIN.length?'<p>Kaum trainiert: '+none.slice(0,4).join(', ')+'.</p>':''):'<p class="m2-empty">Nach deinem nächsten Training siehst du hier, welche Muskeln dran waren.</p>';
  if(!v){v=new m.Viewer(el.querySelector('canvas'),buf);v.size(b.clientWidth,b.clientHeight);}else if(shown!==buf)v.body(buf);shown=buf;
  v.load('stand',[],[]);v.fig.heat(heat);v.at(0);draw();sig=s;
 }catch(e){el.querySelector('.k-map').hidden=true;}finally{busy=false;}
}
window.mfitMuscleMap={render:map,scores:async d=>{const {m}=await mfit3D.load();return scores(m,d);}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-skill]');if(b)open(b.dataset.skill);});
})();
