/* MFit v264: reminders several times a day. The server only knows the times. Whether something is already done is looked up
   by the phone itself: the app leaves a small note in the cache "mfit-status", the service worker reads it and changes the text.
   New key: mfit_reminders_v264 {list:[[kind,time,on]]} */
(function(){
'use strict';
const U=window.mfitUI,{toast,esc,todayKey}=U,$=id=>document.getElementById(id),KEY='mfit_reminders_v264';
const K={breakfast:['🥣','Frühstück'],lunch:['🍝','Mittagessen'],snack:['🍎','Snack'],dinner:['🥗','Abendessen'],water:['💧','Trinken'],log:['📝','Alles eingetragen?'],train:['💪','Training'],sleep:['🌙','Schlafen']},T=/^([01]\d|2[0-3]):[0-5]\d$/;
const PRE={wenig:[['lunch','12:30'],['dinner','19:00'],['log','20:30']],normal:[['breakfast','08:00'],['lunch','12:30'],['water','15:00'],['dinner','19:00'],['log','20:30']],viel:[['breakfast','08:00'],['water','10:30'],['lunch','12:30'],['water','14:30'],['snack','16:00'],['train','17:00'],['dinner','19:00'],['log','20:30']]};
const clean=l=>{const s=new Set();return (Array.isArray(l)?l:[]).filter(x=>Array.isArray(x)&&K[x[0]]&&T.test(x[1])&&!s.has(x[0]+x[1])&&s.add(x[0]+x[1])).slice(0,12).map(x=>[x[0],x[1],x[2]!==false]).sort((a,b)=>a[1].localeCompare(b[1]));};
function get(){let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(v&&Array.isArray(v.list))return clean(v.list);let o={};try{o=JSON.parse(localStorage.getItem('mfit_reminder_settings')||'{}')||{}}catch(e){}
 return clean([['breakfast','08:00',false],[{'Frühstück':'breakfast','Abendessen':'dinner'}[o.mealName]||'lunch',T.test(o.mealTime)?o.mealTime:'12:30',o.mealEnabled!==false],['water',T.test(o.waterTime)?o.waterTime:'15:00',o.waterEnabled!==false],['dinner','19:00',false],['log','20:30',false]]);}
const on=()=>get().filter(x=>x[2]),active=()=>localStorage.getItem('mfit_push_enabled')==='1';
/* ---------- what is done today, only for this phone ---------- */
function status(){const t=todayKey(),e=data.filter(x=>(x.date||t)===t),m={};e.forEach(x=>{m[x.meal]=1;});return {d:t,breakfast:!!m['Frühstück'],lunch:!!m['Mittagessen'],snack:!!m.Snack,dinner:!!m['Abendessen'],water:(Number(water)||0)>=2000,log:!!(m['Frühstück']&&m['Mittagessen']&&m['Abendessen']),train:workoutLogs.some(x=>x.date===t),lang:window.mfitLang?.()||'de'};}
let last='';async function note(){const s=JSON.stringify(status());if(s===last||!('caches' in window))return;last=s;try{(await caches.open('mfit-status')).put('./mfit-status.json',new Response(s,{headers:{'Content-Type':'application/json'}}));}catch(e){}}
/* ---------- while the app is open: a quiet line instead of a notification ---------- */
const TXT={breakfast:'Schon gefrühstückt? Trag es kurz ein.',lunch:'Zeit fürs Mittagessen. Trag es danach kurz ein.',snack:'Lust auf einen Snack?',dinner:'Zeit fürs Abendessen. Trag es danach kurz ein.',water:'Trink ein Glas Wasser.',log:'Fehlt heute noch etwas im Tagebuch?',train:'Bereit fürs Training? Zehn Minuten reichen auch.',sleep:'Zeit fürs Bett. Leg das Handy weg und schlaf gut.'};
const GO={sleep:()=>window.mfitHome?.sleepSheet(),breakfast:()=>window.mfitFood.open('Frühstück'),lunch:()=>window.mfitFood.open('Mittagessen'),snack:()=>window.mfitFood.open('Snack'),dinner:()=>window.mfitFood.open('Abendessen'),water:()=>window.mfit194Navigate('today',''),log:()=>window.mfit194Navigate('nutrition','diary'),train:()=>window.mfitKeep?window.mfitKeep.ten():window.mfit194Navigate('training','workout')};
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
function check(){
 note();const n=new Date(),now=n.getHours()*60+n.getMinutes(),s=status(),t=todayKey();if(document.hidden||document.querySelector('.m2-session.on,.z-run,#m2Sheet,#mfitWelcome,#mfitTour'))return;
 for(const [k,h] of on()){const d=now-mins(h),f='mfit_reminder_fired_'+t+'_'+k+h;if(d<0||d>45||localStorage.getItem(f))continue;try{localStorage.setItem(f,'1')}catch(e){}if(s[k])continue;toast(K[k][0]+' '+(window.mfitTr?.(TXT[k])??TXT[k]),{label:k==='water'?'250 ml':k==='train'?'Los':'Öffnen',run:k==='water'?()=>U.act('water'):GO[k]});break;}
 /* old day marks are thrown away */
 for(let i=localStorage.length-1;i>=0;i--){const q=localStorage.key(i);if(q?.startsWith('mfit_reminder_fired_')&&!q.startsWith('mfit_reminder_fired_'+t))localStorage.removeItem(q);}
}
/* ---------- settings ---------- */
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let box=null,busy=false,t0=0;
function save(l,quiet){try{localStorage.setItem(KEY,JSON.stringify({list:clean(l)}))}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return;}paint();if(!quiet&&active()){clearTimeout(t0);t0=setTimeout(sync,900);}}
async function sync(){try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(s)await window.syncMfitPushSettings(s);}catch(e){const m=$('nfMsg');if(m)m.textContent='Die Zeiten konnten nicht übertragen werden. Prüfe dein Internet.';}}
function same(p){const a=PRE[p].map(x=>x.join()).sort().join(),b=on().map(x=>x[0]+','+x[1]).sort().join();return a===b;}
function paint(){
 if(!box)return;const l=get(),need=ios&&!app();
 box.innerHTML='<h2>Benachrichtigungen</h2><p class="muted">MFit erinnert dich ans Essen, Trinken und Eintragen. Auch wenn die App zu ist.</p>'
 +(need?'<div class="su-w"><b>Zuerst zum Home-Bildschirm</b><p>Am iPhone gehen Benachrichtigungen nur, wenn MFit als App installiert ist. Du brauchst iOS 16.4 oder neuer.</p><button type="button" class="m2-block" data-nf="install">So geht’s</button></div>':'<label class="nf-on"><input type="checkbox" data-nf-on'+(active()?' checked':'')+(busy?' disabled':'')+'><span><b>'+(busy?'Einen Moment …':active()?'Benachrichtigungen sind an':'Benachrichtigungen einschalten')+'</b><small>'+(active()?on().length+' am Tag':'Dein Handy fragt dich gleich um Erlaubnis.')+'</small></span></label>')
 +'<p id="nfMsg" class="nf-m" role="status" aria-live="polite"></p><h3>Wie oft?</h3><div class="f-chips">'+[['wenig','Wenig'],['normal','Normal'],['viel','Oft']].map(([k,n])=>'<button type="button" data-nf-p="'+k+'" aria-pressed="'+same(k)+'">'+n+' · '+PRE[k].length+'</button>').join('')+'</div>'
 +'<div class="nf-l">'+l.map((x,i)=>'<div class="'+(x[2]?'':'off')+'"><i aria-hidden="true">'+K[x[0]][0]+'</i><span><b>'+K[x[0]][1]+'</b><input type="time" data-nf-t="'+i+'" value="'+x[1]+'" aria-label="Uhrzeit für '+K[x[0]][1]+'"></span><input type="checkbox" data-nf-c="'+i+'"'+(x[2]?' checked':'')+' aria-label="Erinnerung für '+K[x[0]][1]+'"><button type="button" class="m2-icon ghost" data-nf-d="'+i+'" aria-label="'+K[x[0]][1]+' entfernen">×</button></div>').join('')+'</div>'
 +(l.length<12?'<label for="nfA">Erinnerung hinzufügen</label><select id="nfA"><option value="">Auswählen</option>'+Object.keys(K).map(k=>'<option value="'+k+'">'+K[k][1]+'</option>').join('')+'</select>':'')
 +(active()?'<button type="button" class="secondary m2-block" data-nf="test">Test-Nachricht schicken</button>':'')+'<p class="muted">Hast du etwas schon eingetragen, lobt dich die Nachricht nur kurz. Das prüft dein Handy selbst. Der Server kennt nur die Uhrzeiten.</p>';
}
async function toggle(v){
 const say=t=>{const m=$('nfMsg');if(m)m.textContent=t;};if(window.mfitPrivate?.on()&&v){paint();return toast('„Nichts senden“ ist an. Erinnerungen bei geschlossener App sind deshalb aus.',{label:'Ändern',run:window.mfitPrivate.open});}
 busy=true;paint();let msg='';try{if(v){if(!localStorage.getItem(KEY))save(get().some(x=>x[2])&&on().length>2?get():PRE.normal,true);await window.enableReminder();if(!active())msg=$('reminderStatus')?.textContent||'Das hat nicht geklappt.';}else await window.disableMfitPush();}catch(e){msg=e.message;}busy=false;paint();say(msg);if(v&&active()){window.mfitMotion?.party();toast('Benachrichtigungen sind an');}
}
async function test(){const m=$('nfMsg');try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(!s)throw Error('Schalte die Benachrichtigungen einmal aus und wieder ein.');await window.syncMfitPushSettings(s);await window.mfitPushRequest({action:'test',endpoint:s.endpoint,deviceToken:localStorage.getItem('mfit_push_device_token')});m.textContent='Unterwegs. Sie kommt gleich an.';}catch(e){m.textContent=e.message;}}
const card=$('appReminders');if(card){[...card.children].forEach(e=>{e.hidden=true;e.style.display='none';});box=document.createElement('div');box.id='mfitNotify';card.prepend(box);paint();
 box.addEventListener('change',e=>{const t=e.target,d=t.dataset,l=get();if('nfOn' in d)toggle(t.checked);else if(d.nfC){l[d.nfC][2]=t.checked;save(l);}else if(d.nfT){if(T.test(t.value)){l[d.nfT][1]=t.value;save(l);}else paint();}else if(t.id==='nfA'&&t.value){let m=t.value==='water'?690:{breakfast:480,lunch:750,snack:960,dinner:1140,log:1230,train:1020,sleep:1320}[t.value];const f=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');while(l.some(x=>x[0]===t.value&&x[1]===f(m))&&m<1380)m+=60;save([...l,[t.value,f(m),true]]);}});
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.nfP){const p=PRE[d.nfP];save([...p.map(x=>[...x,true]),...get().filter(x=>!p.some(y=>y[0]===x[0]&&y[1]===x[1])).map(x=>[x[0],x[1],false])].slice(0,12));}else if(d.nfD){const l=get(),x=l.splice(d.nfD,1);save(l);toast('Erinnerung entfernt',{label:'Rückgängig',run:()=>save([...get(),...x])});}else if(d.nf==='test')test();else if(d.nf==='install')U.act('install');});}
const show=()=>{window.mfit194Navigate('profile','settings');setTimeout(()=>{const g=card?.closest('.mfit193-merged-card')?.querySelector('.mfit193-merged-toggle');if(g?.getAttribute('aria-expanded')==='false')g.click();if(card&&!card.getClientRects().length)window.mfitOpenSettingsSection?.('appReminders');setTimeout(()=>card?.scrollIntoView({block:'start'}),80);},160);};
/* a tap on a notification leads to the right place */
const go=k=>{if(!GO[k])return;const f=()=>document.querySelector('#mfitWelcome,.mfit-legal-gate:not([hidden]),#m2Splash')?setTimeout(f,400):(U.closeSheet(),GO[k]());f();};
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.type==='mfit-open')go(e.data.kind);});
const h=location.hash.match(/^#o=([a-z]+)$/);if(h){history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>go(h[1]),1200);}
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Benachrichtigungen','erinnerung push essen trinken mehrmals mitteilung uhrzeit',show,'Einstellungen']);
window.mfitNotify={get,on,save,check,status,paint,show,go,active};setInterval(check,60000);setTimeout(check,6000);const r0=U.refresh;setTimeout(note,2500);document.addEventListener('click',()=>setTimeout(note,1200));
})();
