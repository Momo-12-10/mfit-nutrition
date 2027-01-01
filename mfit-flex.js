/* MFit v284: flexible week. The person says how often, not on which weekday. The workouts of the active plan come one after
   the other, days for rest and work are marked freely, the open workouts are spread over the days that are left.
   New key: mfit_flex_v284 {on,n:per week,from:first day that counts,mk:{day:"r" rest|"w" work|"t" training}} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,todayKey,weekStart}=U,shift=mfitAddDays,parse=mfitParseDate,KEY='mfit_flex_v284',DAY=/^\d{4}-\d{2}-\d{2}$/;
const get=()=>{let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}v=v&&typeof v==='object'&&!Array.isArray(v)?v:{};const mk={};Object.entries(v.mk&&typeof v.mk==='object'?v.mk:{}).forEach(([k,x])=>{if(DAY.test(k)&&'rwt'.includes(x)&&String(x).length===1)mk[k]=x;});return {on:v.on===1,n:Math.max(1,Math.min(7,Math.round(+v.n)||0)),from:DAY.test(v.from)?v.from:weekStart(todayKey()),mk};};
const put=s=>{const old=shift(todayKey(),-30);Object.keys(s.mk).forEach(k=>{if(k<old)delete s.mk[k];});try{localStorage.setItem(KEY,JSON.stringify({...s,on:s.on?1:0}));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const on=()=>get().on&&seq().length>0;
/* training days of the active plan, in their order */
const seq=()=>{const o=[];for(let i=0;i<7;i++){const p=U.planBase(i);if(p&&!p.rest&&!p.optional&&p.ex?.length)o.push({i,t:p.title});}return o;};
/* finished workouts of this plan, oldest first */
function done(S,from){const t=new Set(S.map(x=>x.t)),m=new Map();workoutLogs.forEach(x=>{if(x.date>=from&&x.date<=todayKey()&&t.has(x.sessionTitle))m.set(x.sessionId||x.date+x.sessionTitle,{d:x.date,t:x.sessionTitle,id:+x.id||0});});return [...m.values()].sort((a,b)=>a.d.localeCompare(b.d)||a.id-b.id);}
/* what is still open in the current round */
function round(S,D){let o=S.map(x=>x.i);D.forEach(x=>{if(!o.length)o=S.map(y=>y.i);const h=S.find(y=>y.t===x.t&&o.includes(y.i));if(h)o=o.filter(i=>i!==h.i);});return o.length?o:S.map(x=>x.i);}
/* spread r workouts over the free days: long rows of training days are avoided */
function pick(days,free,must,r,hit){
 let best=null,bs=1e9;const f=free.filter(k=>!must.includes(k)),need=Math.max(0,Math.min(f.length,r-must.length));
 const go=(at,l)=>{if(l.length===need){const s=new Set([...must,...l]);let run=0,p=0;for(let k=shift(days[0],-3);k<=days.at(-1);k=shift(k,1)){if(s.has(k)||hit.has(k)){run++;p+=run>3?20:run===3?7:run===2?2:0;}else run=0;}p+=l.reduce((a,k)=>a+days.indexOf(k)*.01,0)+(l.includes(days.at(-1))&&r<5?.3:0);if(p<bs){bs=p;best=s;}return;}
  for(let i=at;i<=f.length-(need-l.length);i++)go(i+1,[...l,f[i]]);};go(0,[]);return best||new Set(must);
}
let memo='',map=null;
function plan(){
 const s=get(),S=seq(),t=todayKey(),key=JSON.stringify([s,S,t,workoutLogs.length,workoutLogs.at(-1)?.id]);if(key===memo)return map;memo=key;map={days:{},open:[],week:0,S,s};
 const D=done(S,s.from),w0=weekStart(t);let open=round(S,D);map.open=open.slice();const hit=new Set(workoutLogs.map(x=>x.date));map.week=D.filter(x=>x.d>=w0).length;
 for(let w=0;w<5;w++){const a=shift(w0,w*7),days=Array.from({length:7},(_,i)=>shift(a,i)),n=D.filter(x=>x.d>=a&&x.d<=days[6]),free=days.filter(k=>k>=t&&!window.mfitKeep?.sickDay(k)&&!'rw'.includes(s.mk[k]||'-')&&!n.some(x=>x.d===k)),must=free.filter(k=>s.mk[k]==='t'),r=Math.max(must.length,s.n-n.length),set=pick(days,free,must,r,hit);
  days.forEach(k=>{if(k<t)return;if(set.has(k)){if(!open.length)open=S.map(x=>x.i);map.days[k]={i:open.shift()};hit.add(k);}else map.days[k]={r:s.mk[k]==='w'?'w':s.mk[k]==='r'?'r':n.length>=s.n?'g':'a'};});}
 return map;
}
const TXT={w:'Arbeitstag. Dein Training wartet, bis du Zeit hast.',r:'Rest Day. Dein Körper wird jetzt stärker.',g:'Wochenziel geschafft. Heute darfst du ausruhen.',a:'Heute ist Pause eingeplant. Hast du Lust, dann trainier einfach.'};
/* number of the plan day, a text for rest, or null when the week is fixed */
function at(k){if(!on())return null;const x=plan().days[k];return x?Number.isInteger(x.i)?x.i:TXT[x.r]:k<todayKey()?'Erholung':null;}
const titleOf=i=>plan().S.find(x=>x.i===i)?.t||'',WD=k=>parse(k).toLocaleDateString('de-AT',{weekday:'short'}).replace('.',''),DM=k=>parse(k).toLocaleDateString('de-AT',{day:'numeric',month:'numeric'}),when=k=>k===todayKey()?'Heute':k===shift(todayKey(),1)?'Morgen':parse(k).toLocaleDateString('de-AT',{weekday:'long'});
const next=()=>{const m=plan();return Object.keys(m.days).sort().find(k=>k>todayKey()&&Number.isInteger(m.days[k].i));};
function mark(k,v,quiet){const s=get(),old=s.mk[k];if(v)s.mk[k]=v;else delete s.mk[k];if(!put(s))return;U.refresh();paint();if(!quiet){const n=next();toast(v==='r'?n?'Rest Day. Weiter geht es: '+when(n):'Rest Day eingetragen':'Gespeichert',{label:'Rückgängig',run:()=>mark(k,old,true)});}}
/* under the training card */
function foot(k,rest){if(!on()||k!==todayKey())return '';const m=plan();return '<div class="fx-f"><span>'+m.week+' von '+m.s.n+' diese Woche</span><button type="button" data-fx="'+(rest?'go':'rest')+'">'+(rest?'Heute doch trainieren':'Heute Rest Day')+'</button></div>';}
/* ---------- card on the plan page ---------- */
let wk=0;
function card(){
 if(!seq().length)return '';const s=get(),f=on();let h='<div class="m2-rowhead"><h2>Deine Trainingstage</h2></div><div class="m2-segctl two" role="group" aria-label="Deine Trainingstage"><button type="button" data-fx="fix" aria-pressed="'+!f+'">Feste Tage</button><button type="button" data-fx="flex" aria-pressed="'+f+'">Flexibel</button></div>';
 if(!f)return h+'<p class="fx-p">Jede Woche gleich? Dann passen feste Tage. Arbeitest du unregelmäßig, nimm „Flexibel“.</p>';
 const m=plan(),a=shift(weekStart(todayKey()),wk*7),days=Array.from({length:7},(_,i)=>shift(a,i)),D=done(m.S,a);
 h+='<div class="fx-n"><span>So oft pro Woche</span><div class="z-step"><button type="button" data-fx="n" data-by="-1" aria-label="Weniger">−</button><b>'+s.n+'-mal</b><button type="button" data-fx="n" data-by="1" aria-label="Mehr">+</button></div></div>'
 +'<div class="m2-rowhead fx-w"><button type="button" class="m2-icon" data-fx="wk" data-by="-1" aria-label="Vorherige Woche"'+(wk?'':' disabled')+'>'+ico('left')+'</button><h3>'+(wk===0?'Diese Woche':wk===1?'Nächste Woche':DM(a)+' – '+DM(days[6]))+'</h3><button type="button" class="m2-icon" data-fx="wk" data-by="1" aria-label="Nächste Woche"'+(wk<3?'':' disabled')+'>'+ico('right')+'</button></div>'
 +(wk?'':'<span class="m2-bar big"><span style="width:'+Math.min(100,m.week/s.n*100)+'%"></span></span><p class="fx-p">'+(m.week>=s.n?'Wochenziel geschafft':m.week+' von '+s.n+' geschafft')+'</p>')
 +'<div class="fx-d">'+days.map(k=>{const dn=D.filter(x=>x.d===k),x=m.days[k],tr=Number.isInteger(x?.i),past=k<todayKey();const c=dn.length?'ok':tr?'t':x?.r==='w'?'w':'r';return '<button type="button" class="'+c+(k===todayKey()?' now':'')+'" data-fx="day" data-k="'+k+'"'+(past||dn.length?' disabled':'')+'><i>'+WD(k)+'<small>'+parse(k).getDate()+'</small></i><b>'+(dn.length?esc(dn.map(y=>y.t).join(', ')):tr?esc(titleOf(x.i)):x?.r==='w'?'Arbeitstag':past?'Frei':'Rest Day')+'</b><span aria-hidden="true">'+(dn.length?ico('check'):tr?ico('dumb'):mfitSym(x?.r==='w'?'💼':'🌙'))+'</span></button>';}).join('')+'</div>'
 +'<button type="button" class="secondary m2-block" data-fx="work">Arbeitstage eintragen</button>'
 +'<h3>Diese Runde</h3><p class="fx-p">Jedes Training kommt einmal dran. Tipp auf eines, wenn du heute lieber das machst.</p><div class="fx-r">'+m.S.map(x=>{const o=m.open.includes(x.i);return '<button type="button" class="'+(o?m.open[0]===x.i?'next':'':'ok')+'" data-fx="start" data-i="'+x.i+'"><b>'+esc(x.t)+'</b><small>'+(o?m.open[0]===x.i?'Als Nächstes':'Offen':'Geschafft')+'</small></button>';}).join('')+'</div>';
 return h;
}
let el=null;
function paint(){const sw=document.getElementById('m2PlanSwitch');if(!sw)return;if(!el){el=document.createElement('section');el.className='m2-block-card fx';el.id='mfitFlex';}const h=card();if(sw.nextElementSibling!==el)sw.after(el);el.hidden=!h;if(el._h!==h){el._h=h;el.innerHTML=h;}}
function daySheet(k){
 const s=get(),v=s.mk[k]||'',b=sheet(parse(k).toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'long'}),'<div class="fx-o">'+[['','✨','Automatisch','MFit entscheidet'],['t','💪','Training','Ich will trainieren'],['r','🌙','Rest Day','Pause für den Körper'],['w','💼','Arbeitstag','Keine Zeit fürs Training']].map(o=>'<button type="button" data-v="'+o[0]+'" aria-pressed="'+(o[0]===v)+'"><i aria-hidden="true">'+mfitSym(o[1])+'</i><span><b>'+o[2]+'</b><small>'+o[3]+'</small></span></button>').join('')+'</div>');
 b.addEventListener('click',e=>{const x=e.target.closest('[data-v]');if(!x)return;closeSheet();mark(k,x.dataset.v,true);});
}
function workSheet(){
 const s=get(),t=todayKey(),a=weekStart(t),w=new Set(Object.keys(s.mk).filter(k=>s.mk[k]==='w'&&k>=t));
 const b=sheet('Arbeitstage','<p>Tipp auf alle Tage, an denen du arbeitest und nicht trainieren willst.</p><div class="fx-g">'+Array.from({length:7},(_,i)=>'<small>'+WD(shift(a,i))+'</small>').join('')+Array.from({length:28},(_,i)=>shift(a,i)).map(k=>'<button type="button" data-k="'+k+'" aria-label="'+parse(k).toLocaleDateString('de-AT',{weekday:'long',day:'numeric',month:'long'})+'" aria-pressed="'+w.has(k)+'"'+(k<t?' disabled':'')+(k===t?' class="now"':'')+'>'+parse(k).getDate()+'</button>').join('')+'</div><button type="button" class="m2-block" data-ok>Speichern</button>',{tall:true});
 b.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const k=x.dataset.k;if(k){w.has(k)?w.delete(k):w.add(k);x.setAttribute('aria-pressed',w.has(k));}else if('ok' in x.dataset){const n=get();Object.keys(n.mk).forEach(q=>{if(n.mk[q]==='w'&&q>=t)delete n.mk[q];});w.forEach(q=>n.mk[q]='w');if(put(n)){closeSheet();U.refresh();paint();toast('Gespeichert. Dein Training passt sich an.');}}});
}
const goal=n=>{try{localStorage.setItem('mfit_weekly_training_goal_v192',String(n))}catch(e){}};
const RUN={fix:()=>{const s=get();s.on=false;put(s);U.refresh();paint();},flex:()=>{const s=get(),first=!localStorage.getItem(KEY);if(first)s.n=Math.max(1,seq().length);s.on=true;s.from=first?weekStart(todayKey()):s.from;if(put(s)){goal(s.n);U.refresh();paint();}},
 n:b=>{const s=get();s.n=Math.max(1,Math.min(7,s.n+ +b.dataset.by));if(put(s)){goal(s.n);U.refresh();paint();}},wk:b=>{wk=Math.max(0,Math.min(3,wk+ +b.dataset.by));paint();},day:b=>daySheet(b.dataset.k),work:workSheet,rest:()=>mark(todayKey(),'r'),go:()=>mark(todayKey(),'t',true),
 start:b=>{const p=U.planBase(+b.dataset.i);if(p?.ex)window.mfitTrain.prestart(p.title,p.ex,{stretch:p.stretch});}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-fx]');if(b)RUN[b.dataset.fx]?.(b);});
const show=()=>{window.mfit194Navigate('training','plan');setTimeout(()=>{paint();el?.scrollIntoView({block:'start'});},200);};
window.mfitFlex={on,at,foot,paint,plan,mark,show,round:()=>plan(),nextIndex:()=>on()?plan().open[0]:null,isDone:i=>on()&&!plan().open.includes(i)};
window.mfitSearch?.commands?.push(['Flexible Trainingstage','rest day ruhetag arbeit schicht dienst flexibel verschieben woche wie oft trainingstage',show,'Training']);
U.refresh();paint();
})();
