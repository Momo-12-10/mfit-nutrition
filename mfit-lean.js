/* MFit v294: the cut is an area of its own, next to Lean Bulk, and starts at 300 kcal below the need. While it runs, the day shows it,
   carbs and fat follow, and ideas, recipes, weekly plan, food list and amounts fit it. It can also be picked as the goal in the profile.
   v290: own calorie goal in the cut (with a floor), example days without quark and skyr, meals with protein powder (from 18).
   v289: Lean Bulk and a gentle cut. The cut is only for adults with enough weight, takes about 300 kcal off, never goes
   below the resting need, slows down when the weight falls too fast and ends in normal eating.
   v288: Lean Bulk. Build muscle with little extra fat: a small plus in calories, enough protein, an example day that can be
   logged, and a look at the weight trend. Under 18 there is no surplus to reach and no rating of the weight.
   New key: mfit_lean_v288 {on, c:1 cut, from:first day of the cut, e:own kcal in the cut, nq:1 no quark/skyr, w:1 protein powder, veg, p:protein, k:extra kcal, at:day of the last change, m:[variant per meal]} */
(function(){
'use strict';
const U=window.mfitUI,F=window.mfitFoods,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,KEY='mfit_lean_v288',$=id=>document.getElementById(id);
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},read=k=>{try{return obj(JSON.parse(localStorage.getItem(k)))}catch(e){return {}}};
const get=()=>{const v=read(KEY);return {on:v.on===1,c:v.c===1,from:/^\d{4}-\d{2}-\d{2}$/.test(v.from)?v.from:'',veg:v.veg===1,nq:v.nq===1,w:v.w===1,e:+v.e>=1200&&+v.e<=6000?Math.round(+v.e):0,p:+v.p>=40&&+v.p<=300?Math.round(+v.p):0,k:Math.max(-100,Math.min(350,Math.round(+v.k)||0)),at:/^\d{4}-\d{2}-\d{2}$/.test(v.at)?v.at:'',m:Array.isArray(v.m)?v.m.slice(0,5).map(x=>Math.max(0,Math.round(+x)||0)):[]};};
const put=s=>{try{localStorage.setItem(KEY,JSON.stringify({...s,on:s.on?1:0,c:s.c?1:0,veg:s.veg?1:0,nq:s.nq?1:0,w:s.w?1:0}));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const prof=()=>read('mfit_profile'),on=()=>get().on,cutting=()=>{const s=get();return s.on&&s.c},weight=()=>+weightHistory.at(-1)?.weight||+prof().weight||0;
const bmi=()=>weight()/(prof().height/100)**2;
/* no cut for people who still grow or who are slim already */
const mayCut=r=>!!r&&!r.teen&&bmi()>=20.5;
/* the lowest own goal: a quarter below the need and clearly above the resting need */
const floor=r=>Math.ceil(Math.max(r.bmr*1.15,r.maintenance*.75)/50)*50;
function kcalOf(r,s){return r.teen?r.maintenance:s.c&&s.e?Math.min(r.maintenance,Math.max(floor(r),s.e)):s.c?Math.round(Math.max(r.bmr,r.maintenance-400,r.maintenance-300+s.k)/10)*10:r.kcal+s.k;}
function calc(w=weight()){const p=prof();if(!(p.age>=14&&p.height>=120&&w>=30))return null;return {...calcTargets(+p.age,p.sex||'male',+p.height,w,+p.activity||1.375,'lean',+p.sessions||0,+p.gym||0),w};}
/* what the goals would be at this weight, null without Lean Bulk or cut */
window.mfitLeanGoals=w=>{const s=get(),r=s.on?calc(w):null;return r&&{kcal:kcalOf(r,s),protein:s.p||r.protein};};
/* the goals of the whole app follow */
function apply(s){const r=calc();if(!r)return false;const kc=kcalOf(r,s),pr=s.p||r.protein;goals={kcal:kc,protein:pr};try{localStorage.setItem('mfit_goals',JSON.stringify(goals));const p=prof();p.goal=s.c?'fatloss':'lean';localStorage.setItem('mfit_profile',JSON.stringify(p));}catch(e){}if($('fitnessGoal'))$('fitnessGoal').value=s.c?'fatloss':'lean';if($('goalKcal'))$('goalKcal').value=kc;if($('goalProtein'))$('goalProtein').value=pr;return true;}
function start(c){if(c&&calc()&&!mayCut(calc()))return;if(!calc()){closeSheet();window.mfit194Navigate('profile','details');return toast('Trag zuerst Alter, Größe und Gewicht ein.');}const s=get();s.on=true;s.c=!!c;s.from=c?todayKey():'';s.k=0;s.e=0;s.at=todayKey();if(put(s)){apply(s);U.refresh();defaults();open();}}

/* only for people who leave foods out: keeps every meal possible without animal foods, soy, nuts or gluten */
const MORE=[[['Hafer mit Sojajoghurt und Beeren',1,['Haferflocken|80','Sojajoghurt natur|250','Himbeeren|125','Banane|120']],['Reiswaffeln mit Banane',1,['Reiswaffel|50','Banane|180','Chiasamen|20']]],[['Bohnen mit Reis',1,['Kidneybohnen gekocht|250','Reis gekocht|250','Mais aus der Dose|80','Olivenöl|10']]],[['Brot mit Hummus',1,['Vollkornbrot|100','Hummus|60','Karotte|100']],['Banane und Kürbiskerne',1,['Banane|120','Kürbiskerne|30']]],[['Sojajoghurt mit Beeren',1,['Sojajoghurt natur|300','Heidelbeeren|125','Chiasamen|15']],['Kichererbsen mit Paprika',1,['Kichererbsen gekocht|200','Paprika rot|150','Olivenöl|5']]],[['Linsen mit Erdäpfeln',1,['Linsen gekocht|250','Erdäpfel gekocht|350','Brokkoli|150','Olivenöl|10']]]];
/* [title, meal of the diary, variants [name, vegetarian, "food|grams"]] */
const DAY=[
 ['Frühstück','Frühstück',[['Eier mit Brot und Putenschinken',0,['Ei gekocht|165','Vollkornbrot|100','Putenschinken|60','Tomate|100']],['Haferflocken mit Topfen',1,['Haferflocken|80','Topfen mager|200','Banane|120','Walnüsse|20']],['Eier mit Vollkornbrot',1,['Ei gekocht|165','Vollkornbrot|150','Hüttenkäse|150','Tomate|100']],['Skyr-Bowl',1,['Skyr natur|300','Haferflocken|70','Heidelbeeren|125','Erdnussbutter|25']],['Haferflocken mit Proteinpulver',1,['Haferflocken|80','Whey-Protein Pulver|30','Milch 1,5 %|250','Heidelbeeren|125']]]],
 ['Mittagessen','Mittagessen',[['Huhn mit Reis',0,['Hühnerbrust gebraten|120','Reis gekocht|280','Brokkoli|150','Olivenöl|10']],['Nudeln mit Thunfisch',0,['Thunfisch im eigenen Saft|130','Nudeln gekocht|280','Tomatensauce|150','Olivenöl|10']],['Tofu mit Reis',1,['Räuchertofu|175','Reis gekocht|250','Paprika rot|150','Edamame|60']],['Linsen-Nudeln',1,['Linsen gekocht|250','Nudeln gekocht|180','Tomatensauce|150','Hirtenkäse|60']]]],
 ['Snack','Snack',[['Brot mit Hüttenkäse',1,['Vollkornbrot|100','Hüttenkäse|100','Apfel|150']],['Joghurt mit Beeren',1,['Griechisches Joghurt 2 %|250','Himbeeren|125','Honig|15','Mandeln|20']],['Apfel und Mandeln',1,['Apfel|150','Mandeln|15']],['Milch, Banane und Mandeln',1,['Milch 1,5 %|300','Banane|120','Mandeln|30']]]],
 ['Nach dem Training','Snack',[['Proteinshake mit Banane',1,['Whey-Protein Pulver|30','Milch 1,5 %|300','Banane|120']],['Skyr mit Beeren',1,['Skyr natur|250','Heidelbeeren|125']],['Topfen mit Beeren und Honig',1,['Topfen mager|250','Himbeeren|125','Honig|15']],['Brot mit Thunfisch',0,['Thunfisch im eigenen Saft|130','Vollkornbrot|50','Banane|120']],['Hüttenkäse mit Beeren',1,['Hüttenkäse|200','Himbeeren|125','Honig|15']]]],
 ['Abendessen','Abendessen',[['Lachs mit Erdäpfeln',0,['Lachs gebraten|130','Erdäpfel gekocht|350','Gemischter Salat ohne Dressing|150','Olivenöl|10']],['Steak mit Erdäpfeln',0,['Rindersteak mager|180','Erdäpfel gekocht|350','Fisolen|150','Olivenöl|10']],['Tempeh mit Reis',1,['Tempeh|150','Reis gekocht|250','Brokkoli|150','Sojasauce|15']],['Eier mit Erdäpfeln',1,['Ei gekocht|165','Erdäpfel gekocht|350','Gemischter Salat ohne Dressing|150','Hirtenkäse|50']]]]
];
const PIECE={'Ei gekocht':55,'Banane':60,'Apfel':150,'Vollkornbrot':50,'Thunfisch im eigenen Saft':130},food=n=>F.list.find(f=>f.name===n),label=n=>window.mfitPlate?.label(n)||n;
const amount=(n,g)=>{const s=PIECE[n]||(g<=30?5:10);return Math.max(s,Math.round(g/s)*s);};
const sum=l=>l.reduce((a,[f,g])=>({kcal:a.kcal+f.kcal*g/100,protein:a.protein+f.protein*g/100}),{kcal:0,protein:0});
const ok=(s,t)=>!(s.nq&&/Topfen|Skyr/.test(t))&&!(/Whey/.test(t)&&(!s.w||calc()?.teen));
function day(s=get()){
 const raw=DAY.map((d,i)=>{const D=window.mfitDiet?.on()?window.mfitDiet:null,v=(D?[...d[2],...MORE[i]]:d[2]).filter(x=>(!s.veg||x[1])&&ok(s,x[2].join())&&(!D||D.partsOk(x[2].map(q=>q.split('|')[0])))),x=v[(s.m[i]||0)%v.length];if(!x)return null;return {i,t:d[0],meal:d[1],n:v.length,name:x[0],l:x[2].map(q=>{const [n,g]=q.split('|');return [food(n),+g]}).filter(q=>q[0])};}).filter(Boolean);
 /* in a cut the protein foods and vegetables stay, the sides get smaller */
 const fix=x=>s.c&&(x.kcal<40||x.protein*4/x.kcal>.3),A=raw.flatMap(m=>m.l),h=s.c?Math.min(1,goals.kcal/2300):1,fk=sum(A.filter(q=>fix(q[0]))).kcal*h,f=Math.max(s.c?.35:.6,Math.min(1.7,(goals.kcal-fk)/sum(A.filter(q=>!fix(q[0]))).kcal));
 const out=raw.map(m=>({...m,l:m.l.map(([x,g])=>[x,amount(x.name,g*(fix(x)?h:f))])}));
 /* whole pieces and round amounts shift the total: add or take single portions of the sides until it fits, at most three each */
 const mv=out.flatMap(m=>m.l).filter(q=>!fix(q[0])&&q[0].kcal>60).map(q=>({q,n:0,s:PIECE[q[0].name]||(q[1]<=30?5:10)}));
 for(let k=0;k<30;k++){const d=goals.kcal-sum(out.flatMap(m=>m.l)).kcal;if(Math.abs(d)<15)break;let b=null,bv=Math.abs(d)-1;for(const x of mv){const z=d>0?1:-1;if(Math.abs(x.n+z)>3||x.q[1]+z*x.s<=0)continue;const v=Math.abs(d-z*x.s*x.q[0].kcal/100)+Math.abs(x.n)*12+(x.q[0].fat>50?25:0);if(v<bv){bv=v;b=[x,z];}}if(!b)break;b[0].n+=b[1];b[0].q[1]+=b[1]*b[0].s;}
 return out.map(m=>({...m,...sum(m.l)}));
}
/* weight per month from the last four weeks, null while there are too few days */
function trend(from){
 const a=mfitAddDays(todayKey(),-28),lo=from>a?from:a,m=new Map();weightHistory.forEach(x=>{if(x.date>=lo&&x.date<=todayKey()&&+x.weight>25)m.set(x.date,+x.weight);});
 const pt=[...m].map(([d,w])=>[Math.round((mfitParseDate(d)-mfitParseDate(lo))/864e5),w]);if(pt.length<4||Math.max(...pt.map(q=>q[0]))-Math.min(...pt.map(q=>q[0]))<14)return null;
 const mx=pt.reduce((s,q)=>s+q[0],0)/pt.length,my=pt.reduce((s,q)=>s+q[1],0)/pt.length;return pt.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/pt.reduce((s,q)=>s+(q[0]-mx)**2,0)*30.4;
}
function verdict(r,s){
 if(r.teen)return ['','Du wächst noch, deshalb bewertet MFit dein Gewicht nicht. Iss dich satt und achte darauf, dass du im Training stärker wirst.'];
 if(s.c&&bmi()<20.5)return ['','Du bist jetzt schlank genug. Iss wieder normal, damit deine Muskeln Energie bekommen.',0,1];
 if(s.c&&s.from&&s.from<=mfitAddDays(todayKey(),-84))return ['','12 Wochen sind geschafft. Iss jetzt wieder normal und gib deinem Körper eine Pause.',0,1];
 const t=trend(s.at);if(t===null)return ['','Wiege dich 2- bis 3-mal pro Woche, am besten morgens. Nach zwei Wochen siehst du hier, ob es passt.'];
 if(s.c){if(t<-r.w*.03)return [t,'Das geht zu schnell. Iss mehr, sonst verlierst du auch Muskeln.',(s.e?goals.kcal<r.maintenance:s.k<300)?150:0];const low=s.e?goals.kcal<=r.maintenance-400||goals.kcal-100<floor(r):s.k<=-100;if(t>-r.w*.007)return [t,!low?'Noch tut sich wenig. Ein bisschen weniger reicht, oder geh jeden Tag etwas mehr.':'Hab Geduld und geh jeden Tag etwas mehr. Weniger essen wäre jetzt nicht gut.',low?0:-100];return [t,'Genau richtig. Mach so weiter.'];}
 const lo=r.w*.004,hi=r.w*.0135;if(t<lo)return [t,'Das ist zu wenig für neue Muskeln. Iss ein bisschen mehr.',s.k<350?150:0];if(t>hi)return [t,'Das geht etwas zu schnell. Ein kleines bisschen weniger reicht.',s.k>-100?-100:0];return [t,'Genau richtig. Mach so weiter.'];
}
const GOOD=['Whey-Protein Pulver','Topfen mager','Hühnerbrust gebraten','Skyr natur','Thunfisch im eigenen Saft','Hüttenkäse','Räuchertofu','Linsen gekocht','Ei gekocht'],MEAT=/Hühner|Thunfisch|Puten/;
const eaten=()=>data.filter(e=>(e.date||todayKey())===todayKey()).reduce((a,e)=>a+(+e.protein||0),0);

const RULES=[[['Ein bisschen mehr essen','Nur ein kleines Plus, keine Diät'],['Genug Protein','Über den ganzen Tag verteilt'],['Im Training steigern','Das sagt dem Körper, wofür er das Essen braucht']],[['Ein bisschen weniger essen','Etwa 300 kcal am Tag, keine Crash-Diät'],['Viel Protein und schwer trainieren','So bleiben deine Muskeln'],['Geduld beim unteren Bauch','Dort geht das Fett meist zuletzt weg']]];
/* need, minus, goal in one line */
const math=(need,kc)=>need>kc?'<div class="ln-c"><span><b>'+num(need)+'</b><small>Dein Bedarf</small></span><i aria-hidden="true">−</i><span><b>'+num(need-kc)+'</b><small>Cut</small></span><i aria-hidden="true">=</i><span><b>'+num(kc)+'</b><small>Dein Ziel</small></span></div>':'';
function intro(c=cutting()||(!on()&&prof().goal==='fatloss')){
 c=c?1:0;const r=calc(),b=sheet(c?'Cut':'Lean Bulk','<div class="ln"></div>',{tall:true}),el=b.querySelector('.ln');
 const show=()=>{const no=c&&r&&!mayCut(r);el.innerHTML='<div class="ln-h"><i aria-hidden="true">'+mfitSym(c?'🔥':'🌱')+'</i><p>'+(c?'Langsam Fett verlieren und die Muskeln behalten.':'Muskeln aufbauen und dabei möglichst wenig Fett zunehmen.')+'</p></div>'
  +(no?'<p class="ln-no">'+(r.teen?'Ein Cut ist erst ab 18 möglich. Dein Körper wächst noch und braucht die Energie. Iss dich satt, nimm genug Protein und trainier weiter. So wirst du auch definierter.':'Du bist schon schlank. Ein Cut würde dich eher Muskeln kosten. Mit Lean Bulk siehst du mehr Fortschritt.')+'</p>'
  :'<ul class="ln-r">'+RULES[c].map(x=>'<li><b>'+x[0]+'</b><span>'+x[1]+'</span></li>').join('')+'</ul>'+(c&&r?math(r.maintenance,kcalOf(r,{c,k:0})):'')+(r?'<div class="m2-sum"><span><b>'+num(kcalOf(r,{c,k:0}))+'</b><small>kcal am Tag</small></span><span><b>'+num(get().p||r.protein)+' g</b><small>Protein am Tag</small></span></div><p class="m2-fine">Deine bisherigen Tagesziele werden damit ersetzt.</p>':'')+(c?'<p class="m2-fine">Nicht für Schwangere, in der Stillzeit, bei einer Krankheit oder wenn dich Essen belastet. Sprich dann zuerst mit deinem Arzt.</p><h3>Das ändert sich beim Essen</h3><ul class="ln-x"><li>Tagesziel, Kohlenhydrate und Fett passen sich an</li><li>Ideen, Rezepte und Wochenplan zeigen zuerst, was zum Cut passt</li><li>Beim Eintragen siehst du, was für heute übrig bleibt</li></ul>':'')+'<button type="button" class="m2-block" data-go>'+(c?'Cut starten':'Lean Bulk starten')+'</button>')+'<button type="button" class="m2-link" data-look>Gesicht und Körper definieren</button>';};
 show();b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if('go' in q.dataset)start(c);});
}
function open(){
 if(!on())return intro();const C=cutting(),b=sheet(C?'Cut':'Lean Bulk','<div class="ln"></div>',{tall:true}),el=b.querySelector('.ln');let D=[],G=[];
 const show=()=>{const s=get(),r=calc();if(!r){el.innerHTML='<p>Trag zuerst Alter, Größe und Gewicht ein.</p>';return;}D=day(s);const T=sum(D.flatMap(m=>m.l)),v=eaten(),rest=Math.max(0,goals.protein-v),V=verdict(r,s);G=GOOD.filter(n=>(!s.veg||!MEAT.test(n))&&ok(s,n)&&(window.mfitDiet?.partsOk([n])??true)).map(food).filter(Boolean).slice(0,5);
  el.innerHTML=(C&&!r.teen?math(r.maintenance,goals.kcal):'')+'<div class="m2-sum"><span><b>'+num(goals.kcal)+'</b><small>kcal am Tag</small></span><span><b>'+num(goals.protein)+' g</b><small>Protein am Tag</small></span></div><div class="fi-t"><div><b>'+num(v)+' g</b><span>'+(rest>=1?'Noch '+num(rest)+' g bis zum Ziel':'Ziel erreicht')+'</span></div><span class="m2-bar"><span style="width:'+Math.min(100,v/goals.protein*100)+'%"></span></span></div>'
  +(C&&!r.teen?'<h3>Dein Kalorien-Ziel</h3><div class="fi-g"><div class="z-step"><button type="button" data-e="-50" aria-label="Weniger"'+(goals.kcal<=floor(r)?' disabled':'')+'>−</button><b>'+num(goals.kcal)+'</b><button type="button" data-e="50" aria-label="Mehr"'+(goals.kcal>=r.maintenance?' disabled':'')+'>+</button></div></div><p class="m2-fine">'+(goals.kcal<=floor(r)?'Weniger geht hier nicht. Darunter verlierst du eher Muskeln als Fett.':goals.kcal<r.maintenance-400?'Das ist ein großes Minus. Achte auf Schlaf, Energie und Kraft, und mach es höchstens 12 Wochen.':'Zum Halten brauchst du etwa '+num(r.maintenance)+' kcal.')+'</p>':'')
  +'<div class="m2-rowhead"><h3>Dein Beispieltag</h3><span>'+num(T.kcal)+' kcal · '+num(T.protein)+' g Protein</span></div><div class="f-chips" role="group" aria-label="Ernährung"><button type="button" data-v="0" aria-pressed="'+!s.veg+'">Alles</button><button type="button" data-v="1" aria-pressed="'+s.veg+'">Vegetarisch</button><button type="button" data-nq="'+(s.nq?0:1)+'" aria-pressed="'+s.nq+'">Ohne Topfen und Skyr</button>'+(r.teen?'':'<button type="button" data-w="'+(s.w?0:1)+'" aria-pressed="'+s.w+'">Mit Proteinpulver</button>')+'</div>'
  +D.map((m,i)=>'<article class="ln-m"><div><small>'+m.t+'</small><em>'+num(m.kcal)+' kcal · '+num(m.protein)+' g Protein</em></div><h4>'+m.name+'</h4><ul>'+m.l.map(([f,g])=>'<li><span>'+esc(label(f.name))+'</span><b>'+num(g)+' '+f.unit+'</b></li>').join('')+'</ul><div class="ln-b"><button type="button" class="secondary" data-swap="'+i+'">Tauschen</button><button type="button" class="secondary" data-log="'+i+'">'+ico('plus')+'Eintragen</button></div></article>').join('')+(D.length<DAY.length?'<p class="m2-empty">Für manche Mahlzeiten passt nichts zu deiner Liste. Stell sie dir selbst zusammen.</p>':'')+(window.mfitDiet?.link('lean')||'')
  +'<p class="m2-fine">Alles gewogen wie angegeben, gekocht oder gebraten. Verträgst du etwas nicht, tausch die Mahlzeit.</p>'
  +'<h3>Dein Gewicht</h3><div class="ln-w">'+(V[0]!==''?'<b>'+(V[0]>0?'+':V[0]<0?'−':'')+num(Math.abs(V[0]),1)+' kg pro Monat</b>':'')+'<p>'+V[1]+'</p>'+(V[2]?'<button type="button" class="secondary m2-block" data-k="'+V[2]+'">'+(V[2]>0?'Täglich 150 kcal mehr':'Täglich 100 kcal weniger')+'</button>':'')+(V[3]?'<button type="button" class="m2-block" data-end>Wieder normal essen</button>':'')+(V[0]===''&&!r.teen&&!V[3]?'<button type="button" class="secondary m2-block" data-act="weight">Gewicht eintragen</button>':'')+'</div>'
  +(C?'<h3>Iss wieder mehr, wenn</h3><ul class="ln-x"><li>du ständig müde bist oder frierst</li><li>du schlecht schläfst</li><li>du im Training klar schwächer wirst</li></ul>':'')
  +'<h3>Hier steckt viel Protein drin</h3><div class="fi-l">'+G.map((f,i)=>'<button type="button" data-f="'+i+'"><span><b>'+esc(label(f.name))+'</b><small>'+num(f.portion)+' '+f.unit+'</small></span><em>'+num(f.protein*f.portion/100)+' g</em>'+ico('plus')+'</button>').join('')+'</div>'
  +'<h3>Dein Protein-Ziel</h3><div class="fi-g"><div class="z-step"><button type="button" data-p="-5" aria-label="Weniger">−</button><b>'+num(goals.protein)+' g</b><button type="button" data-p="5" aria-label="Mehr">+</button></div></div><p class="m2-fine">'+(C?'Beim Cut sind ':'Für den Muskelaufbau reichen ')+num(Math.round(r.w*1.6/5)*5)+' bis '+num(Math.round(r.w*2.2/5)*5)+(C?' g am Tag gut':' g am Tag')+'. Mehr bringt kaum etwas. Bei einer Nierenkrankheit frag zuerst deinen Arzt.</p>'
  +'<button type="button" class="m2-link" data-look>Gesicht und Körper definieren</button><p class="m2-fine">Alle Werte sind Schätzungen. Dein Hunger und deine Energie zählen mehr als die Zahl.</p>'+(C||mayCut(r)?'<button type="button" class="m2-link" data-other>'+(C?'Zu Lean Bulk wechseln':'Zum Cut wechseln')+'</button>':'')+'<button type="button" class="m2-link" data-end>'+(C?'Cut beenden':'Lean Bulk beenden')+'</button>';};
 show();
 const setE=(s,v)=>{const x=calc();s.e=Math.min(x.maintenance,Math.max(floor(x),v));s.at=todayKey();if(put(s)){apply(s);U.refresh();show();}};
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset,s=get();
  if(d.v!==undefined){s.veg=d.v==='1';s.m=[];put(s);show();}
  else if(d.swap){s.m=DAY.map((x,i)=>s.m[i]||0);const k=D[+d.swap].i;s.m[k]=((s.m[k]||0)+1)%D[+d.swap].n;put(s);show();}
  else if(d.log){const m=D[+d.log],undo=window.mfitFood.log(m.l,m.meal);show();toast('Mahlzeit eingetragen',{label:'Rückgängig',run:()=>{undo();if(b.isConnected)show();}});}
  else if(d.k&&s.c&&s.e)setE(s,s.e+ +d.k);
  else if(d.e)setE(s,Math.round(goals.kcal/50)*50+ +d.e);
  else if(d.nq){s.nq=d.nq==='1';s.m=[];put(s);show();}else if(d.w){s.w=d.w==='1';s.m=[];put(s);show();}
  else if(d.k){s.k=Math.max(-100,Math.min(s.c?300:350,s.k+ +d.k));s.at=todayKey();if(put(s)){apply(s);U.refresh();show();toast('Tagesziel angepasst');}}
  else if(d.p){const r=calc();s.p=Math.max(Math.round(r.w*1.2),Math.min(Math.round(r.w*2.5),(Math.round(goals.protein/5)*5)+ +d.p));if(put(s)){apply(s);U.refresh();show();}}
  else if(d.f)window.mfitFood.show(G[d.f]);
  else if('other' in d)intro(!C);
  else if('end' in d){s.on=false;s.k=0;if(C)normal();put(s);closeSheet();U.refresh();defaults();toast(C?'Cut beendet. Dein Tagesziel ist wieder normal.':'Lean Bulk ist beendet. Deine Tagesziele bleiben.');}});
}
/* after a cut: back to the full need */
function normal(){const r=calc();if(!r)return;goals={kcal:r.maintenance,protein:goals.protein};try{localStorage.setItem('mfit_goals',JSON.stringify(goals));const p=prof();p.goal='maintain';localStorage.setItem('mfit_profile',JSON.stringify(p));}catch(x){}if($('fitnessGoal'))$('fitnessGoal').value='maintain';if($('goalKcal'))$('goalKcal').value=goals.kcal;}
/* diary: Lean Bulk and the cut each have their own row; while one runs, only that one is shown */
const line=(k,i,t,d)=>'<button type="button" class="m2-block-card v7-row ln-row" '+k+'><i class="v7-i" aria-hidden="true">'+mfitSym(i)+'</i><span><b>'+t+'</b><small>'+d+'</small></span>'+ico('right')+'</button>';
function row(){
 const a=on(),rest=Math.max(0,goals.protein-eaten()),p=rest>=1?'Noch '+num(rest)+' g Protein. Tipp für deinen Beispieltag.':'Protein für heute geschafft';
 if(a)return cutting()?line('data-lean','🔥','Cut',p):line('data-lean','🌱','Lean Bulk',p);
 return (/lean|muscle|mass|fatloss|maintain/.test(prof().goal||'')?line('data-bulk','🌱','Lean Bulk','Muskeln aufbauen mit wenig Fett'):'')+(mayCut(calc())?line('data-cut','🔥','Cut','Langsam Fett verlieren, 300 kcal weniger am Tag'):'');
}
/* ---------- the cut in the rest of the app ---------- */
const under=()=>{const r=cutting()&&calc();return r?Math.max(0,r.maintenance-goals.kcal):0;};
/* day view: says why the goal is lower */
const badge=()=>{if(!cutting())return '';const u=under();return '<button type="button" class="ln-badge" data-lean><i aria-hidden="true">'+mfitSym('🔥')+'</i><b>Cut</b>'+(u?'<span>'+num(u)+' kcal unter deinem Bedarf</span>':'')+ico('right')+'</button>';};
/* protein stays high, fat never below 0.7 g per kg, carbs take the rest */
function macros(){if(!cutting())return {carbs:Math.round(goals.kcal*.5/4),fat:Math.round(goals.kcal*.25/9)};const fat=Math.round(Math.max(goals.kcal*.25/9,weight()*.7));return {fat,carbs:Math.max(50,Math.round((goals.kcal-goals.protein*4-fat*9)/4))};}
/* amount panel: what is left after this food */
function left(kcal,protein,day,old){
 if(!cutting()||day!==todayKey())return '';const l=data.filter(e=>(e.date||todayKey())===day&&e!==old),k=Math.round(goals.kcal-l.reduce((s,e)=>s+(+e.kcal||0),0)-kcal),p=Math.max(0,Math.round(goals.protein-l.reduce((s,e)=>s+(+e.protein||0),0)-protein));
 return k<0?'Damit liegst du heute über deinem Ziel. Ein Tag macht nichts aus.':p?'Danach bleiben heute '+num(k)+' kcal und '+num(p)+' g Protein.':'Danach bleiben heute '+num(k)+' kcal.';
}
/* filling for few calories: much protein, or vegetables and fruit */
const share=f=>+f.kcal>0?Math.min(1,(+f.protein||0)*4/f.kcal):0,lite=f=>/^(Obst|Gemüse)$/.test(f.cat||'')&&f.kcal<=60,fits=f=>+f.kcal>0&&(share(f)>=.4&&f.kcal<=260&&f.protein>=8||lite(f));
function cutFoods(){const s=get(),l=F.list.filter(f=>f.unit==='g'&&fits(f)&&(window.mfitDiet?.ok(f)??true)&&!/ roh$|Pulver/.test(f.name)&&!(s.nq&&/Topfen|Skyr/.test(f.name))&&!(s.veg&&/^(Geflügel|Rind|Schwein|Wurst|Fisch)/.test(f.cat))),by=(a,b)=>share(b)-share(a);return [...l.filter(f=>!lite(f)).sort(by).slice(0,35),...l.filter(lite).sort(by).slice(0,25)];}
/* extra points for ideas and dishes while the cut runs */
const score=(kcal,protein)=>cutting()?share({kcal,protein})*90:0;
/* recipes and weekly plan start with the cut, and go back afterwards; an own choice stays */
function defaults(){const c=cutting();[['focus','Cut','Proteinreich'],['mealPlanFocus','cut','balanced']].forEach(([id,x,n])=>{const e=$(id);if(e&&e.value===(c?n:x))e.value=c?x:n;});try{window.renderRecipes?.();}catch(e){}}
/* the goal in the profile switches the cut on and off */
const save0=window.saveFitnessProfile;
if(save0)window.saveFitnessProfile=function(){
 const res=save0.apply(this,arguments),p=prof(),same=['age','height','weight'].every(k=>+p[k]===+$(k)?.value)&&p.goal===$('fitnessGoal')?.value;if(!same)return res;
 const s=get(),r=calc();
 if(p.goal==='fatloss'){
  if(mayCut(r)){if(!(s.on&&s.c)){s.on=s.c=true;s.from=s.at=todayKey();s.k=s.e=0;}if(put(s))apply(s);}
  else{if(s.on){s.on=s.c=false;put(s);}if(r){goals={kcal:r.maintenance,protein:goals.protein};try{localStorage.setItem('mfit_goals',JSON.stringify(goals));}catch(e){}if($('goalKcal'))$('goalKcal').value=goals.kcal;toast(r.teen?'Ein Cut geht erst ab 18. MFit rechnet mit deinem vollen Bedarf.':'Du bist schon schlank. MFit rechnet mit deinem vollen Bedarf.');}}
 }else if(s.on&&s.c){s.on=s.c=false;s.k=0;put(s);}
 defaults();U.refresh();return res;
};
document.addEventListener('click',e=>{if(e.target.closest('[data-cut]'))cutting()?open():intro(true);else if(e.target.closest('[data-bulk]'))on()?open():intro(false);});
document.addEventListener('click',e=>{if(e.target.closest('[data-lean]'))open();});
/* may this person eat less? none: details missing */
const state=()=>{const r=calc();return !r?'none':r.teen?'teen':mayCut(r)?'ok':'slim';};
window.mfitLean={state,open,intro,row,on,day,trend,get,cutting,badge,macros,left,cutFoods,score};
window.mfitSearch?.commands?.push(['Lean Bulk','lean bulk definiert trocken muskelaufbau zunehmen protein eiweiss was essen beispieltag ernahrungsplan',open,'Ernährung'],['Cut','cut cutten definieren sixpack bauch bauchfett proteinpulver fett verlieren abnehmen schlank trocken',()=>cutting()?open():intro(true),'Ernährung']);
defaults();U.refresh();
})();
