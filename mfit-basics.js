/* MFit v263: simple start page, what's new, report a problem, emergency card, lighter week, cycle diary.
   New keys: mfit_simple_v263 '1', mfit_ice_v263 {name,contact,phone,allergy,meds,note}, mfit_light_v263 {w:monday,no:monday}, mfit_news_from_v263 version,
   mfit_cycle_v263 {on,s:[start days],n:{day:[signs]}}. All of it stays on the phone. */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey,weekStart,weekGoal}=U,$=id=>document.getElementById(id),parse=mfitParseDate,shift=mfitAddDays;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}},obj=k=>{const v=read(k,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
const V=document.querySelector('meta[name=mfit-version]')?.content||'',day=k=>parse(k).toLocaleDateString('de-AT',{day:'numeric',month:'long'}),between=(a,b)=>Math.round((parse(b)-parse(a))/864e5);

/* ---------- simple start page ---------- */
let wide=false;
const simple=()=>localStorage.getItem('mfit_simple_v263')==='1',short=()=>simple()&&!wide;
const more=()=>simple()?'<button type="button" class="secondary m2-block bs-more" data-bs="wide" aria-expanded="'+wide+'">'+(wide?'Weniger anzeigen':'Mehr anzeigen')+'</button>':'';
function setSimple(v){v?localStorage.setItem('mfit_simple_v263','1'):localStorage.removeItem('mfit_simple_v263');wide=false;U.refresh();}

/* ---------- what's new ---------- */
const NEWS=[[264,'🔔','Benachrichtigungen','Mehrmals am Tag ans Essen, Trinken und Eintragen denken. Du wählst die Zeiten.',()=>window.mfitNotify.show()],[264,'⏱️','Nur 10 Minuten','Kurzes Training ohne Geräte, wenn die Zeit knapp ist.',()=>window.mfitKeep.ten()],[264,'👾','Boss-Kampf','Jede Woche ein neuer Gegner. Allein oder mit Freunden.',()=>window.mfitPlay.boss()],[264,'🪙','Münzen und Shop','Trainiere und hol dir Outfits und Hintergründe.',()=>window.mfitPlay.shop()],[264,'🏆','Trophäenraum','Deine Abzeichen in 3D.',()=>window.mfitPlay.room()],[264,'🎞️','Dein Monat als Video','Im Monatsrückblick auf der letzten Seite.',()=>window.mfit194Navigate('progress','reports')],[263,'🎬','Neuer Start','Schöner erster Start mit Tour. Du kannst ihn in den Einstellungen noch einmal ansehen.',()=>window.mfitWelcome.start(true)],[263,'🧘','Einfache Startseite','Zeigt nur das Wichtigste. Den Rest holst du mit einem Tipp dazu.',()=>simpleSheet()],[263,'🚑','Notfall-Karte','Allergien und Notfallkontakt mit einem Tipp.',()=>ice()],[263,'🌿','Leichte Woche','MFit merkt, wann dein Körper eine ruhigere Woche braucht.',null],[263,'🌙','Zyklus-Tagebuch','Freiwillig und nur auf deinem Handy.',()=>cycle()],[263,'☁️','Automatische Sicherung','Einmal pro Woche, verschlüsselt. Einschalten kannst du sie bei deinem Konto.',()=>window.mfit194Navigate('profile','account')],
 [262,'🔐','Verschlüsselte Cloud','Deine Sicherung kannst nur du öffnen.',()=>window.mfit194Navigate('profile','account')],[261,'🛡️','Nichts senden','Ein Schalter, und MFit spricht mit keinem Server mehr.',()=>window.mfitPrivate.open()],[259,'🏆','Bestenliste mit Freunden','Wer trainiert diese Woche am meisten?',()=>window.mfitCircle.open()],[259,'🎆','Neujahrs-Challenge','30 kleine Aufgaben ab 1. Januar.',()=>window.mfitStart30.open()],[258,'💊','Supplement-Packung scannen','Foto machen, MFit rechnet die Tabletten aus.',()=>window.mfitSuppScan.open()]];
function news(since){const l=NEWS.filter(x=>!since||x[0]>since).slice(0,since?6:99);if(!l.length)return;
 const b=sheet('Was ist neu',(since?'<div class="nw-h"><span aria-hidden="true">🎉</span><p>MFit ist jetzt auf <b>Version '+V+'</b></p></div>':'')+'<div class="nw-l">'+l.map(x=>'<button type="button" data-i="'+NEWS.indexOf(x)+'"'+(x[4]?'':' disabled')+'><i aria-hidden="true">'+x[1]+'</i><span><b>'+x[2]+'</b><small>'+x[3]+'</small></span>'+(x[4]?ico('right'):'')+'</button>').join('')+'</div><button type="button" class="m2-block" data-close>'+(since?'Super, weiter':'Schließen')+'</button>',{tall:true});
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)b.querySelectorAll('.nw-l button').forEach((e,i)=>e.animate([{opacity:0,transform:'translateX(40px)'},{opacity:1,transform:'none'}],{duration:420,delay:120+i*70,easing:'cubic-bezier(.2,1.2,.35,1)',fill:'backwards'}));
 b.querySelector('.nw-l').addEventListener('click',e=>{const q=e.target.closest('[data-i]');if(!q||q.disabled)return;closeSheet();NEWS[q.dataset.i][4]();});}

/* ---------- report a problem: the message is sent by the person, never by the app ---------- */
const ERR=[];window.addEventListener('error',e=>{if(e.message&&ERR.length<5)ERR.push(String(e.message).slice(0,120)+' ('+String(e.filename||'').split('/').pop().split('?')[0]+':'+(e.lineno||0)+')');});window.addEventListener('unhandledrejection',e=>{if(ERR.length<5)ERR.push(String(e.reason?.message||e.reason).slice(0,120));});
const phone=()=>{const u=navigator.userAgent,i=u.match(/iPhone OS ([\d_]+)/)||u.match(/CPU OS ([\d_]+)/),a=u.match(/Android ([\d.]+)/);return i?'iPhone/iPad, iOS '+i[1].replace(/_/g,'.'):a?'Android '+a[1]:'Computer';};
const info=()=>['MFit '+V,phone(),matchMedia('(display-mode: standalone)').matches||navigator.standalone?'App':'Browser',innerWidth+' × '+innerHeight,window.mfitLang?.()||'de',...(ERR.length?['Fehler: '+ERR.join(' | ')]:[])].join('\n');
function report(){
 const b=sheet('Problem melden','<p>Schreib kurz, was nicht geht. MFit macht daraus eine Nachricht. Schick sie an die Person, von der du die App hast.</p><label for="rpT">Was ist passiert?</label><textarea id="rpT" rows="5" maxlength="1000" placeholder="z. B. Beim Tippen auf Start passiert nichts."></textarea><details class="rp-d"><summary>Das wird mitgeschickt</summary><pre translate="no"></pre><p class="m2-fine">Keine Einträge, kein Name, keine E-Mail.</p></details><button type="button" class="m2-block" data-ok>Nachricht verschicken</button><p class="m2-fine">Ein Bildschirmfoto dazu hilft sehr.</p>',{tall:true});b.querySelector('pre').textContent=info();
 b.querySelector('[data-ok]').onclick=async()=>{const v=b.querySelector('#rpT').value.trim();if(v.length<5)return toast('Schreib bitte kurz, was passiert ist.');const t='MFit: '+v+'\n\n'+info();try{if(navigator.share){await navigator.share({text:t});closeSheet();return;}throw Error();}catch(e){if(e.name==='AbortError')return;try{await navigator.clipboard.writeText(t);toast('Kopiert. Füge es in deinen Chat ein.');}catch(_){toast('Kopieren geht hier nicht. Mach bitte ein Bildschirmfoto.');}}};
}

/* ---------- emergency card ---------- */
const ICE=['name','contact','phone','allergy','meds','note'],iceGet=()=>{const v=obj('mfit_ice_v263');return Object.fromEntries(ICE.map(k=>[k,String(v[k]||'').slice(0,200)]));},tel=s=>String(s).replace(/[^\d+]/g,'');
function ice(edit){
 const v=iceGet(),has=ICE.some(k=>v[k]);if(edit||!has)return iceEdit(v);
 const row=(t,x)=>x?'<div><small>'+t+'</small><b translate="no">'+esc(x)+'</b></div>':'';
 const b=sheet('Notfall-Karte',calls()+(tel(v.phone).length>4?'<a class="ic-c me" href="tel:'+tel(v.phone)+'"><i aria-hidden="true">📞</i><span><b translate="no">'+esc(v.contact||v.phone)+'</b><small>Notfallkontakt anrufen</small></span></a>':'')+'<div class="ic-r">'+row('Name',v.name)+row('Allergien',v.allergy)+row('Medikamente',v.meds)+row('Krankheiten und Hinweise',v.note)+'</div><button type="button" class="secondary m2-block" data-e>Bearbeiten</button>'+TIP,{tall:true});b.querySelector('[data-e]').onclick=()=>ice(true);
}
const calls=()=>'<div class="ic-g"><a class="ic-c" href="tel:112"><b>112</b><small>Notruf in ganz Europa</small></a><a class="ic-c" href="tel:144"><b>144</b><small>Rettung in Österreich</small></a></div>';
const TIP='<p class="m2-fine">Ruf im Zweifel immer an. Diese Karte sieht man nur, wenn dein Handy offen ist. Trag alles auch im <b>Notfallpass</b> deines iPhones ein (App „Health“). Den können Helfer auch auf dem gesperrten Handy öffnen.</p>';
function iceEdit(v){
 const f=(k,t,p,x='')=>'<label for="ic_'+k+'">'+t+'</label><input id="ic_'+k+'" maxlength="200" value="'+esc(v[k])+'" placeholder="'+p+'" autocomplete="off"'+x+'>';
 const b=sheet('Notfall-Karte',calls()+'<p>Füll nur aus, was wichtig ist. Es bleibt auf deinem Handy.</p>'+f('name','Dein Name','')+f('contact','Wen soll man anrufen?','z. B. Mama')+f('phone','Telefonnummer','+43 …',' type="tel" inputmode="tel"')+f('allergy','Allergien','z. B. Nüsse, Bienenstich')+f('meds','Medikamente','z. B. Asthmaspray')+f('note','Krankheiten und Hinweise','z. B. Asthma')+'<button type="button" class="m2-block" data-ok>Speichern</button>'+TIP,{tall:true});
 b.querySelector('[data-ok]').onclick=()=>{const o={};ICE.forEach(k=>{const x=b.querySelector('#ic_'+k).value.trim();if(x)o[k]=x;});if(o.phone&&tel(o.phone).length<5)return toast('Die Telefonnummer stimmt noch nicht.');if(!Object.keys(o).length){localStorage.removeItem('mfit_ice_v263');closeSheet();return;}if(write('mfit_ice_v263',o)){toast('Notfall-Karte gespeichert');ice();}};
}

/* ---------- lighter week: after hard weeks without a break, or when the check-ins say so ---------- */
const lt=()=>obj('mfit_light_v263'),lightOn=()=>lt().w===weekStart(todayKey());
const sets=w=>workoutLogs.filter(x=>x.date>=w&&x.date<=shift(w,6)).reduce((s,x)=>s+(+x.sets||0),0),days=w=>new Set(workoutLogs.filter(x=>x.date>=w&&x.date<=shift(w,6)).map(x=>x.date)).size;
function need(){
 const w=weekStart(todayKey()),s=lt();if(s.w===w||s.no&&between(s.no,w)<21||s.w&&between(s.w,w)<35)return '';
 const last=[1,2,3,4,5].map(i=>shift(w,-7*i)),v=last.map(sets),avg=v.reduce((a,x)=>a+x,0)/5;if(v.every(x=>x>0)&&last.every(x=>days(x)>=Math.min(3,weekGoal()))&&avg>=12&&v.every(x=>x>=avg*.7))return 'Du hast 5 Wochen am Stück voll trainiert. In einer ruhigeren Woche holt dein Körper auf.';
 const r=recoveryLogs.filter(x=>x.date>=shift(todayKey(),-6)).map(x=>U.readiness(x.date)?.score).filter(Number.isFinite);if(r.length>=3&&r.reduce((a,x)=>a+x,0)/r.length<50&&days(shift(w,-7))>=2)return 'Deine Check-ins sind seit Tagen niedrig. Mach es dir diese Woche etwas leichter.';return '';
}
function lightCard(){
 if(lightOn())return '<section class="m2-block-card lw-card on"><i aria-hidden="true">🌿</i><span><b>Leichte Woche</b><small>Weniger Sätze, gleiche Übungen. Am Montag geht es normal weiter.</small></span><button type="button" class="m2-link" data-bs="lightoff">Beenden</button></section>';
 const n=need();return n?'<section class="m2-block-card lw-card"><i aria-hidden="true">🌿</i><span><b>Zeit für eine leichte Woche?</b><small>'+n+'</small></span><div><button type="button" data-bs="light">Ja, gern</button><button type="button" class="secondary" data-bs="lightno">Nicht jetzt</button></div></section>':'';
}
const lighten=ex=>lightOn()||window.mfitKeep?.backOn()?ex.map(e=>({...e,sets:Math.max(1,Math.ceil((Number(e.sets)||3)*.6))})):ex;

/* ---------- cycle diary: own notes, no forecast for contraception ---------- */
const SIGN=['Leicht','Mittel','Stark','Krämpfe','Müde','Kopfweh','Gereizt','Viel Energie'],DAY=/^\d{4}-\d{2}-\d{2}$/;
const cyc=()=>{const v=obj('mfit_cycle_v263');return {on:!!v.on,s:(Array.isArray(v.s)?v.s:[]).filter(x=>DAY.test(x)&&x<=todayKey()).sort(),n:v.n&&typeof v.n==='object'&&!Array.isArray(v.n)?v.n:{}}};
const len=s=>{const d=s.slice(-7).slice(1).map((x,i)=>between(s.slice(-7)[i],x)).filter(x=>x>=15&&x<=60);return d.length?{a:Math.round(d.reduce((p,x)=>p+x,0)/d.length),lo:Math.min(...d),hi:Math.max(...d),n:d.length}:null;};
function cycleCard(){const c=cyc();if(!c.on||!c.s.length)return '';const d=between(c.s.at(-1),todayKey())+1;return d>90?'':'<button type="button" class="m2-block-card cy-row" data-bs="cycle"><i aria-hidden="true">🌙</i><span><b>Tag '+d+'</b><small>Zyklus-Tagebuch</small></span>'+ico('right')+'</button>';}
function cycle(){
 const c=cyc(),t=todayKey();
 if(!c.on){const b=sheet('Zyklus-Tagebuch','<div class="sc-hero" aria-hidden="true">🌙</div><p>Halte fest, wann deine Periode beginnt und wie du dich fühlst. So siehst du mit der Zeit dein eigenes Muster.</p><ul class="ci-l"><li class="y"><b>Bleibt auf deinem Handy</b><span>Freunde und Trainer-Bericht sehen davon nichts.</span></li><li class="n"><b>Nicht zur Verhütung geeignet</b><span>Auch nicht, um schwanger zu werden. Dafür ist es viel zu ungenau.</span></li></ul><button type="button" class="m2-block" data-ok>Einschalten</button>',{tall:true});b.querySelector('[data-ok]').onclick=()=>{if(write('mfit_cycle_v263',{...c,on:true}))cycle();};return;}
 const last=c.s.at(-1),l=len(c.s),d=last?between(last,t)+1:0,today=Array.isArray(c.n[t])?c.n[t]:[],gap=d>90;
 const b=sheet('Zyklus-Tagebuch',(last&&!gap?'<div class="cy-h"><strong>'+d+'</strong><span>Tag '+d+' deines Zyklus<small>Seit '+day(last)+'</small></span></div>':'<p class="m2-empty">Trag ein, wann deine letzte Periode begonnen hat.</p>')
 +(gap?'<div class="su-w"><b>Seit über 3 Monaten kein Eintrag</b><p>Bleibt deine Periode so lange aus, lass das bitte ärztlich anschauen. Viel Training und zu wenig Essen können ein Grund sein.</p></div>':'')
 +(l?'<p>'+(l.n<3?'Bisher waren es etwa '+l.a+' Tage. Nach ein paar Monaten wird das genauer.':'Dein Zyklus dauert meist '+l.lo+' bis '+l.hi+' Tage. Die nächste Periode kommt ungefähr zwischen '+day(shift(last,l.lo))+' und '+day(shift(last,l.hi))+'.')+'</p>':'')
 +'<button type="button" class="m2-block" data-s="'+t+'">Periode hat heute begonnen</button><label for="cyD">Oder an einem anderen Tag</label><div class="cy-d"><input id="cyD" type="date" max="'+t+'"><button type="button" class="secondary" data-add>Eintragen</button></div><h3>Wie ist es heute?</h3><div class="f-chips">'+SIGN.map(x=>'<button type="button" data-n="'+x+'" aria-pressed="'+today.includes(x)+'">'+x+'</button>').join('')+'</div>'
 +(c.s.length?'<h3>Einträge</h3><div class="cy-l">'+c.s.slice(-8).reverse().map(x=>'<div><span>'+parse(x).toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'})+'</span><button type="button" class="m2-icon ghost" data-del="'+x+'" aria-label="Eintrag löschen">'+ico('trash')+'</button></div>').join('')+'</div>':'')
 +'<p class="m2-fine">Trainieren darfst du in jeder Phase, so wie es sich gut anfühlt. Bei sehr starken Schmerzen oder sehr starker Blutung lass dich bitte ärztlich beraten. Dieses Tagebuch ist nicht zur Verhütung geeignet.</p><button type="button" class="m2-link" data-off>Ausschalten und alles löschen</button>',{tall:true});
 const add=x=>{if(!DAY.test(x)||x>t)return toast('Bitte ein Datum bis heute wählen.');if(c.s.some(y=>Math.abs(between(y,x))<10))return toast('In dieser Zeit gibt es schon einen Eintrag.');if(write('mfit_cycle_v263',{on:true,s:[...c.s,x].sort(),n:c.n})){U.refresh();cycle();}};
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const D=q.dataset;if(D.s)add(D.s);else if('add' in D)add($('cyD').value);else if(D.n){const s=today.includes(D.n)?today.filter(x=>x!==D.n):[...today,D.n],n={...c.n};s.length?n[t]=s:delete n[t];if(write('mfit_cycle_v263',{...c,n}))cycle();}else if(D.del){if(write('mfit_cycle_v263',{...c,s:c.s.filter(x=>x!==D.del)})){U.refresh();cycle();toast('Eintrag gelöscht',{label:'Rückgängig',run:()=>{write('mfit_cycle_v263',c);U.refresh();if($('m2Sheet'))cycle();}});}}else if('off' in D){if(!confirm('Alle Einträge im Zyklus-Tagebuch löschen?'))return;localStorage.removeItem('mfit_cycle_v263');closeSheet();U.refresh();}});
}

/* ---------- entries in the settings and in the search ---------- */
function simpleSheet(){const b=sheet('Einfache Startseite','<p>Die Startseite zeigt dann nur deinen Tag, Essen, Training und Wasser. Alles andere bleibt da, du tippst einfach auf „Mehr anzeigen“.</p><label class="ci-c"><input type="checkbox" id="bsS"'+(simple()?' checked':'')+'><span>Einfache Startseite</span></label>');b.querySelector('#bsS').onchange=e=>{setSimple(e.target.checked);toast(e.target.checked?'Einfache Startseite an':'Du siehst wieder alles');};}
const RUN={wide(){wide=!wide;U.refresh();},light(){const w=weekStart(todayKey());write('mfit_light_v263',{...lt(),w});U.refresh();toast('Gute Idee. MFit kürzt deine Sätze diese Woche.');},lightoff(){const s=lt();delete s.w;write('mfit_light_v263',{...s,no:weekStart(todayKey())});U.refresh();},lightno(){write('mfit_light_v263',{...lt(),no:weekStart(todayKey())});U.refresh();},cycle,ice:()=>ice(),news:()=>news(),report,simple:simpleSheet,start:()=>window.mfitWelcome.start(true),tour:()=>window.mfitWelcome.tour()};
const LIST=[['news','🎉','Was ist neu'],['simple','🧘','Einfache Startseite'],['ice','🚑','Notfall-Karte'],['cycle','🌙','Zyklus-Tagebuch'],['tour','🧭','Kurze Tour durch die App'],['start','🎬','Ersten Start noch einmal ansehen'],['report','💬','Problem melden']];
document.addEventListener('click',e=>{const b=e.target.closest('[data-bs]');if(b)RUN[b.dataset.bs]?.();});
const root=$('settings');if(root&&!$('mfitHandy')){const d=document.createElement('section');d.id='mfitHandy';d.className='m2-block-card bs-list';d.innerHTML='<h2>Hilfe und Praktisches</h2>'+LIST.map(x=>'<button type="button" data-bs="'+x[0]+'"><i aria-hidden="true">'+x[1]+'</i><b>'+x[2]+'</b>'+ico('right')+'</button>').join('');root.prepend(d);}
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Was ist neu','update version neuigkeiten',()=>news(),'Hilfe'],['Problem melden','fehler bug kaputt geht nicht feedback',report,'Hilfe'],['Kurze Tour durch die App','hilfe anleitung erklärung wo ist',RUN.tour,'Hilfe'],['Einfache Startseite','weniger übersichtlich aufräumen modus',simpleSheet,'Einstellungen'],['Notfall-Karte','unfall allergie rettung 144 112 arzt kontakt',()=>ice(),'Hilfe'],['Zyklus-Tagebuch','periode regel tage menstruation',cycle,'Körper']);
window.mfitBasics={short,more,simple,setSimple,news,report,ice,lightCard,lightOn,lighten,cycleCard,cycle,info,need};
/* after an update: once, and only when nothing else is open */
/* an update loads the page twice, so the note stays until it was really shown */
const old=Number(localStorage.getItem('mfit_news_from_v263'))||0;let used=false;if(old){document.addEventListener('pointerdown',()=>{used=true;},{once:true,capture:true});setTimeout(()=>{if($('m2Sheet')||document.querySelector('.m2-session.on,#mfitWelcome,#mfitTour'))return;localStorage.removeItem('mfit_news_from_v263');/* never jump in front of somebody who is already tapping */if(used)toast('MFit ist jetzt auf Version '+V,{label:'Was ist neu',run:()=>news(old)});else news(old);},2300);}
U.refresh();
})();
