/* MFit v241: strength goals with a careful forecast. New key: mfit_strength_goals_v241 [{id,ex,muscle,kg,reps,unit,start,created,done}] */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const K='mfit_strength_goals_v241',parse=mfitParseDate,same=(a,b)=>String(a).trim().toLocaleLowerCase('de')===String(b).trim().toLocaleLowerCase('de');
const all=()=>{const v=read(K,[]);return Array.isArray(v)?v.filter(g=>g&&g.id&&g.ex&&g.reps>0):[]};
/* estimated single for weights, repetitions or seconds without weight */
const score=(kg,r)=>kg>0?kg*(r>1?1+Math.min(r,15)/30:1):r;
const rows=(g,since)=>workoutLogs.filter(x=>same(x.exercise,g.ex)&&/^\d{4}-/.test(x.date)&&(!since||x.date>=since)&&(g.kg>0?+x.weight>0:!(+x.weight>0)));
const target=g=>score(g.kg,g.reps),best=(g,since)=>Math.max(0,...rows(g,since).map(x=>score(+x.weight||0,+x.reps||0)));
const hit=(g,x)=>g.kg>0?+x.weight>=g.kg&&+x.reps>=g.reps:+x.reps>=g.reps;
const label=g=>g.kg>0?num(g.kg,1)+' kg'+(g.reps>1?' × '+g.reps:''):num(g.reps)+' '+(g.unit||'Wdh.');
/* honest forecast: weekly bests, straight line, then a wide range because progress slows down */
function forecast(g){
 const t=target(g),now=best(g,mfitAddDays(todayKey(),-42))||best(g);if(!now)return {txt:'Trag dein erstes Training mit dieser Übung ein. Dann rechnet MFit mit.'};
 const from=mfitAddDays(todayKey(),-84),w=new Map();rows(g,from).forEach(x=>{const k=Math.floor((parse(x.date)-parse(from))/6048e5),s=score(+x.weight||0,+x.reps||0);if(s>(w.get(k)||0))w.set(k,s);});
 const p=[...w].sort((a,b)=>a[0]-b[0]);if(p.length<4||p.at(-1)[0]-p[0][0]<3)return {txt:'Für eine Prognose braucht es mindestens 4 Wochen mit dieser Übung. Bisher: '+p.length+'.'};
 const n=p.length,mx=p.reduce((s,q)=>s+q[0],0)/n,my=p.reduce((s,q)=>s+q[1],0)/n,sl=p.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/p.reduce((s,q)=>s+(q[0]-mx)**2,0),gap=t-now;
 if(gap<=0)return {txt:'Rechnerisch bist du so weit. Probier es ausgeruht und mit Sicherung.',ready:true};
 if(sl<=my*.001)return {txt:'Zuletzt ging es hier nicht nach oben. Eine leichtere Woche, mehr Schlaf oder eine kleinere Steigerung helfen oft.',flat:true};
 const a=Math.max(1,Math.ceil(gap/sl)),b=Math.max(a+1,Math.ceil(gap/sl*2.200));if(a>40||gap/now>.6)return {txt:'Das Ziel ist noch weit weg. Eine ehrliche Prognose geht erst, wenn du näher dran bist. Setz dir ein Zwischenziel.'};
 return {txt:'Wenn du so weitermachst: etwa '+a+' bis '+b+' Wochen. Fortschritt wird mit der Zeit langsamer, das ist normal.',a,b};
}
/* next step on the way: first step above today's best */
function step(g,flat){const now=best(g,mfitAddDays(todayKey(),-42))||best(g);if(!now)return '';
 if(g.kg>0){const l=rows(g).sort((a,b)=>(a.date+'').localeCompare(b.date+'')).at(-1),inc=(+l.weight)>=60?2.500:(+l.weight)>=20?2.500:1;return flat||+l.weight>=g.kg?num(l.weight,1)+' kg × '+(+l.reps+1):num(Math.min(g.kg,+l.weight+inc),1)+' kg × '+Math.max(3,Math.min(8,+l.reps||5));}
 const add=g.unit==='Sek.'?5:1;return num(Math.min(g.reps,now+add))+' '+(g.unit||'Wdh.');}
function check(){const l=all();let f=null;l.forEach(g=>{if(!g.done){const x=workoutLogs.find(x=>same(x.exercise,g.ex)&&x.date>=g.created&&hit(g,x));if(x){g.done=x.date;f=g;}}});if(f){write(K,l);toast('Ziel erreicht: '+f.ex+' '+label(f),{label:'Ansehen',run:()=>window.mfit194Navigate('progress','goals')});window.mfitMore?.checkBadges?.(true);}return f;}
const pct=g=>{const s=g.start||0,t=target(g),n=g.done?t:best(g);return Math.max(0,Math.min(100,t>s?(n-s)/(t-s)*100:n/t*100));};
function card(){
 const l=all(),on=l.filter(g=>!g.done),done=l.filter(g=>g.done).slice(0,4);
 return '<section class="m2-block-card"><div class="m2-rowhead"><h2>Kraftziele</h2></div>'+(on.map(g=>{const f=forecast(g),n=best(g),st=step(g,f.flat);return '<button type="button" class="g-row" data-sgoal="'+esc(g.id)+'"><span class="g-top">'+mfitThumb(g.ex)+'<span><b>'+esc(g.ex)+'</b><small>'+(g.kg>0?(n?'geschätztes Maximum '+num(n,1)+' kg':'noch kein Eintrag'):'Bestwert '+num(n)+' '+esc(g.unit||'Wdh.'))+'</small></span><em>'+label(g)+'</em></span><span class="m2-bar big"><span style="width:'+pct(g)+'%"></span></span><small>'+esc(f.txt)+'</small>'+(st&&!f.ready?'<small class="g-next">Nächster Schritt: '+esc(st)+'</small>':'')+'</button>'}).join('')||'<p class="m2-empty">Setz dir ein Ziel, zum Beispiel 10 Klimmzüge oder 80 kg Bankdrücken. MFit zeigt dir den Weg dorthin.</p>')+(done.length?'<div class="g-done">'+done.map(g=>'<span>'+ico('check')+esc(g.ex)+' '+label(g)+'</span>').join('')+'</div>':'')+'<button type="button" class="'+(on.length?'secondary ':'')+'m2-block" data-sgoalnew>'+ico('plus')+'Neues Kraftziel</button></section>';
}
function edit(g,x){
 const isNew=!g;g=g?{...g}:{ex:x.name,muscle:x.muscle,unit:x.unit||'Wdh.',kg:0,reps:0};
 const r=workoutLogs.filter(y=>same(y.exercise,g.ex)),wt=isNew?r.some(y=>+y.weight>0):g.kg>0,cur=isNew?best({...g,kg:wt?1:0}):0;let mode=wt?'kg':'r';
 if(isNew){if(wt){g.kg=Math.max(5,Math.round((cur*1.1)/2.5)*2.5);g.reps=1;}else{const u=r.at(-1)?.unit;if(u)g.unit=u;g.reps=cur?Math.ceil(cur*1.25)+(g.unit==='Sek.'?5:1):g.unit==='Sek.'?30:10;}}
 const b=sheet(isNew?'Neues Kraftziel':'Kraftziel ändern','<h3>'+esc(g.ex)+'</h3>'+(cur?'<p>'+(wt?'Dein geschätztes Maximum: '+num(cur,1)+' kg':'Dein Bestwert: '+num(cur)+' '+esc(g.unit))+'</p>':'')+'<div class="f-chips"><button type="button" data-gm="kg">Mit Gewicht</button><button type="button" data-gm="r">Ohne Gewicht</button></div><div class="g-in"><div id="gKw"><label for="gK">Gewicht in kg</label><input id="gK" inputmode="decimal" value="'+(g.kg?String(g.kg).replace('.',','):'')+'"></div><div><label for="gR">'+(g.unit==='Sek.'?'Sekunden':'Wiederholungen')+'</label><input id="gR" inputmode="numeric" value="'+g.reps+'"></div></div><button type="button" class="m2-block" data-ok>Ziel speichern</button>'+(isNew?'':'<button type="button" class="m2-link" data-del>Ziel löschen</button>')+'<p class="m2-fine">Wähle etwas, das du dir in 2 bis 3 Monaten zutraust. Schwere Einzelversuche nur ausgeruht und gesichert.</p>');
 const show=()=>{b.querySelectorAll('[data-gm]').forEach(q=>q.setAttribute('aria-pressed',q.dataset.gm===mode));$('gKw').hidden=mode!=='kg';};show();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.gm){mode=d.gm;show();}
  else if('del' in d){const l=all(),i=l.findIndex(y=>y.id===g.id),o=l.splice(i,1)[0];write(K,l);closeSheet();U.refresh();toast('Ziel gelöscht',{label:'Rückgängig',run:()=>{const m=all();m.splice(i,0,o);write(K,m);U.refresh();}});}
  else if('ok' in d){const kg=mode==='kg'?Number($('gK').value.replace(',','.')):0,reps=Math.round(Number($('gR').value));if(mode==='kg'&&!(kg>0&&kg<=600))return toast('Bitte ein Gewicht bis 600 kg eingeben.');if(!(reps>0&&reps<=(mode==='kg'?30:3600)))return toast('Bitte eine passende Zahl eingeben.');
   const n={...g,kg,reps,unit:mode==='kg'?'Wdh.':g.unit};if(rows(n).some(y=>hit(n,y)))return toast('Das hast du schon geschafft. Trau dir etwas mehr zu.');
   const l=all();if(isNew){n.id=Date.now();n.created=todayKey();n.start=Math.round(best(n)*.9*10)/10;l.unshift(n);}else l[l.findIndex(y=>y.id===g.id)]=n;if(write(K,l.slice(0,30))){closeSheet();U.refresh();toast('Ziel gespeichert');}}
 });
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sgoal){const g=all().find(x=>String(x.id)===b.dataset.sgoal);if(g)edit(g);}else if('sgoalnew' in b.dataset)window.mfitSession.pick(x=>edit(null,x),{title:'Welche Übung?'});});
window.mfitGoals={card,check,forecast,done:()=>all().filter(g=>g.done).length};
setTimeout(check,2600);U.refresh();
})();
