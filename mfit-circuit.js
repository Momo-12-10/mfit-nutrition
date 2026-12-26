/* MFit v236: circuits, EMOM and AMRAP with a full-screen timer. Draft: mfit_circuit_v236. Results go to mfit_workout_logs. */
(function(){
'use strict';
const KEY='mfit_circuit_v236',LAST='mfit_circuit_last_v236',U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,mapMuscle}=U,{say:sayNow,beep,clock,opt,setOpt,unlock}=window.mfitSession.tools,V=window.mfitVoice,say=t=>{if(!V?.tracking())sayNow(t);},$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const T={zirkel:{n:'Zirkel',s:'Auf Zeit, mit kurzen Pausen'},emom:{n:'EMOM',s:'Jede Minute eine neue Aufgabe'},amrap:{n:'AMRAP',s:'So viele Runden wie möglich'}};
const PRE={
 zirkel:[['Core',30,15,3,[['Plank','Bauch'],['Dead Bug','Bauch'],['Side Plank','Bauch'],['Hollow Hold','Bauch']]],['Ganzkörper ohne Geräte',40,20,3,[['Kniebeugen','Beine'],['Liegestütze','Brust'],['Ausfallschritte','Beine'],['Bird Dog','Rücken'],['Plank','Bauch']]],['Kurz und knackig',20,10,4,[['Sprungkniebeugen','Beine'],['Liegestütze','Brust']]]],
 emom:[['Kraft-EMOM',0,0,12,[['Klimmzüge','Rücken',5],['Liegestütze','Brust',12],['Kniebeugen','Beine',15]]],['Beine und Rumpf',0,0,10,[['Ausfallschritte','Beine',16],['Crunches','Bauch',15]]]],
 amrap:[['Klassiker',0,0,12,[['Klimmzüge','Rücken',5],['Liegestütze','Brust',10],['Kniebeugen','Beine',15]]],['Ohne Geräte',0,0,10,[['Liegestütze','Brust',10],['Ausfallschritte','Beine',12],['Crunches','Bauch',15]]]]};
const N={'Armkreisen':['Schultern',30,'Große, ruhige Kreise. Nach der Hälfte die Richtung wechseln.'],'Rumpfdrehen':['Bauch',30,'Aus der Mitte drehen, die Hüfte bleibt vorne.'],'Beinschwingen':['Beine',40,'Locker vor und zurück. Halt dich fest, wenn du wackelst.',1],'Knieheben im Stehen':['Beine',40,'Knie bis auf Hüfthöhe, Oberkörper aufrecht.',1],'Kniebeugen':['Beine',30,'Langsam und nur so tief, wie es angenehm ist.'],'Ausfallschritte':['Beine',40,'Großer Schritt, das hintere Knie senkt sich ruhig.',1],'Katze-Kuh':['Rücken',40,'Mit der Atmung: rund machen, dann sanft durchstrecken.'],'Scapular Push-ups':['Schultern',30,'Arme gestreckt. Nur die Schulterblätter bewegen sich.'],'Pogo Jumps':['Waden',20,'Kleine, federnde Sprünge aus den Sprunggelenken.'],
'Beinrückseite dehnen':['Beine',40,'Hüfte weit nach hinten, Knie locker. Nicht wippen.'],'Oberschenkel vorne dehnen':['Beine',60,'Ferse Richtung Gesäß, Knie zeigen nach unten.',1],'Hüftbeuger dehnen':['Beine',60,'Gesäß anspannen und die Hüfte sanft nach vorne schieben.',1],'Waden dehnen':['Waden',60,'Hintere Ferse bleibt am Boden, Knie gestreckt.',1],'Brust dehnen':['Brust',30,'Arme weit öffnen, Schultern tief, ruhig atmen.'],'Kindhaltung':['Rücken',45,'Gesäß zu den Fersen, Arme lang, Stirn sinken lassen.'],'Schmetterling':['Beine',45,'Fußsohlen zusammen, Knie sinken von selbst.'],'Kobra':['Bauch',30,'Hüfte bleibt am Boden. Nur so hoch, wie der Rücken es mag.'],
'Latissimus dehnen':['Rücken',45,'Hände auf eine Bank, Hüfte über den Knien. Brust langsam sinken lassen.'],'Schulter hinten dehnen':['Schultern',60,'Arm vor der Brust sanft heranziehen, die Schulter bleibt tief.',1],'Trizeps dehnen':['Trizeps',60,'Hand hinter den Kopf, den Ellbogen sanft zur Mitte ziehen.',1],'Brustwirbelsäule drehen':['Rücken',60,'Im Vierfüßlerstand den Arm zur Decke öffnen, der Blick folgt der Hand.',1],'Wandengel':['Rücken',45,'Rücken an die Wand. Arme langsam hoch und die Schulterblätter beim Senken zusammenziehen.'],'Handgelenke dehnen':['Unterarme',40,'Handflächen am Boden, das Gewicht langsam nach vorne verlagern.'],
'Tiefe Hocke':['Beine',45,'Fersen am Boden. Die Ellbogen drücken die Knie sanft nach außen.'],'Seitlicher Ausfallschritt':['Beine',60,'Langsam von Seite zu Seite, das andere Bein bleibt gestreckt.'],'Gesäß dehnen':['Gesäß',80,'Knöchel aufs andere Knie legen und den Oberschenkel zu dir ziehen.',1]};
const R={ober:['Oberkörper dehnen','Vor Upper-Tagen',['Armkreisen',['Katze-Kuh',45],'Brustwirbelsäule drehen','Latissimus dehnen',['Brust dehnen',45],'Schulter hinten dehnen','Trizeps dehnen','Handgelenke dehnen',['Kobra',35],['Kindhaltung',40],'Wandengel',['Scapular Push-ups',30]]],unter:['Unterkörper dehnen','Vor Lower-Tagen',['Beinschwingen',['Katze-Kuh',35],'Tiefe Hocke',['Hüftbeuger dehnen',80],'Seitlicher Ausfallschritt',['Beinrückseite dehnen',45],['Oberschenkel vorne dehnen',60],'Schmetterling','Gesäß dehnen','Waden dehnen',['Kniebeugen',30]]],auf:['Aufwärmen','Ganzer Körper',['Armkreisen','Rumpfdrehen','Katze-Kuh','Beinschwingen','Kniebeugen']],fuss:['Fußball-Aufwärmen','Beine und Sprunggelenke',['Knieheben im Stehen','Beinschwingen','Ausfallschritte','Rumpfdrehen','Pogo Jumps']],dehn:['Dehnen danach','Nach dem Training',['Beinrückseite dehnen','Oberschenkel vorne dehnen','Hüftbeuger dehnen','Waden dehnen','Brust dehnen','Kindhaltung']],ruecken:['Rücken locker','Nach langem Sitzen',['Katze-Kuh','Rumpfdrehen','Brust dehnen','Kobra','Kindhaltung']],morgen:['Morgen-Start','Nach dem Aufstehen',['Armkreisen',['Rumpfdrehen',35],['Katze-Kuh',45],['Knieheben im Stehen',40],['Kniebeugen',30],['Brust dehnen',30],['Hüftbeuger dehnen',50]]],abend:['Abendroutine','Ruhig vor dem Schlafen',['Katze-Kuh','Schmetterling','Beinrückseite dehnen','Kindhaltung']]};
const mk=l=>l.map(x=>{const [n,sec]=Array.isArray(x)?x:[x];return {name:n,muscle:N[n][0],sec:sec||N[n][1],note:N[n][2],side:!!N[n][3]};}),mins=l=>Math.max(1,Math.round(total({t:'guide',ex:mk(l)})/60));
/* own routines: mfit_own_guides_v246 [{id,name,items:[[move,seconds]]}] */
const OWNG='mfit_own_guides_v246',ownG=()=>{const v=read(OWNG,[]);return Array.isArray(v)?v.filter(g=>g&&g.id&&Array.isArray(g.items)).map(g=>({...g,items:g.items.filter(i=>Array.isArray(i)&&N[i[0]]&&i[1]>=10&&i[1]<=300)})).filter(g=>g.items.length):[]};
const pic=n=>''+mfitImg()+'hero/'+(window.mfit3D?.find(n)||'stand')+'.webp?v=295';
function editGuide(id){
 const old=ownG().find(g=>g.id===id),g=old?JSON.parse(JSON.stringify(old)):{id:Date.now(),name:'',items:[]},names=Object.keys(N),warmN=names.slice(0,9);
 const b=sheet(old?'Routine ändern':'Eigene Routine','<label for="ogN">Name</label><input id="ogN" maxlength="40" value="'+esc(g.name)+'" placeholder="z. B. Nach dem Fußball"><h3>Dehnen</h3><div class="f-chips">'+names.slice(9).map(n=>'<button type="button" data-og="'+n+'">'+n.replace(' dehnen','')+'</button>').join('')+'</div><h3>Aufwärmen</h3><div class="f-chips">'+warmN.map(n=>'<button type="button" data-og="'+n+'">'+n+'</button>').join('')+'</div><h3>Dein Ablauf</h3><div id="ogL"></div><button type="button" class="m2-block" data-ogok></button>'+(old?'<button type="button" class="m2-link" data-ogdel>Routine löschen</button>':''),{tall:true});
 const show=()=>{$('ogL').innerHTML=g.items.map((x,i)=>'<div class="t-ex">'+mfitThumb(x[0])+'<div><b>'+x[0]+'</b><div class="z-step og-s"><button type="button" data-ogt="'+i+'" data-by="-10" aria-label="'+x[0]+' kürzer">−</button><b>'+x[1]+' Sek.</b><button type="button" data-ogt="'+i+'" data-by="10" aria-label="'+x[0]+' länger">+</button></div></div><button type="button" class="m2-icon ghost" data-ogu="'+i+'" aria-label="'+x[0]+' nach oben"'+(i?'':' disabled')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14.500 6-6 6 6"/></svg></button><button type="button" class="m2-icon ghost" data-ogx="'+i+'" aria-label="'+x[0]+' entfernen">'+ico('x')+'</button></div>').join('')||'<p class="m2-empty">Tippe oben auf die Übungen, die du machen willst.</p>';const o=b.querySelector('[data-ogok]');o.disabled=!g.items.length;o.textContent='Speichern'+(g.items.length?' · '+mins(g.items)+' Min.':'');};show();
 b.addEventListener('click',ev=>{const x=ev.target.closest('button');if(!x)return;const d=x.dataset;
  if(d.og){if(g.items.length>=15)return toast('Höchstens 15 Übungen.');g.items.push([d.og,N[d.og][1]]);show();toast(d.og+' hinzugefügt');}
  else if(d.ogt){const i=g.items[d.ogt];i[1]=Math.max(10,Math.min(300,i[1]+Number(d.by)));show();}
  else if(d.ogu){const i=+d.ogu;[g.items[i-1],g.items[i]]=[g.items[i],g.items[i-1]];show();}
  else if(d.ogx){g.items.splice(d.ogx,1);show();}
  else if('ogdel' in d){const l=ownG();write(OWNG,l.filter(x=>x.id!==g.id));closeSheet();U.refresh();toast('Routine gelöscht',{label:'Rückgängig',run:()=>{write(OWNG,l);U.refresh();}});}
  else if('ogok' in d){g.name=$('ogN').value.trim()||'Meine Routine';const l=ownG(),i=l.findIndex(x=>x.id===g.id);if(i>=0)l[i]=g;else l.unshift(g);if(!write(OWNG,l.slice(0,30)))return toast('Speicher voll. Bitte zuerst ein Backup erstellen.');U.refresh();guide('own:'+g.id);}
 });
}
const guideCard=()=>'<div class="m2-rowhead out"><h2>Aufwärmen und Dehnen</h2><button type="button" class="m2-link" data-guide="new">Eigene Routine</button></div><div class="z-row">'+ownG().map(g=>'<button type="button" data-guide="own:'+esc(g.id)+'"><img src="'+pic(g.items[0][0])+'" alt="" loading="lazy"><b>'+esc(g.name)+'</b><small>Eigene · '+mins(g.items)+' Min.</small></button>').join('')+Object.entries(R).map(([k,r])=>'<button type="button" data-guide="'+k+'"><img src="'+mfitImg()+'hero/'+(window.mfit3D?.find([r[2][k==='auf'?3:k==='abend'?1:k==='ober'||k==='unter'?(k==='ober'?2:4):0]].flat()[0])||'stand')+'.webp?v=295" alt="" loading="lazy"><b>'+r[0]+'</b><small>'+r[1]+' · '+mins(r[2])+' Min.</small></button>').join('')+'</div>';
/* guided routines speak unless switched off */
const guideVoice=()=>localStorage.getItem('mfit_guide_voice_v245')!=='0';
function guide(k){
 if(k==='new')return editGuide();const own=String(k).startsWith('own:')?ownG().find(g=>'own:'+g.id===k):null;if(!own&&!R[k])return;
 if(window.mfitSession.active())return toast('Beende zuerst dein laufendes Training.');const r=own?[own.name,'Deine eigene Routine',own.items]:R[k],l=mk(r[2]),b=sheet(r[0],'<p>'+r[1]+'. Die Figur zeigt dir jede Bewegung, die Trainer-Stimme sagt sie an.</p><ol class="m2-exlist plain">'+l.map(e=>'<li>'+mfitFigure(e.name,e.muscle,'xs')+'<span>'+esc(e.name)+'</span><em>'+e.sec+' Sek.</em></li>').join('')+'</ol><div class="v-row"><label class="t-check"><input type="checkbox" id="gV"'+(guideVoice()?' checked':'')+'><span>Trainer-Stimme an</span></label><button type="button" class="secondary" data-vt>Stimme testen</button></div>'+(V?.row()||'')+'<p class="m2-fine" id="gVm" role="status"></p><button type="button" class="m2-block" data-ok>'+ico('play')+'Starten · '+mins(r[2])+' Min.</button><p class="m2-fine">Es darf ziehen, aber nie wehtun.</p>'+(own?'<button type="button" class="m2-link" data-oged>Routine ändern</button>':''),{tall:true});
 if(own)b.querySelector('[data-oged]').onclick=()=>editGuide(own.id);
 voiceTest(b);
 b.querySelector('[data-ok]').onclick=()=>{keepVoice();unlock();closeSheet();run({t:'guide',title:r[0],ex:l,at:Date.now()+8000,off:0,paused:0,rounds:0});};
}
/* longer stretching before a workout; sore spots are left out */
const stretchL=k=>{const l=R[k][2].filter(x=>!window.mfitBody?.hurts([x].flat()[0]).length);return l.length?l:['Rumpfdrehen'];},stretchMin=k=>mins(stretchL(k));
function stretch(k,title,ex){unlock();if(guideVoice())setOpt({voice:true});run({t:'guide',title:R[k][0],ex:mk(stretchL(k)),at:Date.now()+8000,off:0,paused:0,rounds:0,then:{title,ex}});}
/* short warm-up that fits the workout, the workout starts right after it */
/* the moves follow the muscles of the day, the muscle with the most sets comes first */
const WM={Beine:['Beinschwingen','Kniebeugen','Ausfallschritte'],'Gesäß':['Beinschwingen','Tiefe Hocke'],Waden:['Knieheben im Stehen','Beinschwingen'],Brust:['Armkreisen','Scapular Push-ups','Brust dehnen'],Schultern:['Armkreisen','Wandengel','Scapular Push-ups'],Trizeps:['Armkreisen','Handgelenke dehnen'],'Rücken':['Katze-Kuh','Wandengel','Brustwirbelsäule drehen'],Bizeps:['Armkreisen','Handgelenke dehnen'],Bauch:['Katze-Kuh','Rumpfdrehen']};
function warmList(ex){const c={};ex.forEach(e=>{const m=mapMuscle(e.muscle);if(WM[m])c[m]=(c[m]||0)+(Number(e.sets)||1);});const m=Object.keys(c).sort((a,b)=>c[b]-c[a]),o=['Knieheben im Stehen'];for(let i=0;i<3;i++)m.forEach(x=>{if(WM[x][i])o.push(WM[x][i]);});o.push('Rumpfdrehen','Armkreisen');const l=[...new Set(o)].filter(n=>N[n]&&(window.mfitBody?.ok(n)??true)).slice(0,5);return l.length?l:['Rumpfdrehen'];}
function warm(title,ex){const l=warmList(ex);unlock();if(guideVoice())setOpt({voice:true});run({t:'guide',title:'Aufwärmen',ex:mk(l),at:Date.now()+6000,off:0,paused:0,rounds:0,then:{title,ex}});}
const card=()=>guideCard()+'<div class="m2-rowhead out"><h2>Zirkel und Intervalle</h2></div><button type="button" class="lf-tile" data-circuit="lauf"><img src="'+mfitImg()+'hero/sprint.webp?v=295" alt="" loading="lazy"><span><b>Lauf-Intervalle</b><small>Die Stimme sagt dir, wann du schnell und wann du locker läufst</small></span></button><div class="z-tiles">'+Object.keys(T).map(k=>'<button type="button" data-circuit="'+k+'"><b>'+T[k].n+'</b><small>'+T[k].s+'</small></button>').join('')+'</div>';
const fromPre=(t,p)=>({t,title:p[0],work:p[1]||30,rest:p[2]||0,n:p[3],ex:p[4].map(x=>({name:x[0],muscle:x[1],reps:x[2]||10}))});
const GAP=6,total=c=>c.t==='lauf'?c.ex.reduce((a,e)=>a+e.sec,0):c.t==='guide'?c.ex.reduce((a,e)=>a+e.sec+GAP,0)-GAP:c.t==='zirkel'?c.ex.length*c.n*(c.work+c.rest)-c.rest:c.n*60;
/* running intervals: [name, fast s, easy s, rounds, warm-up min, fast word, easy word] */
const RUN=[['Spielausdauer',15,15,12,5,'Schnell','Locker traben'],['Sprint-Power',20,90,6,8,'Sprint','Gehen'],['Einsteiger',60,120,8,3,'Laufen','Gehen'],['Tempo-Minuten',60,60,10,5,'Schnell','Locker traben'],['4 × 4 Minuten',240,180,4,8,'Zügig','Locker traben']],LR='mfit_run_last_v246';
const secText=n=>n>=60&&n%60===0?(n===60?'eine Minute':n/60+' Minuten'):n>60?Math.floor(n/60)+' Minute'+(n>=120?'n':'')+' '+n%60:n+' Sekunden';
function steps(c){const o=[],W=c.w*60;if(W)o.push({name:'Einlaufen',sec:W,fig:'walk',say:'Einlaufen. '+secText(W)+' ganz locker.',note:'So locker, dass du reden kannst.'});
 for(let i=0;i<c.n;i++){const l=i===c.n-1;o.push({name:c.a,sec:c.f,fast:1,k:i+1,fig:c.a==='Laufen'?'walk':'sprint',say:c.a+'! '+(l&&c.n>1?'Letzte Runde. ':'')+secText(c.f)+'.'});if(!l||!W)o.push({name:c.b,sec:c.s,k:i+1,fig:'walk',say:c.b+'. '+secText(c.s)+'.'});}
 if(W)o.push({name:'Auslaufen',sec:Math.min(300,Math.max(120,W)),fig:'walk',say:'Stark. Jetzt locker auslaufen.',note:'Ruhig atmen, Puls runterkommen lassen.'});return o.map(e=>({muscle:'Beine',...e}));}
function runSetup(){
 const of=p=>({title:p[0],f:p[1],s:p[2],n:p[3],w:p[4],a:p[5],b:p[6]}),L=read(LR,null);let c=L&&L.f>0&&L.s>0&&L.n>0&&L.w>=0&&L.a&&L.b?L:of(RUN[0]);
 const hurt=['Sprint'].flatMap(n=>window.mfitBody?.hurts(n)||[]),t=n=>n<60?n+' s':clock(n);
 const b=sheet('Lauf-Intervalle','<div class="f-chips">'+RUN.map((p,i)=>'<button type="button" data-lp="'+i+'">'+p[0]+'</button>').join('')+'</div><div class="lf-n"></div><div class="v-row"><label class="t-check"><input type="checkbox" id="gV"'+(guideVoice()?' checked':'')+'><span>Trainer-Stimme an</span></label><button type="button" class="secondary" data-vt>Stimme testen</button></div>'+(V?.row()||'')+'<p class="m2-fine" id="gVm" role="status"></p>'+(hurt.length?'<p class="bd-warn">Du schonst gerade: '+esc(hurt.join(', '))+'. Schnelles Laufen belastet diese Stelle. Lass es heute lieber aus.</p>':'')+'<button type="button" class="m2-block" data-lgo></button>',{tall:true});
 const show=()=>{b.querySelectorAll('[data-lp]').forEach((x,i)=>x.setAttribute('aria-pressed',RUN[i][0]===c.title));b.querySelector('.lf-n').innerHTML=[['f',c.a,t(c.f)],['s',c.b,t(c.s)],['n','Runden',c.n],['w','Ein- und Auslaufen',c.w?c.w+' min':'aus']].map(([k,l,v])=>'<div><label>'+esc(l)+'</label><div class="z-step"><button type="button" data-ls="'+k+'" data-by="-1" aria-label="'+esc(l)+' weniger">−</button><b>'+v+'</b><button type="button" data-ls="'+k+'" data-by="1" aria-label="'+esc(l)+' mehr">+</button></div></div>').join('');b.querySelector('[data-lgo]').innerHTML=ico('play')+'Starten · '+clock(total({t:'lauf',ex:steps(c)}))+' Min.';};show();
 voiceTest(b);
 b.addEventListener('click',ev=>{const x=ev.target.closest('button');if(!x)return;const d=x.dataset;
  if(d.lp){c=of(RUN[d.lp]);show();}
  else if(d.ls){const k=d.ls,by=+d.by;c={...c,title:'Eigene Intervalle'};if(k==='n')c.n=Math.max(1,Math.min(40,c.n+by));else if(k==='w')c.w=Math.max(0,Math.min(20,c.w+by));else{const st=(by>0?c[k]>=60:c[k]>60)?30:5;c[k]=Math.max(5,Math.min(900,c[k]+st*by));}show();}
  else if('lgo' in d){write(LR,c);keepVoice();unlock();closeSheet();run({t:'lauf',title:c.title,rn:c.n,ex:steps(c),at:Date.now()+8000,off:0,paused:0,rounds:0});}});
}
const keepVoice=()=>{const vo=$('gV').checked;try{localStorage.setItem('mfit_guide_voice_v245',vo?'1':'0')}catch(e){}setOpt({voice:vo});};
function voiceTest(b){b.querySelector('[data-vt]').onclick=()=>{unlock();$('gVm').textContent='Hörst du etwas?';window.mfitSession.tools.testVoice(ok=>{const m=$('gVm');if(m)m.textContent=ok?'Die Stimme läuft. Hörst du nichts, dann mach das Handy lauter und schalte den Stummschalter an der Seite aus.':'Dein Handy gibt gerade keine Stimme aus. Schließ MFit ganz und öffne es neu. Signaltöne und Anzeige laufen trotzdem.';});};}
function setup(t,cfg){
 if(window.mfitSession.active())return toast('Beende zuerst dein laufendes Training.');
 if(t==='lauf')return runSetup();
 let c=cfg||read(LAST,{})[t]||fromPre(t,PRE[t][0]);if(!Array.isArray(c.ex)||!c.ex.length)c=fromPre(t,PRE[t][0]);c=JSON.parse(JSON.stringify(c));
 const b=sheet(T[t].n,'<div class="f-chips">'+PRE[t].map((p,i)=>'<button type="button" data-pre="'+i+'">'+esc(p[0])+'</button>').join('')+'</div><div class="z-nums" id="zN"></div><div id="zEx"></div><button type="button" class="secondary m2-block" data-zadd>'+ico('plus')+'Übung hinzufügen</button>'+(opt().voice?V?.row()||'':'')+'<button type="button" class="m2-block" data-zgo></button>',{tall:true});
 const F=t==='zirkel'?[['work','An (Sek.)',5,10,120],['rest','Pause (Sek.)',5,0,120],['n','Runden',1,1,12]]:[['n','Minuten',1,2,45]];
 const show=()=>{b.querySelectorAll('[data-pre]').forEach((x,i)=>x.setAttribute('aria-pressed',PRE[t][i][0]===c.title));
  $('zN').innerHTML=F.map(f=>'<div><label>'+f[1]+'</label><div class="z-step"><button type="button" data-st="'+f[0]+'" data-d="-'+f[2]+'" aria-label="'+f[1]+' weniger">−</button><b>'+c[f[0]]+'</b><button type="button" data-st="'+f[0]+'" data-d="'+f[2]+'" aria-label="'+f[1]+' mehr">+</button></div></div>').join('');
  $('zEx').innerHTML=c.ex.map((e,i)=>'<div class="t-ex">'+mfitThumb(e.name)+'<div><b>'+esc(e.name)+'</b>'+(window.mfitBody?.hurts(e.name).length?'<small class="bd-w">Belastet: '+esc(window.mfitBody.hurts(e.name).join(', '))+'</small>':'')+(t==='zirkel'?'':'<div class="t-in"><input inputmode="numeric" aria-label="Wiederholungen '+esc(e.name)+'" data-rp="'+i+'" value="'+e.reps+'"><span>Wdh.</span></div>')+'</div><button type="button" class="m2-icon ghost" data-zx="'+i+'" aria-label="'+esc(e.name)+' entfernen">'+ico('x')+'</button></div>').join('');
  b.querySelector('[data-zgo]').innerHTML=ico('play')+'Starten · '+clock(total(c))+' Min.';};
 const keep=()=>b.querySelectorAll('[data-rp]').forEach(i=>c.ex[i.dataset.rp].reps=Math.max(1,Math.min(200,parseInt(i.value)||10)));
 b.addEventListener('click',ev=>{const x=ev.target.closest('button');if(!x)return;const d=x.dataset;keep();
  if(d.pre){c=fromPre(t,PRE[t][d.pre]);show();}
  else if(d.st){const f=F.find(f=>f[0]===d.st);c[d.st]=Math.max(f[3],Math.min(f[4],c[d.st]+Number(d.d)));show();}
  else if(d.zx){if(c.ex.length<2)return toast('Mindestens eine Übung.');c.ex.splice(d.zx,1);c.title='Eigener '+T[t].n;show();}
  else if('zadd' in d){if(c.ex.length>=12)return toast('Höchstens 12 Übungen.');window.mfitSession.pick(e=>{c.ex.push({name:e.name,muscle:mapMuscle(e.muscle),reps:10});c.title='Eigener '+T[t].n;setup(t,c);});}
  else if('zgo' in d){write(LAST,{...read(LAST,{}),[t]:c});unlock();closeSheet();run({...c,at:Date.now()+10000,off:0,paused:0,rounds:0});}
 });show();
}
/* ---------- running: everything follows from the clock, so a locked phone keeps the right time ---------- */
let st=null,el=null,iv=null,lastKey='',lastSec=-1,wake=null,halfDone='';
/* live 3D figure, falls back to the still picture */
let vw=null,cv=null,raf=0,want=null,t0=0;
function figure(e){want=e;const box=el.querySelector('.z-fig');if(!box||!window.mfit3D)return;
 mfit3D.load().then(({m,buf})=>{if(!st||want!==e||!box.isConnected)return;const id=e.fig||mfit3D.find(e.name)||'stand';try{if(!vw){cv=document.createElement('canvas');vw=new m.Viewer(cv,buf);vw.floor.visible=false;}}catch(x){return;}
  box.appendChild(cv);vw.load(id,[],[]);vw.fig.paint(m.MOVES[id].pri||[],[],{shorts:'#1a1e21'});vw.size(box.clientWidth,box.clientHeight);box.classList.add('on');t0=performance.now();cancelAnimationFrame(raf);let last=0;const slow=/dehnen|hocke|kindhaltung|schmetterling|kobra/i.test(e.name)?5.2:0,hold=/plank|hold/i.test(e.name);
  const f=n=>{if(!st||!cv.isConnected)return;raf=requestAnimationFrame(f);if(n-last<32||document.hidden||st.paused&&last)return;last=n;vw.move((n-t0)/1000,slow,{hold});vw.draw();};raf=requestAnimationFrame(f);}).catch(()=>{});}
function stopFigure(){cancelAnimationFrame(raf);vw?.dispose();vw=cv=want=null;}
function phase(at){
 const t=at??((st.paused||Date.now())-st.at)/1000;if(t<0)return {p:'ready',left:-t,i:0,r:0,key:'ready'};if(t>=total(st))return {p:'end',left:0,i:0,r:st.n,key:'end'};
 if(st.t==='lauf'){let a=0;for(let i=0;i<st.ex.length;i++){const d=st.ex[i].sec;if(t<a+d)return {p:st.ex[i].fast?'work':'rest',left:a+d-t,i,r:0,k:i,key:'l'+i};a+=d;}}
 if(st.t==='guide'){let a=0;for(let i=0;i<st.ex.length;i++){const d=st.ex[i].sec;if(t<a+d)return {p:'work',left:a+d-t,i,r:0,k:i,half:st.ex[i].side&&t-a>=d/2,key:'w'+i};a+=d;if(t<a+GAP)return {p:'rest',left:a+GAP-t,i,r:0,k:i,key:'r'+i};a+=GAP;}}
 if(st.t==='zirkel'){const L=st.work+st.rest,k=Math.floor(t/L),o=t-k*L,w=o<st.work;return {p:w?'work':'rest',left:w?st.work-o:L-o,i:k%st.ex.length,r:Math.floor(k/st.ex.length),k,key:(w?'w':'r')+k};}
 if(st.t==='emom'){const k=Math.floor(t/60);return {p:'work',left:60-(t-k*60),i:k%st.ex.length,r:k,k,key:'w'+k};}
 return {p:'work',left:total(st)-t,i:0,r:0,key:'w'};
}
function run(s){st=s;write(KEY,st);lastKey='';el=document.createElement('div');el.className='z-run';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',st.title);document.body.appendChild(el);document.body.classList.add('m2-lock');el.addEventListener('click',click);awake();clearInterval(iv);iv=setInterval(tick,200);if(!track())sound();tick();}
async function awake(){try{if(st&&!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null);}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st)awake();});
const img=e=>'<img src="'+mfitImg()+'hero/'+(e.fig||window.mfit3D?.find(e.name)||'stand')+'.webp?v=295" alt="" onerror="this.remove()">';
function draw(f){
 const G=st.t==='guide',RN=st.t==='lauf',e=st.ex[f.i],nx=st.ex[(f.i+1)%st.ex.length],am=st.t==='amrap',last=G||RN?f.i===st.ex.length-1:st.t==='zirkel'&&f.k>=st.ex.length*st.n-1,show=f.p==='rest'&&!RN?nx:e,sub=f.p==='ready'?'Mach dich bereit':RN?(e.k?'Runde '+e.k+' von '+st.rn:e.name):G?'Übung '+(f.i+1)+' von '+st.ex.length:am?'Runde '+(st.rounds+1):st.t==='zirkel'?'Runde '+(f.r+1)+' von '+st.n:'Minute '+(f.r+1)+' von '+st.n;
 el.dataset.p=f.p;
 el.innerHTML='<div class="z-top"><div><b>'+esc(st.title)+'</b><small>'+sub+'</small></div><button type="button" class="m2-icon" data-z="voice" aria-pressed="'+opt().voice+'" aria-label="Trainer-Stimme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.500v5h3l4.500 3.500V6L8 9.500z"/>'+(opt().voice?'<path d="M15.500 9a4 4 0 0 1 0 6"/>':'<path d="m16 10 4 4m0-4-4 4"/>')+'</svg></button><button type="button" class="m2-icon" data-z="stop" aria-label="Beenden">'+ico('x')+'</button></div>'
 +'<div class="z-mid">'+(am&&f.p==='work'?'<h2>'+st.ex.map(x=>x.reps+' '+esc(x.name)).join('<br>')+'</h2>':'<div class="z-fig">'+img(show)+'</div>'+(f.p==='rest'&&!RN?'<p>Pause, gleich:</p>':'')+'<h2>'+esc((f.p==='rest'&&!RN?nx:e).name)+'</h2>'+(G||RN?'<p class="z-tip">'+esc(show.note||'')+'</p>':st.t!=='zirkel'&&f.p!=='ready'?'<p>'+e.reps+' Wiederholungen, dann Pause bis zur nächsten Minute</p>':''))+'<div class="z-time" role="timer"></div><p class="z-next">'+((f.p==='work'||RN)&&!am&&!last&&st.ex.length>1?'Danach: '+esc(nx.name)+(RN?' · '+(nx.sec<60?nx.sec+' Sek.':clock(nx.sec)):''):'')+'</p></div>'
 +'<div class="z-bot">'+(am&&f.p==='work'?'<button type="button" class="main wide" data-z="round">Runde geschafft ('+st.rounds+')</button>':'')+'<button type="button"'+(am?'':' class="main"')+' data-z="pause">'+(st.paused?'Weiter':'Pause')+'</button><button type="button" data-z="skip">'+(f.p==='ready'?'Sofort los':am?'Runde zurück':'Überspringen')+'</button></div>';if(!am)figure(show);
}
/* what is said when a part begins */
function spoken(f){const e=st.ex[f.i],nx=st.ex[(f.i+1)%st.ex.length];return f.p==='ready'?'Gleich geht es los. '+(st.t==='amrap'?st.ex.map(x=>x.reps+' '+x.name).join(', '):(st.t==='lauf'?e.say:'Erste Übung: '+e.name)):st.t==='lauf'?e.say:st.t==='guide'?(f.p==='rest'?'Gleich: '+nx.name:e.name+'. '+(e.note||'')):f.p==='rest'?'Pause. Danach '+nx.name:st.t==='amrap'?'Los.':st.t==='emom'?e.reps+' '+e.name:'Los. '+e.name;}
const endText=()=>st.t==='lauf'?'Geschafft. Starker Lauf!':st.t==='guide'?(st.then?'Du bist bereit. Jetzt geht es richtig los.':'Fertig. Gut gemacht.'):'Geschafft. Stark!';
/* locked phone: everything from now to the end as one sound track */
function track(){
 if(!st||st.paused||!V?.lock()||!opt().voice||!V.ready())return false;const now=(Date.now()-st.at)/1000,T=total(st),ev=[];let t=now,n=0;
 while(t<T&&n++<900){const f=phase(t),end=t+f.left,dur=f.p==='ready'?0:st.t==='guide'&&f.p==='work'||st.t==='lauf'?st.ex[f.i].sec:0,s0=dur?end-dur:t;if(t>now||s0>now-2)ev.push({t:Math.max(t,now),beep:t>now,text:spoken(f)});
  if(st.t==='guide'&&f.p==='work'&&st.ex[f.i].side)ev.push({t:end-dur/2,beep:1,text:'Seite wechseln.'});if(st.t==='lauf'&&dur>=40)ev.push({t:end-10,text:st.ex[f.i].fast?'Noch zehn Sekunden.':'Gleich geht es weiter.'});
  for(let k=3;k>0;k--)ev.push({t:end-k,tick:1});t=end+.002;}
 ev.push({t:T,beep:1,text:endText()});
 return V.track({title:st.title,from:now,len:T+6,tail:st.then?600:30,events:ev.filter(e=>e.t>=now),on:{pause:()=>{if(st&&!st.paused)press('pause');},play:()=>{if(st?.paused)press('pause');},next:()=>press(st?.t==='amrap'?'round':'skip')}});
}
const press=z=>el?.querySelector('[data-z='+z+']')?.click();
const sound=()=>{if(V?.lock()&&opt().voice)V.load().then(()=>track());};
function tick(){
 if(!st)return;if(V?.tracking()&&!st.paused){const p=V.pos();if(p!==null){const d=(Date.now()-st.at)/1000-p;if(Math.abs(d)>.3){st.at+=d*1000;write(KEY,st);}}}
 const f=phase();if(f.p==='end')return finish();
 if(f.key!==lastKey){const first=lastKey==='';lastKey=f.key;lastSec=-1;draw(f);if(!st.paused){const e=st.ex[f.i],nx=st.ex[(f.i+1)%st.ex.length];if(!first)beep();navigator.vibrate?.(f.p==='work'?[120,60,120]:120);
  say(spoken(f));}}
 if(f.half&&halfDone!==f.key){halfDone=f.key;beep();say('Seite wechseln.');navigator.vibrate?.([80,60,80]);el.querySelector('.z-next').textContent='Seite wechseln';}
 const s=Math.ceil(f.left);el.querySelector('.z-time').textContent=s>=60?clock(s):s;
 if(s!==lastSec){if(st.t==='lauf'&&s===10&&lastSec===11&&!st.paused&&f.p!=='ready'&&st.ex[f.i].sec>=40)say(st.ex[f.i].fast?'Noch zehn Sekunden.':'Gleich geht es weiter.');if(lastSec!==-1&&s<=3&&s>0&&!st.paused)beep();lastSec=s;}
}
function click(ev){
 const b=ev.target.closest('[data-z]');if(!b)return;const a=b.dataset.z,f=phase();unlock();
 if(a==='pause'){if(st.paused){st.at+=Date.now()-st.paused;st.paused=0;}else st.paused=Date.now();write(KEY,st);if(st.paused)V?.halt();else if(V?.lock())sound();draw(f);tick();}
 else if(a==='voice'){setOpt({voice:!opt().voice});if(!opt().voice){V?.stop();window.speechSynthesis?.cancel();}else if(V?.lock())sound();else say('Trainer-Stimme ist an.');draw(f);tick();}
 else if(a==='round'){st.rounds++;write(KEY,st);say('Runde '+st.rounds+' geschafft.');draw(f);tick();}
 else if(a==='skip'){if(st.t==='amrap'&&f.p==='work'){st.rounds=Math.max(0,st.rounds-1);write(KEY,st);draw(f);tick();return;}st.at-=Math.max(0,f.left*1000);write(KEY,st);if(V?.tracking())track();tick();}
 else if(a==='stop'){const was=st.paused;if(!was){V?.halt();st.paused=Date.now();write(KEY,st);draw(f);tick();}if(f.p==='ready'){close();return;}finish(true);}
}
function close(){if(V?.playing())V.release();else V?.stop();const then=st?.then,go=then&&st.ok;st=null;stopFigure();if(go)setTimeout(()=>window.mfitSession.start(then.title,then.ex),60);write(KEY,null);clearInterval(iv);el?.remove();el=null;wake?.release?.();if(V?.cfg().v==='handy')window.speechSynthesis?.cancel();document.body.classList.remove('m2-lock');U.refresh();}
/* finished work intervals per exercise */
function result(early){
 const t=early?((st.paused||Date.now())-st.at)/1000:total(st),n=st.ex.length;
 if(st.t==='amrap')return st.ex.map(()=>st.rounds);
 const L=st.t==='emom'?60:st.work+st.rest,full=st.t==='emom'?60:st.work,k=Math.min(st.n*(st.t==='emom'?1:n),Math.floor(t/L)+(t%L>=full*.8?1:0));return st.ex.map((_,i)=>Math.floor(k/n)+(i<k%n?1:0));
}
function finish(early){
 if(st.t==='lauf'){const sec=early?((st.paused||Date.now())-st.at)/1000:total(st),min=Math.max(1,Math.round(sec/60)),cur=st;clearInterval(iv);if(!early){beep();say(endText());st.paused=st.at+total(st)*1000;write(KEY,st);}
  el.dataset.p='end';el.innerHTML='<div class="z-mid"><h2>'+(early?'Schon fertig?':'Geschafft!')+'</h2><p>'+esc(cur.title)+' · '+min+' Min.</p><label class="lf-km" for="lfK">Kilometer (optional)<input id="lfK" inputmode="decimal" autocomplete="off" placeholder="z. B. 3,2"></label></div><div class="z-bot"><button type="button" class="main wide" data-e="save"'+(sec<60?' disabled':'')+'>Speichern</button>'+(early?'<button type="button" class="wide" data-e="back">Weiter laufen</button>':'')+'<button type="button" class="wide" data-e="drop">Nicht speichern</button></div>';
  el.querySelectorAll('[data-e]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const a=b.dataset.e;
   if(a==='back'){st.at+=Date.now()-st.paused;st.paused=0;write(KEY,st);lastKey='';iv=setInterval(tick,200);tick();sound();}
   else if(a==='drop'){if(sec<60)close();else mfitAsk('Diesen Lauf nicht speichern?','Nicht speichern',{danger:true}).then(y=>y&&close());}
   else{const km=Number(String($('lfK').value).replace(',','.'))||0;if(km<0||km>100)return toast('Bitte die Kilometer prüfen.');const l=read('mfit_endurance_v210',[]);if(!write('mfit_endurance_v210',[...(Array.isArray(l)?l:[]),{id:cur.at,date:mfitDateKey(new Date(cur.at)),sport:'Laufen',min,km}].slice(-500)))return toast('Speicher voll. Bitte zuerst ein Backup erstellen.');close();toast('Lauf gespeichert: '+min+' Min.');window.mfitMore?.checkBadges?.(true);}});return;}
 if(st.t==='guide'){const sec=early?((st.paused||Date.now())-st.at)/1000:total(st),min=Math.max(1,Math.round(sec/60)),t=st;clearInterval(iv);if(!early){beep();say(endText());}
  if(sec>=60){const l=read('mfit_mobility_v238',[]);write('mfit_mobility_v238',[...(Array.isArray(l)?l:[]),{id:t.at,date:mfitDateKey(new Date(t.at)),title:t.title,min}].slice(-1000));if(min>=8)window.mfitMore?.tickHabit?.('h1');}
  st.ok=true;close();toast(t.then?'Bereit fürs Training':t.title+': '+min+' Min. geschafft');return;}
 const res=result(early),done=res.reduce((a,b)=>a+b,0),min=Math.max(1,Math.round((early?((st.paused||Date.now())-st.at)/1000:total(st))/60)),cur=st;clearInterval(iv);
 if(!early){beep();say(endText());st.paused=st.at+total(st)*1000;write(KEY,st);}
 el.dataset.p='end';el.innerHTML='<div class="z-mid"><h2>'+(early?'Schon fertig?':'Geschafft!')+'</h2><p>'+(cur.t==='amrap'?num(cur.rounds)+' '+(cur.rounds===1?'Runde':'Runden')+' in '+min+' Min.':num(done)+' '+(done===1?'Satz':'Sätze')+' in '+min+' Min.')+'</p></div><div class="z-bot"><button type="button" class="main wide" data-e="save"'+(done?'':' disabled')+'>Speichern</button>'+(cur.t==='amrap'?'<button type="button" class="wide" data-e="plus">Noch eine Runde zählen</button>':'')+(early?'<button type="button" class="wide" data-e="back">Weiter trainieren</button>':'')+'<button type="button" class="wide" data-e="drop">Nicht speichern</button></div>';
 el.querySelectorAll('[data-e]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const a=b.dataset.e;
  if(a==='plus'){st.rounds++;write(KEY,st);finish(early);}
  else if(a==='back'){st.at+=Date.now()-st.paused;st.paused=0;write(KEY,st);lastKey='';iv=setInterval(tick,200);tick();sound();}
  else if(a==='drop'){if(!done)close();else mfitAsk('Dieses Training nicht speichern?','Nicht speichern',{danger:true}).then(y=>y&&close());}
  else{const date=mfitDateKey(new Date(cur.at)),id='zirkel-'+cur.at,title=cur.title,rows=cur.ex.map((x,i)=>({id:Date.now()+Math.random(),exercise:x.name,muscle:mapMuscle(x.muscle),date,sets:res[i],reps:cur.t==='zirkel'?cur.work:x.reps,weight:0,unit:cur.t==='zirkel'?'Sek.':'Wdh.',sessionId:id,sessionTitle:title,minutes:min})).filter(r=>r.sets>0),next=[...workoutLogs,...rows].slice(-4000);
   try{localStorage.setItem('mfit_workout_logs',JSON.stringify(next));}catch(e){return toast('Speicher voll. Bitte zuerst ein Backup erstellen.');}
   workoutLogs.splice(0,workoutLogs.length,...next);close();window.renderFitness?.();toast('Training gespeichert');window.mfitTrain?.after?.({title,min,sets:done,vol:0,best:[],date});}
 });
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-circuit],[data-guide]');if(b)b.dataset.guide?guide(b.dataset.guide):setup(b.dataset.circuit);});
const old=read(KEY,null);if(old&&(T[old.t]||old.t==='guide'||old.t==='lauf')&&Array.isArray(old.ex)&&old.ex.length&&Number.isFinite(old.at)){if(Date.now()-old.at<6*36e5)setTimeout(()=>run(old),1200);else write(KEY,null);}
window.mfitCircuit={warmList,run(c){if(st)return;if(guideVoice())setOpt({voice:true});window.mfitSession.tools.unlock();run({t:'lauf',title:c.title,rn:c.n,ex:steps(c),at:Date.now()+8000,off:0,paused:0,rounds:0});},quick(c){if(st)return;window.mfitSession.tools.unlock();run({...c,t:'zirkel',at:Date.now()+10000,off:0,paused:0,rounds:0});},active:()=>!!st,voiceChanged(){if(st&&V){V.stop();sound();}},stretch,stretchMin,editGuide,ownGuides:ownG,card,setup,guide,warm,note:n=>Object.entries(N).find(([k])=>k.toLowerCase()===n)?.[1][2]};U.refresh();
})();
