/* MFit v242: football: speed programmes, sprint test and match diary.
   New keys: mfit_matches_v242, mfit_speed_v242 [{id,date,dist,sec}]. Match minutes also count as endurance (id "m…"). */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const parse=mfitParseDate,DAY=/^\d{4}-\d{2}-\d{2}$/,arr=(k,f)=>{const v=read(k,[]);return Array.isArray(v)?v.filter(f):[]};
const matches=()=>arr('mfit_matches_v242',x=>x&&DAY.test(x.date)).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id),speed=()=>arr('mfit_speed_v242',x=>x&&DAY.test(x.date)&&x.sec>0);
const fmt=k=>parse(k).toLocaleDateString('de-AT',{day:'numeric',month:'short'});
/* [name, muscle, sets, reps, unit, rest, note] */
const P={
 antritt:['Antritt','Die ersten 10 Meter',[['Sprint 10 m','Beine',6,'1','Wdh.',90,'Voll beschleunigen, Oberkörper leicht nach vorne. Zwischen den Läufen ganz erholen.'],['Sprint 20 m','Beine',4,'1','Wdh.',150,'Aus dem Stand voll durchziehen. Wirst du deutlich langsamer, ist Schluss.'],['Standweitsprung','Beine',3,'4','Wdh.',90,'Kräftig abspringen und weich auf beiden Füßen landen.'],['Pogo Jumps','Waden',3,'20','Wdh.',60,'Kurze Bodenkontakte, Knie fast gestreckt.']]],
 wendig:['Richtungswechsel','Bremsen und neu starten',[['Skater Jumps','Beine',3,'10','Wdh.',75,'Seitlich springen und die Landung kurz halten. Knie zeigt über den Fuß.'],['Pendellauf 5-10-5','Beine',5,'1','Wdh.',90,'5 Meter zur Seite, 10 zurück, 5 zur Mitte. Vor der Wende tief gehen.'],['Sidesteps 10 m','Beine',4,'2','Wdh.',60,'Tief bleiben, Füße überkreuzen nicht.'],['Side Plank','Bauch',2,'30','Sek.',45,'Körper in einer Linie, pro Seite.']]],
 robust:['Robuste Beine','Schutz für Oberschenkel und Leiste',[['Nordic Curls','Beine',3,'5','Wdh.',120,'Langsam nach vorne ablassen und mit den Händen abfangen. Mit wenig anfangen, das gibt Muskelkater.'],['Bulgarian Split Squats','Beine',3,'8','Wdh.',90,'Pro Bein. Vorderer Fuß bleibt ganz am Boden.'],['Side Plank','Bauch',3,'25','Sek.',45,'Pro Seite. Oberes Bein drückt aktiv nach unten.'],['Wadenheben','Waden',3,'15','Wdh.',60,'Oben kurz halten, langsam ablassen.']]]};
const ex=k=>P[k][2].map(e=>({name:e[0],muscle:e[1],sets:e[2],reps:e[3],unit:e[4],rest:e[5],hint:e[6]}));
const season=()=>{const t=parse(todayKey()),y=t.getMonth()>=6?t.getFullYear():t.getFullYear()-1;return y+'-07-01';};
const total=l=>({n:l.length,min:l.reduce((a,m)=>a+(+m.min||0),0),g:l.reduce((a,m)=>a+(+m.goals||0),0),a:l.reduce((a,m)=>a+(+m.assists||0),0)});
const score=m=>m.us!==''&&m.them!==''&&m.us!=null&&m.them!=null?m.us+':'+m.them:'';
function card(){
 const l=matches(),s=total(l.filter(m=>m.date>=season())),best=speed().filter(x=>x.dist===10||x.dist===20||x.dist===30).sort((a,b)=>a.sec/a.dist-b.sec/b.dist)[0];
 return '<div class="m2-rowhead out"><h2>Fußball</h2></div><div class="z-row">'+Object.entries(P).map(([k,p])=>'<button type="button" data-fbp="'+k+'"><img src="'+mfitImg()+'hero/'+(k==='antritt'?'sprint':k==='wendig'?'skater':'bulgarian')+'.webp?v=294" alt="" loading="lazy"><b>'+p[0]+'</b><small>'+p[1]+'</small></button>').join('')+'<button type="button" data-fbi><img src="'+mfitImg()+'hero/walk.webp?v=294" alt="" loading="lazy"><b>Spielausdauer</b><small>15 Sek. schnell, 15 locker</small></button></div><div class="fb-two"><button type="button" data-fbm><small>Spieltagebuch</small><b>'+(s.n?num(s.n)+(s.n===1?' Spiel':' Spiele'):'Spiel eintragen')+'</b><span>'+(s.n?num(s.min)+' Min. · '+num(s.g)+(s.g===1?' Tor':' Tore')+' · '+num(s.a)+(s.a===1?' Assist':' Assists'):'Tore, Minuten, Notizen')+'</span></button><button type="button" data-fbs><small>Sprint-Test</small><b>'+(best?num(best.sec,2)+' Sek.':'Zeit messen')+'</b><span>'+(best?'Bestzeit über '+best.dist+' m':'10, 20 oder 30 Meter')+'</span></button></div>';
}
/* ---------- match diary ---------- */
function diary(){
 const l=matches(),s=total(l.filter(m=>m.date>=season())),b=sheet('Spieltagebuch',(l.length?'<div class="m2-sum fb-sum"><span><b>'+s.n+'</b><small>Spiele</small></span><span><b>'+num(s.min)+'</b><small>Minuten</small></span><span><b>'+s.g+'</b><small>Tore</small></span><span><b>'+s.a+'</b><small>Assists</small></span></div><p class="m2-fine">Seit 1. Juli</p>':'<p>Halte nach jedem Spiel kurz fest, wie es lief. So siehst du, wo du besser wirst.</p>')+'<button type="button" class="m2-block" data-new>'+ico('plus')+'Spiel eintragen</button>'+l.slice(0,60).map(m=>'<button type="button" class="fb-m" data-id="'+esc(m.id)+'"><span><small>'+fmt(m.date)+(m.pos?' · '+esc(m.pos):'')+(m.min?' · '+m.min+' Min.':'')+'</small><b>'+esc(m.opp||'Spiel')+'</b>'+(m.next?'<small>Nächstes Mal: '+esc(m.next)+'</small>':'')+'</span><em>'+score(m)+'</em>'+(m.goals||m.assists?'<i>'+[m.goals?m.goals+' T':'',m.assists?m.assists+' V':''].filter(Boolean).join(' ')+'</i>':'')+'</button>').join(''),{tall:true});
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if('new' in q.dataset)form();else if(q.dataset.id)form(l.find(m=>String(m.id)===q.dataset.id));});
}
const POS=['Tor','Abwehr','Mittelfeld','Sturm'];
function form(m,date){
 const o=m||{date:date||todayKey(),pos:matches()[0]?.pos||'',min:90,goals:0,assists:0,rpe:7},st=(k,l)=>'<div><label>'+l+'</label><div class="z-step"><button type="button" data-k="'+k+'" data-d="-1" aria-label="'+l+' weniger">−</button><b>'+(o[k]||0)+'</b><button type="button" data-k="'+k+'" data-d="1" aria-label="'+l+' mehr">+</button></div></div>';let v={...o};
 const b=sheet(m?'Spiel ändern':'Spiel eintragen','<label for="fbO">Gegner</label><input id="fbO" maxlength="50" value="'+esc(o.opp||'')+'" placeholder="Name des Teams"><div class="g-in fb-3"><div><label for="fbD">Tag</label><input id="fbD" type="date" value="'+esc(o.date)+'" max="'+todayKey()+'"></div><div><label for="fbU">Wir</label><input id="fbU" inputmode="numeric" value="'+esc(o.us??'')+'"></div><div><label for="fbT">Gegner</label><input id="fbT" inputmode="numeric" value="'+esc(o.them??'')+'"></div></div><h3>Position</h3><div class="f-chips">'+POS.map(p=>'<button type="button" data-p="'+p+'" aria-pressed="'+(p===o.pos)+'">'+p+'</button>').join('')+'</div><div class="z-nums"><div><label for="fbM">Minuten</label><input id="fbM" inputmode="numeric" value="'+(o.min??'')+'"></div>'+st('goals','Tore')+st('assists','Assists')+'</div><label for="fbR">Wie anstrengend war es? <b id="fbRv">'+o.rpe+'</b> von 10</label><input id="fbR" type="range" min="1" max="10" value="'+o.rpe+'"><label for="fbG">Was war gut?</label><input id="fbG" maxlength="160" value="'+esc(o.good||'')+'"><label for="fbN">Was nimmst du dir vor?</label><input id="fbN" maxlength="160" value="'+esc(o.next||'')+'"><button type="button" class="m2-block" data-ok>Speichern</button>'+(m?'<button type="button" class="m2-link" data-del>Spiel löschen</button>':''),{tall:true});
 $('fbR').oninput=e=>$('fbRv').textContent=e.target.value;
 const sync=(list,ids)=>{const E=arr('mfit_endurance_v210',x=>x);write('mfit_endurance_v210',[...E.filter(x=>!ids.includes(String(x.id))),...list.filter(x=>ids.includes('m'+x.id)&&x.min>0).map(x=>({id:'m'+x.id,date:x.date,sport:'Fußball',min:x.min,km:0}))]);};
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.p){v.pos=v.pos===d.p?'':d.p;b.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===v.pos));}
  else if(d.k){v[d.k]=Math.max(0,Math.min(20,(v[d.k]||0)+Number(d.d)));q.parentElement.querySelector('b').textContent=v[d.k];}
  else if('del' in d){const l=matches(),n=l.filter(x=>x.id!==m.id);write('mfit_matches_v242',n);sync(n,['m'+m.id]);U.refresh();diary();toast('Spiel gelöscht',{label:'Rückgängig',run:()=>{const r=[...matches(),m];write('mfit_matches_v242',r);sync(r,['m'+m.id]);U.refresh();if($('m2Sheet'))diary();}});}
  else if('ok' in d){const day=$('fbD').value,min=parseInt($('fbM').value)||0,g=x=>{const s=$(x).value.trim();return s===''?'':Math.max(0,Math.min(50,parseInt(s)||0))};if(!DAY.test(day)||day>todayKey())return toast('Bitte den Tag prüfen.');if(min<0||min>130)return toast('Bitte die Minuten prüfen.');
   const n={...v,id:m?.id||Date.now(),date:day,opp:$('fbO').value.trim(),us:g('fbU'),them:g('fbT'),min,rpe:Number($('fbR').value),good:$('fbG').value.trim(),next:$('fbN').value.trim()},l=[n,...matches().filter(x=>x.id!==n.id)].slice(0,1000);if(!write('mfit_matches_v242',l))return;sync(l,['m'+n.id]);U.refresh();window.mfitMore?.checkBadges?.(true);diary();toast(m?'Spiel geändert':n.min>=45?'Gespeichert. Trink jetzt genug und iss gut.':'Spiel gespeichert');}
 });
}
/* ---------- sprint test ---------- */
function test(){
 let dist=speed().at(-1)?.dist||20,t0=0,raf=0,sec=0;
 const b=sheet('Sprint-Test','<div class="f-chips">'+[10,20,30].map(x=>'<button type="button" data-dist="'+x+'">'+x+' m</button>').join('')+'</div><div class="fb-clock" role="timer">0,00</div><button type="button" class="m2-block fb-go" data-go>Start</button><p class="m2-fine">Am genauesten misst eine zweite Person, die an der Ziellinie steht. Von Hand gestoppt sind Unterschiede unter 0,2 Sekunden Zufall. Wärm dich vorher gut auf.</p><label for="fbSec">Zeit in Sekunden</label><div class="h-add"><input id="fbSec" inputmode="decimal" placeholder="z. B. 3,25"><button type="button" data-save>Speichern</button></div><div id="fbH"></div>',{tall:true});
 const show=()=>{b.querySelectorAll('[data-dist]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.dist===dist));const l=speed().filter(x=>x.dist===dist).sort((a,c)=>a.date.localeCompare(c.date)||a.id-c.id),best=Math.min(...l.map(x=>x.sec));$('fbH').innerHTML=l.length?'<div class="m2-charthead"><div><small>Bestzeit '+dist+' m</small><b>'+num(best,2)+' Sek.</b></div><span>'+num(dist/best*3.6,1)+' km/h im Schnitt</span></div>'+(l.length>1?U.lineChart(l.slice(-15).map(x=>({date:x.date,v:x.sec})),'Sek.',.2):'')+l.slice(-8).reverse().map(x=>'<div class="m2-entry"><span><b>'+num(x.sec,2)+' Sek.</b><small>'+fmt(x.date)+'</small></span><button type="button" class="m2-icon ghost" data-rm="'+esc(x.id)+'" aria-label="Zeit löschen">'+ico('trash')+'</button></div>').join(''):'';};show();
 const run=()=>{if(!b.isConnected)return;b.querySelector('.fb-clock').textContent=((performance.now()-t0)/1000).toFixed(2).replace('.',',');raf=requestAnimationFrame(run);};
 b.addEventListener('pointerdown',e=>{const q=e.target.closest('[data-go]');if(!q)return;e.preventDefault();toggle(q);});b.querySelector('[data-go]').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(e.currentTarget);}});
 function toggle(q){if(t0){cancelAnimationFrame(raf);sec=(performance.now()-t0)/1000;t0=0;q.textContent='Noch einmal';q.classList.remove('on');b.querySelector('.fb-clock').textContent=sec.toFixed(2).replace('.',',');$('fbSec').value=sec.toFixed(2).replace('.',',');}else{t0=performance.now();q.textContent='Stopp';q.classList.add('on');run();}navigator.vibrate?.(30);}
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.dist){dist=+d.dist;show();}
  else if('save' in d){const s=Number($('fbSec').value.replace(',','.'));if(!(s>=dist*.09+.2&&s<=dist*1.2))return toast('Diese Zeit passt nicht zu '+dist+' Metern.');const old=speed().filter(x=>x.dist===dist).map(x=>x.sec),l=[...speed(),{id:Date.now(),date:todayKey(),dist,sec:Math.round(s*100)/100}];if(write('mfit_speed_v242',l.slice(-MFIT_KEEP))){$('fbSec').value='';show();U.refresh();toast(old.length&&s<Math.min(...old)?'Neue Bestzeit!':'Zeit gespeichert');}}
  else if(d.rm){const l=speed(),o=l.find(x=>String(x.id)===d.rm);write('mfit_speed_v242',l.filter(x=>x!==o));show();U.refresh();toast('Zeit gelöscht',{label:'Rückgängig',run:()=>{write('mfit_speed_v242',[...speed(),o]);U.refresh();if($('fbH'))show();}});}
 });
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fbp)window.mfitTrain.prestart(P[d.fbp][0],ex(d.fbp));
 else if('fbi' in d)window.mfitCircuit.setup('zirkel',{t:'zirkel',title:'Spielausdauer',work:15,rest:15,n:12,ex:[{name:'Sprint, zügig',muscle:'Beine',reps:1}]});
 else if('fbm' in d)matches().length?diary():form();
 else if('fbs' in d)test();
});
const N={};Object.values(P).forEach(p=>p[2].forEach(e=>N[e[0].toLowerCase()]??=e[6]));
window.mfitFootball={card,form,test,diary:()=>matches().length?diary():form(),note:k=>N[k]};U.refresh();
})();
