/* MFit v237: month calendar with day details, editing of saved workouts and own dates. New key: mfit_events_v237 [{id,date,time,type,title}] */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey,mapMuscle}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const parse=mfitParseDate,shift=mfitAddDays,DAY=/^\d{4}-\d{2}-\d{2}$/;
const TYPES={spiel:'Spiel',training:'Teamtraining',termin:'Termin'};
const events=()=>{const v=read('mfit_events_v237',[]);return Array.isArray(v)?v.filter(e=>e&&DAY.test(e.date)&&TYPES[e.type]):[]};
const ends=()=>{const v=read('mfit_endurance_v210',[]);return Array.isArray(v)?v.filter(x=>x&&x.date):[]};
const matchKey=()=>String((read('mfit_matchday_v1',{})||{}).date||'').slice(0,10);
const sess=k=>{const m=new Map();workoutLogs.filter(x=>x.date===k).forEach(x=>{const id=x.sessionId||'';if(!m.has(id))m.set(id,{id,title:x.sessionTitle||'Training',min:Number(x.minutes)||0,rows:[]});m.get(id).rows.push(x);});return [...m.values()];};
const long=k=>parse(k).toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'long'});
const evText=e=>(e.time?e.time+' · ':'')+(e.title||TYPES[e.type]);
/* own note per day: how it felt. New key: mfit_notes_v254 {day:{m:1-5,t:text}} */
const MOOD=['😫','😕','🙂','😄','🤩'],MT=['Sehr müde','Nicht so gut','Okay','Gut','Super'],notes=()=>{const v=read('mfit_notes_v254',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}},setNote=(k,o)=>{const a=notes(),n={...a[k],...o};if(!n.m&&!n.t)delete a[k];else a[k]=n;return write('mfit_notes_v254',a);};
let month='',sel='';
function info(k){return {s:workoutLogs.some(x=>x.date===k),e:ends().some(x=>x.date===k),m:events().some(x=>x.date===k)||matchKey()===k};}
function grid(){
 const f=parse(month+'-01'),y=f.getFullYear(),mo=f.getMonth(),lead=(f.getDay()+6)%7,n=new Date(y,mo+1,0).getDate(),t=todayKey();let days=0,h='';
 const wd=new Set(workoutLogs.map(x=>x.date)),ed=new Set(ends().map(x=>x.date)),ev=new Set([...events().map(x=>x.date),matchKey()]),nt=notes();
 for(let i=0;i<lead;i++)h+='<i></i>';
 for(let d=1;d<=n;d++){const k=month+'-'+String(d).padStart(2,'0'),a=wd.has(k),b=ed.has(k),c=ev.has(k);if(a||b)days++;h+='<button type="button" data-cd="'+k+'" aria-pressed="'+(k===sel)+'" class="'+(k===t?'today ':'')+(a?'s ':'')+(k>t?'fut':'')+'" aria-label="'+long(k)+(a?', Krafttraining':'')+(b?', Ausdauer':'')+(c?', Termin':'')+'"><b>'+d+'</b><span>'+(b?'<u class="e"></u>':'')+(c?'<u class="m"></u>':'')+(nt[k]?'<u class="n"></u>':'')+'</span></button>';}
 return '<div class="m2-rowhead"><button type="button" class="m2-icon" data-cm="-1" aria-label="Voriger Monat">'+ico('left')+'</button><h2>'+f.toLocaleDateString('de-AT',{month:'long',year:'numeric'})+'</h2><button type="button" class="m2-icon" data-cm="1" aria-label="Nächster Monat">'+ico('right')+'</button></div><div class="cal-g" role="group" aria-label="Tage"><small>Mo</small><small>Di</small><small>Mi</small><small>Do</small><small>Fr</small><small>Sa</small><small>So</small>'+h+'</div><div class="cal-l"><span><u class="s"></u>Kraft</span><span><u class="e"></u>Ausdauer</span><span><u class="m"></u>Termin</span><span><u class="n"></u>Notiz</span><b>'+num(days)+' '+(days===1?'Trainingstag':'Trainingstage')+'</b></div>';
}
function detail(){
 const k=sel,t=todayKey(),S=sess(k),E=ends().filter(x=>x.date===k),V=events().filter(x=>x.date===k).sort((a,b)=>(a.time||'').localeCompare(b.time||'')),p=k>=t?U.planFor?.(k):null,food=data.filter(x=>x.date===k),rec=recoveryLogs.find(x=>x.date===k);
 let h='<h3>'+long(k)+'</h3>';
 V.forEach(e=>h+='<div class="m2-entry"><span><b>'+esc(evText(e))+'</b><small>'+TYPES[e.type]+'</small></span><button type="button" class="m2-icon ghost" data-ce="'+esc(e.id)+'" aria-label="Termin löschen">'+ico('trash')+'</button></div>');
 if(matchKey()===k)h+='<div class="m2-entry"><span><b>Spieltag</b><small>Aus deiner Spieltag-Planung</small></span></div>';
 S.forEach((s,i)=>{const m=new Map();s.rows.forEach(r=>{const o=m.get(r.exercise)||[];o.push(r);m.set(r.exercise,o);});
  h+='<section class="cal-s"><div class="m2-rowhead"><h3>'+esc(s.title)+'</h3><button type="button" class="m2-link" data-cs="'+i+'">Bearbeiten</button></div><small>'+(s.min?s.min+' Min. · ':'')+num(s.rows.reduce((a,r)=>a+(+r.sets||0),0))+' Sätze</small>'+[...m].map(([n,r])=>'<div><span>'+esc(n)+'</span><em>'+r.map(x=>x.sets+' × '+x.reps+(x.unit==='Sek.'?' Sek.':'')+(+x.weight?' · '+num(x.weight,1)+' kg':'')).join('<br>')+'</em></div>').join('')+'</section>';});
 E.forEach(e=>h+='<div class="m2-entry"><span><b>'+esc(e.sport)+'</b><small>'+num(e.min)+' Min.'+(e.km?' · '+num(e.km,1)+' km':'')+'</small></span></div>');
 if(!S.length&&p)h+='<p>'+(p.rest?'Geplant: Ruhetag':'Geplant: '+esc(p.title))+'</p>';
 if(!S.length&&!E.length&&!V.length&&!p&&matchKey()!==k)h+='<p>Kein Training eingetragen.</p>';
 if(food.length||rec)h+='<p>'+[food.length?num(food.reduce((a,x)=>a+(+x.kcal||0),0))+' kcal, '+num(food.reduce((a,x)=>a+(+x.protein||0),0))+' g Protein erfasst':'',rec?num(rec.sleep,1)+' Std. Schlaf':''].filter(Boolean).join(' · ')+'</p>';
 if(k<=t){const n=notes()[k]||{};h+='<section class="cal-n"><h3>Wie war der Tag?</h3><div role="group" aria-label="Wie war der Tag?">'+MOOD.map((e,i)=>'<button type="button" data-nm="'+(i+1)+'" aria-pressed="'+(n.m===i+1)+'" aria-label="'+MT[i]+'">'+e+'</button>').join('')+'</div><textarea id="calNote" rows="2" maxlength="400" placeholder="Notiz, z. B. Training lief super" aria-label="Notiz">'+esc(n.t||'')+'</textarea></section>';}
 h+='<div class="k-act">'+(k<=t?'<button type="button" class="secondary" data-xnew>Training nachtragen</button><button type="button" class="secondary" data-copen>Tag öffnen</button>':'')+'<button type="button" class="secondary'+' t-wide" data-cev>Termin eintragen</button></div>';
 return h;
}
function open(k){
 sel=DAY.test(k||'')?k:sel||todayKey();month=sel.slice(0,7);
 const b=sheet('Kalender','<div id="calG"></div><div id="calD"></div>',{tall:true}),show=()=>{$('calG').innerHTML=grid();$('calD').innerHTML=detail();};show();
 b.addEventListener('change',e=>{if(e.target.id==='calNote'){setNote(sel,{t:e.target.value.trim()});$('calG').innerHTML=grid();toast('Notiz gespeichert');}});
 let x0=null;$('calG').addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});$('calG').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-(x0??0);if(x0!==null&&Math.abs(d)>70)go(d<0?1:-1);x0=null;});
 const go=n=>{const f=parse(month+'-01');month=mfitDateKey(new Date(f.getFullYear(),f.getMonth()+n,1)).slice(0,7);$('calG').innerHTML=grid();};
 b.addEventListener('click',ev=>{const q=ev.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.nm){const v=Number(d.nm),o=notes()[sel]?.m;setNote(sel,{m:o===v?0:v});show();return;}
  if(d.cd){sel=d.cd;show();}else if(d.cm)go(Number(d.cm));
  else if(d.cs)edit(sel,sess(sel)[d.cs]);
  else if('xnew' in d)edit(sel,null);
  else if('copen' in d){closeSheet();window.mfit194Navigate('today','');U.setDay(sel);}
  else if('cev' in d)addEvent(sel);
  else if(d.ce){const l=events(),i=l.findIndex(e=>String(e.id)===d.ce),o=l.splice(i,1)[0];write('mfit_events_v237',l);show();U.refresh();toast('Termin gelöscht',{label:'Rückgängig',run:()=>{write('mfit_events_v237',[...events(),o]);U.refresh();if($('calD'))show();}});}
 });
}
function addEvent(k){
 let ty='spiel';const b=sheet('Termin eintragen','<div class="f-chips">'+Object.keys(TYPES).map(x=>'<button type="button" data-ty="'+x+'" aria-pressed="'+(x===ty)+'">'+TYPES[x]+'</button>').join('')+'</div><label for="evD">Tag</label><input id="evD" type="date" value="'+k+'"><label for="evT">Uhrzeit (wenn du sie weißt)</label><input id="evT" type="time"><label for="evN">Beschreibung</label><input id="evN" maxlength="60" placeholder="z. B. Heimspiel"><button type="button" class="m2-block" data-ok>Speichern</button>');
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.ty){ty=q.dataset.ty;b.querySelectorAll('[data-ty]').forEach(x=>x.setAttribute('aria-pressed',x===q));}else if('ok' in q.dataset){const d=$('evD').value;if(!DAY.test(d))return toast('Bitte einen Tag wählen.');if(write('mfit_events_v237',[...events(),{id:Date.now(),date:d,time:$('evT').value,type:ty,title:$('evN').value.trim()}].slice(-MFIT_KEEP))){U.refresh();open(d);toast('Termin gespeichert');}}});
}
/* ---------- edit or add a saved workout ---------- */
function edit(k,s,draft){
 const t=draft||(s?{title:s.title,min:s.min,rows:s.rows.map(r=>({...r}))}:{title:'Training',min:45,rows:[]}),b=sheet(s?'Training bearbeiten':'Training nachtragen','<p>'+long(k)+'</p><label for="edT">Name</label><input id="edT" maxlength="60" value="'+esc(t.title)+'"><label for="edM">Dauer in Minuten</label><input id="edM" inputmode="numeric" value="'+(t.min||'')+'"><div id="edR"></div><button type="button" class="secondary m2-block" data-add>'+ico('plus')+'Übung hinzufügen</button><button type="button" class="m2-block" data-ok>Speichern</button>'+(s?'<button type="button" class="m2-link" data-del>Training löschen</button>':''),{tall:true});
 const show=()=>{$('edR').innerHTML=t.rows.length?'<div class="ed-h" aria-hidden="true"><span>Sätze</span><span>Wdh. / Sek.</span><span>kg</span></div>'+t.rows.map((r,i)=>'<div class="ed-r"><b>'+esc(r.exercise)+'</b><div><input inputmode="numeric" data-r="'+i+'" data-f="sets" value="'+(+r.sets||1)+'" aria-label="Sätze '+esc(r.exercise)+'"><input inputmode="numeric" data-r="'+i+'" data-f="reps" value="'+(+r.reps||0)+'" aria-label="Wiederholungen '+esc(r.exercise)+'"><input inputmode="decimal" data-r="'+i+'" data-f="weight" value="'+(+r.weight?String(r.weight).replace('.',','):'')+'" placeholder="–" aria-label="Gewicht '+esc(r.exercise)+'"><button type="button" class="m2-icon ghost" data-x="'+i+'" aria-label="'+esc(r.exercise)+' entfernen">'+ico('x')+'</button></div></div>').join(''):'<p class="m2-empty">Füge die Übungen hinzu, die du gemacht hast.</p>';};
 const keep=()=>{t.title=$('edT').value.trim()||'Training';t.min=Math.max(0,Math.min(600,parseInt($('edM').value)||0));b.querySelectorAll('[data-r]').forEach(i=>{const v=parseFloat(i.value.replace(',','.'))||0;t.rows[i.dataset.r][i.dataset.f]=i.dataset.f==='weight'?Math.max(0,Math.min(1000,v)):Math.max(1,Math.min(i.dataset.f==='sets'?50:9999,Math.round(v)));});};
 const store=(rows,msg)=>{const before=workoutLogs.slice(),ids=new Set(s?s.rows:[]),next=[...workoutLogs.filter(x=>!ids.has(x)),...rows];if(!write('mfit_workout_logs',next))return;workoutLogs.splice(0,workoutLogs.length,...next);window.renderFitness?.();U.refresh();open(k);toast(msg,{label:'Rückgängig',run:()=>{if(write('mfit_workout_logs',before)){workoutLogs.splice(0,workoutLogs.length,...before);window.renderFitness?.();U.refresh();if($('calD'))open(k);}}});};
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.x){keep();t.rows.splice(d.x,1);show();}
  else if('add' in d){keep();window.mfitSession.pick(x=>{const l=workoutLogs.filter(r=>r.exercise===x.name).at(-1);t.rows.push({exercise:x.name,muscle:mapMuscle(x.muscle),sets:3,reps:+l?.reps||parseInt(x.reps)||10,weight:+l?.weight||0,unit:x.unit||l?.unit||'Wdh.'});editAgain();});}
  else if('del' in d)store([],'Training gelöscht');
  else if('ok' in d){keep();if(!t.rows.length)return toast('Bitte mindestens eine Übung eintragen.');const id=s?.id||'nach-'+Date.now();store(t.rows.map(r=>({...r,id:r.id||Date.now()+Math.random(),date:k,sessionId:id,sessionTitle:t.title,minutes:t.min})),s?'Training geändert':'Training eingetragen');}
 });
 const editAgain=()=>edit(k,s,t);
 show();
}
/* next own dates for Today */
function todayCard(k){const t=todayKey();if(k!==t)return '';const l=events().filter(e=>e.date===t||e.date===shift(t,1)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,3);return l.map(e=>'<button type="button" class="cal-t" data-cal="'+esc(e.date)+'"><small>'+(e.date===t?'Heute':'Morgen')+(e.time?', '+e.time:'')+'</small><b>'+esc(e.title||TYPES[e.type])+'</b></button>').join('');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cal]');if(b)open(b.dataset.cal);});
window.mfitCalendar={open,todayCard,matchSoon(){const t=todayKey(),d=events().filter(e=>e.type==='spiel'&&e.date>=t&&e.date<=shift(t,2)).map(e=>e.date).sort()[0];return d||null;}};
U.refresh();
})();
