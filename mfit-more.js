/* MFit v231: habits, weight trend, weekly and monthly review, badges, share pictures.
   New keys: mfit_habits_v231 {list:[{id,name}],log:{day:[id]}}, mfit_badges_v231 {id:day}. */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const shift=mfitAddDays,parse=mfitParseDate,wk=k=>shift(k,-((parse(k).getDay()+6)%7)),fmt=(k,o={day:'numeric',month:'short'})=>parse(k).toLocaleDateString('de-AT',o);
const end=()=>{const v=read('mfit_endurance_v210',[]);return Array.isArray(v)?v.filter(x=>x&&typeof x.date==='string'):[]},vol=r=>r.reduce((s,x)=>s+(+x.sets||0)*(+x.reps||0)*(+x.weight||0),0),sum=(r,f)=>r.reduce((s,x)=>s+(Number(x[f])||0),0);
const between=(r,a,b)=>r.filter(x=>x.date>=a&&x.date<=b);
const plural=(n,a,b)=>num(n)+' '+(n===1?a:b);

/* ---------- habits ---------- */
const DEF=[{id:'h1',name:'10 Min. Beweglichkeit'},{id:'h2',name:'Vor Mitternacht schlafen'},{id:'h3',name:'Obst oder Gemüse zu jeder Mahlzeit'}];
const habits=()=>{const v=read('mfit_habits_v231',null)||{};return {list:Array.isArray(v.list)?v.list.filter(x=>x&&x.id&&x.name):null,log:v.log&&typeof v.log==='object'?v.log:{}}};
function habitsCard(k){
 const h=habits();if(!h.list)return k===todayKey()?'<section class="m2-block-card"><div class="m2-rowhead"><h2>Gewohnheiten</h2></div><p class="m2-empty">Hak jeden Tag ab, was dir wichtig ist, zum Beispiel Schlaf oder Beweglichkeit.</p><button type="button" class="secondary m2-block" data-mx="habits">Gewohnheiten auswählen</button></section>':'';
 if(!h.list.length)return '';
 const on=h.log[k]||[],ws=wk(k);
 return '<section class="m2-block-card h-card"><div class="m2-rowhead"><h2>Gewohnheiten</h2><button type="button" class="m2-link" data-mx="habits">Ändern</button></div>'+h.list.map(x=>'<button type="button" class="h-row" data-habit="'+esc(x.id)+'" data-k="'+k+'" aria-pressed="'+on.includes(x.id)+'"><i>'+ico('check')+'</i><span>'+esc(x.name)+'</span><em aria-label="Diese Woche">'+Array.from({length:7},(_,i)=>'<u class="'+((h.log[shift(ws,i)]||[]).includes(x.id)?'on':'')+'"></u>').join('')+'</em></button>').join('')+'</section>';
}
function editHabits(){
 const h=habits();let l=(h.list||DEF).map(x=>({...x}));const b=sheet('Gewohnheiten','<p>Zwei bis vier reichen. Kleine Dinge, die du fast jeden Tag schaffst.</p><div id="hList"></div><div class="h-add"><input id="hNew" maxlength="50" placeholder="Eigene Gewohnheit" aria-label="Eigene Gewohnheit"><button type="button" class="m2-icon" data-add aria-label="Hinzufügen">'+ico('plus')+'</button></div><button type="button" class="m2-block" data-ok>Speichern</button>');
 const show=()=>$('hList').innerHTML=l.map((x,i)=>'<div class="m2-entry"><span><b>'+esc(x.name)+'</b></span><button type="button" class="m2-icon ghost" data-x="'+i+'" aria-label="'+esc(x.name)+' entfernen">'+ico('trash')+'</button></div>').join('');show();
 const add=()=>{const n=$('hNew').value.trim();if(!n)return;if(l.length>=8){toast('Höchstens 8 Gewohnheiten.');return;}l.push({id:'h'+Date.now().toString(36),name:n});$('hNew').value='';show();};
 $('hNew').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add();}});
 b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if('add' in t.dataset)add();else if(t.dataset.x){l.splice(t.dataset.x,1);show();}else if('ok' in t.dataset){add();if(write('mfit_habits_v231',{list:l,log:h.log})){closeSheet();U.refresh();}}});
}

/* ---------- weight trend ---------- */
function trend(){const w=weightHistory.filter(x=>/^\d{4}-/.test(x.date)&&x.weight>0).slice().sort((a,b)=>a.date.localeCompare(b.date));let t=null,ld=null;return w.map(x=>{const gap=ld?Math.max(1,Math.round((parse(x.date)-parse(ld))/864e5)):1;t=t==null?+x.weight:t+(x.weight-t)*(1-Math.pow(.85,gap));ld=x.date;return {date:x.date,w:+x.weight,t};});}
function weightCard(){
 const page=$('mfit197-progress-body');if(!page)return;let el=$('m2WeightCard');if(!el){el=document.createElement('div');el.id='m2WeightCard';const h=page.querySelector('.m2-pagetitle');h?h.after(el):page.prepend(el);}
 const a=trend(),from=shift(todayKey(),-89),p=a.filter(x=>x.date>=from);
 if(p.length<2){el.innerHTML='<section class="m2-block-card"><h2>Gewichtstrend</h2><p class="m2-empty">Ab zwei Einträgen siehst du hier eine geglättete Kurve. Tagesschwankungen durch Wasser und Essen fallen dann weniger auf.</p><button type="button" class="secondary m2-block" data-mx="weight">Gewicht eintragen</button>'+(weightHistory.length?'<button type="button" class="secondary m2-block" data-mx="weights">Alle Gewichte</button>':'')+'</section>';return;}
 const W=340,H=190,L=36,R=12,T=14,B=26,vs=p.flatMap(x=>[x.w,x.t]),lo=Math.floor(Math.min(...vs)-.5),hi=Math.ceil(Math.max(...vs)+.5),t0=+parse(p[0].date),t1=+parse(p.at(-1).date),x=k=>L+(parse(k)-t0)/Math.max(1,t1-t0)*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(H-T-B),l=p.at(-1);
 const m=p.filter(q=>q.date<=shift(l.date,-28)).at(-1),d=m?l.t-m.t:null;
 el.innerHTML='<section class="m2-block-card"><div class="m2-charthead"><div><small>Gewichtstrend</small><b>'+num(l.t,1)+' kg</b></div>'+(d!=null?'<span>'+(d>0?'+':'')+num(d,1)+' kg in 4 Wochen</span>':'')+'</div><svg class="m2-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gewichtstrend von '+num(p[0].t,1)+' auf '+num(l.t,1)+' kg">'+[lo,(lo+hi)/2,hi].map(v=>'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+num(v,1)+'</text>').join('')+p.map(q=>'<circle class="w-dot" cx="'+x(q.date).toFixed(1)+'" cy="'+y(q.w).toFixed(1)+'" r="3"/>').join('')+'<polyline points="'+p.map(q=>x(q.date).toFixed(1)+','+y(q.t).toFixed(1)).join(' ')+'"/><text x="'+L+'" y="'+(H-6)+'">'+fmt(p[0].date,{day:'numeric',month:'numeric'})+'</text><text x="'+(W-R)+'" y="'+(H-6)+'" text-anchor="end">'+fmt(l.date,{day:'numeric',month:'numeric'})+'</text></svg><p class="m2-fine">Punkte sind deine Messungen, die Linie ist der geglättete Trend der letzten 90 Tage.</p><button type="button" class="secondary m2-block" data-mx="weight">Gewicht eintragen</button><button type="button" class="secondary m2-block" data-mx="weights">Alle Gewichte</button></section>';
}

/* ---------- numbers for a period ---------- */
function stats(a,b){
 const w=between(workoutLogs,a,b),e=between(end(),a,b),food=between(data,a,b),days=new Set([...w,...e].map(x=>x.date)),sess=new Map();w.forEach(x=>sess.set(x.sessionId||x.date,Number(x.minutes)||0));
 const fd=new Set(food.map(x=>x.date)),mus={};w.forEach(x=>{const m=U.mapMuscle(x.muscle||'Ganzkörper');mus[m]=(mus[m]||0)+(+x.sets||1);});
 const e1=x=>+x.weight>0?+x.weight*(+x.reps>1?1+Math.min(12,+x.reps)/30:1):0,rec=[];
 [...new Set(w.map(x=>x.exercise))].forEach(n=>{const old=workoutLogs.filter(x=>x.exercise===n&&x.date<a),now=w.filter(x=>x.exercise===n);if(!old.length)return;const wt=now.some(x=>+x.weight>0)&&old.some(x=>+x.weight>0),f=wt?e1:x=>+x.weight>0?0:+x.reps||0,o=Math.max(...old.map(f)),q=Math.max(...now.map(f));if(o>0&&q>o*1.001)rec.push({name:n,pct:(q/o-1)*100,wt,top:now.reduce((m,x)=>f(x)>f(m)?x:m),unit:now[0].unit||'Wdh.'});});
 rec.sort((x,y)=>y.pct-x.pct);
 return {days:days.size,sessions:sess.size+e.length,min:[...sess.values()].reduce((s,x)=>s+x,0)+sum(e,'min'),vol:vol(w),sets:sum(w,'sets'),km:sum(e,'km'),foodDays:fd.size,protein:fd.size?sum(food,'protein')/fd.size:0,fiber:fd.size?sum(food,'fiber')/fd.size:0,fna:!!window.mfitFiber?.gaps(food).length,mus:Object.entries(mus).sort((x,y)=>y[1]-x[1]),rec,recovery:between(recoveryLogs,a,b)};
}
const recText=r=>r.name+': '+(r.wt?num(r.top.weight,1)+' kg × '+num(r.top.reps):num(r.top.reps)+' '+r.unit);
const goalN=()=>Math.max(1,Math.min(7,Number(localStorage.getItem('mfit_weekly_training_goal_v192'))||3));
function hint(s,p,now){
 if(now&&s.days<goalN())return s.days?'Noch '+plural(goalN()-s.days,'Trainingstag','Trainingstage')+' bis zu deinem Wochenziel.':'Die Woche ist noch offen. Such dir einen Tag für die erste Einheit.';
 if(!s.sessions)return 'Plane zwei feste Termine für die nächste Woche. Kurz zählt auch.';
 const sl=s.recovery.length?sum(s.recovery,'sleep')/s.recovery.length:0;
 if(sl&&sl<7)return 'Du hast im Schnitt '+num(sl,1)+' Stunden geschlafen. Etwas mehr Schlaf bringt dir gerade am meisten.';
 if(p.vol&&s.vol>p.vol*1.4)return 'Du hast viel mehr bewegt als in der Woche davor. Eine etwas leichtere Woche tut jetzt gut.';
 if(s.days<goalN())return 'Dir haben '+plural(goalN()-s.days,'Trainingstag','Trainingstage')+' auf dein Ziel gefehlt. Mit „Wenig Zeit“ geht auch eine 15-Minuten-Einheit.';
 const have=s.mus.map(x=>x[0]);const miss=['Beine','Rücken','Brust'].find(m=>!have.includes(m));if(have.length&&miss)return 'Nimm nächste Woche auch '+(miss==='Beine'?'die Beine':miss==='Rücken'?'den Rücken':'die Brust')+' dazu.';
 return 'Ziel erreicht. Mach genau so weiter.';
}
function weekReview(a){
 const b=shift(a,6),s=stats(a,b),p=stats(shift(a,-7),shift(a,-1)),cmp=(x,y,u='')=>y?'<small>Vorwoche '+num(y)+u+'</small>':'<small>&nbsp;</small>';
 return '<div class="m2-rowhead"><button type="button" class="m2-icon" data-wr="'+shift(a,-7)+'" aria-label="Vorherige Woche">'+ico('left')+'</button><h2>'+(a===wk(todayKey())?'Diese Woche':fmt(a)+' – '+fmt(b))+'</h2><button type="button" class="m2-icon" data-wr="'+shift(a,7)+'" aria-label="Nächste Woche"'+(a===wk(todayKey())?' disabled':'')+'>'+ico('right')+'</button></div><div class="r-grid"><div><b>'+s.days+' / '+goalN()+'</b><span>Trainingstage</span>'+cmp(s.days,p.days)+'</div><div><b>'+num(s.vol)+' kg</b><span>bewegt</span>'+cmp(s.vol,p.vol,' kg')+'</div><div><b>'+num(s.min)+'</b><span>Trainingsminuten</span>'+cmp(s.min,p.min)+'</div><div><b>'+(s.foodDays?num(s.protein)+' g':'–')+'</b><span>Protein am Tag</span><small>'+(s.foodDays?plural(s.foodDays,'Tag','Tage')+' erfasst':'Nichts erfasst')+'</small></div>'+(s.foodDays?'<div class="r-fi"><b>'+(s.fna?'≥ ':'')+num(s.fiber)+' g</b><span>Ballaststoffe am Tag</span><small>Ziel: '+(window.mfitFiber?.goal()||30)+' g</small></div>':'')+'</div>'+(s.rec.length?'<h3>Neue Bestwerte</h3><ul class="r-list">'+s.rec.slice(0,4).map(r=>'<li>'+esc(recText(r))+'</li>').join('')+'</ul>':'')+'<p class="r-hint">'+esc(hint(s,p,a===wk(todayKey())))+'</p>';
}
let wrWeek=null;
function reports(){
 const page=$('mfit197-progress-reports');if(!page)return;let el=$('m2Reports');if(!el){el=document.createElement('div');el.id='m2Reports';const h=page.querySelector('.m2-pagetitle');h?h.after(el):page.prepend(el);}
 const n=parse(todayKey()),mo=o=>new Date(n.getFullYear(),n.getMonth()+o,1);
 el.innerHTML='<section class="m2-block-card">'+weekReview(wrWeek||wk(todayKey()))+'</section>'+(between([...workoutLogs,...data,...end()],yearNo()+'-01-01',yearNo()+'-12-31').length?'<button type="button" class="r-banner" data-yr><span><small>Jahresrückblick</small><b>Dein '+yearNo()+'</b></span>'+ico('play')+'</button>':'')+'<div class="r-months">'+[-1,0].map(o=>'<button type="button" data-month="'+o+'"><small>Monatsrückblick</small><b>'+mo(o).toLocaleDateString('de-AT',{month:'long'})+'</b><span>'+ico('play')+'Ansehen</span></button>').join('')+'</div>';
}

/* ---------- monthly story ---------- */
const TON=[[1000,'ein Kleinwagen'],[5000,'ein Elefant'],[12000,'ein Linienbus'],[40000,'ein voller Lkw'],[80000,'eine Lokomotive']];
function story(o){
 const n=parse(todayKey()),d0=new Date(n.getFullYear(),n.getMonth()+o,1),a=mfitDateKey(d0),b=o?mfitDateKey(new Date(d0.getFullYear(),d0.getMonth()+1,0)):todayKey(),s=stats(a,b),name=d0.toLocaleDateString('de-AT',{month:'long'}),pr=stats(mfitDateKey(new Date(d0.getFullYear(),d0.getMonth()-1,1)),mfitDateKey(new Date(d0.getFullYear(),d0.getMonth(),0)));
 const bd=Object.entries(read('mfit_badges_v231',{})).filter(([k,d])=>d>=a&&d<=b).map(([k])=>BADGES.find(x=>x[0]===k)).filter(Boolean);
 if(!s.sessions&&!s.foodDays)return toast('Für '+name+' gibt es noch keine Einträge.');
 const S=[['Dein '+name,'in Zahlen','Tipp zum Weiterblättern']];
 if(s.sessions)S.push([num(s.days),s.days===1?'Trainingstag':'Trainingstage',s.min?num(s.min)+' Minuten in Bewegung'+(pr.days?'. Im Monat davor: '+plural(pr.days,'Tag','Tage'):''):'']);
 if(s.vol){const t=TON.filter(x=>s.vol>=x[0]).at(-1);S.push([num(s.vol)+' kg','insgesamt bewegt',t?'Ungefähr so schwer wie '+t[1]:plural(s.sets,'Satz','Sätze')]);}
 if(s.rec[0])S.push(['+'+num(s.rec[0].pct)+' %','stärker: '+s.rec[0].name,recText(s.rec[0])]);
 if(s.mus[0])S.push([s.mus[0][0],'am meisten trainiert',plural(s.mus[0][1],'Satz','Sätze')+(s.mus[1]?', danach '+s.mus[1][0]:'')]);
 if(s.km)S.push([num(s.km,1)+' km','unterwegs','Laufen, Rad und mehr']);
 if(bd.length)S.push([num(bd.length),bd.length===1?'neues Abzeichen':'neue Abzeichen',bd.slice(0,3).map(x=>x[1]).join(', ')]);
 play('Monatsrückblick '+name,S,{over:'Das war dein '+name,big:plural(s.sessions,'Einheit','Einheiten'),small:s.vol?num(s.vol)+' kg bewegt':num(s.min)+' Minuten',share:()=>share({title:'Mein '+name,rows:rowsOf(s)})});
}
/* the week in five pictures: Sunday shows the week that ends, later the one before */
function weekStory(){
 const t=todayKey(),sun=parse(t).getDay()===0,a=sun?wk(t):shift(wk(t),-7),b=shift(a,6),s=stats(a,b),p=stats(shift(a,-7),shift(a,-1));if(!s.sessions&&!s.foodDays)return toast('In dieser Woche gibt es noch keine Einträge.');
 const S=[['Deine Woche',fmt(a)+' – '+fmt(b),'Tipp zum Weiterblättern']];
 if(s.sessions)S.push([num(s.days),s.days===1?'Trainingstag':'Trainingstage',s.days>=goalN()?'Wochenziel geschafft!':s.min?num(s.min)+' Minuten in Bewegung':'']);
 if(s.vol)S.push([num(s.vol)+' kg','insgesamt bewegt',p.vol?'Woche davor: '+num(p.vol)+' kg':plural(s.sets,'Satz','Sätze')]);
 if(s.rec[0])S.push(['+'+num(s.rec[0].pct)+' %','stärker: '+s.rec[0].name,recText(s.rec[0])]);else if(s.mus[0])S.push([s.mus[0][0],'am meisten trainiert',plural(s.mus[0][1],'Satz','Sätze')]);
 const f=window.mfitPlay?.fight?.();if(sun&&f?.won)S.push(['Besiegt!',window.mfitPlay.bosses[f.i][0],'Boss der Woche']);
 S.push(['Nächste Woche',hint(s,p,false),'']);
 play('Wochenrückblick',S,{over:'Das war deine Woche',big:plural(s.sessions,'Einheit','Einheiten'),small:s.vol?num(s.vol)+' kg bewegt':num(s.min)+' Minuten',share:()=>share({title:'Meine Woche',rows:rowsOf(s)})});
}
const rowsOf=s=>[[num(s.days),s.days===1?'Trainingstag':'Trainingstage'],[num(s.vol)+' kg','bewegt'],[num(s.min),'Minuten'],s.rec[0]?['+'+num(s.rec[0].pct)+' %',s.rec[0].name]:null].filter(r=>r&&!/^0( |$)/.test(r[0]));
/* full-screen slides. end: {over,big,small,share}; one: optional function that shares a single slide */
function play(label,S,end,one){
 const w=document.createElement('div');w.className='r-story';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',label);let i=0;document.body.appendChild(w);
 const close=()=>{w.remove();document.removeEventListener('keydown',key);},go=k=>{i=Math.max(0,Math.min(S.length,k));show();},key=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1);};
 const show=()=>{const last=i===S.length,x=S[i];w.dataset.i=i%4;w.innerHTML='<div class="r-prog" aria-hidden="true">'+Array.from({length:S.length+1},(_,k)=>'<i class="'+(k<=i?'on':'')+'"></i>').join('')+'</div><button type="button" class="m2-icon r-x" aria-label="Schließen">'+ico('x')+'</button>'+(last?'<div class="r-slide"><p>'+esc(end.over)+'</p><b>'+esc(end.big)+'</b><span>'+esc(end.small)+'</span><button type="button" data-share>Bild teilen</button>'+(window.mfitFilm?.can()?'<button type="button" class="r-film" data-film>Als Video</button>':'')+'<button type="button" class="r-again">Nochmal ansehen</button></div>':'<div class="r-slide"><b>'+esc(x[0])+'</b><p>'+esc(x[1])+'</p><span>'+esc(x[2])+'</span></div><button type="button" class="r-tap l" aria-label="Zurück"></button><button type="button" class="r-tap" aria-label="Weiter"></button>'+(one&&i?'<button type="button" class="r-one">Diese Seite teilen</button>':''));
  w.querySelector('.r-x').onclick=close;if(last){w.querySelector('[data-share]').onclick=end.share;const fb=w.querySelector('[data-film]');if(fb)fb.onclick=()=>window.mfitFilm.make(label,S,end);w.querySelector('.r-again').onclick=()=>go(0);}else{const t=w.querySelectorAll('.r-tap');t[0].onclick=()=>go(i-1);t[1].onclick=()=>go(i+1);const o=w.querySelector('.r-one');if(o)o.onclick=()=>one(x,i%4);}};
 document.addEventListener('keydown',key);show();
}
/* ---------- the year ---------- */
const yearNo=()=>{const d=parse(todayKey());return d.getMonth()===0?d.getFullYear()-1:d.getFullYear();};
function year(){
 const y=yearNo(),a=y+'-01-01',e=y+'-12-31',b=e<todayKey()?e:todayKey(),s=stats(a,b),W=between(workoutLogs,a,b),E=between(end(),a,b),food=between(data,a,b);
 if(!s.sessions&&!s.foodDays)return toast('Für '+y+' gibt es noch keine Einträge.');
 const cnt=(l,f)=>{const m=new Map();l.forEach(x=>{const k=f(x);if(k)m.set(k,(m.get(k)||0)+1);});return [...m].sort((p,q)=>q[1]-p[1]);},D=[...new Set([...W,...E].map(x=>x.date))].sort();
 const fav=cnt([...new Set(W.map(x=>x.date+'|'+x.exercise))],x=>x.slice(11))[0],mo=cnt(D,x=>x.slice(0,7))[0],wd=cnt(D,x=>parse(x).getDay())[0],mob=between(read('mfit_mobility_v238',[]).filter?.(x=>x&&x.date)||[],a,b),ma=between(read('mfit_matches_v242',[]).filter?.(x=>x&&x.date)||[],a,b);
 const ws=[...new Set(D.map(wk))];let run=0,best=0,l=null;ws.forEach(w=>{run=l&&shift(l,7)===w?run+1:1;l=w;best=Math.max(best,run);});
 const S=[['Dein '+y,'So war dein Jahr mit MFit','Tipp zum Weiterblättern']];
 if(s.days)S.push([num(s.days),s.days===1?'Trainingstag':'Trainingstage',s.min?num(s.min)+' Minuten in Bewegung':'']);
 if(s.vol){const t=TON.filter(x=>s.vol>=x[0]).at(-1);S.push([num(s.vol)+' kg','insgesamt bewegt',t?'Ungefähr so schwer wie '+t[1]:plural(s.sets,'Satz','Sätze')]);}
 if(fav)S.push([fav[0],'deine Lieblingsübung','An '+plural(fav[1],'Tag','Tagen')+' trainiert']);
 if(s.rec[0])S.push(['+'+num(s.rec[0].pct)+' %','stärker: '+s.rec[0].name,recText(s.rec[0])]);
 if(D.length>2){S.push([parse(mo[0]+'-01').toLocaleDateString('de-AT',{month:'long'}),'dein stärkster Monat',plural(mo[1],'Trainingstag','Trainingstage')]);S.push([['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'][wd[0]],'dein liebster Trainingstag',plural(wd[1],'Mal','Mal')+' trainiert']);}
 if(best>1)S.push([num(best)+' Wochen','am Stück trainiert','Deine längste Serie']);
 if(s.km)S.push([num(s.km,1)+' km','unterwegs','Laufen, Rad und mehr']);
 if(ma.length){const g=sum(ma,'goals'),v=sum(ma,'assists');S.push([plural(ma.length,'Spiel','Spiele'),'auf dem Platz',plural(g,'Tor','Tore')+' und '+plural(v,'Vorlage','Vorlagen')]);}
 if(mob.length)S.push([num(sum(mob,'min'))+' Min.','gedehnt und aufgewärmt',plural(mob.length,'Einheit','Einheiten')]);
 const ff=cnt(food,x=>x.name)[0];if(s.foodDays>2&&ff&&ff[1]>2)S.push([ff[0],'am öftesten gegessen',plural(ff[1],'Mal','Mal')+' eingetragen']);
 const bg=Object.values(read('mfit_badges_v231',{})).filter(d=>d>=a&&d<=b).length;if(bg)S.push([num(bg),bg===1?'Abzeichen verdient':'Abzeichen verdient','Schau dir an, was als Nächstes kommt']);
 try{localStorage.setItem('mfit_year_seen_v246',String(y));}catch(x){}U.refresh();
 play('Jahresrückblick '+y,S,{over:'Das war dein '+y,big:s.sessions?plural(s.sessions,'Einheit','Einheiten'):plural(s.foodDays,'Tag','Tage')+' erfasst',small:s.vol?num(s.vol)+' kg bewegt. Auf ein starkes '+(y+1)+'!':'Auf ein starkes '+(y+1)+'!',share:()=>share({title:'Mein '+y,date:' ',rows:rowsOf(s)})},(x,i)=>shareCanvas(slidePic(x,i,y)));
}
async function slidePic(x,i,y){
 try{await Promise.all([document.fonts.load('700 100px "Sofia Sans Condensed"'),document.fonts.load('500 40px "Sofia Sans"')]);}catch(e){}
 const acc=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#a8f03a',c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d'),li=i===1,bg=li?acc:i===3?'#1d2b38':'#0b0d0e',fg=li?'#0b0d0e':'#fff',D='"Sofia Sans Condensed",sans-serif',F='"Sofia Sans",sans-serif';
 g.fillStyle=bg;g.fillRect(0,0,1080,1920);g.fillStyle=li?fg:acc;g.font='700 60px '+D;g.fillText('MFIT '+y,90,190);
 const wrap=(t,f,max,lh,yy,col)=>{g.fillStyle=col;g.font=f;let ln='';const out=[];t=window.mfitTr?.(String(t))??t;String(t).split(' ').forEach(q=>{if(ln&&g.measureText(ln+' '+q).width>max){out.push(ln);ln=q;}else ln=ln?ln+' '+q:q;});out.push(ln);out.forEach((q,k)=>g.fillText(q,90,yy+k*lh));return yy+(out.length-1)*lh;};
 let fs=260;do{g.font='700 '+fs+'px '+D;fs-=10;}while(Math.max(...String(x[0]).replace(/([a-zäöü]{3}) /g,'$1\n').split('\n').map(q=>g.measureText(q).width))>900&&fs>80);
 let q=wrap(x[0],'700 '+fs+'px '+D,900,fs*1.02,820,li?fg:'#fff');q=wrap(x[1],'600 64px '+F,900,78,q+130,fg);wrap(x[2],'500 44px '+F,900,58,q+100,li?fg:'#aab3b8');return c;
}
async function shareCanvas(p){
 try{const c=await p,blob=await new Promise((r,j)=>c.toBlob(b=>b?r(b):j(Error()),'image/png')),file=new File([blob],'mfit.png',{type:'image/png'});
  if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
  else{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Bild gespeichert');}
 }catch(e){if(e?.name==='NotAllowedError')toast('Bild ist fertig. Tippe noch einmal auf Teilen.');else if(e?.name!=='AbortError')toast('Das Bild konnte nicht geteilt werden.');}
}

/* ---------- share picture (made on the phone, nothing is uploaded) ---------- */
async function picture(o){
 try{await Promise.all([document.fonts.load('700 100px "Sofia Sans Condensed"'),document.fonts.load('500 40px "Sofia Sans"')]);}catch(e){}
 const st=getComputedStyle(document.documentElement),acc=st.getPropertyValue('--accent').trim()||'#a8f03a',c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),D='"Sofia Sans Condensed",sans-serif',F='"Sofia Sans",sans-serif';
 x.fillStyle='#0b0d0e';x.fillRect(0,0,1080,1350);let y=120;
 x.fillStyle=acc;x.font='700 44px '+D;x.fillText('MFIT',80,y);x.fillStyle='#98a1a6';x.font='500 36px '+F;x.textAlign='right';x.fillText(o.date||new Date().toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'}),1000,y);x.textAlign='left';
 if(o.img){try{const im=new Image();im.src=o.img;await im.decode();x.save();x.beginPath();const bh=o.rows.length>2?540:690;x.roundRect(80,170,920,bh,40);x.clip();x.fillStyle='#d5dcdf';x.fillRect(80,170,920,bh);const h=bh,w=h*im.width/im.height;if(w<920){x.drawImage(im,0,0,2,im.height,80,170,460,bh);x.drawImage(im,im.width-2,0,2,im.height,540,170,460,bh);}x.drawImage(im,540-w/2,170,w,h);x.restore();y=170+bh;}catch(e){}}
 let fs=o.img?110:150;x.fillStyle='#fff';do{x.font='700 '+fs+'px '+D;fs-=6;}while(x.measureText(o.title).width>920&&fs>48);y+=o.img?120:260;x.fillText(o.title,80,y);y+=o.img?30:50;
 const cw=460,rows=o.rows.slice(0,4),rh=o.img?180:260;rows.forEach((r,i)=>{const px=80+(i%2)*cw,py=y+Math.floor(i/2)*rh+100;let f=o.img?92:110;do{x.font='700 '+f+'px '+D;f-=4;}while(x.measureText(r[0]).width>cw-30&&f>40);x.fillStyle=i===0?acc:'#fff';x.fillText(r[0],px,py);x.fillStyle='#98a1a6';let g=36;do{x.font='500 '+g+'px '+F;g-=2;}while(x.measureText(r[1]).width>cw-30&&g>22);x.fillText(r[1],px,py+52);});
 return c;
}
async function share(o){return shareCanvas(picture(o));
}
/* the week as a ring that runs up, 100 % when the weekly goal is reached */
const wdone=()=>{const w=wk(todayKey());return new Set([...workoutLogs,...end()].filter(x=>x.date>=w&&x.date<=shift(w,6)).map(x=>x.date)).size;},wring=()=>window.mfitWelcome?'<div class="wl-week">'+window.mfitWelcome.ringHtml()+'<p><b>'+Math.min(wdone(),goalN())+' von '+goalN()+'</b><span>'+(wdone()>=goalN()?'Wochenziel geschafft!':'Trainings diese Woche')+'</span></p></div>':'';
function runRing(b){const r=b.querySelector('.wl-ring');if(!r)return;const p=Math.min(100,Math.round(wdone()/goalN()*100));setTimeout(()=>window.mfitWelcome.ring(r,p,1500).then(()=>{if(p>=100){r.classList.add('full');window.mfitMotion?.party();}}),350);}
async function after(s){
 const goalHit=window.mfitGoals?.check(),fresh=checkBadges(true),first=workoutLogs.at(-(Math.max(1,s.best.length)))?.exercise||workoutLogs.at(-1)?.exercise,ex=workoutLogs.filter(x=>x.date===s.date&&x.sessionTitle===s.title).at(0)?.exercise||first,id=window.mfit3D?.find(ex)||'stand';
 const o={title:s.title,img:mfit3D.src(id,0),rows:[[num(s.sets),s.sets===1?'Satz':'Sätze'],s.vol?[num(s.vol)+' kg','bewegt']:null,[num(s.min)+' Min.','Dauer'],s.best.length?[num(s.best.length),s.best.length===1?'neuer Bestwert':'neue Bestwerte']:null].filter(Boolean)};
 const b=sheet('Training gespeichert',(fresh.length?'<div class="b-new">'+fresh.map(medal).join('')+'</div><p>'+(fresh.length===1?'Neues Abzeichen!':'Neue Abzeichen!')+'</p>':'')+'<p class="m2-say">'+esc(goalHit?'Ziel erreicht: '+goalHit.ex+'. Du hast es wirklich geschafft!':window.mfitWords?.finish(workoutLogs.length)||'')+'</p>'+wring()+'<div class="r-pic" role="img" aria-label="Vorschau des Bildes zum Teilen"></div><button type="button" class="m2-block" data-share>Bild teilen</button><button type="button" class="secondary m2-block" data-close>Fertig</button><p class="m2-fine">Das Bild entsteht auf deinem Handy. Es wird nichts hochgeladen.</p>',{tall:true});
 runRing(b);b.querySelector('[data-share]').onclick=()=>share(o);b.querySelector('.m2-block[data-close]').onclick=closeSheet;const c=await picture(o);b.querySelector('.r-pic')?.appendChild(c);
}

/* ---------- badges: only for training, routine and recovery, never for weight or eating less ---------- */
function facts(){
 const days=new Set([...workoutLogs,...end()].map(x=>x.date)),weeks={};days.forEach(d=>{const w=wk(d);weeks[w]=(weeks[w]||0)+1;});const g=goalN(),okW=Object.keys(weeks).filter(w=>weeks[w]>=g).sort();let run=0,best=0,l=null;okW.forEach(w=>{run=l&&shift(l,7)===w?run+1:1;l=w;best=Math.max(best,run);});
 const mw={};workoutLogs.forEach(x=>{(mw[wk(x.date)]??=new Set()).add(U.mapMuscle(x.muscle||''));});const wh=read('mfit_water_history',{}),hb=habits();
 return {sess:new Set(workoutLogs.map(x=>x.sessionId||x.date)).size+end().length,vol:vol(workoutLogs),km:sum(end(),'km'),weeks:best,mus:Math.max(0,...Object.values(mw).map(s=>['Brust','Rücken','Beine','Schultern','Bauch'].filter(m=>s.has(m)).length)),check:recoveryLogs.length,water:Object.values(wh).filter(x=>x>=2000).length+(water>=2000?1:0),diary:new Set(data.map(x=>x.date).filter(Boolean)).size,skill:window.mfitSkills?.total()||0,full:window.mfitSkills?.complete()||0,hab:Object.keys(hb.log).filter(d=>hb.list?.length&&hb.list.every(x=>hb.log[d].includes(x.id))).length,ch:(window.mfitFriends?.won()||0),goal:(window.mfitGoals?.done()||0),mission:(window.mfitMission?.won()||0),ny:(window.mfitStart30?.best()||0),wel:window.mfitWelcome?.gift()?1:0,boss:window.mfitPlay?.won()||0};
}
const BADGES=[
 ['wel','Willkommen','M','wel',1,'Start'], ['s1','Erstes Training','1','sess',1,'Einheit'],['s10','10 Einheiten','10','sess',10,'Einheiten'],['s25','25 Einheiten','25','sess',25,'Einheiten'],['s50','50 Einheiten','50','sess',50,'Einheiten'],['s100','100 Einheiten','100','sess',100,'Einheiten'],
 ['w1','Wochenziel','1 W','weeks',1,'Woche'],['w4','4 Wochen am Stück','4 W','weeks',4,'Wochen in Folge'],['w12','12 Wochen am Stück','12 W','weeks',12,'Wochen in Folge'],
 ['v10','10 Tonnen bewegt','10 t','vol',10000,'kg'],['v50','50 Tonnen bewegt','50 t','vol',50000,'kg'],['v200','200 Tonnen bewegt','200 t','vol',200000,'kg'],
 ['m5','Rundum trainiert','5/5','mus',5,'Muskelgruppen in einer Woche'],['k3','3 Skill-Stufen','3','skill',3,'Stufen'],['k12','12 Skill-Stufen','12','skill',12,'Stufen'],['kf','Skill gemeistert','★','full',1,'Skill'],
 ['e10','10 km Ausdauer','10 k','km',10,'km'],['e100','100 km Ausdauer','100 k','km',100,'km'],['c7','Hör auf deinen Körper','7','check',7,'Check-ins'],['wa7','Gut getrunken','7','water',7,'Tage mit 2 Litern'],['d14','Tagebuch','14','diary',14,'Tage erfasst'],['h7','Gewohnheiten','7','hab',7,'Tage alles abgehakt'],['ch1','Challenge geschafft','1','ch',1,'Challenge'],['ms1','Erste Mission','1','mission',1,'Mission'],['ms8','8 Wochen-Missionen','8','mission',8,'Missionen'],['ny','Neujahrs-Challenge','30','ny',24,'Tage'],['g1','Kraftziel erreicht','1','goal',1,'Kraftziel'],['g5','5 Kraftziele','5','goal',5,'Kraftziele'],['b1','Erster Boss','B','boss',1,'Boss'],['b10','10 Bosse','B10','boss',10,'Bosse']];
const medal=b=>'<span class="b-medal on"><i>'+b[2]+'</i><small>'+esc(b[1])+'</small></span>';
function checkBadges(quiet){
 const raw=localStorage.getItem('mfit_badges_v231'),h=read('mfit_badges_v231',{}),f=facts(),n=BADGES.filter(b=>!h[b[0]]&&f[b[3]]>=b[4]);if(!n.length&&raw)return [];
 n.forEach(b=>h[b[0]]=todayKey());write('mfit_badges_v231',h);if(raw===null&&!(quiet&&f.sess===1))return [];
 if(!quiet&&n.length)toast('Neues Abzeichen: '+n[0][1],{label:'Ansehen',run:()=>window.mfit194Navigate('progress','goals')});return n;
}
function goals(){
 const page=$('mfit197-progress-goals');if(!page)return;let el=$('m2Goals');if(!el){el=document.createElement('div');el.id='m2Goals';const h=page.querySelector('.m2-pagetitle');h?h.after(el):page.prepend(el);}
 $('mfitAchievementCenter')?.setAttribute('hidden','');
 const h=read('mfit_badges_v231',{}),f=facts(),got=BADGES.filter(b=>h[b[0]]).length,next=BADGES.filter(b=>!h[b[0]]).map(b=>[b,Math.min(1,f[b[3]]/b[4])]).sort((a,b)=>b[1]-a[1])[0];
 el.innerHTML=(window.mfitFun?.figureCard()||'')+(window.mfitPet?.card()||'')+(window.mfitPlay?.card()||'')+(window.mfitGoals?.card()||'')+'<section class="m2-block-card"><div class="m2-rowhead"><h2>Abzeichen</h2><span>'+got+' von '+BADGES.length+'</span></div>'+(next?'<div class="b-next"><small>Als Nächstes</small><b>'+esc(next[0][1])+'</b><span class="m2-bar"><span style="width:'+next[1]*100+'%"></span></span><small>'+num(f[next[0][3]],0)+' von '+num(next[0][4])+' '+esc(next[0][5])+'</small></div>':'')+'<div class="b-grid" id="mfitBadgeGrid">'+BADGES.map(b=>'<span class="b-medal'+(h[b[0]]?' on':'')+'"><i>'+b[2]+'</i><small>'+esc(b[1])+'</small></span>').join('')+'</div></section>';
}
function todayExtra(k){
 const own='',d=parse(todayKey()).getDay(),n=parse(todayKey()).getDate();let r='';const mm=parse(todayKey()).getMonth();if(k===todayKey()){if((mm===11&&n>=20||mm===0&&n<=10)&&localStorage.getItem('mfit_year_seen_v246')!==String(yearNo())&&between([...workoutLogs,...end()],yearNo()+'-01-01',yearNo()+'-12-31').length)r='<button type="button" class="r-banner" data-yr><span><small>Jahresrückblick</small><b>Dein '+yearNo()+' ist fertig</b></span>'+ico('play')+'</button>';else if(n<=3&&stats(mfitDateKey(new Date(parse(k).getFullYear(),parse(k).getMonth()-1,1)),mfitDateKey(new Date(parse(k).getFullYear(),parse(k).getMonth(),0))).sessions)r='<button type="button" class="r-banner" data-month="-1"><span><small>Monatsrückblick</small><b>Dein '+new Date(parse(k).getFullYear(),parse(k).getMonth()-1,1).toLocaleDateString('de-AT',{month:'long'})+' ist fertig</b></span>'+ico('play')+'</button>';else if(d<2&&stats(d?shift(k,-7):shift(k,-6),d?shift(k,-1):k).sessions)r='<button type="button" class="r-banner" data-mx="week"><span><small>Wochenrückblick</small><b>'+(d?'So war deine letzte Woche':'So war deine Woche')+'</b></span>'+ico('play')+'</button>';}
 return r+own;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.habit){const h=habits(),l=h.log[d.k]||[];h.log[d.k]=l.includes(d.habit)?l.filter(x=>x!==d.habit):[...l,d.habit];write('mfit_habits_v231',{list:h.list,log:h.log});b.setAttribute('aria-pressed',h.log[d.k].includes(d.habit));U.refresh();checkBadges();}
 else if(d.wr){wrWeek=d.wr;reports();}
 else if('yr' in d)year();
 else if(d.month)story(Number(d.month));
 else if(d.mx==='habits')editHabits();
 else if(d.mx==='weight'||d.mx==='weights')U.act(d.mx);
 else if(d.mx==='week')weekStory();
 else if(d.mx==='lastweek'){wrWeek=shift(wk(todayKey()),-7);window.mfit194Navigate('progress','reports');reports();}
});
let first=true;
function render(){weightCard();reports();goals();window.mfitMuscleMap?.render();if(first){first=false;setTimeout(checkBadges,1500);}}
if(window.mfitTrain)window.mfitTrain.after=after;
window.mfitMore={weekStory,badges:()=>BADGES,story,year,tickHabit(id){const h=habits(),k=todayKey();if(h.list?.some(x=>x.id===id)&&!(h.log[k]||[]).includes(id)){h.log[k]=[...(h.log[k]||[]),id];write('mfit_habits_v231',{list:h.list,log:h.log});}},render,habitsCard,todayExtra,checkBadges,share,stats};U.refresh();
/* translations */
if(typeof dictionaries!=='undefined'){const T=[
['Gewohnheiten','Habits','Привычки'],['Gewohnheiten auswählen','Choose habits','Выбрать привычки'],['Ändern','Change','Изменить'],['Meine Vorlagen','My templates','Мои шаблоны'],['Fertige Vorlagen','Ready-made templates','Готовые шаблоны'],['Neue Vorlage','New template','Новый шаблон'],['Bearbeiten','Edit','Изменить'],['Vorlage speichern','Save template','Сохранить шаблон'],['Vorlage löschen','Delete template','Удалить шаблон'],['Als Vorlage speichern','Save as template','Сохранить как шаблон'],
['Wie viel Zeit hast du?','How much time do you have?','Сколько у тебя времени?'],['Beine schonen','Spare the legs','Поберечь ноги'],['Heute lockerer','Easier today','Сегодня легче'],['Los geht es','Let\'s go','Начать'],['zum letzten Mal','vs. last time','к прошлому разу'],['Übung tauschen','Swap exercise','Заменить упражнение'],['Nach oben','Move up','Вверх'],['Nach unten','Move down','Вниз'],['Pause nach jedem Satz','Rest after each set','Отдых после подхода'],['Notiz zur Übung','Exercise note','Заметка'],['Vorschläge zur Steigerung zeigen','Show progression hints','Показывать подсказки'],['Nehmen','Use','Принять'],
['Skills','Skills','Навыки'],['Handstand','Handstand','Стойка на руках'],['Klimmzug','Pull-up','Подтягивание'],['Üben','Practice','Тренировать'],['Geschafft','Done','Готово'],['Muskeln der letzten 7 Tage','Muscles, last 7 days','Мышцы за 7 дней'],['Vorne','Front','Спереди'],['Hinten','Back','Сзади'],['wenig','low','мало'],['viel','high','много'],
['Gewichtstrend','Weight trend','Тренд веса'],['Gewicht eintragen','Log weight','Записать вес'],['Trainingstage','training days','дни тренировок'],['Trainingsminuten','training minutes','минуты тренировок'],['bewegt','lifted','поднято'],['Protein am Tag','protein per day','белок в день'],['Neue Bestwerte','New records','Новые рекорды'],['Monatsrückblick','Monthly review','Обзор месяца'],['Wochenrückblick','Weekly review','Обзор недели'],['Ansehen','View','Смотреть'],['Bild teilen','Share picture','Поделиться'],['Abzeichen','Badges','Награды'],['Als Nächstes','Up next','Далее'],
['Challenges mit Freunden','Challenges with friends','Челленджи с друзьями'],['Neue Challenge','New challenge','Новый челлендж'],['Code einfügen','Paste code','Вставить код'],['Challenge starten','Start challenge','Начать челлендж'],['Freunde einladen','Invite friends','Пригласить друзей'],['Meinen Stand schicken','Send my score','Отправить результат'],['Mitmachen','Join','Участвовать'],['Nicht jetzt','Not now','Не сейчас'],['Challenge löschen','Delete challenge','Удалить челлендж'],['Was zählt?','What counts?','Что считаем?'],['Wie lange?','How long?','Как долго?'],['Liegestütze','Push-ups','Отжимания'],['Klimmzüge','Pull-ups','Подтягивания'],['Training gespeichert','Workout saved','Тренировка сохранена'],['Zirkel und Intervalle','Circuits and intervals','Круговые и интервалы'],['Zirkel','Circuit','Круговая'],['Überspringen','Skip','Пропустить'],['Runden','Rounds','Раунды'],['Geschafft!','Done!','Готово!'],['Speichern','Save','Сохранить'],['Nicht speichern','Don\'t save','Не сохранять']];
 T.forEach(([d,e,r])=>{dictionaries.en[d]??=e;if(dictionaries.ru)dictionaries.ru[d]??=r;});}
})();
