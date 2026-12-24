/* MFit v210 — full-screen workout mode with set table, last values, rest timer and summary.
   Draft: mfit_session_v210. Finished sets go to the existing mfit_workout_logs. */
(function(){
'use strict';
const KEY='mfit_session_v210',U=window.mfitUI,{ico,esc,num,toast,sheet,closeSheet,mapMuscle}=U;
let s=null,tick=null,root=null;
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&Number.isFinite(v.startedAt)&&Array.isArray(v.ex))s=v;}catch(e){}
const save=()=>{try{s?localStorage.setItem(KEY,JSON.stringify(s)):localStorage.removeItem(KEY)}catch(e){toast('Entwurf konnte nicht gespeichert werden.')}};
const clock=n=>{n=Math.max(0,Math.floor(n));const h=Math.floor(n/3600),m=Math.floor(n/60)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(n%60).padStart(2,'0')};
const same=(a,b)=>String(a).trim().toLocaleLowerCase('de')===String(b).trim().toLocaleLowerCase('de');
function lastSets(name){
 const rows=workoutLogs.filter(x=>same(x.exercise,name)&&x.date);if(!rows.length)return [];
 const d=rows.reduce((m,x)=>x.date>m?x.date:m,''),day=rows.filter(x=>x.date===d),id=day.at(-1).sessionId;
 return day.filter(x=>x.sessionId===id).flatMap(x=>Array.from({length:Math.min(20,Number(x.sets)||1)},()=>({kg:Number(x.weight)||0,reps:Number(x.reps)||0})));
}
function makeEx(e){
 const prev=lastSets(e.name),n=Math.max(1,Math.min(12,Number(e.sets)||3)),target=(String(e.reps||'10').match(/\d+/)||['10'])[0];
 return {name:e.name,muscle:mapMuscle(e.muscle),unit:e.unit||'Wdh.',hint:e.hint||'',target:String(e.reps||''),sets:Array.from({length:n},(_,i)=>{const p=prev[i]||prev.at(-1);return {kg:p&&p.kg?String(p.kg):'',reps:p?String(p.reps):target,done:false,prev:prev[i]?(prev[i].kg?num(prev[i].kg,1)+' × ':'')+prev[i].reps:'–'}})};
}
const counts=()=>({done:s.ex.reduce((a,e)=>a+e.sets.filter(x=>x.done).length,0),total:s.ex.reduce((a,e)=>a+e.sets.length,0)});
const vol=()=>s.ex.reduce((a,e)=>a+(e.unit==='Wdh.'?e.sets.reduce((b,x)=>b+(x.done?(parseFloat(x.kg)||0)*(parseInt(x.reps)||0):0),0):0),0);
function start(title,ex){
 if(s){open();toast('Es läuft bereits ein Training.');return;}
 s={startedAt:Date.now(),title,ex:ex.map(makeEx),rest:90,restEnd:0};save();open();if(!ex.length)picker();
}
function ensure(){
 if(root)return;root=document.createElement('div');root.className='m2-session';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Training');document.body.appendChild(root);
 root.addEventListener('click',onClick);
 root.addEventListener('input',e=>{const i=e.target.closest('[data-f]');if(!i)return;const st=s.ex[i.dataset.e].sets[i.dataset.s];const old=st[i.dataset.f],v=i.value.replace(',','.');st[i.dataset.f]=v;
  if(i.dataset.f==='kg')s.ex[i.dataset.e].sets.forEach((x,j)=>{if(j>Number(i.dataset.s)&&!x.done&&x.kg===old){x.kg=v;const el=root.querySelector('[data-f="kg"][data-e="'+i.dataset.e+'"][data-s="'+j+'"]');if(el)el.value=v;}});
  save();stats();});
 const mini=document.createElement('button');mini.type='button';mini.id='m2Mini';mini.innerHTML='<span></span><b></b><em>Öffnen</em>';mini.onclick=open;document.body.appendChild(mini);
}
function open(){if(!s)return;ensure();closeSheet();draw();root.classList.add('on');document.body.classList.add('m2-lock');run();}
function minimize(){root.classList.remove('on');document.body.classList.remove('m2-lock');run();U.refresh();}
function draw(){
 const top=root.querySelector('.m2-s-body')?.scrollTop||0;
 root.innerHTML='<div class="m2-s-head"><button type="button" class="m2-icon" data-a="min" aria-label="Training minimieren"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg></button><div><b>'+esc(s.title)+'</b><small class="m2-s-time">0:00</small></div><button type="button" data-a="finish">Beenden</button></div>'
 +'<div class="m2-s-stats"><span><b data-v="done"></b><small>Sätze</small></span><span><b data-v="vol"></b><small>kg bewegt</small></span><span><b data-v="time" class="m2-s-time"></b><small>Dauer</small></span></div><span class="m2-bar"><span data-v="bar"></span></span>'
 +'<div class="m2-s-body">'+s.ex.map((e,i)=>'<section class="m2-ex"><div class="m2-ex-head">'+mfitFigure(e.name,e.muscle,'sm')+'<div><h2>'+esc(e.name)+'</h2><small>'+esc(e.muscle)+(e.target?' · Ziel '+esc(e.target)+' '+e.unit:'')+'</small></div><button type="button" class="m2-icon ghost" data-a="rm" data-e="'+i+'" aria-label="'+esc(e.name)+' entfernen">'+ico('trash')+'</button></div>'+(e.hint?'<details class="m2-hint"><summary>Ausführung</summary><p>'+esc(e.hint)+'</p></details>':'')
 +'<div class="m2-set head" aria-hidden="true"><span>Satz</span><span>Zuletzt</span><span>kg</span><span>'+e.unit+'</span><span></span></div>'
 +e.sets.map((x,j)=>'<div class="m2-set'+(x.done?' done':'')+'"><span>'+(j+1)+'</span><span>'+esc(x.prev)+'</span><input inputmode="decimal" autocomplete="off" aria-label="Satz '+(j+1)+' Gewicht in kg" placeholder="–" value="'+esc(x.kg)+'" data-f="kg" data-e="'+i+'" data-s="'+j+'"><input inputmode="numeric" autocomplete="off" aria-label="Satz '+(j+1)+' '+e.unit+'" value="'+esc(x.reps)+'" data-f="reps" data-e="'+i+'" data-s="'+j+'"><button type="button" data-a="tick" data-e="'+i+'" data-s="'+j+'" aria-pressed="'+x.done+'" aria-label="Satz '+(j+1)+' erledigt">'+ico('check')+'</button></div>').join('')
 +'<div class="m2-ex-foot"><button type="button" class="secondary" data-a="addset" data-e="'+i+'">Satz hinzufügen</button>'+(e.sets.length>1?'<button type="button" class="secondary" data-a="rmset" data-e="'+i+'">Letzten entfernen</button>':'')+'</div></section>').join('')
 +(s.ex.length?'':'<p class="m2-empty">Füge deine erste Übung hinzu. MFit zeigt dir dann deine Werte vom letzten Mal.</p>')
 +'<button type="button" class="'+(s.ex.length?'secondary ':'')+'m2-block" data-a="add">'+ico('plus')+'Übung hinzufügen</button><button type="button" class="m2-discard" data-a="discard">Training verwerfen</button></div>'
 +'<div class="m2-rest" hidden><div><small>Pause</small><b></b></div><button type="button" class="secondary" data-a="r-">−15</button><button type="button" class="secondary" data-a="r+">+15</button><button type="button" data-a="rskip">Weiter</button><span class="m2-bar"><span></span></span></div>';
 root.querySelector('.m2-s-body').scrollTop=top;stats();paint();
}
function stats(){const c=counts(),q=v=>root.querySelector('[data-v="'+v+'"]');q('done').textContent=c.done+' / '+c.total;q('vol').textContent=num(vol());q('bar').style.width=(c.total?c.done/c.total*100:0)+'%';}
let audio=null;
function beep(){try{if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.setValueAtTime(.18,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.5);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.5);}catch(e){}}
function paint(){
 if(!s)return;const t=clock((Date.now()-s.startedAt)/1000);root.querySelectorAll('.m2-s-time').forEach(x=>x.textContent=t);
 const r=root.querySelector('.m2-rest'),left=Math.ceil((s.restEnd-Date.now())/1000);
 if(s.restEnd&&left<=0){s.restEnd=0;save();beep();if(localStorage.getItem('mfit_vibration_enabled')!=='false')navigator.vibrate?.([160,80,160]);toast('Pause vorbei');}
 if(r){r.hidden=!s.restEnd;if(s.restEnd){r.querySelector('b').textContent=clock(left);r.querySelector('.m2-bar span').style.width=Math.min(100,left/s.rest*100)+'%';}}
 const m=document.getElementById('m2Mini'),show=!root.classList.contains('on');m.classList.toggle('on',show);document.body.classList.toggle('m2-hasmini',show);m.querySelector('span').textContent=s.restEnd?'Pause '+clock(left):t;m.querySelector('b').textContent=s.title;
}
function run(){clearInterval(tick);tick=null;if(s){paint();tick=setInterval(paint,500);}else{document.getElementById('m2Mini')?.classList.remove('on');document.body.classList.remove('m2-hasmini');}}
function onClick(ev){
 const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,e=s.ex[b.dataset.e];
 if(a==='min')minimize();
 else if(a==='tick'){const x=e.sets[b.dataset.s];if(!x.done&&!(parseInt(x.reps)>0)){toast('Bitte zuerst '+(e.unit==='Wdh.'?'Wiederholungen':'einen Wert')+' eintragen.');return;}x.done=!x.done;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();}catch(_){}
  if(x.done){const next=e.sets[Number(b.dataset.s)+1];if(next&&!next.done&&!next.kg&&x.kg)next.kg=x.kg;s.restEnd=counts().done<counts().total?Date.now()+s.rest*1000:0;navigator.vibrate?.(20);}
  save();draw();}
 else if(a==='addset'){const l=e.sets.at(-1);e.sets.push({kg:l.kg,reps:l.reps,done:false,prev:'–'});save();draw();}
 else if(a==='rmset'){e.sets.pop();save();draw();}
 else if(a==='rm'){if(e.sets.some(x=>x.done)&&!confirm(e.name+' mit erledigten Sätzen entfernen?'))return;s.ex.splice(b.dataset.e,1);save();draw();}
 else if(a==='add')picker();
 else if(a==='r-'||a==='r+'){const d=a==='r+'?15:-15;s.rest=Math.max(15,Math.min(600,s.rest+d));s.restEnd=Math.max(Date.now()+1000,s.restEnd+d*1000);save();paint();}
 else if(a==='rskip'){s.restEnd=0;save();paint();}
 else if(a==='discard'){if(confirm('Dieses Training verwerfen? Die Sätze werden nicht gespeichert.')){end();toast('Training verworfen');}}
 else if(a==='finish')finish();
}
function end(){s=null;save();root.classList.remove('on');document.body.classList.remove('m2-lock');run();U.refresh();}
function picker(){
 const lib=(window.mfitAllExercises?.()||[]).map(e=>({name:e.name,muscle:mapMuscle(e.muscle),eq:e.equipment||''})),seen=new Set(lib.map(x=>x.name.toLowerCase()));
 workoutLogs.slice().reverse().forEach(x=>{const k=String(x.exercise||'').toLowerCase();if(k&&!seen.has(k)){seen.add(k);lib.unshift({name:x.exercise,muscle:x.muscle||'Ganzkörper',eq:'Schon trainiert'});}});
 const b=sheet('Übung hinzufügen','<input id="m2Pick" type="search" placeholder="Übung oder Muskel suchen" aria-label="Übung suchen" autocomplete="off"><div class="m2-picklist"></div>',{tall:true}),list=b.querySelector('.m2-picklist'),inp=b.querySelector('#m2Pick');
 let hits=[];const show=()=>{const q=inp.value.trim().toLocaleLowerCase('de');hits=lib.filter(x=>!q||(x.name+' '+x.muscle+' '+x.eq).toLocaleLowerCase('de').includes(q)).slice(0,60);list.innerHTML=hits.map((x,i)=>'<button type="button" data-i="'+i+'">'+mfitThumb(x.name)+'<span><b>'+esc(x.name)+'</b><small>'+esc(x.muscle)+(x.eq?' · '+esc(x.eq):'')+'</small></span></button>').join('')+(q&&!lib.some(x=>same(x.name,q))?'<button type="button" data-new><b>„'+esc(inp.value.trim())+'“ anlegen</b><small>Eigene Übung</small></button>':'');};
 show();inp.addEventListener('input',show);
 list.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const x='new' in t.dataset?{name:inp.value.trim().slice(0,120),muscle:'Ganzkörper'}:hits[t.dataset.i];s.ex.push(makeEx({...x,sets:3,reps:'10'}));save();closeSheet();draw();document.body.classList.add('m2-lock');const bd=root.querySelector('.m2-s-body');bd.scrollTop=bd.scrollHeight;});
}
function finish(){
 const c=counts();if(!c.done){toast('Hake zuerst mindestens einen Satz ab.');return;}
 const min=Math.max(1,Math.round((Date.now()-s.startedAt)/60000)),v=vol(),best=[];
 s.ex.forEach(e=>{const d=e.sets.filter(x=>x.done);if(!d.length)return;const old=workoutLogs.filter(x=>same(x.exercise,e.name)),ow=Math.max(0,...old.map(x=>Number(x.weight)||0)),or=Math.max(0,...old.filter(x=>!(Number(x.weight)>0)).map(x=>Number(x.reps)||0)),nw=Math.max(...d.map(x=>parseFloat(x.kg)||0)),nr=Math.max(...d.map(x=>parseInt(x.reps)||0));if(old.length&&nw>ow)best.push([e.name,num(nw,1)+' kg']);else if(old.length&&!nw&&!ow&&nr>or)best.push([e.name,nr+' '+e.unit]);});
 const open=c.total-c.done,b=sheet('Training abschließen','<div class="m2-sum big"><span><b>'+min+'</b><small>Minuten</small></span><span><b>'+c.done+'</b><small>'+(c.done===1?'Satz':'Sätze')+'</small></span><span><b>'+num(v)+'</b><small>kg bewegt</small></span></div>'+(best.length?'<div class="m2-best"><b>Neue Bestleistung</b>'+best.map(x=>'<div><span>'+esc(x[0])+'</span><em>'+esc(x[1])+'</em></div>').join('')+'</div>':'')+(open?'<p class="m2-fine">'+open+' offene '+(open===1?'Satz wird':'Sätze werden')+' nicht gespeichert.</p>':'')+'<button type="button" class="m2-block" data-ok>Training speichern</button><button type="button" class="secondary m2-block" data-close>Weiter trainieren</button>');
 b.querySelector('[data-ok]').onclick=()=>{
  const date=mfitDateKey(new Date(s.startedAt)),id='live-'+s.startedAt,rows=[];
  s.ex.forEach(e=>e.sets.filter(x=>x.done).forEach(x=>{const weight=Math.min(1000,Math.max(0,parseFloat(x.kg)||0)),reps=Math.max(1,parseInt(x.reps)||1),p=rows.at(-1);if(p&&p.exercise===e.name&&p.weight===weight&&p.reps===reps)p.sets++;else rows.push({id:Date.now()+Math.random(),exercise:e.name,muscle:e.muscle,date,sets:1,reps,weight,unit:e.unit,sessionId:id,sessionTitle:s.title,minutes:min});}));
  const next=[...workoutLogs,...rows].slice(-500);
  try{localStorage.setItem('mfit_workout_logs',JSON.stringify(next));}catch(err){toast('Speichern fehlgeschlagen. Dein Training bleibt als Entwurf erhalten.');return;}
  workoutLogs.splice(0,workoutLogs.length,...next);closeSheet();end();window.renderFitness?.();toast('Training gespeichert');
 };
}
function add(e){if(!s){start(e.name,[e]);return;}s.ex.push(makeEx(e));save();open();const bd=root.querySelector('.m2-s-body');bd.scrollTop=bd.scrollHeight;}
window.mfitSession={start,open,add,active:()=>s?{title:s.title,...counts()}:null};
if(s){ensure();run();}
})();
