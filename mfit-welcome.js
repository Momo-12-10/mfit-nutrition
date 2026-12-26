/* MFit v263: the first start. Questions one by one, a ring from 0 to 100 %, a gift, then a short tour in the real app.
   New key: mfit_welcome_v263 {done:day,gift:1,tour:1}. The answers go to the same places as before (profile, goals, weekly goal). */
(function(){
'use strict';
const U=window.mfitUI,{toast,ico,num,todayKey}=U,KEY='mfit_welcome_v263',$=id=>document.getElementById(id);
const get=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return v&&typeof v==='object'?v:{}}catch(e){return {}}},put=o=>{try{localStorage.setItem(KEY,JSON.stringify({...get(),...o}))}catch(e){}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('mfit-reduced-motion'),wait=ms=>new Promise(r=>setTimeout(r,calm()?Math.min(60,ms):ms));
/* ---------- ring that runs up to a value, also used after a workout ---------- */
const C=2*Math.PI*88,ringHtml=()=>'<div class="wl-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="wlG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd34d"/><stop offset=".5" stop-color="#ff6b8b"/><stop offset="1" stop-color="#7c6bff"/></linearGradient></defs><circle cx="100" cy="100" r="88"/><circle class="v" cx="100" cy="100" r="88" stroke-dasharray="0 '+C+'"/></svg><b>0 %</b></div>';
function ring(el,to,ms,step){return new Promise(ok=>{const v=el.querySelector('.v'),b=el.querySelector('b'),set=p=>{v.setAttribute('stroke-dasharray',C*Math.min(1,p/100)+' '+C);b.textContent=Math.round(p)+' %';step?.(p);};if(calm()){set(to);return ok();}const t0=performance.now(),f=t=>{if(!el.isConnected)return ok();const x=Math.min(1,(t-t0)/ms),e=x<.5?2*x*x:1-(-2*x+2)**2/2;set(to*e);x<1?requestAnimationFrame(f):ok();};requestAnimationFrame(f);});}
const up=(b,to,ms=1100)=>{if(calm()||!(to>9)){b.textContent=num(to);return;}const t0=performance.now(),f=t=>{if(!b.isConnected)return;const p=Math.min(1,(t-t0)/ms);b.textContent=num(Math.round(to*(1-(1-p)**4)));if(p<1)requestAnimationFrame(f);};requestAnimationFrame(f);};

/* ---------- questions ---------- */
const GOALS=[['muscle','💪','Muskeln aufbauen','bench'],['lean','🌱','Muskeln mit wenig Fett','curl'],['strength','🏋️','Stärker werden','deadlift'],['endurance','🏃','Mehr Ausdauer','walk'],['maintain','✨','Fit bleiben','squat'],['fatloss','🔥','Fett verlieren','lunge']];
const LOGO='<svg class="wl-logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#a8f03a"/><path pathLength="100" d="M67 300H126L181 159L256 353L331 159L386 300H445" fill="none" stroke="#12190a" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let root=null,a={},step=0,again=false;
const S=[
 ()=>'<div class="wl-hero">'+LOGO+'<div class="wl-fig" aria-hidden="true">'+['pushUp','handstandFree','pullUp','squat'].map((x,i)=>'<img src="'+mfitImg()+'hero/'+x+'.webp?v=293" alt="" style="--i:'+i+'">').join('')+'</div></div><h1>Hey! Schön, dass du da bist.</h1><p>Drei kurze Fragen, dann ist alles auf dich eingestellt.</p><button type="button" class="wl-go" data-n>Los geht’s</button>'+(again?'':'<button type="button" class="wl-skip" data-acc>Ich habe schon ein Konto</button>')+'<button type="button" class="wl-skip" data-skip>Überspringen</button>',
 ()=>'<h1>Was ist dein Ziel?</h1><p>Du kannst es jederzeit ändern.</p><div class="wl-o">'+GOALS.map((g,i)=>'<button type="button" data-goal="'+g[0]+'" aria-pressed="'+(a.goal===g[0])+'" style="--i:'+i+'"><i aria-hidden="true">'+mfitSym(g[1])+'</i><b>'+g[2]+'</b></button>').join('')+'</div>',
 ()=>'<h1>Wie oft willst du trainieren?</h1><p>Lieber wenig und dafür jede Woche.</p><div class="wl-big"><b>'+(a.days||3)+'</b><span>mal pro Woche</span></div><div class="wl-d" role="group" aria-label="Trainingstage pro Woche">'+[1,2,3,4,5,6].map(n=>'<button type="button" data-days="'+n+'" aria-pressed="'+((a.days||3)===n)+'">'+n+'</button>').join('')+'</div><p class="wl-say">'+SAY[(a.days||3)]+'</p><button type="button" class="wl-go" data-n>Weiter</button>',
 ()=>'<h1>Noch kurz zu dir</h1><p>Damit rechnet MFit, wie viel Energie du ungefähr brauchst. Alles freiwillig und nur auf deinem Handy.</p><div class="wl-f"><label for="wlA">Alter</label><input id="wlA" inputmode="numeric" maxlength="3" value="'+(a.age||'')+'" placeholder="z. B. 20"><label for="wlH">Größe in cm</label><input id="wlH" inputmode="numeric" maxlength="3" value="'+(a.height||'')+'" placeholder="z. B. 178"><label for="wlW">Gewicht in kg</label><input id="wlW" inputmode="decimal" maxlength="5" value="'+(a.weight||'')+'" placeholder="z. B. 72"></div><div class="wl-x" role="group" aria-label="Geschlecht für die Schätzung"><button type="button" data-sex="male" aria-pressed="'+(a.sex!=='female')+'">Männlich</button><button type="button" data-sex="female" aria-pressed="'+(a.sex==='female')+'">Weiblich</button></div><button type="button" class="wl-go" data-calc>Fertig</button><button type="button" class="wl-skip" data-nocalc>Ohne Angaben weiter</button>'];
const SAY={1:'Ein guter Anfang. Mehr geht später immer noch.',2:'Zweimal reicht schon, um stärker zu werden.',3:'Super Mitte. So bleibt genug Zeit zum Erholen.',4:'Stark! Perfekt für einen Plan mit Ober- und Unterkörper.',5:'Viel vor! Achte gut auf Schlaf und Pausen.',6:'Sehr viel. Plane mindestens einen richtigen Ruhetag ein.'};
function draw(){root.querySelector('.wl-bar span').style.width=(step/4*100)+'%';root.querySelector('[data-back]').hidden=!step;const b=root.querySelector('.wl-b');b.innerHTML=S[step]();b.scrollTop=0;b.className='wl-b s'+step;if(!calm())[...b.children].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(34px) scale(.96)'},{opacity:1,transform:'none'}],{duration:520,delay:60+i*85,easing:'cubic-bezier(.2,1.25,.35,1)',fill:'backwards'}));}
const next=()=>{if(step===2)a.days=a.days||3;step++;draw();};
function shell(){root=document.createElement('div');root.id='mfitWelcome';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Willkommen bei MFit');root.innerHTML='<div class="wl-bg" aria-hidden="true"><i></i><i></i><i></i></div><div class="wl-top"><button type="button" data-back aria-label="Zurück" hidden>'+ico('left')+'</button><span class="wl-bar"><span></span></span></div><div class="wl-b"></div>';document.body.appendChild(root);document.body.classList.add('m2-lock');root.addEventListener('click',click);}
function close(){root?.remove();root=null;document.body.classList.remove('m2-lock');}
function click(e){
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('back' in d){if(step)step--;draw();}else if('n' in d)next();
 else if(d.goal){a.goal=d.goal;root.querySelectorAll('[data-goal]').forEach(x=>x.setAttribute('aria-pressed',x===b));window.mfitMotion?.burst(b,null,26);navigator.vibrate?.(15);const s=step;setTimeout(()=>{if(root&&step===s)next();},calm()?0:480);}
 else if(d.days){a.days=+d.days;root.querySelectorAll('[data-days]').forEach(x=>x.setAttribute('aria-pressed',x===b));const n=root.querySelector('.wl-big b');n.textContent=d.days;if(!calm())n.animate([{transform:'scale(.5) rotate(-12deg)'},{transform:'scale(1.25)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.3,.4,1)'});root.querySelector('.wl-say').textContent=SAY[a.days];window.mfitMotion?.burst(n,null,12);}
 else if(d.sex){a.sex=d.sex;root.querySelectorAll('[data-sex]').forEach(x=>x.setAttribute('aria-pressed',x===b));}
 else if('calc' in d){const v=id=>Number(String($(id).value).replace(',','.')),x=[v('wlA'),v('wlH'),v('wlW')];if(!x[0]&&!x[1]&&!x[2])return build();if(!(x[0]>=14&&x[0]<=100))return toast('Bitte ein Alter von 14 bis 100 eintragen.');if(!(x[1]>=120&&x[1]<=250))return toast('Bitte die Größe in cm eintragen, z. B. 178.');if(!(x[2]>=30&&x[2]<=350))return toast('Bitte das Gewicht in kg eintragen, z. B. 72.');[a.age,a.height,a.weight]=x;a.full=1;build();}
 else if('nocalc' in d){a.full=0;build();}
 else if('acc' in d){finish();window.mfit194Navigate('profile','account');setTimeout(()=>$('mfitCloudAccount')?.scrollIntoView({block:'start'}),60);}
 else if('skip' in d){if(again)return close();finish();}
 else if('gift' in d)gift(b);else if('tour' in d)finish(true);else if('app' in d)finish();
}
/* saving: only what was really answered */
function save(){
 if(a.goal&&$('fitnessGoal'))$('fitnessGoal').value=a.goal;if(a.days){try{localStorage.setItem('mfit_weekly_training_goal_v192',String(a.days))}catch(e){}if($('gymDays'))$('gymDays').value=a.days;}
 if(!a.full)return null;$('age').value=a.age;$('height').value=a.height;$('weight').value=a.weight;$('sex').value=a.sex||'male';const old=window.alert;window.alert=()=>{};try{saveFitnessProfile();}finally{window.alert=old;}return {kcal:goals.kcal,protein:goals.protein};
}
async function build(){
 const r=save(),b=root.querySelector('.wl-b');root.querySelector('[data-back]').hidden=true;root.querySelector('.wl-bar span').style.width='100%';
 const L=[a.goal?'Dein Ziel ist eingestellt':'Dein Bereich ist eingestellt',r?'Dein Energiebedarf ist berechnet':'Deine Woche ist geplant','Die Übungen sind bereit','Alles bleibt auf deinem Handy'];
 b.className='wl-b load';b.innerHTML='<h1>MFit stellt sich auf dich ein</h1>'+ringHtml()+'<ul class="wl-c">'+L.map(x=>'<li><i>'+ico('check')+'</i>'+x+'</li>').join('')+'</ul>';
 window.mfit3D?.load?.().catch(()=>{});const li=[...b.querySelectorAll('li')];let n=0;
 await ring(b.querySelector('.wl-ring'),100,3600,p=>{while(n<4&&p>=(n+1)*24){li[n].classList.add('on');n++;navigator.vibrate?.(10);}});if(!root)return;
 li.forEach(x=>x.classList.add('on'));b.querySelector('.wl-ring').classList.add('full');window.mfitMotion?.party();await wait(1100);if(root)result(r);
}
function result(r){
 const b=root.querySelector('.wl-b'),g=GOALS.find(x=>x[0]===a.goal);b.className='wl-b done';
 b.innerHTML='<h1>Dein Start ist fertig!</h1>'+(g?'<div class="wl-g"><img src="'+mfitImg()+'hero/'+g[3]+'.webp?v=293" alt=""><span><small>Dein Ziel</small><b>'+g[2]+'</b></span></div>':'')+'<div class="wl-r"><div><b data-c="'+(a.days||3)+'"></b><small>Trainings pro Woche</small></div>'+(r?'<div><b data-c="'+r.kcal+'"></b><small>kcal am Tag, grob geschätzt</small></div><div><b data-c="'+r.protein+'"></b><small>g Protein am Tag</small></div>':'')+'</div>'+(a.full&&a.age<18&&a.goal==='fatloss'?'<p>In deinem Alter rechnet MFit nicht mit weniger Essen. Beweg dich viel und iss dich satt. Sprich über Abnehmen am besten mit deinen Eltern und einer Ärztin oder einem Arzt.</p>':'')+(get().gift?'<button type="button" class="wl-go" data-tour>Zeig mir die App</button><button type="button" class="wl-skip" data-app>Ich schaue mich selbst um</button>':'<button type="button" class="wl-gift" data-gift><span aria-hidden="true">🎁</span><b>Tippe zum Auspacken</b></button>');
 b.querySelectorAll('[data-c]').forEach((x,i)=>setTimeout(()=>up(x,+x.dataset.c),calm()?0:250+i*250));if(!calm())[...b.children].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:560,delay:i*130,easing:'cubic-bezier(.2,1.2,.35,1)',fill:'backwards'}));
}
async function gift(btn){
 if(btn.disabled)return;btn.disabled=true;if(!calm())await btn.firstChild.animate([0,-14,14,-18,18,-10,10,0].map(d=>({transform:'rotate('+d+'deg) scale('+(1+Math.abs(d)/90)+')'})),{duration:900}).finished;if(!root)return;
 put({gift:1});window.mfitMotion?.burst(btn,null,44);window.mfitMotion?.party();const w=document.createElement('div');w.className='wl-win';
 w.innerHTML='<div class="wl-rays" aria-hidden="true"></div><span class="wl-medal"><i>M</i></span><h2>Willkommen im Team!</h2><p>Du hast dein erstes Abzeichen und das Outfit „Blitz“ für deine Figur bekommen.</p><button type="button" class="wl-go" data-tour>Zeig mir die App</button><button type="button" class="wl-skip" data-app>Ich schaue mich selbst um</button>';
 btn.replaceWith(w);w.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});if(!calm())w.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.06)',opacity:1},{transform:'none'}],{duration:650,easing:'cubic-bezier(.2,1.3,.4,1)'});
}
function finish(t){
 const first=localStorage.getItem('mfit_setup_done')!=='1';if(first){try{localStorage.setItem('mfit_simple_v263','1');if(!workoutLogs.length)localStorage.setItem('mfit_starter_v268','1')}catch(e){}}
 put({done:get().done||todayKey()});try{localStorage.setItem('mfit_setup_done','1')}catch(e){}if($('setupOverlay'))$('setupOverlay').style.display='none';close();window.mfit194Navigate('today','');U.refresh();window.mfitMore?.checkBadges?.(true);if(t&&!window.mfitInvite)setTimeout(tour,500);
}
function start(x){if(root)return;again=!!x;a={};step=0;if(again)try{const p=JSON.parse(localStorage.getItem('mfit_profile'));if(p)a={goal:p.goal,age:p.age,height:p.height,weight:p.weight,sex:p.sex};a.days=Number(localStorage.getItem('mfit_weekly_training_goal_v192'))||3;}catch(e){}U.closeSheet();shell();draw();}

/* ---------- tour: a light moves over the real app ---------- */
const T=[['.m2-week','Dein Tag','Hier siehst du auf einen Blick, was heute ansteht: Training, Essen und Wasser.'],['.mfit194-nav [data-main=nutrition]','Essen','Such ein Lebensmittel oder scanne den Barcode. MFit rechnet alles aus.'],['.mfit194-nav [data-main=training]','Training','Pläne, 3D-Übungen und Timer. Tippe auf Start, und MFit führt dich durch.'],['.mfit194-nav [data-main=progress]','Fortschritt','Deine Kurven, Abzeichen und die Bestenliste mit Freunden.'],['.mfit194-nav [data-act=add],.mfit194-nav button:nth-child(3)','Schnell eintragen','Mit dem Plus trägst du alles mit zwei Tipps ein.'],['[data-coach],.fc-open,.mfit-app-header button','Fragen?','Der Coach hilft dir bei allem, auch wenn du etwas nicht findest.']];
function tour(){
 U.closeSheet();window.mfit194Navigate('today','');const w=document.createElement('div');w.id='mfitTour';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Kurze Tour');w.innerHTML='<div class="wt-h"></div><div class="wt-c"><small></small><b></b><p></p><div><button type="button" class="wl-skip" data-x>Beenden</button><button type="button" class="wl-go" data-w>Weiter</button></div></div>';document.body.appendChild(w);document.body.classList.add('m2-lock');
 const L=T.map(t=>[document.querySelector(t[0]),t]).filter(x=>x[0]?.getClientRects().length);let i=0;const h=w.querySelector('.wt-h'),c=w.querySelector('.wt-c');
 const show=()=>{const [el,t]=L[i],r=el.getBoundingClientRect(),p=8;Object.assign(h.style,{left:r.left-p+'px',top:r.top-p+'px',width:r.width+2*p+'px',height:r.height+2*p+'px'});w.querySelector('small').textContent=(i+1)+' / '+L.length;w.querySelector('b').textContent=t[1];w.querySelector('p').textContent=t[2];const low=r.top>innerHeight/2;c.style.top=low?'auto':r.bottom+26+'px';c.style.bottom=low?innerHeight-r.top+26+'px':'auto';w.querySelector('[data-w]').textContent=i===L.length-1?'Los geht’s!':'Weiter';if(!calm())c.animate([{opacity:0,transform:'translateY('+(low?18:-18)+'px) scale(.96)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,1.2,.35,1)'});};
 const end=ok=>{w.remove();document.body.classList.remove('m2-lock');put({tour:1});if(ok)window.mfitMotion?.party();};
 if(!L.length)return end();show();w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset)end();else if(++i>=L.length)end(true);else show();});
}
window.mfitWelcome={skip:()=>{if(root)finish();},start,tour,ring,ringHtml,gift:()=>!!get().gift,open:()=>!!root};
/* first visit: wait for the legal question, then begin */
if(localStorage.getItem('mfit_setup_done')!=='1'&&!localStorage.getItem('mfit_profile')){if($('setupOverlay'))$('setupOverlay').style.display='none';const go=()=>{if($('mfitLegalGate')&&!$('mfitLegalGate').hidden)return setTimeout(go,250);if($('setupOverlay'))$('setupOverlay').style.display='none';start();};setTimeout(go,1000);}
})();
