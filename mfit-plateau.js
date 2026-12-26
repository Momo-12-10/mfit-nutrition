/* MFit v270: finds exercises that have stopped getting better, names the likely reason and gives one thing to change.
   New key: mfit_plateau_v270 {x:{exercise:{t:time,d:day,kg,r,k:kind}},no:{exercise:day}} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey,weekStart,mapMuscle}=U,shift=mfitAddDays,parse=mfitParseDate,KEY='mfit_plateau_v270',DAY=/^\d{4}-\d{2}-\d{2}$/;
const lows=new Map(),low=s=>{let v=lows.get(s);if(v===undefined)lows.set(s,v=String(s).trim().toLocaleLowerCase('de'));return v;},gap=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const get=()=>{let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}const o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};v=o(v);return {x:o(v.x),no:o(v.no)};},put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const est=(kg,r)=>kg>0?kg*(r>1?1+Math.min(r,15)/30:1):r;
/* best set of every training day */
const byName=()=>{const m=new Map();workoutLogs.forEach(x=>{const k=low(x.exercise),l=m.get(k);if(l)l.push(x);else m.set(k,[x]);});return m;};
function points(name,rows){
 const n=low(name),t=todayKey(),l=(rows||workoutLogs).filter(x=>low(x.exercise)===n&&DAY.test(x.date)&&x.date<=t&&!/^(zirkel|zaehler)-/.test(String(x.sessionId||''))),wt=l.filter(x=>+x.weight>0).length*2>=l.length,m=new Map();
 l.forEach(x=>{const kg=+x.weight||0,r=+x.reps||0;if(!r||wt!==kg>0)return;const s=est(kg,r),o=m.get(x.date);if(!o||s>o.s)m.set(x.date,{d:x.date,s,kg,r,unit:x.unit||'Wdh.',mu:x.muscle});});return {wt,p:[...m.values()].sort((a,b)=>a.d.localeCompare(b.d))};
}
/* no new best for 18 days or more although it was trained at least three times */
function check(name,rows){
 const {wt,p}=points(name,rows),t=todayKey(),from=shift(t,-120),q=p.filter(x=>x.d>=from);if(q.length<5||gap(q.at(-1).d,t)>14)return null;
 let b=q[0];q.forEach(x=>{if(x.s>b.s*1.01)b=x;});const after=q.filter(x=>x.d>b.d),n=gap(b.d,q.at(-1).d);if(after.length<3||n<18)return null;
 return {name,wt,p:q,best:b,after,days:n,mu:mapMuscle(b.mu||''),unit:b.unit};
}
const running=n=>{const v=get().x[n];return v&&DAY.test(v.d)&&gap(v.d,todayKey())<=21?v:null;},used=(n,v)=>workoutLogs.some(x=>low(x.exercise)===low(n)&&Number(x.id)>v.t);
function all(){
 const g=get(),t=todayKey();const c={},from=shift(t,-120),rows=byName();workoutLogs.forEach(x=>{if(x.exercise&&x.date>=from)c[x.exercise]=(c[x.exercise]||0)+1;});
 return Object.keys(c).filter(n=>c[n]>=4&&!running(n)&&!(g.no[n]&&gap(g.no[n],t)<21)).map(n=>check(n,rows.get(low(n)))).filter(Boolean).sort((a,b)=>b.days-a.days).slice(0,4);
}
/* ---------- the likely reason, from what is written down ---------- */
const avg=l=>l.length?l.reduce((a,x)=>a+x,0)/l.length:null;
function reasons(q){
 const t=todayKey(),o=[],rec=recoveryLogs.filter(x=>x.date>=shift(t,-14)),sl=avg(rec.map(x=>+x.sleep).filter(x=>x>0)),so=avg(rec.map(x=>+x.soreness).filter(x=>x>=0));
 if(rec.length>=3&&sl!==null&&sl<6.5)o.push(['😴','Zu wenig Schlaf','Zuletzt waren es im Schnitt '+num(sl,1)+' Stunden. Muskeln wachsen in der Nacht, 8 bis 9 Stunden helfen am meisten.','sleep']);
 if(window.mfitBasics?.need?.()||rec.length>=3&&so>=6)o.push(['🌿','Dein Körper ist müde','Du trainierst schon lange ohne leichte Woche. Danach geht es oft von allein weiter.','light']);
 const w=new Set(workoutLogs.filter(x=>x.date>=shift(t,-27)&&x.date<=t&&mapMuscle(x.muscle||'')===q.mu).map(x=>x.date)).size;
 if(w<=5)o.push(['📅','Zu selten','<span>'+q.mu+'</span> <span>· '+(w===1?'1 Trainingstag':w+' Trainingstage')+' in den letzten 4 Wochen.</span> <span>Zweimal pro Woche wirkt meist besser.</span>','often']);
 const kg=weightHistory.at(-1)?.weight,by={};data.forEach(e=>{if(e.date>=shift(t,-14)&&e.date<t){by[e.date]??=[0,0];by[e.date][0]+=+e.protein||0;by[e.date][1]+=+e.kcal||0;}});const pr=Object.values(by).filter(x=>x[1]>=1200).map(x=>x[0]);
 if(kg>0&&pr.length>=5&&avg(pr)<kg*1.4)o.push(['🍗','Mehr Protein','Im Schnitt waren es '+num(avg(pr))+' g am Tag. Für dich passen etwa '+num(Math.round(kg*1.6/5)*5)+' g gut.','food']);
 const r=q.after.slice(-3).map(x=>x.r);if(q.unit!=='Sek.'&&Math.max(...r)-Math.min(...r)<=2)o.push(['🔁','Immer der gleiche Reiz','Du machst seit Wochen fast dieselben Wiederholungen. Dein Körper kennt das schon.','same']);
 if(!o.length)o.push(['🔁','Zeit für einen neuen Reiz','Das passiert allen. Eine kleine Änderung reicht oft schon.','same']);return o.slice(0,3);
}
/* ---------- what to change next time ---------- */
const step=(v,s)=>Math.max(s,Math.round(v/s)*s);
function options(q){
 const e=q.best.s,s=q.best.kg>=20?2.5:1,last=q.after.at(-1),o=[];
 if(q.wt){
  const h=Math.min(step(e/(1+5/30)*.97,s),step(q.best.kg*1.12,s)),l=step(e/(1+12/30)*.94,s);
  if(q.best.r>6&&h>last.kg)o.push({k:'heavy',kg:h,r:5,t:'Schwerer, weniger Wiederholungen',w:'Neuer Reiz: schwerer und kürzer.'});
  if(q.best.r<11&&l<last.kg)o.push({k:'volume',kg:l,r:12,t:'Leichter, mehr Wiederholungen',w:'Neuer Reiz: leichter und länger.'});
  o.push({k:'slow',kg:step(last.kg*.85,s),r:Math.max(5,Math.min(10,last.r)),t:'Gleiche Übung, aber langsam',w:'3 Sekunden ablassen, unten kurz halten.'});
 }else if(q.unit==='Sek.')o.push({k:'split',kg:0,r:Math.max(5,Math.round(q.best.r*.7/5)*5),t:'Kürzer halten, ein Satz mehr',w:'Kürzere Sätze mit voller Spannung.'});
 else o.push({k:'slow',kg:0,r:Math.max(3,Math.round(q.best.r*.6)),t:'Langsam und sauber',w:'3 Sekunden ablassen, unten kurz halten.'},{k:'split',kg:0,r:Math.max(3,Math.round(q.best.r*.8)),t:'Weniger pro Satz, ein Satz mehr',w:'Mehr Sätze, dafür nie bis zum Letzten.'});
 return o.slice(0,2);
}
const val=(kg,r,u)=>(kg>0?num(kg,1)+' kg × ':'')+num(r)+(kg>0?'':' '+u),since=n=>n>=14?'seit '+Math.round(n/7)+' Wochen':'seit '+n+' Tagen';
function spark(p){const v=p.slice(-10).map(x=>x.s),a=Math.min(...v),b=Math.max(...v)-a||1,n=v.length-1||1;return '<svg class="pl-s" viewBox="0 0 72 34" aria-hidden="true"><polyline points="'+v.map((x,i)=>(4+i*64/n).toFixed(1)+','+(29-(x-a)/b*24).toFixed(1)).join(' ')+'"/><circle cx="68" cy="'+(29-(v.at(-1)-a)/b*24).toFixed(1)+'" r="3.500"/></svg>';}
function card(){
 const l=all(),g=get(),on=Object.keys(g.x).filter(n=>running(n)),up=on.map(n=>{const {p}=points(n),v=g.x[n],nw=p.filter(x=>x.d>=v.d&&x.s>(v.b||0)*1.005);return nw.length&&used(n,v)?n:null;}).filter(Boolean);if(!l.length&&!on.length)return '';
 return '<section class="m2-block-card pl-c"><div class="m2-rowhead"><h2>Hier geht mehr</h2><span>'+(l.length?l.length===1?'1 Übung':l.length+' Übungen':'')+'</span></div>'+l.map(q=>'<button type="button" class="pl-r" data-plateau="'+esc(q.name)+'">'+spark(q.p)+'<span><b>'+esc(q.name)+'</b><small>'+since(q.days)+' bei '+val(q.best.kg,q.best.r,q.unit)+'</small></span>'+ico('right')+'</button>').join('')+on.map(n=>'<div class="pl-o'+(up.includes(n)?' up':'')+'"><i aria-hidden="true">'+mfitSym(up.includes(n)?'📈':'🔄')+'</i><span><b>'+esc(n)+'</b><small>'+(up.includes(n)?'Es geht wieder aufwärts!':used(n,g.x[n])?'Neuer Reiz läuft. Bleib noch 2 Wochen dran.':'Beim nächsten Training: '+val(g.x[n].kg,g.x[n].r,g.x[n].u||'Wdh.'))+'</small></span><button type="button" class="m2-link" data-plateau-end="'+esc(n)+'">Beenden</button></div>').join('')+'</section>';
}
function open(name){
 const q=check(name);if(!q)return toast('Hier geht es schon wieder weiter.');const R=reasons(q),O=options(q);
 const b=sheet(name,'<p class="pl-l"><b>'+since(q.days)+'</b> <span>kein neuer Bestwert. '+q.after.length+' Trainings seitdem.</span></p>'+U.lineChart(q.p.slice(-14).map(x=>({date:x.d,v:Math.round(x.s*10)/10})),q.wt?'kg':q.unit)+(q.wt?'<p class="m2-fine">Geschätztes Maximum aus Gewicht und Wiederholungen</p>':'')+'<h3>Was wahrscheinlich bremst</h3><div class="pl-w">'+R.map(r=>'<div><i aria-hidden="true">'+mfitSym(r[0])+'</i><span><b>'+r[1]+'</b><small>'+r[2]+'</small></span></div>').join('')+'</div>'+(R.some(r=>r[3]==='light')?'<button type="button" class="m2-block" data-light>Leichte Woche starten</button>':'')+'<h3>Beim nächsten Training</h3><div class="pl-p">'+O.map((o,i)=>'<button type="button" data-o="'+i+'"><span><b>'+o.t+'</b><small>'+o.w+'</small></span><em>'+val(o.kg,o.r,q.unit)+'</em></button>').join('')+'</div><button type="button" class="m2-link" data-no>Passt so, nicht mehr anzeigen</button><p class="m2-fine">Tut etwas weh, dann steigere nicht und lass es anschauen.</p>',{tall:true});
 b.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const g=get();if(x.dataset.o){const o=O[x.dataset.o];g.x[name]={t:Date.now(),d:todayKey(),kg:o.kg,r:o.r,k:o.k,w:o.w,u:q.unit,b:q.best.s};if(put(g)){closeSheet();U.refresh();toast('Gemerkt. MFit schlägt es dir beim nächsten Training vor.');}}else if('no' in x.dataset){g.no[name]=todayKey();if(put(g)){closeSheet();U.refresh();}}else if('light' in x.dataset){closeSheet();window.mfitBasics.startLight();}});
}
/* the changed set is offered in the workout, once */
function tip(name,unit){const g=get(),n=Object.keys(g.x).find(k=>low(k)===low(name)),v=n&&running(n);if(!v||used(n,v)||(v.u||'Wdh.')!==(unit||'Wdh.'))return null;return {kg:v.kg||0,reps:v.r,text:val(v.kg,v.r,v.u||'Wdh.'),why:v.w||'Neuer Reiz.'};}
document.addEventListener('click',e=>{const b=e.target.closest('[data-plateau],[data-plateau-end]');if(!b)return;if(b.dataset.plateau)return open(b.dataset.plateau);const g=get(),n=b.dataset.plateauEnd,o=g.x[n];delete g.x[n];g.no[n]=todayKey();if(put(g)){U.refresh();toast('Beendet',{label:'Rückgängig',run:()=>{const h=get();h.x[n]=o;delete h.no[n];put(h);U.refresh();}});}});
/* one line for the training page */
const hint=()=>{const l=all();return l.length?'<button type="button" class="m2-block-card v7-row" data-plateau="'+esc(l[0].name)+'"><i class="v7-i pl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 16h7l4-9 3 6h4"/></svg></i><span><b>Hier geht mehr: '+esc(l[0].name)+'</b><small>'+since(l[0].days)+' kein neuer Bestwert</small></span>'+ico('right')+'</button>':'';};
window.mfitPlateau={card,all,check,reasons,options,open,tip,hint};
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Stillstand lösen','plateau stagnation kein fortschritt steigern bestwert hier geht mehr',()=>{const l=all();l.length?open(l[0].name):toast('Gerade steht keine Übung still. Weiter so!');},'Training']);
U.refresh();
})();
