/* MFit v262: the cloud copy is locked on the phone before it is sent (AES-256-GCM). The server only ever gets the locked box.
   The box key is random. It is wrapped twice: with the backup password and with the rescue code (PBKDF2, 600 000 rounds).
   In the cloud row: {__mfit_enc:{v,kid,iter,s1,p:{i,c},s2,r:{i,c}},__mfit_box:{i,c}}. On the phone: __mfit_cloud_key_v1 {uid,kid,k,e}
   (no mfit_ prefix, so it is never part of a backup file). */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,esc}=U,LS='__mfit_cloud_key_v1',ITER=600000,ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',S=()=>crypto.subtle;
const rnd=n=>crypto.getRandomValues(new Uint8Array(n)),enc=s=>new TextEncoder().encode(s);
const b64=u=>{u=new Uint8Array(u);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const norm=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,''),code=()=>Array.from(rnd(24),x=>ABC[x%32]).join('').match(/.{4}/g).join('-');
const isSealed=d=>!!(d&&typeof d==='object'&&d.__mfit_enc),aad=(u,k)=>enc('mfit-backup:'+u+':'+k);
async function kek(secret,salt,iter){const m=await S().importKey('raw',enc(String(secret).normalize('NFKC')),'PBKDF2',false,['deriveKey']);return S().deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
const lock=async(key,bytes,ad)=>{const i=rnd(12);return {i:b64(i),c:b64(await S().encrypt({name:'AES-GCM',iv:i,additionalData:ad},key,bytes))};},unlockBytes=(key,x,ad)=>S().decrypt({name:'AES-GCM',iv:un(x.i),additionalData:ad},key,un(x.c));
const box=raw=>S().importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
const local=uid=>{try{const v=JSON.parse(localStorage.getItem(LS));return v&&v.uid===uid&&v.k&&v.e?v:null}catch(e){return null}},keep=v=>{try{localStorage.setItem(LS,JSON.stringify(v))}catch(e){}};
const okEnc=e=>e&&e.v===1&&typeof e.kid==='string'&&e.iter>=100000&&e.iter<=5000000&&e.p?.c&&e.r?.c;
async function make(uid,pw,rc){const raw=rnd(32),kid=b64(rnd(9)),s1=rnd(16),s2=rnd(16),ad=aad(uid,kid);return {uid,kid,k:b64(raw),e:{v:1,kid,iter:ITER,s1:b64(s1),p:await lock(await kek(pw,s1,ITER),raw,ad),s2:b64(s2),r:await lock(await kek(norm(rc),s2,ITER),raw,ad)}};}
async function unwrap(uid,e,secret){const ad=aad(uid,e.kid),n=norm(secret);for(const [s,salt,w] of [[secret,e.s1,e.p],...(n.length===24?[[n,e.s2,e.r]]:[])]){try{return {uid,kid:e.kid,k:b64(await unlockBytes(await kek(s,un(salt),e.iter),w,ad)),e};}catch(x){}}return null;}

/* ---------- windows; closing one stops everything, nothing is sent ---------- */
const STOP=()=>Error('Abgebrochen. Es wurde nichts geändert.');
const ask=(title,html,on)=>new Promise((ok,no)=>{const b=sheet(title,html,{tall:true});let done=false;const fin=v=>{done=true;clearInterval(t);closeSheet();ok(v);},t=setInterval(()=>{if(!b.isConnected&&!done){clearInterval(t);no(STOP());}},250);on(b,fin);});
const USER='<input class="va-u" type="text" name="username" autocomplete="username" value="MFit Cloud-Sicherung" readonly tabindex="-1" aria-hidden="true">';
async function setup(user){
 const pw=await ask('Sicherung verschlüsseln','<p>Deine Daten werden schon auf dem Handy abgesperrt. Danach kann sie niemand lesen, auch der Betreiber der App nicht.</p><form id="vaF" novalidate>'+USER+'<label for="vaP">Eigenes Passwort für die Sicherung</label><input id="vaP" type="password" autocomplete="new-password" minlength="10"><label for="vaQ">Noch einmal</label><input id="vaQ" type="password" autocomplete="new-password"><p class="m2-fine">Mindestens 10 Zeichen. Nimm ein anderes als für die Anmeldung und lass es dein Handy speichern.</p><button type="submit" class="m2-block">Weiter</button></form>',(b,fin)=>{b.querySelector('#vaF').onsubmit=e=>{e.preventDefault();const p=b.querySelector('#vaP').value;if(p.length<10)return toast('Das Passwort braucht mindestens 10 Zeichen.');if(/^(.)\1+$/.test(p)||/^(1234567890|passwort|password|qwertz)/i.test(p))return toast('Dieses Passwort ist zu leicht zu erraten.');if(p!==b.querySelector('#vaQ').value)return toast('Die beiden Passwörter sind nicht gleich.');fin(p);};});
 const rc=code();
 await ask('Dein Rettungscode','<p>Falls du das Passwort vergisst, öffnet dieser Code deine Sicherung. <b>Schreib ihn jetzt auf Papier.</b></p><div class="va-c" translate="no">'+rc.split('-').map(x=>'<span>'+x+'</span>').join('')+'</div><button type="button" class="secondary m2-block" data-copy>Code kopieren</button><label for="vaK">Zur Kontrolle: die letzten 4 Zeichen</label><input id="vaK" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button type="button" class="m2-block" data-ok>Aufgeschrieben, jetzt sichern</button><p class="m2-fine">Der Code kommt nur einmal. Ohne Passwort und ohne Code kann niemand die Sicherung öffnen, auch wir nicht. Deine Daten auf dem Handy bleiben immer da.</p>',(b,fin)=>{b.querySelector('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(rc);toast('Code kopiert');}catch(e){toast('Kopieren geht hier nicht. Schreib den Code bitte auf.');}};b.querySelector('[data-ok]').onclick=()=>norm(b.querySelector('#vaK').value)===rc.slice(-4)?fin(1):toast('Das stimmt noch nicht. Schau noch einmal auf den Code.');});
 return make(user.id,pw,rc);
}
const unlock=(user,e,replace)=>ask('Sicherung öffnen','<p>Diese Sicherung ist verschlüsselt. Gib dein Passwort für die Sicherung oder deinen Rettungscode ein.</p><form id="vaF" novalidate>'+USER+'<label for="vaP">Passwort oder Rettungscode</label><input id="vaP" type="password" autocomplete="current-password"><button type="button" class="m2-link" data-eye>Anzeigen</button><button type="submit" class="m2-block">Öffnen</button></form>'+(replace?'<button type="button" class="m2-link" data-new>Beides verloren? Neue Sicherung anlegen</button>':'<p class="m2-fine">Beides verloren? Dann lässt sich diese Sicherung nicht mehr öffnen. Hast du noch ein Handy, auf dem die Daten sind, mach dort eine neue Sicherung.</p>'),(b,fin)=>{const i=b.querySelector('#vaP');b.querySelector('[data-eye]').onclick=x=>{const s=i.type==='password';i.type=s?'text':'password';x.currentTarget.textContent=s?'Verbergen':'Anzeigen';};
 b.querySelector('#vaF').onsubmit=async x=>{x.preventDefault();const g=b.querySelector('[type=submit]');if(g.disabled||!i.value)return;g.disabled=true;g.textContent='Einen Moment …';const k=await unwrap(user.id,e,i.value);if(!b.isConnected)return;g.disabled=false;g.textContent='Öffnen';if(k)fin(k);else toast('Das passt nicht. Prüfe das Passwort oder den Rettungscode.');};
 if(replace)b.querySelector('[data-new]').onclick=async()=>{if(await mfitAsk('Die alte Sicherung in der Cloud wird durch die Daten auf diesem Handy ersetzt. Sie ist dann endgültig weg. Fortfahren?','Ersetzen',{danger:true}))fin('new');};});

/* cloudEnc: what is in the cloud right now, or null. fresh: new password and new code */
async function seal(user,data,cloudEnc,fresh,quiet){
 if(!window.isSecureContext||!S())throw Error('Verschlüsseln geht in diesem Browser nicht. Es wurde nichts gesendet.');
 let k=fresh?null:local(user.id);
 if(quiet&&(!k||cloudEnc&&k.kid!==cloudEnc.kid))throw Error('key');
 if(!fresh&&okEnc(cloudEnc)){if(k&&k.kid===cloudEnc.kid)k={...k,e:cloudEnc};else{k=await unlock(user,cloudEnc,true);if(k==='new')k=null;}}
 if(!k)k=await setup(user);
 const key=await box(un(k.k)),ad=aad(user.id,k.kid),text=JSON.stringify(data),b=await lock(key,enc(text),ad);
 if(new TextDecoder().decode(await unlockBytes(key,b,ad))!==text)throw Error('Die Verschlüsselung konnte nicht geprüft werden. Es wurde nichts gesendet.');
 return {payload:{__mfit_enc:k.e,__mfit_box:b},done:()=>keep(k)};
}
async function open(user,payload,guess){
 if(!isSealed(payload))return payload;const e=payload.__mfit_enc;if(!okEnc(e)||!payload.__mfit_box?.c)throw Error('Das Cloud-Backup ist ungültig.');
 const read=async k=>JSON.parse(new TextDecoder().decode(await unlockBytes(await box(un(k.k)),payload.__mfit_box,aad(user.id,e.kid))));
 const l=local(user.id);if(l&&l.kid===e.kid)try{return await read(l);}catch(x){}
 /* many people use one password for both; then nothing has to be asked */
 const k=(guess&&await unwrap(user.id,e,guess))||await unlock(user,e,false);let d;try{d=await read(k);}catch(x){throw Error('Das Cloud-Backup ist beschädigt.');}keep({...k,e});return d;
}
window.mfitVault={seal,open,isSealed,has:uid=>!!local(uid)};
})();
