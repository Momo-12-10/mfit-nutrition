/* MFit v236: circuits, EMOM and AMRAP with a full-screen timer. Draft: mfit_circuit_v236. Results go to mfit_workout_logs. */
(function(){
'use strict';
const KEY='mfit_circuit_v236',LAST='mfit_circuit_last_v236',U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,mapMuscle}=U,{say,beep,clock,opt,setOpt,unlock}=window.mfitSession.tools,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const T={zirkel:{n:'Zirkel',s:'Auf Zeit, mit kurzen Pausen'},emom:{n:'EMOM',s:'Jede Minute eine neue Aufgabe'},amrap:{n:'AMRAP',s:'So viele Runden wie möglich'}};
const PRE={
 zirkel:[['Core',30,15,3,[['Plank','Bauch'],['Dead Bug','Bauch'],['Side Plank','Bauch'],['Hollow Hold','Bauch']]],['Ganzkörper ohne Geräte',40,20,3,[['Kniebeugen','Beine'],['Liegestütze','Brust'],['Ausfallschritte','Beine'],['Bird Dog','Rücken'],['Plank','Bauch']]],['Kurz und knackig',20,10,4,[['Sprungkniebeugen','Beine'],['Liegestütze','Brust']]]],
 emom:[['Kraft-EMOM',0,0,12,[['Klimmzüge','Rücken',5],['Liegestütze','Brust',12],['Kniebeugen','Beine',15]]],['Beine und Rumpf',0,0,10,[['Ausfallschritte','Beine',16],['Crunches','Bauch',15]]]],
 amrap:[['Klassiker',0,0,12,[['Klimmzüge','Rücken',5],['Liegestütze','Brust',10],['Kniebeugen','Beine',15]]],['Ohne Geräte',0,0,10,[['Liegestütze','Brust',10],['Ausfallschritte','Beine',12],['Crunches','Bauch',15]]]]};
const card=()=>'<div class="m2-rowhead out"><h2>Zirkel und Intervalle</h2></div><div class="z-tiles">'+Object.keys(T).map(k=>'<button type="button" data-circuit="'+k+'"><b>'+T[k].n+'</b><small>'+T[k].s+'</small></button>').join('')+'</div>';
const fromPre=(t,p)=>({t,title:p[0],work:p[1]||30,rest:p[2]||0,n:p[3],ex:p[4].map(x=>({name:x[0],muscle:x[1],reps:x[2]||10}))});
const total=c=>c.t==='zirkel'?c.ex.length*c.n*(c.work+c.rest)-c.rest:c.n*60;
function setup(t,cfg){
 if(window.mfitSession.active())return toast('Beende zuerst dein laufendes Training.');
 let c=cfg||read(LAST,{})[t]||fromPre(t,PRE[t][0]);if(!Array.isArray(c.ex)||!c.ex.length)c=fromPre(t,PRE[t][0]);c=JSON.parse(JSON.stringify(c));
 const b=sheet(T[t].n,'<div class="f-chips">'+PRE[t].map((p,i)=>'<button type="button" data-pre="'+i+'">'+esc(p[0])+'</button>').join('')+'</div><div class="z-nums" id="zN"></div><div id="zEx"></div><button type="button" class="secondary m2-block" data-zadd>'+ico('plus')+'Übung hinzufügen</button><button type="button" class="m2-block" data-zgo></button>',{tall:true});
 const F=t==='zirkel'?[['work','An (Sek.)',5,10,120],['rest','Pause (Sek.)',5,0,120],['n','Runden',1,1,12]]:[['n','Minuten',1,2,45]];
 const show=()=>{b.querySelectorAll('[data-pre]').forEach((x,i)=>x.setAttribute('aria-pressed',PRE[t][i][0]===c.title));
  $('zN').innerHTML=F.map(f=>'<div><label>'+f[1]+'</label><div class="z-step"><button type="button" data-st="'+f[0]+'" data-d="-'+f[2]+'" aria-label="'+f[1]+' weniger">−</button><b>'+c[f[0]]+'</b><button type="button" data-st="'+f[0]+'" data-d="'+f[2]+'" aria-label="'+f[1]+' mehr">+</button></div></div>').join('');
  $('zEx').innerHTML=c.ex.map((e,i)=>'<div class="t-ex">'+mfitThumb(e.name)+'<div><b>'+esc(e.name)+'</b>'+(t==='zirkel'?'':'<div class="t-in"><input inputmode="numeric" aria-label="Wiederholungen '+esc(e.name)+'" data-rp="'+i+'" value="'+e.reps+'"><span>Wdh.</span></div>')+'</div><button type="button" class="m2-icon ghost" data-zx="'+i+'" aria-label="'+esc(e.name)+' entfernen">'+ico('x')+'</button></div>').join('');
  b.querySelector('[data-zgo]').innerHTML=ico('play')+'Starten · '+clock(total(c))+' Min.';};
 const keep=()=>b.querySelectorAll('[data-rp]').forEach(i=>c.ex[i.dataset.rp].reps=Math.max(1,Math.min(200,parseInt(i.value)||10)));
 b.addEventListener('click',ev=>{const x=ev.target.closest('button');if(!x)return;const d=x.dataset;keep();
  if(d.pre){c=fromPre(t,PRE[t][d.pre]);show();}
  else if(d.st){const f=F.find(f=>f[0]===d.st);c[d.st]=Math.max(f[3],Math.min(f[4],c[d.st]+Number(d.d)));show();}
  else if(d.zx){if(c.ex.length<2)return toast('Mindestens eine Übung.');c.ex.splice(d.zx,1);c.title='Eigener '+T[t].n;show();}
  else if('zadd' in d){if(c.ex.length>=12)return toast('Höchstens 12 Übungen.');window.mfitSession.pick(e=>{c.ex.push({name:e.name,muscle:mapMuscle(e.muscle),reps:10});c.title='Eigener '+T[t].n;setup(t,c);});}
  else if('zgo' in d){write(LAST,{...read(LAST,{}),[t]:c});unlock();closeSheet();run({...c,at:Date.now()+10000,off:0,paused:0,rounds:0});}
 });show();
}
/* ---------- running: everything follows from the clock, so a locked phone keeps the right time ---------- */
let st=null,el=null,iv=null,lastKey='',lastSec=-1,wake=null;
function phase(){
 const t=((st.paused||Date.now())-st.at)/1000;if(t<0)return {p:'ready',left:-t,i:0,r:0,key:'ready'};if(t>=total(st))return {p:'end',left:0,i:0,r:st.n,key:'end'};
 if(st.t==='zirkel'){const L=st.work+st.rest,k=Math.floor(t/L),o=t-k*L,w=o<st.work;return {p:w?'work':'rest',left:w?st.work-o:L-o,i:k%st.ex.length,r:Math.floor(k/st.ex.length),k,key:(w?'w':'r')+k};}
 if(st.t==='emom'){const k=Math.floor(t/60);return {p:'work',left:60-(t-k*60),i:k%st.ex.length,r:k,k,key:'w'+k};}
 return {p:'work',left:total(st)-t,i:0,r:0,key:'w'};
}
function run(s){st=s;write(KEY,st);lastKey='';el=document.createElement('div');el.className='z-run';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',st.title);document.body.appendChild(el);document.body.classList.add('m2-lock');el.addEventListener('click',click);awake();clearInterval(iv);iv=setInterval(tick,200);tick();}
async function awake(){try{if(st&&!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null);}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st)awake();});
const img=e=>'<img src="./img/hero/'+(window.mfit3D?.find(e.name)||'stand')+'.webp?v=237" alt="" onerror="this.remove()">';
function draw(f){
 const e=st.ex[f.i],nx=st.ex[(f.i+1)%st.ex.length],am=st.t==='amrap',last=st.t==='zirkel'&&f.k>=st.ex.length*st.n-1,sub=f.p==='ready'?'Mach dich bereit':am?'Runde '+(st.rounds+1):st.t==='zirkel'?'Runde '+(f.r+1)+' von '+st.n:'Minute '+(f.r+1)+' von '+st.n;
 el.dataset.p=f.p;
 el.innerHTML='<div class="z-top"><div><b>'+esc(st.title)+'</b><small>'+sub+'</small></div><button type="button" class="m2-icon" data-z="voice" aria-pressed="'+opt().voice+'" aria-label="Trainer-Stimme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.500v5h3l4.500 3.500V6L8 9.500z"/>'+(opt().voice?'<path d="M15.500 9a4 4 0 0 1 0 6"/>':'<path d="m16 10 4 4m0-4-4 4"/>')+'</svg></button><button type="button" class="m2-icon" data-z="stop" aria-label="Beenden">'+ico('x')+'</button></div>'
 +'<div class="z-mid">'+(am&&f.p==='work'?'<h2>'+st.ex.map(x=>x.reps+' '+esc(x.name)).join('<br>')+'</h2>':img(f.p==='rest'?nx:e)+(f.p==='rest'?'<p>Pause, gleich:</p>':'')+'<h2>'+esc((f.p==='rest'?nx:e).name)+'</h2>'+(st.t!=='zirkel'&&f.p!=='ready'?'<p>'+e.reps+' Wiederholungen, dann Pause bis zur nächsten Minute</p>':''))+'<div class="z-time" role="timer"></div><p class="z-next">'+(f.p==='work'&&!am&&!last&&st.ex.length>1?'Danach: '+esc(nx.name):'')+'</p></div>'
 +'<div class="z-bot">'+(am&&f.p==='work'?'<button type="button" class="main wide" data-z="round">Runde geschafft ('+st.rounds+')</button>':'')+'<button type="button"'+(am?'':' class="main"')+' data-z="pause">'+(st.paused?'Weiter':'Pause')+'</button><button type="button" data-z="skip">'+(f.p==='ready'?'Sofort los':am?'Runde zurück':'Überspringen')+'</button></div>';
}
function tick(){
 if(!st)return;const f=phase();if(f.p==='end')return finish();
 if(f.key!==lastKey){const first=lastKey==='';lastKey=f.key;lastSec=-1;draw(f);if(!st.paused){const e=st.ex[f.i],nx=st.ex[(f.i+1)%st.ex.length];if(!first)beep();navigator.vibrate?.(f.p==='work'?[120,60,120]:120);
  say(f.p==='ready'?'Gleich geht es los. '+(st.t==='amrap'?st.ex.map(x=>x.reps+' '+x.name).join(', '):'Erste Übung: '+e.name):f.p==='rest'?'Pause. Danach '+nx.name:st.t==='amrap'?'Los.':st.t==='emom'?e.reps+' '+e.name:'Los. '+e.name);}}
 const s=Math.ceil(f.left);el.querySelector('.z-time').textContent=s>=60?clock(s):s;
 if(s!==lastSec){if(lastSec!==-1&&s<=3&&s>0&&!st.paused)beep();lastSec=s;}
}
function click(ev){
 const b=ev.target.closest('[data-z]');if(!b)return;const a=b.dataset.z,f=phase();unlock();
 if(a==='pause'){if(st.paused){st.at+=Date.now()-st.paused;st.paused=0;}else st.paused=Date.now();write(KEY,st);draw(f);tick();}
 else if(a==='voice'){setOpt({voice:!opt().voice});if(!opt().voice)window.speechSynthesis?.cancel();else say('Trainer-Stimme ist an.');draw(f);tick();}
 else if(a==='round'){st.rounds++;write(KEY,st);say('Runde '+st.rounds+' geschafft.');draw(f);tick();}
 else if(a==='skip'){if(st.t==='amrap'&&f.p==='work'){st.rounds=Math.max(0,st.rounds-1);write(KEY,st);draw(f);tick();return;}st.at-=Math.max(0,f.left*1000);write(KEY,st);tick();}
 else if(a==='stop'){const was=st.paused;if(!was){st.paused=Date.now();write(KEY,st);draw(f);tick();}if(f.p==='ready'){close();return;}finish(true);}
}
function close(){st=null;write(KEY,null);clearInterval(iv);el?.remove();el=null;wake?.release?.();window.speechSynthesis?.cancel();document.body.classList.remove('m2-lock');U.refresh();}
/* finished work intervals per exercise */
function result(early){
 const t=early?((st.paused||Date.now())-st.at)/1000:total(st),n=st.ex.length;
 if(st.t==='amrap')return st.ex.map(()=>st.rounds);
 const L=st.t==='emom'?60:st.work+st.rest,full=st.t==='emom'?60:st.work,k=Math.min(st.n*(st.t==='emom'?1:n),Math.floor(t/L)+(t%L>=full*.8?1:0));return st.ex.map((_,i)=>Math.floor(k/n)+(i<k%n?1:0));
}
function finish(early){
 const res=result(early),done=res.reduce((a,b)=>a+b,0),min=Math.max(1,Math.round((early?((st.paused||Date.now())-st.at)/1000:total(st))/60)),cur=st;clearInterval(iv);
 if(!early){beep();say('Geschafft. Stark!');st.paused=st.at+total(st)*1000;write(KEY,st);}
 el.dataset.p='end';el.innerHTML='<div class="z-mid"><h2>'+(early?'Schon fertig?':'Geschafft!')+'</h2><p>'+(cur.t==='amrap'?num(cur.rounds)+' '+(cur.rounds===1?'Runde':'Runden')+' in '+min+' Min.':num(done)+' '+(done===1?'Satz':'Sätze')+' in '+min+' Min.')+'</p></div><div class="z-bot"><button type="button" class="main wide" data-e="save"'+(done?'':' disabled')+'>Speichern</button>'+(cur.t==='amrap'?'<button type="button" class="wide" data-e="plus">Noch eine Runde zählen</button>':'')+(early?'<button type="button" class="wide" data-e="back">Weiter trainieren</button>':'')+'<button type="button" class="wide" data-e="drop">Nicht speichern</button></div>';
 el.querySelectorAll('[data-e]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const a=b.dataset.e;
  if(a==='plus'){st.rounds++;write(KEY,st);finish(early);}
  else if(a==='back'){st.at+=Date.now()-st.paused;st.paused=0;write(KEY,st);lastKey='';iv=setInterval(tick,200);tick();}
  else if(a==='drop'){if(!done||confirm('Dieses Training nicht speichern?'))close();}
  else{const date=mfitDateKey(new Date(cur.at)),id='zirkel-'+cur.at,title=cur.title,rows=cur.ex.map((x,i)=>({id:Date.now()+Math.random(),exercise:x.name,muscle:mapMuscle(x.muscle),date,sets:res[i],reps:cur.t==='zirkel'?cur.work:x.reps,weight:0,unit:cur.t==='zirkel'?'Sek.':'Wdh.',sessionId:id,sessionTitle:title,minutes:min})).filter(r=>r.sets>0),next=[...workoutLogs,...rows].slice(-4000);
   try{localStorage.setItem('mfit_workout_logs',JSON.stringify(next));}catch(e){return toast('Speicher voll. Bitte zuerst ein Backup erstellen.');}
   workoutLogs.splice(0,workoutLogs.length,...next);close();window.renderFitness?.();toast('Training gespeichert');window.mfitTrain?.after?.({title,min,sets:done,vol:0,best:[],date});}
 });
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-circuit]');if(b)setup(b.dataset.circuit);});
const old=read(KEY,null);if(old&&T[old.t]&&Array.isArray(old.ex)&&old.ex.length&&Number.isFinite(old.at)){if(Date.now()-old.at<6*36e5)setTimeout(()=>run(old),1200);else write(KEY,null);}
window.mfitCircuit={card,setup};U.refresh();
})();
