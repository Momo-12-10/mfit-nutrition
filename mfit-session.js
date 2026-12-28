/* MFit v231: full-screen workout mode with set table, last values, rest timer, voice, warm-up sets, comparison and summary.
   Draft: mfit_session_v210. Finished sets go to the existing mfit_workout_logs. */
(function(){
'use strict';
const KEY='mfit_session_v210',U=window.mfitUI,{ico,esc,num,toast,sheet,closeSheet,mapMuscle}=U;
let s=null,tick=null,root=null,wake=null,spoken10=false;
const opt=()=>{try{return Object.assign({voice:false,hints:true},JSON.parse(localStorage.getItem('mfit_train_opts_v231')||'{}'))}catch(e){return {voice:false,hints:true}}},setOpt=o=>{try{localStorage.setItem('mfit_train_opts_v231',JSON.stringify({...opt(),...o}))}catch(e){}};
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&Number.isFinite(v.startedAt)&&Array.isArray(v.ex))s=v;}catch(e){}
const save=()=>{try{s?localStorage.setItem(KEY,JSON.stringify(s)):localStorage.removeItem(KEY)}catch(e){toast('Entwurf konnte nicht gespeichert werden.')}};
const clock=n=>{n=Math.max(0,Math.floor(n));const h=Math.floor(n/3600),m=Math.floor(n/60)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(n%60).padStart(2,'0')};
const same=(a,b)=>String(a).trim().toLocaleLowerCase('de')===String(b).trim().toLocaleLowerCase('de');
function lastSets(name){
 const rows=workoutLogs.filter(x=>same(x.exercise,name)&&x.date);if(!rows.length)return [];
 const d=rows.reduce((m,x)=>x.date>m?x.date:m,''),day=rows.filter(x=>x.date===d),id=day.at(-1).sessionId;
 return day.filter(x=>x.sessionId===id).flatMap(x=>Array.from({length:Math.min(20,Number(x.sets)||1)},()=>({kg:Number(x.weight)||0,reps:Number(x.reps)||0})));
}
/* careful progression: only when every set of the last session reached the target */
function suggest(e,prev){
 const nums=String(e.reps||'').match(/\d+/g);if(!nums||prev.length<2||e.unit==='Min.')return null;const top=Number(nums.at(-1));if(top===1&&/sprint|pendellauf/i.test(e.name))return null;const kg=Math.max(...prev.map(p=>p.kg));
 if(!prev.every(p=>p.reps>=top&&p.kg===kg))return null;
 if(kg>0){const step=kg>=20?2.5:1;return {kg:kg+step,reps:Number(nums[0]),text:num(kg+step,1)+' kg × '+nums[0],why:'Du hast letztes Mal alle Sätze mit '+num(kg,1)+' kg geschafft.'};}
 const add=e.unit==='Sek.'?5:1;return {kg:0,reps:prev[0].reps+add,text:(prev[0].reps+add)+' '+(e.unit||'Wdh.'),why:'Du hast letztes Mal alle Sätze geschafft.'};
}
/* body weight: at the top of the range a harder exercise brings more than ever more repetitions */
const UP=[['kniebeuge (körpergewicht)',15,'Bulgarian Split Squat','8'],['reverse lunges',12,'Bulgarian Split Squats','8'],['ausfallschritte',12,'Bulgarian Split Squat','8'],['side plank auf knien',30,'Side Plank','20'],['scapular push-ups',12,'Liegestütze','8'],['liegestütze',15,'Close-Grip Push-ups','8'],['close-grip push-ups',12,'Decline Push-ups','8'],['decline push-ups',12,'Pseudo Planche Push-ups','6'],['pike hold',30,'Pike Push-ups','6'],['unterstützter active hang',30,'Scapular Pull-ups','6'],['scapular pull-ups',10,'Australian Rows','8'],['australian rows',12,'Australian Rows mit Pause','8'],['wadenheben',20,'Single Leg Calf Raises','10'],['calf raises',20,'Single Leg Calf Raises','10'],['tuck l-sit',20,'L-Sit · ein Bein gestreckt','6']];
function harder(e,prev){const r=UP.find(x=>same(x[0],e.name));if(!r||prev.length<2||!prev.every(p=>!p.kg&&p.reps>=r[1]))return null;const l=library().find(x=>same(x.name,r[2]));if(!l&&r[2]!=='L-Sit · ein Bein gestreckt')return null;if(window.mfitBody&&!window.mfitBody.ok(r[2]))return null;return {name:r[2],muscle:l?.muscle||e.muscle,unit:/plank|l-sit/i.test(r[2])?'Sek.':'Wdh.',reps:r[3],hint:l?.hint||''};}
const tired=()=>{if(window.mfitBasics?.lightOn()||window.mfitKeep?.backOn())return true;const r=U.readiness(U.todayKey());return !!r&&r.score<50;};
const ready=()=>s.ex.filter(e=>e.tip&&!work(e).some(x=>x.done));
function raise(l){l.forEach(e=>{e.was=work(e).map(x=>[x.kg,x.reps]);e.up=e.tip.text;work(e).forEach(x=>{if(!x.done){if(e.tip.kg)x.kg=String(e.tip.kg);x.reps=String(e.tip.reps);}});e.tip=null;});}
function banner(){if(!opt().hints)return '';const up=s.ex.filter(e=>e.up),r=ready();if(s.upAll&&up.length&&!s.ex.some(e=>work(e).some(x=>x.done)))return '<div class="t-up on"><span><b>'+(up.length===1?'1 Übung gesteigert':up.length+' Übungen gesteigert')+'</b><small>Weil du letztes Mal alles geschafft hast.</small></span><button type="button" class="secondary" data-a="upback">Zurück</button></div>';if(r.length<2)return '';return tired()?'<div class="t-up"><span><b>Heute lieber gleich bleiben</b><small>'+(window.mfitBasics?.lightOn()?'Du bist in einer leichten Woche. Steigern kannst du danach.':'Dein Check-in sagt: locker angehen. Steigern kannst du nächstes Mal.')+'</small></span></div>':'<div class="t-up"><span><b>'+r.length+' Übungen sind bereit für mehr</b><small>Du hast letztes Mal alle Sätze geschafft.</small></span><button type="button" data-a="upall">Alle steigern</button></div>';}
function makeEx(e){
 const mm=memo()[String(e.name).toLocaleLowerCase('de')]||{};e={...e,rest:e.rest||mm.rest,note:e.note||mm.note};
 const prev=lastSets(e.name),n=Math.max(1,Math.min(12,Number(e.sets)||3)),target=(String(e.reps||'10').match(/\d+/)||['10'])[0];
 return {name:e.name,link:!!e.link,muscle:mapMuscle(e.muscle),unit:e.unit||'Wdh.',hint:e.hint||'',note:e.note||'',rest:Number(e.rest)||0,tip:window.mfitPlateau?.tip(e.name,e.unit)||suggest(e,prev),next:harder(e,prev),target:String(e.reps||''),sets:Array.from({length:n},(_,i)=>{const p=prev[i]||prev.at(-1);return {kg:p&&p.kg?String(p.kg):'',reps:p?String(p.reps):target,done:false,pk:prev[i]?prev[i].kg:null,pr:prev[i]?prev[i].reps:null,prev:prev[i]?(prev[i].kg?num(prev[i].kg,1)+' × ':'')+prev[i].reps:'–'}})};
}
const work=e=>e.sets.filter(x=>!x.warm);
const counts=()=>({done:s.ex.reduce((a,e)=>a+work(e).filter(x=>x.done).length,0),total:s.ex.reduce((a,e)=>a+work(e).length,0)});
/* duel: finished sets against the same set last time */
function duel(){let kg=0,rp=0,n=0,wt=false;s.ex.forEach(e=>work(e).forEach(x=>{if(!x.done||x.pr==null)return;n++;const k=parseFloat(x.kg)||0,r=parseInt(x.reps)||0;if(k||x.pk){wt=true;kg+=k*r-x.pk*x.pr;}else if(e.unit==='Wdh.')rp+=r-x.pr;}));if(!n)return null;const v=wt?kg:rp;return {v,text:(v>0?'+':'')+num(v)+(wt?' kg':' Wdh.')};}
const better=x=>{if(!x.done||x.pr==null)return '';const a=(parseFloat(x.kg)||0),r=parseInt(x.reps)||0,now=a?a*(1+r/30):r,old=x.pk?x.pk*(1+x.pr/30):x.pr;return now>old+.01?' up':now<old-.01?' down':'';};
/* iPhone: cancel() directly followed by speak() swallows the text, a language without a voice stays silent,
   and utterances may be cleaned up while speaking. So: wait after cancel, choose a real voice, keep a reference. */
let voices=[],uttr=null,sayTimer=0,heard=false,failed=0;
const loadVoices=()=>{try{voices=speechSynthesis.getVoices()||[];}catch(e){}};
if('speechSynthesis' in window){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices);}catch(e){speechSynthesis.onvoiceschanged=loadVoices;}}
const LG=()=>window.mfitLang?.()||'de';
function voice(){if(!voices.length)loadVoices();const L=LG(),g=voices.filter(v=>new RegExp('^'+L+'([-_]|$)','i').test(v.lang)),best={de:/AT/i,en:/GB/i,ru:/RU/i,es:/ES/,fr:/FR/,tr:/TR/}[L]||/^$/;const good=g.find(v=>/premium|enhanced|erweitert|улучш/i.test(v.name+v.voiceURI));if(good)return good;return g.find(v=>best.test(v.lang)&&v.localService)||g.find(v=>/[-_](DE|US)/i.test(v.lang)&&v.localService)||g.find(v=>v.localService)||g[0]||null;}
const V=window.mfitVoice;
function say(t,test){
 if(test||opt().voice){const back=()=>phone(t,test);if(V?.say(t,back)){if(test)setTimeout(()=>{if(V.playing())test(true);},900);return;}}
 phone(t,test);
}
function phone(t,test){
 if(!test&&!opt().voice||!('speechSynthesis' in window))return;const S=speechSynthesis;clearTimeout(sayTimer);t=window.mfitTr?.(t)??t;
 const go=retry=>{try{const u=uttr=new SpeechSynthesisUtterance(t),v=retry?null:voice();u.lang=v?v.lang.replace('_','-'):({de:'de-DE',en:'en-GB',ru:'ru-RU'}[LG()]||window.mfitLocale?.()||LG());if(v)u.voice=v;u.rate=1;u.volume=1;let on=false;u.onstart=()=>{on=heard=true;failed=0;test?.(true);};u.onend=()=>{if(uttr===u)uttr=null;};
  S.resume();S.speak(u);
  sayTimer=setTimeout(()=>{if(on||uttr!==u&&uttr)return;S.cancel();if(!retry)sayTimer=setTimeout(()=>go(true),120);else{failed++;if(test)test(false);else if(failed===2&&!heard)toast('Die Stimme bleibt stumm. Prüfe Lautstärke und Stummschalter.');}},1500);}catch(e){test?.(false);}};
 if(S.speaking||S.pending){S.cancel();sayTimer=setTimeout(()=>go(false),120);}else go(false);
}
/* small test: must be called from a tap */
function testVoice(done){if(!('speechSynthesis' in window)&&!V?.ready())return done(false);let d=false;say('Hallo, ich bin deine Trainer-Stimme. Los geht es!',ok=>{if(d)return;d=true;done(ok);});}
/* supersets: linked neighbours are done in turns, rest comes after the last one */
function groups(){const g=[];s.ex.forEach((e,i)=>{if(i&&s.ex[i-1].link)g.at(-1).push(e);else g.push([e]);});return g;}
const groupOf=e=>groups().find(g=>g.includes(e))||[e];
function nextUp(){for(const g of groups()){const n=Math.max(...g.map(e=>e.sets.length));for(let j=0;j<n;j++)for(const e of g)if(e.sets[j]&&!e.sets[j].done)return {e,j,x:e.sets[j]};}return null;}
const describe=n=>n.e.name+(n.x.warm?', Aufwärmsatz':', Satz '+(n.e.sets.slice(0,n.j+1).filter(x=>!x.warm).length))+(parseFloat(n.x.kg)?', '+String(n.x.kg).replace('.',' Komma ')+' Kilo':'')+(n.x.reps?', '+n.x.reps+' '+({'Sek.':'Sekunden','Min.':'Minuten'}[n.e.unit]||'Wiederholungen'):'');
async function keepAwake(){try{if(s&&root?.classList.contains('on')&&!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null);}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepAwake();});
const vol=()=>s.ex.reduce((a,e)=>a+(e.unit==='Wdh.'?e.sets.reduce((b,x)=>b+(x.done&&!x.warm?(parseFloat(x.kg)||0)*(parseInt(x.reps)||0):0),0):0),0);
function start(title,ex){
 if(s){open();toast('Es läuft bereits ein Training.');return;}
 s={startedAt:Date.now(),title,ex:(window.mfitBasics?.lighten(ex)||ex).map(makeEx),rest:90,restEnd:0};window.mfitKeep?.softer(s.ex);if(opt().auto&&!tired()&&!window.mfitBody?.active()&&ready().length){raise(ready());s.upAll=true;}save();open();if(!ex.length)root.querySelector('[data-a=add]').click();else if(lockOn()){const x=V.tracking()?4300:0;V.unlock();V.load().then(()=>setTimeout(()=>{const n=nextUp();if(s&&n&&!s.restEnd)tell('Los. '+describe(n));},x));}
}
function ensure(){
 if(root)return;root=document.createElement('div');root.className='m2-session';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Training');document.body.appendChild(root);
 root.addEventListener('click',onClick);
 root.addEventListener('input',e=>{const i=e.target.closest('[data-f]');if(!i)return;const st=s.ex[i.dataset.e].sets[i.dataset.s];const old=st[i.dataset.f],v=i.value.replace(',','.');st[i.dataset.f]=v;
  if(i.dataset.f==='kg')s.ex[i.dataset.e].sets.forEach((x,j)=>{if(j>Number(i.dataset.s)&&!x.done&&x.kg===old){x.kg=v;const el=root.querySelector('[data-f="kg"][data-e="'+i.dataset.e+'"][data-s="'+j+'"]');if(el)el.value=v.replace('.',',');}});
  save();stats();});
 const mini=document.createElement('button');mini.type='button';mini.id='m2Mini';mini.innerHTML='<span></span><b></b><em>Öffnen</em>';mini.onclick=open;document.body.appendChild(mini);
}
function open(){if(!s)return;ensure();closeSheet();draw();root.classList.add('on');document.body.classList.add('m2-lock');run();keepAwake();}
function minimize(){wake?.release?.();root.classList.remove('on');document.body.classList.remove('m2-lock');run();U.refresh();}
function draw(){
 const top=root.querySelector('.m2-s-body')?.scrollTop||0;
 root.innerHTML='<div class="m2-s-head"><button type="button" class="m2-icon" data-a="min" aria-label="Training minimieren"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg></button><div><b>'+esc(s.title)+'</b><small class="m2-s-time">0:00</small></div><button type="button" class="m2-icon ghost" data-a="voice" aria-pressed="'+opt().voice+'" aria-label="Trainer-Stimme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.5v5h3l4.500 3.500V6L8 9.500z"/>'+(opt().voice?'<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>':'<path d="m16 10 4 4m0-4-4 4"/>')+'</svg></button><button type="button" data-a="finish">Beenden</button></div>'
 +'<div class="m2-s-stats"><span><b data-v="done"></b><small>Sätze</small></span><span><b data-v="vol"></b><small>kg bewegt</small></span><span><b data-v="duel">–</b><small>zum letzten Mal</small></span></div><span class="m2-bar"><span data-v="bar"></span></span>'
 +'<div class="m2-s-body">'+banner()+s.ex.map((e,i)=>(()=>{const g=groupOf(e),k=g.indexOf(e);return g.length>1?(k?'':'<div class="s-tag">'+(g.length>2?'Zirkel':'Supersatz')+' · Pause erst nach '+(g.length>2?'allen '+g.length+' Übungen':'beiden Übungen')+'</div>')+'<section class="m2-ex s-in'+(k===0?' s-first':k===g.length-1?' s-last':'')+'" data-x="'+i+'">':'<section class="m2-ex" data-x="'+i+'">'})()+'<div class="m2-ex-head">'+mfitFigure(e.name,e.muscle,'sm')+'<div><h2>'+esc(e.name)+'</h2><small>'+esc(e.muscle)+(e.target?' · Ziel '+esc(e.target)+' '+e.unit:'')+'</small></div><button type="button" class="m2-icon ghost" data-a="menu" data-e="'+i+'" aria-label="Optionen für '+esc(e.name)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.200"/></svg></button></div>'+(e.tip&&opt().hints&&!work(e).some(x=>x.done)?'<div class="t-tip"><span><b>Vorschlag: '+esc(e.tip.text)+'</b><small>'+esc(e.tip.why)+' Nur wenn die Technik sauber bleibt.</small></span><button type="button" class="secondary" data-a="tip" data-e="'+i+'">Nehmen</button></div>':'')+(e.next&&opt().hints&&!work(e).some(x=>x.done)?'<div class="t-tip"><span><b>Bereit für die nächste Stufe: '+esc(e.next.name)+'</b><small>Mehr Wiederholungen bringen hier kaum noch Kraft. Die schwerere Übung schon.</small></span><button type="button" class="secondary" data-a="next" data-e="'+i+'">Tauschen</button></div>':'')+(e.note?'<p class="t-note">'+esc(e.note)+'</p>':'')+(e.hint?'<details class="m2-hint"><summary>Ausführung</summary><p>'+esc(e.hint)+'</p></details>':'')
 +'<div class="m2-set head" aria-hidden="true"><span>Satz</span><span>Vorher</span><span>kg</span><span>'+esc(e.unit)+'</span><span></span></div>'
 +e.sets.map((x,j)=>'<div class="m2-set'+(x.done?' done':'')+(x.warm?' warm':'')+better(x)+'"><button type="button" class="t-num" data-a="warm" data-e="'+i+'" data-s="'+j+'" aria-label="Satz '+(j+1)+(x.warm?', Aufwärmsatz':'')+'. Tippen zum Umschalten">'+(x.warm?'A':e.sets.slice(0,j+1).filter(y=>!y.warm).length)+'</button><span>'+esc(x.prev)+'</span><input inputmode="decimal" autocomplete="off" aria-label="Satz '+(j+1)+' Gewicht in kg" placeholder="–" value="'+esc(String(x.kg).replace('.',','))+'" data-f="kg" data-e="'+i+'" data-s="'+j+'"><input inputmode="numeric" autocomplete="off" aria-label="Satz '+(j+1)+' '+esc(e.unit)+'" value="'+esc(x.reps)+'" data-f="reps" data-e="'+i+'" data-s="'+j+'"><button type="button" data-a="tick" data-e="'+i+'" data-s="'+j+'" aria-pressed="'+x.done+'" aria-label="Satz '+(j+1)+' erledigt">'+ico('check')+'</button></div>').join('')
 +'<div class="m2-ex-foot"><button type="button" class="secondary" data-a="addset" data-e="'+i+'">Satz hinzufügen</button>'+(e.sets.length>1?'<button type="button" class="secondary" data-a="rmset" data-e="'+i+'">Letzten entfernen</button>':'')+'</div></section>').join('')
 +(s.ex.length?'':'<p class="m2-empty">Füge deine erste Übung hinzu. MFit zeigt dir dann deine Werte vom letzten Mal.</p>')
 +'<button type="button" class="'+(s.ex.length?'secondary ':'')+'m2-block" data-a="add">'+ico('plus')+'Übung hinzufügen</button><button type="button" class="m2-discard" data-a="discard">Training verwerfen</button><button type="button" class="m2-discard bs-ice" data-bs="ice">'+mfitSym('🚑')+' Notfall-Karte</button></div>'
 +'<div class="m2-rest" hidden><div><small>Pause</small><b></b></div><button type="button" class="secondary" data-a="r-">−15</button><button type="button" class="secondary" data-a="r+">+15</button><button type="button" data-a="rskip">Weiter</button><span class="m2-bar"><span></span></span></div>';
 root.querySelector('.m2-s-body').scrollTop=top;stats();paint();
}
function stats(){const c=counts(),q=v=>root.querySelector('[data-v="'+v+'"]');q('done').textContent=c.done+' / '+c.total;q('vol').textContent=num(vol());const du=duel();q('duel').textContent=du?du.text:'–';q('duel').className=du?(du.v>0?'up':du.v<0?'down':''):'';q('bar').style.width=(c.total?c.done/c.total*100:0)+'%';}
let audio=null;
/* locked phone: the rest is one sound track with quiet parts, the headphone or lock screen button "next" ticks the set */
const lockOn=()=>!!V&&V.lock()&&opt().voice;
function tell(t){
 if(!lockOn()||!V.ready())return say(t);if(!s)return;const now=Date.now(),left=s.restEnd?(s.restEnd-now)/1000:0,nx=nextUp(),ev=t?[{t:0,text:t}]:[];
 if(left>14)ev.push({t:left-10,text:'Noch zehn Sekunden.'});if(left>0){ev.push({t:left,beep:1,text:nx?'Weiter. '+describe(nx):''});}
 const ok=V.track({title:nx?nx.e.name:s.title,from:0,len:left+8,tail:1500,events:ev,on:{pause:()=>V.halt(),play:()=>V.go(),next:nextSet}});if(!ok&&t)say(t);
}
function nextSet(){if(!s)return;if(s.restEnd){root.querySelector('[data-a=rskip]')?.click();return;}const n=nextUp();if(n)root.querySelector('[data-a=tick][data-e="'+s.ex.indexOf(n.e)+'"][data-s="'+n.j+'"]')?.click();}
function beep(){if(V?.tracking())return;try{if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.setValueAtTime(.18,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.5);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.5);}catch(e){}}
function paint(){
 if(!s)return;const t=clock((Date.now()-s.startedAt)/1000);root.querySelectorAll('.m2-s-time').forEach(x=>x.textContent=t);
 const r=root.querySelector('.m2-rest'),left=Math.ceil((s.restEnd-Date.now())/1000);
 if(s.restEnd&&left<=10&&left>0&&!spoken10){spoken10=true;if(!V?.tracking())say('Noch zehn Sekunden.');}
 if(s.restEnd&&left<=0){s.restEnd=0;save();beep();const nx=nextUp();if(nx&&!V?.tracking())say('Weiter. '+describe(nx));if(localStorage.getItem('mfit_vibration_enabled')!=='false')navigator.vibrate?.([160,80,160]);toast('Pause vorbei');}
 if(r){r.hidden=!s.restEnd;if(s.restEnd){r.querySelector('b').textContent=clock(left);r.querySelector('.m2-bar span').style.width=Math.min(100,left/(s.restNow||s.rest)*100)+'%';}}
 const m=document.getElementById('m2Mini'),show=!root.classList.contains('on');m.classList.toggle('on',show);document.body.classList.toggle('m2-hasmini',show);m.querySelector('span').textContent=s.restEnd?'Pause '+clock(left):t;m.querySelector('b').textContent=s.title;
}
function run(){clearInterval(tick);tick=null;if(s){paint();tick=setInterval(paint,500);}else{document.getElementById('m2Mini')?.classList.remove('on');document.body.classList.remove('m2-hasmini');}}
function onClick(ev){
 const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,e=s.ex[b.dataset.e];
 if(a==='min')minimize();
 else if(a==='tick'){const x=e.sets[b.dataset.s];if(!x.done&&!(parseInt(x.reps)>0)){toast('Bitte zuerst '+(e.unit==='Wdh.'?'Wiederholungen':'einen Wert')+' eintragen.');return;}x.done=!x.done;if(opt().voice)V?.unlock();if(!lockOn())try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();}catch(_){}
  if(x.done&&!x.warm&&window.mfitPlay?.record(e,x))e.rec=1;
  if(x.done){const next=e.sets[Number(b.dataset.s)+1];if(next&&!next.done&&!next.kg&&x.kg)next.kg=x.kg;const g=groupOf(e),j=Number(b.dataset.s),nx=nextUp(),turn=g.length>1&&nx&&g.includes(nx.e)&&nx.e!==e&&nx.j<=j;if(turn){s.restEnd=0;tell('Direkt weiter. '+describe(nx));save();draw();toast('Direkt weiter: '+nx.e.name);root.querySelector('[data-x="'+s.ex.indexOf(nx.e)+'"]')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'});navigator.vibrate?.(20);return;}const gr=Math.max(...g.map(q=>q.rest||s.rest)),rs=x.warm?Math.min(60,gr):gr;s.restNow=rs;spoken10=rs<=20;s.restEnd=nx?Date.now()+rs*1000:0;tell(nx?'Pause, '+rs+' Sekunden. Danach '+describe(nx):'Stark. Alle Sätze geschafft.');navigator.vibrate?.(20);}
  save();draw();}
 else if(a==='voice'){const v=!opt().voice;setOpt({voice:v});if(v){V?.unlock();const nx=nextUp(),t='Trainer-Stimme ist an.'+(nx?' Als Nächstes: '+describe(nx):'');if(V)V.load().then(()=>s&&opt().voice&&tell(t));else say(t);}else{V?.stop();window.speechSynthesis?.cancel();}toast(v?'Trainer-Stimme an':'Trainer-Stimme aus',v&&V?{label:'Musik und Stimme',run:()=>V.sheet()}:undefined);draw();}
 else if(a==='warm'){const x=e.sets[b.dataset.s];x.warm=!x.warm;save();draw();toast(x.warm?'Aufwärmsatz: zählt nicht zum Ergebnis':'Normaler Satz');}
 else if(a==='tip'){work(e).forEach(x=>{if(!x.done){if(e.tip.kg)x.kg=String(e.tip.kg);x.reps=String(e.tip.reps);}});e.tip=null;save();draw();}
 else if(a==='upall'){raise(ready());s.upAll=true;save();draw();toast('Gesteigert. Nur so weit, wie die Technik sauber bleibt.');}
 else if(a==='upback'){s.ex.forEach(x=>{if(x.was)work(x).forEach((y,j)=>{if(!y.done&&x.was[j]){y.kg=x.was[j][0];y.reps=x.was[j][1];}});x.was=x.up=null;});s.upAll=false;save();draw();toast('Wieder wie letztes Mal');}
 else if(a==='next'){const n=makeEx({...e.next,sets:work(e).length,rest:e.rest,link:e.link}),i=s.ex.indexOf(e);s.ex[i]=n;save();draw();toast('Getauscht gegen '+n.name,{label:'Rückgängig',run:()=>{const k=s?.ex.indexOf(n);if(k>=0){s.ex[k]=e;save();draw();}}});}
 else if(a==='menu')menu(e);
 else if(a==='addset'){const l=e.sets.at(-1);e.sets.push({kg:l.kg,reps:l.reps,done:false,prev:'–'});save();draw();}
 else if(a==='rmset'){e.sets.pop();save();draw();}
 else if(a==='add')pick(x=>{s.ex.push(makeEx({...x,sets:3,reps:'10'}));save();draw();const bd=root.querySelector('.m2-s-body');bd.scrollTop=bd.scrollHeight;});
 else if(a==='r-'||a==='r+'){const d=a==='r+'?15:-15;s.restNow=Math.max(15,(s.restNow||s.rest)+d);s.restEnd=Math.max(Date.now()+1000,s.restEnd+d*1000);if(s.restEnd-Date.now()>11000)spoken10=false;save();if(V?.tracking())tell('');paint();}
 else if(a==='rskip'){s.restEnd=0;save();if(V?.tracking()){const nx=nextUp();if(nx)tell('Weiter. '+describe(nx));}paint();}
 else if(a==='discard'){mfitAsk('Dieses Training verwerfen? Die Sätze werden nicht gespeichert.','Verwerfen',{danger:true,no:'Weiter trainieren'}).then(y=>{if(y&&s){end();toast('Training verworfen');}});}
 else if(a==='finish')finish();
}
function end(){V?.release();s=null;wake?.release?.();if(!V?.tracking())V?.stop();try{speechSynthesis.cancel()}catch(e){}save();root.classList.remove('on');document.body.classList.remove('m2-lock');run();U.refresh();}
function library(){
 const lib=(window.mfitAllExercises?.()||[]).map(e=>({name:e.name,muscle:mapMuscle(e.muscle),eq:e.equipment||'',/* hard ones start with fewer reps */...(e.reps&&!e.custom?{reps:String(e.reps)}:{})})),seen=new Set(lib.map(x=>x.name.toLowerCase()));
 [...(window.mfitCalisthenicsDays||[]),...(window.mfitPlan4?.libDays||[])].forEach(d=>!d.rest&&d.exercises.forEach(x=>{const k=x[0].toLowerCase();if(!seen.has(k)&&!/beweglichkeit|lockere/.test(k)){seen.add(k);const p=U.parseDose(x[0],x[1],x[3],x[2]);lib.push({name:x[0],muscle:p.muscle,eq:'Calisthenics',unit:p.unit,reps:p.reps,hint:p.hint});}}));
 workoutLogs.slice().reverse().forEach(x=>{const k=String(x.exercise||'').toLowerCase();if(k&&!seen.has(k)){seen.add(k);lib.unshift({name:x.exercise,muscle:x.muscle||'Ganzkörper',eq:'Schon trainiert',unit:x.unit});}});
 return lib;
}
function pick(cb,o={}){
 const lib=library().filter(x=>!o.muscle||(x.muscle===o.muscle&&!same(x.name,o.not||'')&&!(s?.ex||[]).some(y=>same(y.name,x.name)))),b=sheet(o.title||'Übung hinzufügen','<input id="m2Pick" type="search" placeholder="Übung oder Muskel suchen" aria-label="Übung suchen" autocomplete="off"><div class="m2-picklist"></div>',{tall:true}),list=b.querySelector('.m2-picklist'),inp=b.querySelector('#m2Pick');
 if(o.first)lib.sort((a,b)=>(b.muscle===o.first)-(a.muscle===o.first));let hits=[];const show=()=>{const q=inp.value.trim().toLocaleLowerCase('de');hits=(q&&o.muscle?library():lib).filter(x=>!q||(window.mfitBoth||String)(x.name+' · '+x.muscle+' · '+x.eq).toLocaleLowerCase('de').includes(q)).slice(0,60);list.innerHTML=hits.map((x,i)=>'<button type="button" data-i="'+i+'">'+mfitThumb(x.name)+'<span><b>'+esc(x.name)+'</b><small>'+esc(x.muscle)+(x.eq?' · '+esc(x.eq):'')+'</small></span></button>').join('')+(q&&!lib.some(x=>same(x.name,q))?'<button type="button" data-new><span><b>„'+esc(inp.value.trim())+'“ anlegen</b><small>Eigene Übung</small></span></button>':'')+(!hits.length&&!q?'<p class="m2-empty">Keine Alternative in der Liste. Such oben nach einer Übung.</p>':'');};
 show();inp.addEventListener('input',show);
 list.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const x='new' in t.dataset?{name:inp.value.trim().slice(0,120),muscle:o.muscle||'Ganzkörper'}:hits[t.dataset.i];closeSheet();if(root?.classList.contains('on'))document.body.classList.add('m2-lock');cb({name:x.name,muscle:x.muscle,unit:x.unit,hint:x.hint,...(x.reps?{reps:x.reps}:{})});});
}
function menu(e){
 const i=s.ex.indexOf(e),b=sheet(e.name,'<div class="t-menu"><button type="button" class="secondary" data-m="swap">Übung tauschen</button><button type="button" class="secondary" data-m="up"'+(i?'':' disabled')+'>Nach oben</button><button type="button" class="secondary" data-m="down"'+(i<s.ex.length-1?'':' disabled')+'>Nach unten</button><button type="button" class="secondary" data-m="rm">Entfernen</button>'+(i<s.ex.length-1?'<button type="button" class="secondary t-wide" data-m="link" aria-pressed="'+!!e.link+'">'+(e.link?'Supersatz lösen':'Supersatz mit '+esc(s.ex[i+1].name))+'</button>':'')+'</div><h3>Pause nach jedem Satz</h3><div class="f-chips">'+[45,60,90,120,180].map(x=>'<button type="button" data-r="'+x+'" aria-pressed="'+((e.rest||s.rest)===x)+'">'+(x<60?x+' Sek.':num(x/60,1)+' Min.')+'</button>').join('')+'</div><label for="tNote">Notiz zur Übung</label><input id="tNote" maxlength="140" value="'+esc(e.note)+'" placeholder="z. B. Sitz auf Stufe 4"><label class="t-check"><input type="checkbox" id="tHints"'+(opt().hints?' checked':'')+'><span>Vorschläge zur Steigerung zeigen</span></label><label class="t-check"><input type="checkbox" id="tAuto"'+(opt().auto?' checked':'')+'><span>Beim Start automatisch steigern</span></label>'+(window.mfitKnow?.html(['limit','more'])||'')+'<button type="button" class="m2-block" data-m="ok">Fertig</button>');
 $n('tNote').addEventListener('input',x=>{e.note=x.target.value;save();notes(e);});$n('tHints').addEventListener('change',x=>setOpt({hints:x.target.checked}));$n('tAuto').addEventListener('change',x=>setOpt({auto:x.target.checked}));
 const done=()=>{closeSheet();document.body.classList.add('m2-lock');save();draw();};
 b.parentElement.querySelector('[data-close]').addEventListener('click',()=>setTimeout(draw,0));
 b.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;const m=t.dataset.m;
  if(t.dataset.r){e.rest=Number(t.dataset.r);save();notes(e);b.querySelectorAll('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x===t));}
  else if(m==='ok')done();
  else if(m==='link'){e.link=!e.link;done();toast(e.link?'Supersatz: abwechselnd, Pause erst danach':'Supersatz gelöst');}
  else if(m==='up'||m==='down'){const k=i+(m==='up'?-1:1);s.ex.splice(i,1);s.ex.splice(k,0,e);done();}
  else if(m==='rm'){const rm=()=>{const at=s?s.ex.indexOf(e):-1;if(at<0)return;s.ex.splice(at,1);done();};if(e.sets.some(x=>x.done))mfitAsk('Diese Übung entfernen? Deine erledigten Sätze gehen dabei verloren.','Entfernen',{danger:true}).then(y=>y&&rm());else rm();}
  else if(m==='swap')pick(x=>{const n=makeEx({...x,sets:work(e).length,reps:x.reps||e.target||'10',rest:e.rest,link:e.link});if(e.sets.some(y=>y.done))s.ex.splice(i+1,0,n);else s.ex[i]=n;save();draw();toast('Getauscht gegen '+x.name);},{title:'Alternativen für '+e.muscle,muscle:e.muscle,not:e.name});
 });
}
const $n=id=>document.getElementById(id);
/* rest and note are remembered per exercise */
const memo=()=>{try{return JSON.parse(localStorage.getItem('mfit_exercise_memo_v231')||'{}')||{}}catch(e){return {}}};
function notes(e){const m=memo();m[e.name.toLocaleLowerCase('de')]={rest:e.rest,note:e.note};try{localStorage.setItem('mfit_exercise_memo_v231',JSON.stringify(m))}catch(_){}}
function finish(){
 const c=counts();if(!c.done){toast('Hake zuerst mindestens einen Satz ab.');return;}
 const min=Math.max(1,Math.round((Date.now()-s.startedAt)/60000)),v=vol(),best=[];
 s.ex.forEach(e=>{const d=work(e).filter(x=>x.done);if(!d.length)return;const old=workoutLogs.filter(x=>same(x.exercise,e.name)),ow=Math.max(0,...old.map(x=>Number(x.weight)||0)),or=Math.max(0,...old.filter(x=>!(Number(x.weight)>0)).map(x=>Number(x.reps)||0)),nw=Math.max(...d.map(x=>parseFloat(x.kg)||0)),nr=Math.max(...d.map(x=>parseInt(x.reps)||0));if(old.length&&nw>ow)best.push([e.name,num(nw,1)+' kg']);else if(old.length&&!nw&&!ow&&nr>or)best.push([e.name,nr+' '+e.unit]);});
 const du=duel(),open=c.total-c.done,b=sheet('Training abschließen','<div class="m2-sum big"><span><b>'+min+'</b><small>Minuten</small></span><span><b>'+c.done+'</b><small>'+(c.done===1?'Satz':'Sätze')+'</small></span><span><b>'+num(v)+'</b><small>kg bewegt</small></span></div>'+(best.length?'<div class="m2-best"><b>Neue Bestleistung</b>'+best.map(x=>'<div><span>'+esc(x[0])+'</span><em>'+esc(x[1])+'</em></div>').join('')+'</div>':'')+(du&&du.v>0?'<p class="t-duel">'+esc(du.text)+' mehr als letztes Mal</p>':'')+(open?'<p class="m2-fine">'+open+' offene '+(open===1?'Satz wird':'Sätze werden')+' nicht gespeichert.</p>':'')+'<button type="button" class="m2-block" data-ok>Training speichern</button><button type="button" class="secondary m2-block" data-close>Weiter trainieren</button><button type="button" class="m2-link" data-tpl>Als Vorlage speichern</button>');
 b.querySelector('[data-tpl]').onclick=()=>window.mfitTrain?.saveTemplate(s.title,s.ex.map(e=>({name:e.name,muscle:e.muscle,unit:e.unit,sets:work(e).length,reps:e.target||e.sets[0].reps,rest:e.rest,note:e.note,link:e.link})));
 b.querySelector('[data-ok]').onclick=()=>{
  const date=mfitDateKey(new Date(s.startedAt)),id='live-'+s.startedAt,rows=[];
  s.ex.forEach(e=>work(e).filter(x=>x.done).forEach(x=>{const weight=Math.min(1000,Math.max(0,parseFloat(x.kg)||0)),reps=Math.max(1,parseInt(x.reps)||1),p=rows.at(-1);if(p&&p.exercise===e.name&&p.weight===weight&&p.reps===reps)p.sets++;else rows.push({id:Date.now()+Math.random(),exercise:e.name,muscle:e.muscle,date,sets:1,reps,weight,unit:e.unit,sessionId:id,sessionTitle:s.title,minutes:min});}));
  const next=[...workoutLogs,...rows];
  try{localStorage.setItem('mfit_workout_logs',JSON.stringify(next));}catch(err){toast('Speichern fehlgeschlagen. Dein Training bleibt als Entwurf erhalten.');return;}
  workoutLogs.splice(0,workoutLogs.length,...next);const sum={title:s.title,min,sets:c.done,vol:v,best,date};closeSheet();end();window.renderFitness?.();toast('Training gespeichert');window.mfitTrain?.after?.(sum);
 };
}
function add(e){if(!s){start(e.name,[e]);return;}s.ex.push(makeEx(e));save();open();const bd=root.querySelector('.m2-s-body');bd.scrollTop=bd.scrollHeight;}
window.mfitSession={voiceChanged(){V?.stop();if(s&&opt().voice&&lockOn())V.load().then(()=>{const n=nextUp();if(n)tell('Als Nächstes: '+describe(n));});},tools:{testVoice,say,beep,clock,opt,setOpt,unlock(){V?.unlock();if(!V?.lock())try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();}catch(e){}}},start,open,add,pick,library,active:()=>s?{title:s.title,...counts()}:null};
if(s){ensure();run();}
})();
