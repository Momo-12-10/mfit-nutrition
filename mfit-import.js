/* MFit v270: bring workouts over from Hevy, Strong, FitNotes and other apps. Reads a CSV file on the device, nothing is sent.
   Imported rows go to mfit_workout_logs with sessionId "imp-…", runs go to mfit_endurance_v210 with imp:"imp-…". */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,mapMuscle,todayKey}=U,parse=mfitParseDate;
const nk=s=>String(s||'').toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
/* ---------- table ---------- */
function csv(t){
 t=String(t).replace(/^\ufeff/,'');const h=t.slice(0,t.search(/\r?\n|$/)),d=[',',';','\t'].map(c=>[h.split(c).length,c]).sort((a,b)=>b[0]-a[0])[0][1],R=[];let r=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}else if(c==='"')q=true;else if(c===d){r.push(f);f='';}else if(c==='\n'){r.push(f.replace(/\r$/,''));R.push(r);r=[];f='';}else f+=c;}
 if(f||r.length){r.push(f.replace(/\r$/,''));R.push(r);}return R.filter(x=>x.some(y=>y.trim()));
}
const COL={date:/^(start time|date|datum|workout start|startzeit|date time)$/,end:/^(end time|endzeit)$/,title:/^(title|workout name|workout|name des workouts|trainingsname|routine|session)$/,ex:/^(exercise title|exercise name|exercise|name der ubung|ubung|ubungsname)$/,kg:/^(weight kgs?|gewicht kg)$/,lb:/^(weight (lbs?|pounds?))$/,w:/^(weight|gewicht)$/,wu:/^(weight unit|gewichtseinheit)$/,reps:/^(reps|repetitions|wiederh|wiederholungen|wdh)$/,sets:/^(sets|satze)$/,sec:/^(duration seconds|seconds|sekunden|time|zeit)$/,km:/^(distance km|distanz km)$/,mi:/^(distance miles|distance mi)$/,dist:/^(distance|entfernung|distanz)$/,du:/^(distance unit|entfernungseinheit)$/,type:/^(set type|satztyp)$/,ord:/^(set order|reihenfolge festlegen|satz)$/,dur:/^(duration|dauer|workout duration)$/};
const MON={jan:1,feb:2,mar:3,mrz:3,maerz:3,apr:4,may:5,mai:5,jun:6,jul:7,aug:8,sep:9,oct:10,okt:10,nov:11,dec:12,dez:12};
function day(s,us){
 s=String(s||'').trim();let m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/),y,o,d;if(m)[,y,o,d]=m.map(Number);
 else if(m=s.match(/^(\d{1,2})\.?\s+([A-Za-zäÄ]{3,})\.?,?\s+(\d{4})/)){d=+m[1];o=MON[nk(m[2]).slice(0,3)];y=+m[3];}
 else if(m=s.match(/^([A-Za-zäÄ]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})/)){o=MON[nk(m[1]).slice(0,3)];d=+m[2];y=+m[3];}
 else if(m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/)){[d,o]=us?[+m[2],+m[1]]:[+m[1],+m[2]];y=+m[3];}
 if(!y||!(o>=1&&o<=12)||!(d>=1&&d<=31)||y<1990)return '';const k=y+'-'+String(o).padStart(2,'0')+'-'+String(d).padStart(2,'0');return k<=todayKey()&&mfitDateKey(new Date(y,o-1,d))===k?k:'';
}
const clock=s=>{const m=String(s||'').match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?/i);if(!m)return null;let h=+m[1];if(/pm/i.test(m[3]||'')&&h<12)h+=12;if(/am/i.test(m[3]||'')&&h===12)h=0;return h*60+ +m[2];};
const N=s=>{s=String(s??'').trim().replace(/\s/g,'');if(/,\d{1,2}$/.test(s)&&!/\.\d/.test(s))s=s.replace(',','.');else s=s.replace(/,/g,'');const v=parseFloat(s);return Number.isFinite(v)?v:0;};
const secs=s=>{s=String(s??'').trim();if(/^\d+:\d+(:\d+)?$/.test(s))return s.split(':').reduce((a,x)=>a*60+ +x,0);const h=s.match(/(\d+)\s*(h|std)/i),m=s.match(/(\d+)\s*m/i),x=s.match(/(\d+)\s*s(?!td)/i);return h||m||x?(h?h[1]*3600:0)+(m?m[1]*60:0)+(x?+x[1]:0):N(s);};
/* ---------- names: English names of other apps -> names in MFit ---------- */
const MAP=[['bench press|flat bench press|chest press barbell','Bankdrücken'],['incline bench press|incline chest press|incline press','Schrägbankdrücken'],['chest press|machine chest press|seated chest press','Brustpresse'],['push up|push ups|pushup|pushups|press up','Liegestütze'],['cable fly|cable crossover|cable flys|cable fly crossovers|chest fly','Kabel-Flys'],['dip|dips|chest dip|triceps dip|tricep dip|parallel bar dip','Dips'],['decline push up|decline push ups','Decline Push-ups'],['diamond push up|close grip push up','Close-Grip Push-ups'],['pike push up|pike push ups','Pike Push-ups'],['pull up|pull ups|pullup|pullups|chin up|chin ups','Klimmzüge'],['lat pulldown|lat pull down|pulldown','Latzug zur Brust'],['seated cable row|seated row|cable row','Sitzendes Kabelrudern'],['chest supported row|chest supported incline row','Brustgestütztes Rudern'],['dumbbell row|one arm dumbbell row|single arm dumbbell row|one arm row|single arm row','Einarmiges Kurzhantelrudern'],['inverted row|australian row|australian pull up|body row','Australian Rows'],['ring row','Ring Rows'],['deadlift|conventional deadlift','Kreuzheben'],['romanian deadlift|rdl|stiff leg deadlift|straight leg deadlift','Rumänisches Kreuzheben'],['hip thrust|barbell hip thrust','Hip Thrust'],['glute bridge','Glute Bridge'],['squat|back squat|barbell squat|full squat','Kniebeuge mit Langhantel'],['squat bodyweight|bodyweight squat|air squat','Kniebeuge (Körpergewicht)'],['front squat','Front Squat'],['goblet squat','Goblet Squat'],['box squat','Box Squat'],['bulgarian split squat|rear foot elevated split squat','Bulgarian Split Squat'],['lunge|lunges|walking lunge|forward lunge','Ausfallschritte'],['reverse lunge|reverse lunges','Reverse Lunges'],['step up|step ups','Step-ups'],['leg press|seated leg press','Beinpresse'],['leg extension|leg extensions','Beinstrecker'],['leg curl|seated leg curl|lying leg curl','Beinbeuger sitzend'],['nordic hamstring curl|nordic curl|nordic hamstrings curls','Nordic Hamstring Curls'],['pistol squat|pistol squat assisted|assisted pistol squats','Assisted Pistol Squats'],['calf raise|standing calf raise|calf raises','Wadenheben stehend'],['single leg calf raise|single leg standing calf raise','Single Leg Calf Raises'],['overhead press|shoulder press|military press|seated shoulder press|strict press','Schulterdrücken'],['lateral raise|side lateral raise|lateral raises','Seitheben'],['reverse fly|rear delt fly|rear delt reverse fly|reverse flys','Reverse Fly'],['handstand hold','Wand-Handstand · Bauch zur Wand'],['bicep curl|biceps curl|barbell curl|dumbbell curl|curl|ez bar curl','Bizepscurls'],['hammer curl|hammer curls','Hammer Curls'],['triceps pushdown|tricep pushdown|triceps rope pushdown|cable triceps pushdown','Trizepsdrücken am Kabel'],['overhead triceps extension|triceps extension|overhead tricep extension','Überkopf-Trizepsstrecken'],['plank','Plank'],['side plank','Side Plank'],['crunch|crunches','Crunches'],['reverse crunch|reverse crunches','Reverse Crunches'],['hanging knee raise|hanging knee raises|knee raise','Hanging Knee Raises'],['russian twist|russian twists','Russian Twists'],['dead bug','Dead Bug'],['bird dog','Bird Dog'],['back extension|hyperextension|back extensions','Back Extensions'],['farmer s walk|farmers walk|farmer walk','Farmer’s Walk'],['box jump|countermovement jump','Countermovement Jump'],['scapular pull up|scapular pull ups','Scapular Pull-ups']];
const DIC=new Map(MAP.flatMap(([a,b])=>a.split('|').map(x=>[x,b])));
const MUS=[[/calf|wade/,'Waden'],[/tricep|trizep|skull|pushdown/,'Trizeps'],[/curl(?!.*leg)|bicep|bizep/,'Bizeps'],[/glute|hip|gesass|abduct|kreuzheben|deadlift/,'Gesäß'],[/squat|leg|lunge|beuge|bein|hamstring|quad|adduct|sprung|jump|thruster/,'Beine'],[/bench|chest|push up|brust|fly|dip|liegest/,'Brust'],[/row|pull|lat |rudern|zug|shrug|back|rucken/,'Rücken'],[/shoulder|press|raise|delt|schulter|heben|handstand/,'Schultern'],[/plank|crunch|core|ab |abs|sit up|bauch|twist|hollow|toes to bar/,'Bauch'],[/wrist|grip|farmer|unterarm/,'Unterarme']];
const RUN=[[/run|jog|treadmill|lauf/,'Laufen'],[/cycl|bike|biking|rad(fahren)?\b|spinning/,'Radfahren'],[/swim|schwimm/,'Schwimmen'],[/walk(?!ing lunge)|hike|hiking|gehen|spazier|wander/,'Gehen'],[/^row(ing)?( machine| ergometer)?$|rudergerat/,'Rudern'],[/elliptical|stair|crosstrainer|cardio/,'Anderes']];
function exercise(raw,lib){
 const full=String(raw).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,80),bare=full.replace(/\s*\([^)]*\)\s*/g,' ').trim(),eq=(full.match(/\(([^)]*)\)/)||[])[1]||'',k=nk(full),b=nk(bare);
 const own=lib.find(x=>nk(x.name)===k)||lib.find(x=>nk(x.name)===b);if(own)return {name:own.name,muscle:mapMuscle(own.muscle)};
 let to=/bodyweight/i.test(eq)&&DIC.get(b+' bodyweight')||DIC.get(k)||DIC.get(b);if(to==='Bizepscurls'&&/hammer/i.test(eq))to='Hammer Curls';
 if(to){const l=lib.find(x=>x.name===to);return {name:to,muscle:mapMuscle(l?.muscle||to)};}
 return {name:full,muscle:(MUS.find(x=>x[0].test(b+' '))||[0,'Ganzkörper'])[1],raw:1};
}
const hash=s=>{let a=5381,b=52711;for(const c of s){const x=c.codePointAt(0);a=Math.imul(a,33)^x;b=Math.imul(b,31)+x|0;}return (a>>>0).toString(36)+(b>>>0).toString(36);};
/* ---------- text -> workouts ---------- */
function read(text,lbs){
 const R=csv(text);if(R.length<2)return {error:'Diese Datei ist leer oder kein CSV.'};const head=R[0].map(nk),c={};head.forEach((h,i)=>Object.keys(COL).forEach(k=>{if(c[k]===undefined&&COL[k].test(h))c[k]=i;}));
 if(c.date===undefined||c.ex===undefined||c.reps===undefined&&c.sec===undefined)return {error:'MFit findet in dieser Datei keine Trainings. Nimm den Export mit allen Trainings als CSV.'};
 const g=(r,k)=>c[k]===undefined?'':String(r[c[k]]??'').trim(),body=R.slice(1),us=body.some(r=>/^\d{1,2}\/(1[3-9]|2\d|3[01])\//.test(g(r,'date')));
 const lib=window.mfitSession.library(),cache=new Map(),S=new Map(),E=[],names=new Map();let bad=0,ask=c.w!==undefined&&c.wu===undefined;
 body.forEach(r=>{
  const d=day(g(r,'date'),us),x=g(r,'ex');if(!d||!x){bad++;return;}if(/warm/i.test(g(r,'type'))||/^(w|ruhe|rest)/i.test(g(r,'ord')))return;
  const reps=Math.min(9999,Math.round(N(g(r,'reps')))),sec=Math.min(86400,Math.round(secs(g(r,'sec')))),mile=/mi/i.test(g(r,'du')),km=N(g(r,'km'))||N(g(r,'mi'))*1.609||N(g(r,'dist'))*(mile?1.609:/^m$/i.test(g(r,'du'))?.001:1);
  const start=clock(g(r,'date')),title=g(r,'title').replace(/[\u0000-\u001f<>]/g,'').slice(0,60)||'Training',id='imp-'+hash([d,start,title].join('|')),cardio=RUN.find(q=>q[0].test(nk(x.replace(/\(.*?\)/g,''))));
  if(cardio&&!reps&&(sec>=60||km>0)){const min=Math.max(1,Math.min(1440,Math.round(sec/60)));if(sec>=60)E.push({date:d,sport:cardio[1],min,km:Math.round(Math.min(500,km)*100)/100,imp:'imp-'+hash([d,start,x,sec,km].join('|'))});else bad++;return;}
  if(!reps&&!sec){bad++;return;}
  if(!cache.has(x)){const e=exercise(x,lib);cache.set(x,e);names.set(x,e);}const e=cache.get(x),w=N(g(r,'kg'))||N(g(r,'lb'))*.45359237||N(g(r,'w'))*(/lb|pound|pfund/i.test(g(r,'wu'))||ask&&lbs?.45359237:1),kg=Math.round(Math.max(0,Math.min(1000,w))*100)/100;
  let s=S.get(id);if(!s){const en=clock(g(r,'end')),dur=secs(g(r,'dur'))/60;let min=start!==null&&en!==null?(en-start+1440)%1440:dur;s={id,date:d,title,min:Math.round(Math.max(0,Math.min(300,min||0))),rows:[]};S.set(id,s);}
  const row={exercise:e.name,muscle:e.muscle,sets:Math.max(1,Math.min(50,Math.round(N(g(r,'sets'))||1))),reps:reps||sec,weight:kg,unit:reps?'Wdh.':'Sek.'},p=s.rows.at(-1);if(p&&p.exercise===row.exercise&&p.reps===row.reps&&p.weight===row.weight&&p.unit===row.unit)p.sets+=row.sets;else s.rows.push(row);
 });
 /* what is already there stays as it is */
 const have=new Set(workoutLogs.map(x=>x.sessionId)),by=new Map();workoutLogs.forEach(x=>{if(!String(x.sessionId||'').startsWith('imp-')){if(!by.has(x.date))by.set(x.date,new Set());by.get(x.date).add(x.exercise);}});
 const all=[...S.values()],dup=s=>have.has(s.id)||(o=>o&&s.rows.every(x=>o.has(x.exercise)))(by.get(s.date)),fresh=all.filter(s=>!dup(s)).sort((a,b)=>a.date.localeCompare(b.date)),he=new Set(ends().map(x=>x.imp).filter(Boolean)),seen=new Set(),runs=E.filter(x=>!he.has(x.imp)&&!seen.has(x.imp)&&seen.add(x.imp));
 return {fresh,runs,dup:all.length-fresh.length+E.length-runs.length,bad,ask,names:[...names].filter(([a,b])=>a!==b.name).map(([a,b])=>[a,b.name]),ex:new Set(fresh.flatMap(s=>s.rows.map(x=>x.exercise))).size};
}
const ends=()=>{try{const v=JSON.parse(localStorage.getItem('mfit_endurance_v210')||'[]');return Array.isArray(v)?v.filter(x=>x&&x.date):[]}catch(e){return []}};
/* ---------- save and undo ---------- */
function save(r){
 const own=workoutLogs.slice(),oldE=localStorage.getItem('mfit_endurance_v210');let n=Date.now();const rows=r.fresh.flatMap(s=>s.rows.map(x=>({id:++n+Math.random(),...x,date:s.date,sessionId:s.id,sessionTitle:s.title,minutes:s.min})));
 /* 4000 rows fit: the own ones always stay, the oldest imported ones give way */
 const room=Math.max(0,4000-own.length),keep=room?rows.slice(-room):[],next=[...own.map((x,i)=>[x,i+1e6]),...keep.map((x,i)=>[x,i])].sort((a,b)=>String(a[0].date).localeCompare(String(b[0].date))||a[1]-b[1]).map(x=>x[0]);
 const put=(l,e)=>{try{localStorage.setItem('mfit_workout_logs',JSON.stringify(l));if(e===null)localStorage.removeItem('mfit_endurance_v210');else localStorage.setItem('mfit_endurance_v210',e);}catch(x){try{localStorage.setItem('mfit_workout_logs',JSON.stringify(own));}catch(_){}toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false;}workoutLogs.splice(0,workoutLogs.length,...l);window.renderFitness?.();U.refresh();return true;};
 const e=r.runs.length?JSON.stringify([...ends(),...r.runs.map(x=>({id:++n,...x}))].sort((a,b)=>a.date.localeCompare(b.date)).slice(-500)):oldE;
 return put(next,e)?{cut:rows.length-keep.length,undo:()=>{if(put(own,oldE))toast('Import rückgängig gemacht');}}:null;
}
/* ---------- screens ---------- */
const dt=k=>parse(k).toLocaleDateString('de-AT',{day:'numeric',month:'short',year:'numeric'});
function open(){
 const b=sheet('Trainings mitnehmen','<div class="im-h" aria-hidden="true"><i>CSV</i><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg><img src="./icons/icon-192.png" alt="" width="56" height="56"></div><p>Hol deine alten Trainings aus einer anderen App. Dann kennt MFit gleich deine Gewichte und Rekorde.</p><ol class="im-s"><li><span>Öffne in der anderen App die Einstellungen und such nach <b>Daten exportieren</b>.</span></li><li><span>Speichere die CSV-Datei auf deinem Handy.</span></li><li><span>Wähle sie hier aus.</span></li></ol><label class="tk-l" for="imF">CSV-Datei auswählen</label><input id="imF" type="file" accept=".csv,.txt,text/csv,text/plain" hidden><button type="button" class="m2-link" data-paste>Lieber Text einfügen</button><p class="m2-fine">Klappt mit Hevy, Strong, FitNotes und anderen Apps, die Datum, Übung, Gewicht und Wiederholungen ausgeben. Die Datei bleibt auf deinem Gerät.</p>',{tall:true});
 b.querySelector('#imF').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>15e6)return toast('Die Datei ist zu groß.');preview(await f.text());};
 b.querySelector('[data-paste]').onclick=()=>{const p=sheet('Text einfügen','<label for="imT">Inhalt der CSV-Datei</label><textarea id="imT" rows="9" spellcheck="false"></textarea><button type="button" class="m2-block" data-ok>Weiter</button>',{tall:true});p.querySelector('[data-ok]').onclick=()=>preview(p.querySelector('#imT').value);};
}
function preview(text,lbs=false){
 const r=read(text,lbs);if(r.error)return toast(r.error);const n=r.fresh.length,m=r.runs.length;if(!n&&!m)return toast(r.dup?'Diese Trainings sind schon alle in MFit.':'In dieser Datei stehen keine Trainings.');
 const a=[...r.fresh,...r.runs].map(x=>x.date).sort(),sets=r.fresh.reduce((s,x)=>s+x.rows.reduce((q,y)=>q+y.sets,0),0),max={};r.fresh.forEach(s=>s.rows.forEach(x=>{if(x.weight>(max[x.exercise]||0))max[x.exercise]=x.weight;}));const top=Object.entries(max).sort((x,y)=>y[1]-x[1]).slice(0,3);
 const b=sheet('Das haben wir gefunden','<div class="m2-sum big im-n"><span><b>'+num(n+m)+'</b><small>'+(n+m===1?'Training':'Trainings')+'</small></span><span><b>'+num(sets)+'</b><small>Sätze</small></span><span><b>'+r.ex+'</b><small>'+(r.ex===1?'Übung':'Übungen')+'</small></span></div><p class="im-z">'+dt(a[0])+' – '+dt(a.at(-1))+'</p>'
 +(r.ask?'<h3>Gewichte in der Datei</h3><div class="f-chips"><button type="button" data-u="0" aria-pressed="'+!lbs+'">Kilogramm</button><button type="button" data-u="1" aria-pressed="'+lbs+'">Pfund (lbs)</button></div>':'')
 +(top.length?'<h3>Deine schwersten Sätze</h3><div class="im-t">'+top.map(x=>'<div><span>'+esc(x[0])+'</span><b>'+num(x[1],1)+' kg</b></div>').join('')+'</div>':'')
 +(r.names.length?'<details class="im-d"><summary>So heißen deine Übungen in MFit <b>'+r.names.length+'</b></summary><div>'+r.names.slice(0,80).map(x=>'<p><span translate="no">'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></p>').join('')+'</div></details>':'')
 +(r.dup?'<p class="m2-fine">'+(r.dup===1?'1 Training ist schon da und wird übersprungen.':num(r.dup)+' Trainings sind schon da und werden übersprungen.')+'</p>':'')+(r.bad?'<p class="m2-fine">'+(r.bad===1?'1 Zeile war unvollständig.':num(r.bad)+' Zeilen waren unvollständig.')+'</p>':'')
 +'<button type="button" class="m2-block" data-ok>Übernehmen</button><p class="m2-fine">Deine bisherigen Einträge bleiben, wie sie sind. Münzen gibt es nur für Trainings in MFit.</p>',{tall:true});
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.u){preview(text,q.dataset.u==='1');}else if('ok' in q.dataset){q.disabled=true;const s=save(r);if(!s){q.disabled=false;return;}done(r,s);}});
}
function done(r,s){
 const n=r.fresh.length+r.runs.length,b=sheet('Geschafft','<div class="im-ok" aria-hidden="true">'+ico('check')+'</div><h2 class="im-c">'+(n===1?'1 Training ist jetzt in MFit':num(n)+' Trainings sind jetzt in MFit')+'</h2><p class="im-c">Beim nächsten Training stehen deine letzten Gewichte schon da.</p>'+(s.cut?'<p class="m2-fine">MFit speichert höchstens 4000 Einträge. Die ältesten haben nicht mehr hineingepasst.</p>':'')+'<button type="button" class="m2-block" data-go>Meine Kraft ansehen</button><button type="button" class="m2-link" data-undo>Import rückgängig machen</button>');
 window.mfitMotion?.party();window.mfitMore?.checkBadges(true);b.querySelector('[data-go]').onclick=()=>{closeSheet();window.mfit194Navigate('progress','strength');};b.querySelector('[data-undo]').onclick=()=>{closeSheet();s.undo();};
}
const row=()=>'<button type="button" class="m2-block-card v7-row" data-imp><i class="v7-i im" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg></i><span><b>Von einer anderen App wechseln</b><small>Trainings aus Hevy, Strong und Co. übernehmen</small></span>'+ico('right')+'</button>';
document.addEventListener('click',e=>{if(e.target.closest('[data-imp]'))open();});
window.mfitImport={open,row,read,preview,csv,day};
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Trainings importieren','import csv hevy strong fitnotes andere app wechseln daten mitnehmen übernehmen',open,'Training']);
/* next to the backup in the settings */
const bk=document.getElementById('dataBackup');if(bk&&!bk.querySelector('[data-imp]')){const x=document.createElement('button');x.type='button';x.className='secondary';x.dataset.imp='';x.style.cssText='width:100%;margin-top:8px';x.textContent='Trainings aus anderer App übernehmen';bk.appendChild(x);}
U.refresh();
})();
