/* MFit v286: account page in plain words. One place for the saved copy, both passwords and signing out; a clear way back when
   the password is forgotten; the profile form is shorter. The work itself is still done in mfit-cloud.js and app-core.js.
   New key: mfit_cloud_consent_v286 "day" (agreed to save health data in the account, can be taken back) */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num}=U,$=id=>document.getElementById(id),CK='mfit_cloud_consent_v286',ok=()=>/^\d{4}-/.test(localStorage.getItem(CK)||'');
const day=t=>new Date(t).toLocaleDateString('de-AT',{day:'numeric',month:'long'}),clock=t=>new Date(t).toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
const row=(k,icon,t,s,v,cls='')=>'<button type="button" class="ac-r '+cls+'" data-ac="'+k+'"><i aria-hidden="true">'+icon+'</i><span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span>'+(v?'<em>'+v+'</em>':'')+ico('right')+'</button>';
let box=null,html='';
function paint(){
 const inside=$('mfitCloudSignedIn'),i=window.mfitCloudInfo?.();if(!inside||!i)return;const card=$('mfitCloudAccount');card.classList.toggle('in',!!i.user);
 const c=$('mfitHealthConsent').closest('.mfit-health-consent');if(i.user){c.hidden=true;c.classList.add('ac-off');}else c.classList.remove('ac-off');
 waiting(i.user);if(!i.user)return;if(!box){box=document.createElement('div');box.id='acBox';inside.prepend(box);}
 const l=i.last,h='<div class="ac-me"><i aria-hidden="true" translate="no">'+esc((i.user.email||'M')[0].toUpperCase())+'</i><span><b translate="no">'+esc(i.user.email||'MFit')+'</b><small>'+(i.other?'Auf diesem Handy sind Daten eines anderen Kontos':'Angemeldet')+'</small></span></div>'
 +'<section class="ac-s'+(l?' ok':'')+'"><i aria-hidden="true">'+(l?ico('check'):'☁️')+'</i><span><b>'+(l?'Deine Einträge sind gesichert':'Noch nicht gesichert')+'</b><small>'+(l?'Zuletzt am '+day(l.t)+' um '+clock(l.t):'Sichere sie einmal, dann gehen sie nie verloren.')+'</small></span></section><button type="button" class="m2-block" data-ac="save">Jetzt sichern</button><div id="acAuto"></div>'
 +'<h3>Passwörter</h3><div class="ac-l">'+row('pw','🔑','Passwort zum Anmelden','','••••••••')+row('box','🔐','Passwort der Sicherung',i.locked?'Öffnet deine Einträge auf einem neuen Handy':'Legst du beim ersten Sichern fest',i.locked?'••••••••':'')+'</div><button type="button" class="m2-link" data-ac="why">Warum sehe ich meine Passwörter nicht?</button>'
 +'<h3>Mehr</h3><div class="ac-l">'+row('load','📥','Alten Stand laden','Aus deiner Sicherung')+row('others','📱','Andere Geräte abmelden','Handy verloren? Melde es ab')+(ok()?row('consent','📄','Einwilligung','Speichern im Konto erlaubt'):'')+row('out','👋','Abmelden','Deine Einträge bleiben hier')+row('del','🗑️','Konto löschen','',''  ,'red')+'</div>';
 if(h!==html){const a=$('mfitAutoRow');if(a)inside.append(a);html=h;box.innerHTML=h;}const a=$('mfitAutoRow');if(a&&a.parentElement.id!=='acAuto')$('acAuto').append(a);
}
/* ---------- windows ---------- */
const eye=b=>b.querySelectorAll('[data-eye]').forEach(x=>x.onclick=()=>{const i=[...b.querySelectorAll('.ac-p')],s=i[0].type==='password';i.forEach(y=>y.type=s?'text':'password');x.textContent=s?'Verbergen':'Anzeigen';});
const msg=(b,t)=>{const m=b.querySelector('.ac-m');m.textContent=t;m.hidden=!t;};
async function busy(btn,f){const t=btn.textContent;btn.disabled=true;btn.textContent='Einen Moment …';try{return await f();}finally{if(btn.isConnected){btn.disabled=false;btn.textContent=t;}}}
function change(){
 const mail=window.mfitCloudInfo().user.email,b=sheet('Passwort ändern','<form novalidate><input class="va-u" type="email" name="username" autocomplete="username" value="'+esc(mail)+'" readonly tabindex="-1" aria-hidden="true"><label for="acO">Dein jetziges Passwort</label><input class="ac-p" id="acO" type="password" autocomplete="current-password"><label for="acN">Neues Passwort</label><input class="ac-p" id="acN" type="password" autocomplete="new-password" placeholder="Mindestens 8 Zeichen"><button type="button" class="m2-link" data-eye>Anzeigen</button><p class="ac-m" role="alert" hidden></p><button type="submit" class="m2-block">Passwort ändern</button></form><button type="button" class="m2-link" data-lost>Passwort vergessen?</button><p class="m2-fine">Das gilt nur fürs Anmelden. Das Passwort der Sicherung bleibt gleich.</p>',{tall:true});eye(b);
 b.querySelector('form').onsubmit=e=>{e.preventDefault();const o=$('acO').value,n=$('acN').value;if(!o)return msg(b,'Gib zuerst dein jetziges Passwort ein.');if(n.length<8)return msg(b,'Das neue Passwort braucht mindestens 8 Zeichen.');if(n===o)return msg(b,'Das neue Passwort ist gleich wie das alte.');msg(b,'');busy(b.querySelector('[type=submit]'),async()=>{try{await window.mfitCloudChange(o,n);closeSheet();toast('Dein Passwort ist geändert');}catch(x){msg(b,x.message);}});};
 b.querySelector('[data-lost]').onclick=()=>lost(mail);
}
function lost(mail=''){
 const b=sheet('Passwort vergessen','<p>Kein Problem. Du bekommst eine E-Mail mit einem Link. Dort legst du ein neues Passwort fest.</p><form novalidate><label for="acE">E-Mail-Adresse</label><input id="acE" type="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="name@example.com" value="'+esc(mail)+'"><p class="ac-m" role="alert" hidden></p><button type="submit" class="m2-block">Link schicken</button></form>',{tall:true});
 b.querySelector('form').onsubmit=e=>{e.preventDefault();const m=$('acE').value.trim();if(!/^\S+@\S+\.\S{2,}$/.test(m))return msg(b,'Prüfe die E-Mail-Adresse.');msg(b,'');busy(b.querySelector('[type=submit]'),async()=>{try{await window.mfitCloudLost(m);sent(m);}catch(x){msg(b,x.message);}});};
}
function sent(m){sheet('Schau in dein Postfach','<div class="ac-mail" aria-hidden="true">📬</div><p>Gibt es ein Konto für <b translate="no">'+esc(m)+'</b>, ist die E-Mail unterwegs.</p><ol class="im-s"><li><span>Öffne die E-Mail auf diesem Handy und tippe auf den Link.</span></li><li><span>Leg ein neues Passwort fest.</span></li><li><span>Melde dich damit in MFit an.</span></li></ol><p class="m2-fine">Nichts da? Schau im Spam-Ordner nach und warte ein paar Minuten.</p><button type="button" class="m2-block" data-close>Alles klar</button>',{tall:true}).querySelector('[data-close]').onclick=closeSheet;}
/* ---------- v291: the mail to confirm the address, and links that no longer work ---------- */
const WAIT=60,left=m=>{const x=window.mfitCloudMail?.();return x&&x.k==='signup'&&x.m===m?Math.max(0,WAIT-Math.floor((Date.now()-x.t)/1000)):0;};
/* under the sign-in form, as long as a new account waits for its mail */
function waiting(user){const x=window.mfitCloudMail?.(),on=!user&&x?.k==='signup';let b=$('acWait');if(!on)return b?.remove();if(!b){b=document.createElement('button');b.type='button';b.id='acWait';b.className='m2-link';b.textContent='Keine E-Mail zum Bestätigen bekommen?';$('mfitCloudSignedOut').append(b);}b.onclick=()=>confirmMail(window.mfitCloudMail()?.m||'');}
function confirmMail(m){
 const b=sheet('Bestätige deine E-Mail','<div class="ac-mail" aria-hidden="true">📬</div><p class="ac-to" translate="no">'+esc(m)+'</p><p>Öffne die E-Mail von MFit und tippe auf den Link. Danach kannst du dich anmelden.</p><p class="m2-fine">Nichts da? Schau im Spam-Ordner nach und warte ein paar Minuten.</p><p class="ac-m" role="status" hidden></p><button type="button" class="m2-block" data-close>Alles klar</button><button type="button" class="secondary m2-block" data-again>E-Mail nochmal senden</button>',{tall:true}),a=b.querySelector('[data-again]');let run=false;
 const tick=()=>{if(!b.isConnected)return clearInterval(t);if(run)return;const n=left(m);a.disabled=n>0;const x=n?'Nochmal senden in '+n+' s':'E-Mail nochmal senden';if(a._x!==x){a._x=x;a.textContent=x;}},t=setInterval(tick,500);tick();
 a.onclick=async()=>{if(run||left(m))return;run=true;a.disabled=true;a._x=a.textContent='Einen Moment …';const o=b.querySelector('.ac-m');o.classList.remove('ok');msg(b,'');try{await window.mfitCloudResend(m);o.classList.add('ok');msg(b,'Die E-Mail ist unterwegs. Ist dein Konto schon bestätigt, kommt keine. Dann melde dich einfach an.');}catch(x){msg(b,x.message);}finally{run=false;tick();}};
}
function again(m=''){
 const b=sheet('E-Mail nochmal senden','<p>Du bekommst eine neue E-Mail mit einem Link. Damit bestätigst du dein Konto.</p><form novalidate><label for="acE">E-Mail-Adresse</label><input id="acE" type="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="name@example.com" value="'+esc(m)+'"><p class="ac-m" role="alert" hidden></p><button type="submit" class="m2-block">Link schicken</button></form>',{tall:true});
 b.querySelector('form').onsubmit=e=>{e.preventDefault();const v=$('acE').value.trim();if(!/^\S+@\S+\.\S{2,}$/.test(v))return msg(b,'Prüfe die E-Mail-Adresse.');msg(b,'');if(left(v))return confirmMail(v);busy(b.querySelector('[type=submit]'),async()=>{try{await window.mfitCloudResend(v);if(b.isConnected)confirmMail(v);}catch(x){msg(b,x.message);}});};
}
function dead(){
 const x=window.mfitCloudMail?.(),m=x?.m||'',pw=x?.k==='recovery',b=sheet('Der Link geht nicht mehr','<div class="ac-mail" aria-hidden="true">⏳</div><p>Links aus E-Mails gelten nur kurz und nur ein Mal.</p>'+(pw?'<button type="button" class="m2-block" data-pw>Neuen Link holen</button><button type="button" class="secondary m2-block" data-in>Anmelden</button>':'<p>Vielleicht ist dein Konto trotzdem schon bestätigt. Versuch zuerst, dich anzumelden.</p><button type="button" class="m2-block" data-in>Anmelden</button><button type="button" class="secondary m2-block" data-new>Neue E-Mail zum Bestätigen</button><button type="button" class="m2-link" data-pw>Passwort vergessen?</button>'),{tall:true});
 b.querySelector('[data-pw]').onclick=()=>lost(m);const n=b.querySelector('[data-new]');if(n)n.onclick=()=>again(m);
 b.querySelector('[data-in]').onclick=()=>{closeSheet();window.mfitWelcome?.skip?.();window.mfit194Navigate('profile','account');if(m&&!$('mfitCloudEmail').value)$('mfitCloudEmail').value=m;};
}
/* also on a phone where MFit is still new: iPhones open links in Safari, not in the installed app */
if(window.mfitDeadLink){let n=0;const go=()=>{if(document.querySelector('#m2Splash,.mfit-legal-gate:not([hidden]),#m2Sheet,#mfitTour')||!$('mfitWelcome')&&localStorage.getItem('mfit_setup_done')!=='1'&&++n<4)return setTimeout(go,700);if(window.mfitCloudInfo?.()?.user&&window.mfitCloudMail?.()?.k!=='recovery')return toast('Der Link geht nicht mehr. Du bist aber schon angemeldet.');dead();};setTimeout(go,1200);}
const why=()=>sheet('Deine Passwörter','<p>MFit kennt deine Passwörter nicht. Sie werden so umgerechnet, dass niemand sie zurücklesen kann. Auch wir nicht. So kann sie keiner stehlen.</p><h3>So findest du sie trotzdem</h3><p><b>iPhone:</b> <span>Öffne die App „Passwörter“ oder Einstellungen → Passwörter und such nach „momo-12-10.github.io“.</span></p><p><b>Android:</b> <span>Öffne Chrome → Einstellungen → Passwortmanager.</span></p><p class="m2-fine">Das klappt, wenn du beim Anmelden auf „Passwort sichern“ getippt hast.</p>');
function save(){if(ok()){$('mfitHealthConsent').checked=true;return window.mfitCloudUpload();}
 const b=sheet('Einträge sichern','<p>MFit speichert alle deine Einträge in deinem Konto. Dazu gehören auch Gesundheitsdaten wie Gewicht, Essen und Training.</p><p>Alles wird schon auf deinem Handy verschlüsselt. Du kannst die Einwilligung jederzeit widerrufen.</p><button type="button" class="m2-block" data-y>Einwilligen und sichern</button><button type="button" class="secondary m2-block" data-n>Jetzt nicht</button><p class="m2-fine"><a href="./privacy.html" target="_blank" rel="noopener">Datenschutzerklärung</a></p>');
 b.querySelector('[data-n]').onclick=closeSheet;b.querySelector('[data-y]').onclick=()=>{try{localStorage.setItem(CK,U.todayKey())}catch(e){}$('mfitHealthConsent').checked=true;closeSheet();window.mfitCloudUpload();};}
const DO={save,pw:change,why,box:()=>window.mfitCloudInfo().locked?window.mfitCloudRekey():save(),load:()=>window.mfitCloudDownload(),out:()=>window.mfitCloudSignOut(),del:()=>window.mfitCloudDeleteAccount(),
 others:()=>{if(confirm('Alle anderen Handys und Computer abmelden? Auf diesem Handy bleibst du angemeldet.'))window.mfitCloudOthers();},
 consent:()=>{if(!confirm('Einwilligung widerrufen? MFit sichert dann nichts mehr in deinem Konto. Was schon dort liegt, löschst du mit „Konto löschen“.'))return;localStorage.removeItem(CK);$('mfitHealthConsent').checked=false;const a=$('mfitAutoBackup');if(a?.checked)a.click();paint();toast('Einwilligung widerrufen');}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ac]');if(b)DO[b.dataset.ac]?.();});
window.mfitCloudResetPassword=()=>lost(($('mfitCloudEmail')?.value||'').trim());
/* ---------- the form about yourself: shorter, one button ---------- */
function profile(){
 const c=$('profileGoals');if(!c||c.dataset.v286)return;c.dataset.v286='1';const lab=id=>{const e=$(id);let l=e.previousElementSibling;return [l,e];},wrap=(cls,ids)=>{const d=document.createElement('div');d.className=cls;ids.forEach(id=>{const e=$(id),w=e.parentElement,x=document.createElement('div');if(w.children.length===2&&w!==c){d.append(w);return;}x.append(...lab(id));d.append(x);});return d;},h=t=>{const x=document.createElement('h3');x.textContent=t;return x;};
 c.querySelectorAll('label').forEach(l=>{const n=l.nextElementSibling;if(!l.htmlFor&&n?.id)l.htmlFor=n.id;});
 const buttons=[...c.querySelectorAll('button')],calc=buttons.find(b=>/calculateFitness/.test(b.getAttribute('onclick')||'')),sv=buttons.find(b=>/saveFitnessProfile/.test(b.getAttribute('onclick')||'')),man=buttons.find(b=>/saveGoals/.test(b.getAttribute('onclick')||''));if(!calc||!sv||!man)return;
 const top=document.createElement('div');top.id='acGoals';const head=c.querySelector('h2'),a=wrap('ac-g',['age','sex','height','weight']),g=wrap('ac-g one',['fitnessGoal']),e=wrap('ac-g one',['activity']),s=wrap('ac-g',['sportSessions','gymDays','sports','currentSteps']);
 head.textContent='Deine Angaben';head.after(top,h('Über dich'),a,g,h('Dein Alltag'),e,s);calc.hidden=true;sv.classList.remove('secondary');sv.classList.add('m2-block');sv.textContent='Speichern und Ziele berechnen';
 const d=document.createElement('details');d.className='im-d ac-d';d.innerHTML='<summary>Ziele selbst festlegen</summary><div></div>';const mg=wrap('ac-g',['goalKcal','goalProtein','profileDiet']);d.lastChild.append(mg,man);man.insertAdjacentHTML('afterend','<p class="m2-fine">Eigene Ziele bleiben, auch wenn sich dein Gewicht ändert.</p>');c.querySelector('hr')?.remove();[...c.querySelectorAll('h3')].find(x=>x.textContent==='Manuelle Ziele')?.remove();c.append(d);c.querySelectorAll('.grid').forEach(x=>{if(!x.children.length)x.remove();});
 man.textContent='Diese Ziele speichern';sum();
}
function sum(){const t=$('acGoals');if(!t)return;const f=window.mfitFiber?.goal()||30,x='<div class="m2-sum"><span><b>'+num(goals.kcal)+'</b><small>kcal am Tag</small></span><span><b>'+num(goals.protein)+' g</b><small>Protein</small></span><span><b>'+num(f)+' g</b><small>Ballaststoffe</small></span></div>';if(t._h!==x){t._h=x;t.innerHTML=x;}}
profile();const re=window.render;window.render=function(){const r=re.apply(this,arguments);sum();return r;};
/* ---------- settings: every thing once, the technical part behind one line ---------- */
function settings(){
 const set=$('settings');if(!set||set.dataset.v286||!$('privacyCenter')?.closest('.mfit193-merged-content')||!$('mfitAppStatus')?.closest('.mfit-settings-page'))return false;set.dataset.v286='1';
 const fold=(t,l,at)=>{l=l.filter(Boolean);if(!l.length)return;const d=document.createElement('details');d.className='im-d st-d';d.innerHTML='<summary>'+t+'</summary><div></div>';(at||l[0]).before(d);d.lastChild.append(...l);return d;};
 const pc=$('privacyCenter'),li=pc.querySelector('.pv-l');fold('Was geht wohin?',[li,...pc.querySelectorAll('.privacy-footnote')]);[...pc.querySelectorAll('h3')].find(x=>x.textContent==='Was geht wohin?')?.remove();
 const box=pc.parentElement,bk=$('dataBackup'),del=box.querySelector('button.danger'),rest=[...box.children].filter(x=>x!==pc&&x!==bk);if(rest.length){const d=fold('Weitere Datei-Werkzeuge',rest);if(del){const w=document.createElement('div');w.className='st-del';w.append(del);d.after(w);}}
 const as=$('mfitAppStatus'),body=as.querySelector('.mfit-card-collapse-body')||as;fold('Technische Infos',[as.querySelector('.mfit-status-grid'),$('mfitSystemCheck'),[...as.querySelectorAll('button')].find(b=>/Systemcheck/.test(b.textContent)),[...body.children].filter(x=>x.matches('p.muted')).at(-1)]);
 const la=$('mfitLanguageSettings'),pg=la?.parentElement,hd=pg?.querySelector('.mfit-settings-page-heading');if(hd)hd.after(la);
 const tm=$('mfitThemeMode');if(tm)[['dark','Dunkel'],['light','Hell'],['system','Wie das Handy']].forEach(([v,t])=>{const o=tm.querySelector('[value='+v+']');if(o)o.textContent=t;});return true;
}
let tries=0;const st=setInterval(()=>{if(settings()||++tries>40)clearInterval(st);},250);
window.mfitAccount={paint,lost,change,confirm:confirmMail};window.addEventListener('mfit-cloud',paint);paint();
window.mfitSearch?.commands?.push(['Passwort ändern','passwort vergessen neu zurücksetzen e-mail konto anmelden login',()=>{window.mfit194Navigate('profile','account');setTimeout(()=>window.mfitCloudInfo?.().user?change():lost(),250);},'Konto']);
})();
