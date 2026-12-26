/* MFit v267: order and choice of the start page, quick access to friends, power saver, sleep.
   New keys: mfit_home_v267 {o:[order],h:[hidden]}, mfit_saver_v267 "1", mfit_sleep_v267 {day:1 bad|2 ok|3 good} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,esc,todayKey}=U,shift=mfitAddDays,root=document.documentElement;
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},obj=k=>{const v=read(k,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
/* ---------- order ---------- */
const P={main:['🏋️','Training und Kalorien'],prog:['🗓️','Mein Programm'],coach:['💬','Coach'],sleep:['🌙','Schlaf'],friends:['👥','Freunde'],pet:['🐾','Begleiter'],boss:['👾','Boss der Woche'],meals:['🍽️','Mahlzeiten'],habits:['✅','Gewohnheiten'],supps:['💊','Supplements'],week:['📊','Diese Woche'],mission:['🎯','Wochen-Mission'],ny:['🎆','Neujahrs-Challenge'],fun:['🎁','Überraschung des Tages']},ALL=Object.keys(P);
const cfg=()=>{const c=obj('mfit_home_v267'),o=(Array.isArray(c.o)?c.o:[]).filter((x,i,l)=>P[x]&&l.indexOf(x)===i);/* new cards appear at their usual place */ALL.forEach((x,i)=>{if(!o.includes(x)){const b=ALL.slice(0,i).reverse().find(y=>o.includes(y));o.splice(b?o.indexOf(b)+1:0,0,x);}});return {o,h:(Array.isArray(c.h)?c.h:[]).filter(x=>P[x]&&x!=='main')};};
const put=c=>write('mfit_home_v267',c);
/* friends, companion and boss side by side; the rest of the day waits behind one button until somebody sorts the page */
const TRI=['friends','pet','boss'],LATE=['week','mission','ny','fun'];let more=false;
function build(m,all){
 const c=cfg(),own=!!localStorage.getItem('mfit_home_v267'),l=c.o.filter(x=>(all||!c.h.includes(x))&&m[x]),late=x=>!own&&LATE.includes(x),out=a=>{let h='';for(let i=0;i<a.length;i++){const g=[];while(TRI.includes(a[i])){g.push(a[i]);i++;}if(g.length>1)h+='<div class="td-tri">'+g.map(x=>m[x]).join('')+'</div>';else if(g.length)h+=m[g[0]];if(i<a.length)h+=m[a[i]];}return h;};
 const a=out(l.filter(x=>!late(x))),b=l.filter(late);if(!b.length||window.mfitTidy?.always()||window.mfitBasics?.simple())return a+out(b);return a+'<button type="button" class="td-b" data-home="more" aria-expanded="'+more+'"><span>'+(more?'Weniger zeigen':'Mehr für heute')+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg></button>'+(more?out(b):'');
}
function arrange(){
 const c=cfg(),b=sheet('Startseite anpassen','<p>Zieh die Karten am Griff in deine Reihenfolge. Ohne Haken sind sie ausgeblendet.</p><div class="ho-l"></div><button type="button" class="m2-block" data-ok>Fertig</button><button type="button" class="m2-link" data-reset>Wieder wie am Anfang</button>',{tall:true}),l=b.querySelector('.ho-l');
 const show=()=>{l.innerHTML=c.o.map(x=>'<div class="ho-r'+(c.h.includes(x)?' off':'')+'" data-x="'+x+'"><button type="button" class="ho-g" data-g aria-label="'+P[x][1]+' verschieben. Pfeiltasten benutzen."><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></button><i aria-hidden="true">'+mfitSym(P[x][0])+'</i><b>'+P[x][1]+'</b>'+(x==='main'?'<small>Immer da</small>':'<input type="checkbox" data-c="'+x+'"'+(c.h.includes(x)?'':' checked')+' aria-label="'+P[x][1]+' zeigen">')+'</div>').join('');};show();
 const save=()=>{put(c);U.refresh();},order=()=>{c.o=[...l.children].map(e=>e.dataset.x);};
 l.addEventListener('change',e=>{const x=e.target.dataset.c;if(!x)return;c.h=e.target.checked?c.h.filter(y=>y!==x):[...c.h,x];e.target.closest('.ho-r').classList.toggle('off',!e.target.checked);save();});
 l.addEventListener('keydown',e=>{const g=e.target.closest('[data-g]');if(!g||!/Arrow(Up|Down)/.test(e.key))return;e.preventDefault();const r=g.closest('.ho-r'),n=e.key==='ArrowUp'?r.previousElementSibling:r.nextElementSibling;if(!n)return;e.key==='ArrowUp'?n.before(r):n.after(r);order();save();g.focus();});
 let d=null;l.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-g]');if(!g)return;e.preventDefault();d={r:g.closest('.ho-r'),y:e.clientY,g};g.setPointerCapture(e.pointerId);d.r.classList.add('drag');navigator.vibrate?.(12);});
 l.addEventListener('pointermove',e=>{if(!d)return;const p=d.r.previousElementSibling,n=d.r.nextElementSibling,dy=e.clientY-d.y,h=d.r.offsetHeight+6;if(dy<-h/2&&p){p.before(d.r);d.y-=h;}else if(dy>h/2&&n){n.after(d.r);d.y+=h;}d.r.style.transform='translateY('+(e.clientY-d.y)+'px)';const box=b.querySelector('.m2-sheet-body')||b,q=box.getBoundingClientRect();if(e.clientY<q.top+50)box.scrollTop-=8;else if(e.clientY>q.bottom-50)box.scrollTop+=8;});
 const end=()=>{if(!d)return;d.r.classList.remove('drag');d.r.style.transform='';d=null;order();save();};['pointerup','pointercancel'].forEach(k=>l.addEventListener(k,end));
 b.querySelector('[data-ok]').onclick=closeSheet;b.querySelector('[data-reset]').onclick=()=>{localStorage.removeItem('mfit_home_v267');Object.assign(c,cfg());show();U.refresh();toast('Wieder wie am Anfang');};
}
const link='<button type="button" class="secondary m2-block ho-b" data-home="arrange">Startseite anpassen</button>';

/* ---------- friends are always one tap away ---------- */
const PEOPLE='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0"/><path d="M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.200a6.500 6.500 0 0 1 3.500 5.800"/></svg>';
const button=()=>{const n=window.mfitDuel?.news()||0;return '<button type="button" class="m2-icon ho-f" data-home="friends" aria-label="Freunde'+(n?', Neues':'')+'">'+PEOPLE+(n?'<i>'+n+'</i>':'')+'</button>';};

/* ---------- power saver ---------- */
const saver=()=>localStorage.getItem('mfit_saver_v267')==='1';
function applySaver(){const on=saver();root.classList.toggle('mfit-saver',on);const calm=on||localStorage.getItem('mfit_reduced_motion')==='true';root.classList.toggle('mfit-reduced-motion',calm);document.body.classList.toggle('mfit-reduced-motion',calm);const c=document.getElementById('mfitSaver');if(c)c.checked=on;window.mfitWinter?.apply?.();}
function setSaver(v){try{v?localStorage.setItem('mfit_saver_v267','1'):localStorage.removeItem('mfit_saver_v267');}catch(e){}applySaver();U.refresh();toast(v?'Akku-Sparmodus ist an':'Akku-Sparmodus ist aus');}
const pref=document.getElementById('mfitReducedMotion')?.closest('label');
if(pref&&!document.getElementById('mfitSaver')){pref.insertAdjacentHTML('beforebegin','<label class="reminder-toggle"><input id="mfitSaver" type="checkbox"> <span><b>Akku-Sparmodus</b><small>Kein Schnee, keine Bewegungen und weniger Schatten. Das hilft auch älteren Handys.</small></span></label>');document.getElementById('mfitSaver').addEventListener('change',e=>setSaver(e.target.checked));}
const sp=window.saveMfitAppPreferences;if(typeof sp==='function')window.saveMfitAppPreferences=function(){const r=sp.apply(this,arguments);applySaver();return r;};if(saver()||localStorage.getItem('mfit_reduced_motion')==='true')applySaver();

/* ---------- sleep: one tap in the morning ---------- */
const Z={3:['😀','Gut'],2:['🙂','Geht so'],1:['😴','Schlecht']};
const log=()=>{const v=obj('mfit_sleep_v267'),o={};Object.keys(v).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&Z[v[k]]).forEach(k=>o[k]=v[k]);return o;};
function sleepCard(){
 const l=log(),t=todayKey(),v=l[t],h=new Date().getHours(),on=window.mfitNotify?.on().some(x=>x[0]==='sleep');if(!v&&(h<4||h>=13)||!Object.keys(l).length&&!on)return '';
 const w=Array.from({length:7},(_,i)=>shift(t,i-6)),good=w.filter(k=>l[k]===3).length;
 return '<section class="m2-block-card sl-c"><div class="m2-rowhead"><h2>'+(v?'Dein Schlaf':'Wie hast du geschlafen?')+'</h2></div>'+(v?'<div class="sl-w">'+w.map(k=>'<span><i aria-hidden="true">'+(l[k]?Z[l[k]][0]:'·')+'</i><small>'+mfitParseDate(k).toLocaleDateString('de-AT',{weekday:'short'}).replace('.','')+'</small></span>').join('')+'</div><p>'+(v===1?'Mach es dir heute etwas leichter. Heute Abend früher ins Bett hilft am meisten.':good>=5?'Das läuft richtig gut!':'Eine feste Zeit zum Schlafengehen macht es leichter.')+'</p>':'<div class="sl-b">'+[3,2,1].map(x=>'<button type="button" class="secondary" data-sleep="'+x+'"><i aria-hidden="true">'+Z[x][0]+'</i>'+Z[x][1]+'</button>').join('')+'</div>')+'</section>';
}
function sleepSheet(){const l=log(),r=window.mfitNotify?.get().find(x=>x[0]==='sleep'),t=r?.[1]||'22:00',b=sheet('Schlaf-Ziel','<p>MFit erinnert dich abends ans Schlafengehen und fragt morgens, wie du geschlafen hast.</p><label for="slT">Erinnerung am Abend</label><input id="slT" type="time" value="'+t+'"><button type="button" class="m2-block" data-ok>Speichern</button>'+(r?.[2]?'<button type="button" class="m2-link" data-off>Schlaf-Erinnerung ausschalten</button>':'')+'<p class="m2-fine">Jugendliche brauchen meist 8 bis 10 Stunden Schlaf, Erwachsene 7 bis 9.</p>');
 const set=(v,on)=>{const x=window.mfitNotify.get().filter(y=>y[0]!=='sleep');if(x.length>=12)x.pop();x.push(['sleep',v,on]);window.mfitNotify.save(x);if(on&&!log()[todayKey()]&&!Object.keys(l).length)write('mfit_sleep_v267',{});};
 b.querySelector('[data-ok]').onclick=()=>{const v=b.querySelector('#slT').value;if(!/^\d\d:\d\d$/.test(v))return toast('Bitte eine Uhrzeit wählen.');set(v,true);closeSheet();U.refresh();window.mfitNotify.active()?toast('Schlaf-Erinnerung um '+v):toast('Gespeichert. Schalte noch die Benachrichtigungen ein.',{label:'Öffnen',run:window.mfitNotify.show});};b.querySelector('[data-off]')?.addEventListener('click',()=>{set(t,false);closeSheet();U.refresh();toast('Schlaf-Erinnerung ist aus');});}
document.addEventListener('click',e=>{const b=e.target.closest('[data-home],[data-sleep]');if(!b)return;const d=b.dataset;if(d.sleep){const l=log();l[todayKey()]=+d.sleep;Object.keys(l).sort().slice(0,-400).forEach(k=>delete l[k]);write('mfit_sleep_v267',l);window.mfitMotion?.burst(b,null,10);U.refresh();}else if(d.home==='more'){more=!more;U.refresh();}else if(d.home==='arrange')arrange();else if(d.home==='friends')window.mfit194Navigate('progress','friends');else if(d.home==='sleep')sleepSheet();});
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Startseite anpassen','ordnen reihenfolge ausblenden karten aufräumen',arrange,'Einstellungen'],['Akku-Sparmodus','strom batterie langsam ruckelt schnee aus',()=>setSaver(!saver()),'Einstellungen'],['Schlaf-Ziel','schlafen bett abend erinnerung müde',sleepSheet,'Erholung']);
/* ---------- settings: every card lives behind one of the four entries, nothing twice ---------- */
function tidy(){
 [['personal','appAppearance'],['privacy','privacyCenter']].forEach(([g,id])=>{const pg=document.getElementById('mfitSettingsPage-'+g),el=document.getElementById(id)?.closest('.mfit193-merged-card');if(!pg||!el||pg.contains(el))return;const h=pg.querySelector('.mfit-settings-page-heading');h?h.after(el):pg.appendChild(el);const t=el.querySelector('.mfit193-merged-toggle');if(t?.getAttribute('aria-expanded')==='false')t.click();});
 const pg=document.getElementById('mfitSettingsPage-personal'),a=document.getElementById('mfit191Accessibility');if(pg&&a&&!pg.contains(a))pg.appendChild(a);
}
/* shortcuts from the search and from hints open the right entry first */
window.mfitReveal=e=>{tidy();const pg=e?.closest?.('.mfit-settings-page.hidden');if(pg)document.querySelectorAll('.mfit-settings-category')[[...document.querySelectorAll('.mfit-settings-page')].indexOf(pg)]?.click();};
setTimeout(tidy,3000);document.addEventListener('click',e=>{if(e.target.closest('.header-settings,.mfit194-subnav button,.mfit-settings-category'))setTimeout(tidy,30);});
window.mfitHome={build,arrange,link,button,saver,setSaver,sleepCard,sleepSheet,cfg};U.refresh();
})();
