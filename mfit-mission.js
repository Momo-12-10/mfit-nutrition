/* MFit v246: one small mission per week, counted automatically. Never about eating little or weight.
   New key: mfit_missions_v246 {monday:{id,n,done}} */
(function(){
'use strict';
const U=window.mfitUI,{toast,ico,esc,num,todayKey}=U,shift=mfitAddDays,parse=mfitParseDate;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const wk=k=>shift(k,-((parse(k).getDay()+6)%7)),arr=k=>{const v=read(k,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x.date==='string'):[]},inW=(l,w)=>l.filter(x=>x.date>=w&&x.date<=shift(w,6)),days=l=>new Set(l.map(x=>x.date)).size;
const water7=w=>{const h=read('mfit_water_history',{});let n=0;for(let i=0;i<7;i++){const k=shift(w,i);if((k===todayKey()?water:Number(h[k])||0)>=2000)n++;}return n;};
const mus=(w,m)=>new Set(inW(workoutLogs,w).filter(x=>m.includes(U.mapMuscle(x.muscle||''))).map(x=>x.date)).size;
/* id: [title, why, target, unit, count(week), perDay?, run] */
const M={
 dehn:['Dreimal dehnen','Schon drei Minuten machen dich beweglicher.',3,'Tage',w=>days(inW(arr('mfit_mobility_v238'),w)),1,()=>window.mfitCircuit.guide('dehn')],
 wasser:['An 4 Tagen 2 Liter trinken','Ausreichend trinken hilft dir beim Training.',4,'Tage',water7,1,()=>U.act('water')],
 check:['Viermal einchecken','So merkst du früh, wann du eine Pause brauchst.',4,'Tage',w=>days(inW(recoveryLogs,w)),1,()=>U.act('checkin')],
 rumpf:['Zweimal den Rumpf trainieren','Ein starker Rumpf hilft bei jeder Übung.',2,'Tage',w=>mus(w,['Bauch','unterer Rücken']),1,()=>window.mfitCircuit.setup('zirkel')],
 beine:['Zweimal Beine trainieren','Hier sitzen deine größten Muskeln.',2,'Tage',w=>mus(w,['Beine','Gesäß','Waden']),1,()=>window.mfit194Navigate('training','workout')],
 lauf:['Einmal Ausdauer','Laufen, Rad oder ein Spiel, alles zählt.',1,'Einheit',w=>days(inW(arr('mfit_endurance_v210'),w)),1,()=>window.mfitCircuit.setup('lauf')],
 zirkel:['Einen Zirkel schaffen','Kurz, schnell und gut für die Kondition.',1,'Zirkel',w=>new Set(inW(workoutLogs,w).filter(x=>String(x.sessionId||'').startsWith('zirkel-')).map(x=>x.sessionId)).size,1,()=>window.mfitCircuit.setup('zirkel')],
 neu:['Eine neue Übung ausprobieren','Neue Reize halten das Training spannend.',1,'Übung',w=>{const old=new Set(workoutLogs.filter(x=>x.date<w).map(x=>x.exercise));return new Set(inW(workoutLogs,w).map(x=>x.exercise).filter(x=>!old.has(x))).size;},1,()=>window.mfit194Navigate('training','exercises')],
 bunt:['An 4 Tagen Obst oder Gemüse','Trag es im Tagebuch ein, dann zählt es.',4,'Tage',w=>{const c=new Map((window.mfitFoods?.list||[]).filter(f=>/^(Obst|Gemüse|Trockenfrüchte)$/.test(f.cat)).map(f=>[f.name,1]));return days(inW(data,w).filter(e=>c.has(e.name)));},1,()=>window.mfitFood.open('Snack')],
 plan:['Dein Wochenziel schaffen','So viele Trainingstage, wie du dir vorgenommen hast.',0,'Tage',w=>days([...inW(workoutLogs,w),...inW(arr('mfit_endurance_v210'),w)]),1,()=>window.mfit194Navigate('training','workout')]};
const IDS=Object.keys(M),goalN=()=>Math.max(1,Math.min(7,Number(localStorage.getItem('mfit_weekly_training_goal_v192'))||3));
const all=()=>{const v=read('mfit_missions_v246',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
/* a target that is still possible this week */
const target=(id,w)=>{const t=M[id][2]||goalN(),left=Math.round((parse(shift(w,6))-parse(todayKey()))/864e5)+1;return Math.max(1,Math.min(t,M[id][4](w)+left));};
function current(){
 const w=wk(todayKey()),a=all();if(a[w]&&M[a[w].id])return {w,m:a[w]};
 const recent=Object.keys(a).sort().slice(-4).map(k=>a[k].id),n=Math.round(+parse(w)/6048e5),ids=IDS.filter(i=>!recent.includes(i)&&(i!=='neu'||workoutLogs.length)&&M[i][4](w)<(M[i][2]||goalN())),id=(ids.length?ids:IDS)[n%(ids.length||IDS.length)];
 a[w]={id,n:target(id,w),done:''};write('mfit_missions_v246',a);return {w,m:a[w]};
}
const won=()=>Object.values(all()).filter(x=>x?.done).length;
function check(){
 const {w,m}=current();if(m.done)return;if(M[m.id][4](w)>=m.n){const a=all();a[w].done=todayKey();write('mfit_missions_v246',a);toast('Wochen-Mission geschafft: '+M[m.id][0]);setTimeout(()=>window.mfitMore?.checkBadges?.(),3200);}
}
function card(){
 const {w,m}=current(),x=M[m.id],c=Math.min(m.n,x[4](w)),ok=!!m.done||c>=m.n,n=won()+(ok&&!m.done?1:0),title=m.n!==(x[2]||goalN())&&x[2]>1?x[0].replace(/^Dreimal|^Viermal/,m.n===1?'Einmal':m.n===2?'Zweimal':'Dreimal').replace(/An \d Tagen/,m.n===1?'An einem Tag':'An '+m.n+' Tagen').replace(/^Zweimal (?=den|Beine)/,m.n===1?'Einmal ':'Zweimal '):x[0];
 if(ok&&!m.done)setTimeout(check,400);
 return '<section class="m2-block-card ms-card'+(ok?' done':'')+'"><div class="m2-rowhead"><h2>Wochen-Mission</h2>'+(n?'<span>'+num(n)+' geschafft</span>':'')+'</div><b>'+esc(title)+'</b><p>'+(ok?'Geschafft! Am Montag kommt die nächste.':esc(x[1]))+'</p><div class="m2-seg" role="img" aria-label="'+c+' von '+m.n+'">'+Array.from({length:m.n},(_,i)=>'<i class="'+(i<c?'on':'')+'"></i>').join('')+'</div>'+(ok?'':'<div class="ms-foot"><button type="button" class="secondary" data-ms="go">Jetzt machen</button><button type="button" class="m2-link" data-ms="swap">Andere Mission</button></div>')+'</section>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ms]');if(!b)return;const {w,m}=current();
 if(b.dataset.ms==='go')M[m.id][6]();
 else{const a=all(),l=IDS.filter(i=>(i!=='neu'||workoutLogs.length)&&M[i][4](w)<(M[i][2]||goalN())),id=l[(l.indexOf(m.id)+1)%l.length]||m.id;a[w]={id,n:target(id,w),done:''};write('mfit_missions_v246',a);U.refresh();}
});
window.mfitMission={card,won,current,ids:IDS};U.refresh();
})();
