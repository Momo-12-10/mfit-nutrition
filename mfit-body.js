/* MFit v246: train around pain and while travelling. Swaps exercises before a workout starts.
   New keys: mfit_care_v246 {part:startDay}, mfit_travel_v246 {on,until} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,mapMuscle,todayKey}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const id=n=>/pendellauf|sidesteps/i.test(n)?'skater':window.mfit3D?.find(n)||'';
const JUMP='cmj broad skater pogo sprint',PRESS='dbBench dbFly pecDeck closeBench bench inclineBench chestPress pushUp inclinePush fly chestPass dips dipHold barDip',HANG='chinUp bandPull pullUp pulldown activeHang scapPull muscleUp kneeRaise';
/* movements that load the area; ids belong to the 3D figures */
const P={
 knie:['Knie','smithSquat splitSquat lyingCurl ballCurl cableCrunch sumoSquat backSquat frontSquat squat gobletSquat boxSquat bulgarian lunge stepUp legPress legExtension legCurl pistol nordic calfOne deepSquat sideLunge rdlOne quadStretch '+JUMP],
 schulter:['Schulter',PRESS+' '+HANG+' frontRaise wideRow cableTwist press lateral reverseFly pike pikePush handstand handstandFree handstandShrug scapPush plankHigh overheadExt armCircle pseudoPush closePush declinePush proneT tuckLever latStretch rotThrow ausRow ringRow'],
 ruecken:['Unterer Rücken','smithSquat calfPress cableCrunch crunchMach cableTwist deadlift rdl backSquat frontSquat backExtension russianTwist crunch farmer farmerHold torsoTwist rotThrow hamStretch nordic lsit lsitFull lsitOne lsitTuck legPress rdlOne revCrunch oneArmRow '+JUMP],
 hand:['Handgelenk',PRESS+' barCurl preacher pike pikePush handstand handstandFree handstandShrug scapPush plankHigh birdDog frontSquat curl farmer farmerHold lsit lsitFull lsitOne lsitTuck muscleUp catCow pseudoPush closePush declinePush threadTwist wristStretch latStretch cobra'],
 ellbogen:['Ellbogen',PRESS+' '+HANG+' barCurl preacher wideRow curl hammer pushdown overheadExt pikePush press ausRow ringRow cableRow oneArmRow chestRow farmer farmerHold pseudoPush closePush declinePush tuckLever triStretch'],
 fuss:['Sprunggelenk','calfPress splitSquat calfSit toeRaise calfRaise calfRaiseFloor calfStretch lunge bulgarian stepUp pistol kneeLift calfOne deepSquat sideLunge '+JUMP],
 huefte:['Hüfte und Leiste','smithSquat splitSquat sumoSquat adductorMach abductorMach legIn legOut sideLeg lunge bulgarian pistol stepUp backSquat frontSquat deadlift kneeRaise legSwing kneeLift butterfly hipFlexor sideLunge deepSquat rdlOne seatedKnee nordic lsit lsitFull lsitOne lsitTuck '+JUMP]};
const S=Object.fromEntries(Object.entries(P).map(([k,p])=>[k,new Set(p[1].split(' '))]));
const GEAR=new Set(('calfPress smithSquat lyingCurl ballCurl cableCrunch crunchMach cableTwist wideRow dbBench dbFly pecDeck frontRaise barCurl preacher closeBench calfSit toeRaise sumoSquat adductorMach abductorMach legIn legOut backSquat frontSquat gobletSquat legPress legExtension legCurl rdl deadlift hipThrust bench inclineBench chestPress fly chestPass dips dipHold barDip press lateral reverseFly curl hammer pushdown overheadExt cableRow oneArmRow chestRow ausRow ringRow backExtension farmer farmerHold rotThrow fingers tuckLever scapRow nordic lsit lsitFull lsitOne lsitTuck '+HANG).split(' '));
/* replacements need no equipment */
const POOL=[['Kniebeuge (Körpergewicht)','Beine','15'],['Glute Bridge','Gesäß','15'],['Ausfallschritte','Beine','10'],['Bulgarian Split Squat','Beine','8'],['Wadenheben','Waden','15'],['Liegestütze','Brust','10'],['Pike Push-ups','Schultern','8'],['Scapular Push-ups','Schultern','10'],['Bird Dog','Rücken','10'],['Plank','Bauch','30','Sek.'],['Dead Bug','Bauch','10'],['Side Plank','Bauch','25','Sek.'],['Crunches','Bauch','15'],['Tuck Hollow Hold','Bauch','20','Sek.'],['Beckenkippen','Bauch','12'],['Bent Knee March','Bauch','12']];
const FAM=[['Beine','Gesäß','Waden'],['Brust','Schultern','Trizeps'],['Rücken','Bizeps','Unterarme','Bauch','unterer Rücken']];
const care=()=>{const v=read('mfit_care_v246',{});return v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).filter(k=>P[k]):[]},since=k=>read('mfit_care_v246',{})[k];
const travel=()=>{const v=read('mfit_travel_v246',null);return v?.on&&(!v.until||v.until>=todayKey())?v:null;};
const hurts=n=>{const i=id(n);return care().filter(k=>S[k].has(i)).map(k=>P[k][0]);};
const ok=n=>!hurts(n).length&&!(travel()&&(GEAR.has(id(n))||JUMP.split(' ').includes(id(n))));
const active=()=>care().length||travel();
function adapt(ex){
 if(!active())return null;const used=new Set(ex.filter(e=>ok(e.name)).map(e=>id(e.name))),log=[],out=[];
 ex.forEach(e=>{if(ok(e.name)){out.push(e);return;}
  const m=mapMuscle(e.muscle),fam=FAM.find(f=>f.includes(m))||[],c=POOL.filter(p=>ok(p[0])&&!used.has(id(p[0]))).map(p=>[p,p[1]===m?3:fam.includes(p[1])?2:p[1]==='Bauch'?1:0]).sort((a,b)=>b[1]-a[1])[0];
  if(!c){log.push([e.name,null]);return;}const p=c[0];used.add(id(p[0]));log.push([e.name,p[0]]);out.push({name:p[0],muscle:p[1],sets:Math.min(4,Number(e.sets)||3),reps:p[2],unit:p[3]||'Wdh.',rest:e.rest,hint:'Ersetzt heute: '+e.name+'.'});});
 if(!log.length||!out.length)return null;
 return {ex:out,log,why:[care().length?care().map(k=>P[k][0]).join(', ')+' schonen':'',travel()?'Ohne Geräte':''].filter(Boolean).join(' · ')};
}
const WARN='Stopp bei stechendem Schmerz. Bei starker Schwellung, Taubheit, nach einem Unfall oder wenn du nicht belasten kannst, lass es gleich ansehen. MFit stellt keine Diagnose.';
function careSheet(){
 let on=new Set(care());const old=read('mfit_care_v246',{}),long=care().filter(k=>U.act&&(mfitParseDate(todayKey())-mfitParseDate(since(k)))/864e5>=14);
 const b=sheet('Etwas tut weh','<p>Was sollen wir schonen? MFit tauscht vor jedem Training die Übungen aus, die diese Stelle belasten.</p><div class="f-chips">'+Object.entries(P).map(([k,p])=>'<button type="button" data-care="'+k+'">'+p[0]+'</button>').join('')+'</div>'+(long.length?'<p class="bd-warn">'+esc(long.map(k=>P[k][0]).join(', '))+' ist schon seit zwei Wochen oder länger markiert. Wenn es nicht besser wird, geh damit zu einer Ärztin, einem Arzt oder zur Physiotherapie.</p>':'')+'<p class="bd-warn">'+WARN+'</p><button type="button" class="m2-block" data-ok>Speichern</button>');
 const show=()=>b.querySelectorAll('[data-care]').forEach(x=>x.setAttribute('aria-pressed',on.has(x.dataset.care)));show();
 b.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.care){on.has(x.dataset.care)?on.delete(x.dataset.care):on.add(x.dataset.care);show();}else if('ok' in x.dataset){const n={};on.forEach(k=>n[k]=old[k]||todayKey());if(write('mfit_care_v246',n)){closeSheet();U.refresh();toast(on.size?'Gespeichert. Deine Trainings werden angepasst.':'Schön, alles wieder normal.');}}});
}
const e=(n,m,s,r,u='Wdh.')=>({name:n,muscle:m,sets:s,reps:r,unit:u,rest:45});
const ROOM={
 ganz:['Zimmer-Training','Ganzer Körper',()=>[e('Kniebeuge (Körpergewicht)','Beine',3,'15'),e('Liegestütze','Brust',3,'10'),e('Glute Bridge','Gesäß',3,'15'),e('Bird Dog','Rücken',3,'10'),e('Plank','Bauch',3,'30','Sek.')],'squat'],
 ober:['Oberkörper im Zimmer','Brust, Schultern, Bauch',()=>[e('Liegestütze','Brust',4,'10'),e('Pike Push-ups','Schultern',3,'8'),e('Scapular Push-ups','Schultern',3,'10'),e('Side Plank','Bauch',3,'25','Sek.')],'pushUp'],
 bein:['Beine ohne Lärm','Leise, ohne Sprünge',()=>[e('Bulgarian Split Squat','Beine',3,'8'),e('Kniebeuge (Körpergewicht)','Beine',3,'20'),e('Glute Bridge','Gesäß',3,'15'),e('Wadenheben','Waden',3,'20')],'bulgarian'],
 rumpf:['10 Minuten Rumpf','Passt immer rein',()=>[e('Dead Bug','Bauch',2,'10'),e('Plank','Bauch',2,'40','Sek.'),e('Side Plank','Bauch',2,'25','Sek.'),e('Bird Dog','Rücken',2,'10')],'plank']};
function travelSheet(){
 const v=travel(),b=sheet('Reise-Modus','<p>Kein Studio in der Nähe? Dann tauscht MFit alle Geräte-Übungen gegen leise Übungen ohne Geräte und ohne Sprünge.</p><label class="t-check"><input type="checkbox" id="trOn"'+(v?' checked':'')+'><span><b>Reise-Modus an</b><small>Gilt für alle Trainings, bis du ihn ausschaltest</small></span></label><label for="trD">Bis wann? (optional)</label><input id="trD" type="date" min="'+todayKey()+'" value="'+esc(v?.until||'')+'"><button type="button" class="m2-block" data-ok>Speichern</button><h3>Gleich loslegen</h3><div class="p-grid">'+Object.entries(ROOM).map(([k,r])=>'<button type="button" data-room="'+k+'"><b>'+r[0]+'</b><small>'+r[1]+'</small></button>').join('')+'</div>',{tall:true});
 $('trD').addEventListener('change',e=>{if(e.target.value)$('trOn').checked=true;});
 b.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;if('ok' in x.dataset){const on=$('trOn').checked,u=$('trD').value;if(on&&u&&u<todayKey())return toast('Das Datum liegt in der Vergangenheit.');if(write('mfit_travel_v246',{on,until:on&&/^\d{4}-\d\d-\d\d$/.test(u)?u:''})){closeSheet();U.refresh();toast(on?'Reise-Modus ist an. Gute Reise!':'Reise-Modus ist aus.');}}
  else if(x.dataset.room){const r=ROOM[x.dataset.room];window.mfitTrain.prestart(r[0],r[2]());}});
}
function card(){
 const c=care(),t=travel();
 return '<div class="m2-rowhead out"><h2>Passend für heute</h2></div><div class="fb-two bd-two"><button type="button" data-bd="care" class="'+(c.length?'on':'')+'"><small>Etwas tut weh</small><b>'+(c.length?esc(c.map(k=>P[k][0]).join(', ')):'Übungen tauschen')+'</b><span>'+(c.length?'Wird gerade geschont':'Knie, Schulter, Rücken')+'</span></button><button type="button" data-bd="travel" class="'+(t?'on':'')+'"><small>Reise-Modus</small><b>'+(t?'Ist an':'Ohne Geräte')+'</b><span>'+(t?(t.until?'Bis '+mfitParseDate(t.until).toLocaleDateString('de-AT',{day:'numeric',month:'long'}):'Bis du ihn ausschaltest'):'Training im Hotelzimmer')+'</span></button></div>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bd]');if(b)b.dataset.bd==='care'?careSheet():travelSheet();});
window.mfitBody={adapt,ok,hurts,active,card,careSheet,travelSheet};U.refresh();
})();
