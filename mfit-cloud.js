/* MFit Cloud v281 — single client, account guard, safe restore; signing in brings the saved state back */
(function(){
 'use strict';
 const URL='https://pxakmojxstpkmfuldxlx.supabase.co';
 const KEY='sb_publishable_FxKsCX9D9SiNN1cgwDt2DA_GPs8SkW7';
 const OWNER_KEY='__mfit_cloud_owner_v1';
 let db=null,user=null,busy=false,recoveryMode=false;
 /* v291: a link from a mail that no longer works comes back as "#error=…"; mfit-account.js explains it */
 (()=>{const h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search),e=h.get('error_code')||q.get('error_code')||h.get('error')||q.get('error');if(!e)return;window.mfitInvite=true;window.mfitDeadLink=e;['error','error_code','error_description'].forEach(k=>q.delete(k));history.replaceState(null,'',location.pathname+(String(q)?'?'+q:''));})();
 /* the last mail asked for on this phone: {k:'signup'|'recovery',m,t} */
 const MAIL='__mfit_cloud_mail_v1',mailed=(k,m)=>{try{localStorage.setItem(MAIL,JSON.stringify({k,m,t:Date.now()}))}catch(e){}},forget=()=>{try{localStorage.removeItem(MAIL)}catch(e){}};
 window.mfitCloudMail=()=>{try{const v=JSON.parse(localStorage.getItem(MAIL));return v&&typeof v.m==='string'?v:null}catch(e){return null}};
 const byId=id=>document.getElementById(id);
 function say(msg){const n=byId('mfitCloudStatus');if(n)n.textContent=msg;}
 function client(){
  if(db)return db;
  if(!window.supabase||typeof window.supabase.createClient!=='function')throw new Error('Die Cloud-Bibliothek wurde nicht geladen. Bitte Internetverbindung prüfen und die Seite neu laden.');
  db=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  db.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){recoveryMode=true;setTimeout(()=>window.mfit194Navigate?.('profile','account'),300);}show(session);});
  return db;
 }
 function owner(){try{return localStorage.getItem(OWNER_KEY)||''}catch(e){return ''}}
 function show(session){
  user=session&&session.user?session.user:null;
  const out=byId('mfitCloudSignedOut'),inside=byId('mfitCloudSignedIn');
  const recovery=byId('mfitCloudPasswordRecovery');if(recovery)recovery.hidden=!recoveryMode;
  if(out)out.hidden=!!user||recoveryMode;if(inside)inside.hidden=!user||recoveryMode;
  const email=byId('mfitCloudUserEmail');if(email)email.textContent=(user&&user.email)||'Angemeldet';
  vaultButton();
  if(user){
   const linked=owner();
   if(linked&&linked!==user.id)say('Achtung: Die lokalen Daten sind einem anderen Konto zugeordnet. Sichere sie nicht in dieses Konto. Stelle zuerst das passende Cloud-Backup wieder her.');
   else if(!linked)say('Angemeldet. Vor dem ersten Cloud-Upload musst du bestätigen, dass die lokalen Daten zu diesem Konto gehören.');
   else say('');
  }
  tell();
 }
 const tell=()=>window.dispatchEvent(new Event('mfit-cloud'));
 window.mfitCloudInfo=()=>({user:user&&!recoveryMode?{email:user.email}:null,last:user?last():null,locked:!!(user&&window.mfitVault?.has(user.id)),other:!!(user&&owner()&&owner()!==user.id)});
 function vaultButton(){autoState='';autoRow();const b=byId('mfitCloudRekey');if(b)b.hidden=!(user&&window.mfitVault?.has(user.id));}
 window.mfitCloudRekey=async()=>{if(await mfitAsk('Neues Passwort und neuen Rettungscode festlegen? MFit macht dabei gleich eine neue Sicherung von diesem Handy. Das alte Passwort und der alte Code gelten dann nicht mehr.','Neu festlegen'))window.mfitCloudUpload(true);};
 function lock(v){busy=v;document.querySelectorAll('#mfitCloudAccount button').forEach(b=>b.disabled=v);}
 function credentials(){return {email:(byId('mfitCloudEmail')?.value||'').trim(),password:byId('mfitCloudPassword')?.value||''};}
 const DE=[[/invalid login credentials/i,'E-Mail oder Passwort ist falsch.'],[/email not confirmed/i,'Bitte bestätige zuerst den Link in deiner E-Mail.'],[/already registered/i,'Für diese E-Mail gibt es schon ein Konto. Melde dich an.'],[/only request this after/i,'Bitte warte eine Minute. Dann kannst du die E-Mail noch einmal schicken.'],[/rate limit|too many/i,'Zu viele Versuche. Bitte warte ein paar Minuten.'],[/failed to fetch|network|load failed/i,'Keine Verbindung zum Server. Prüfe dein Internet und versuche es erneut.'],[/unable to validate email|invalid.*email/i,'Diese E-Mail-Adresse ist ungültig.'],[/weak|at least \d+ char/i,'Das Passwort ist zu schwach.'],[/not authorized/i,'MFit kann an diese Adresse noch keine E-Mails schicken. Melde es bitte über „Problem melden“.'],[/different from the old/i,'Das neue Passwort ist gleich wie das alte.'],[/reauth/i,'Bitte ändere das Passwort über „Passwort vergessen?“.'],[/expired|otp|invalid.*link/i,'Der Link ist abgelaufen. Hol dir einen neuen.']];
 const german=t=>(DE.find(x=>x[0].test(t))||[0,t])[1];
 async function run(fn){if(busy)return;lock(true);say('Einen Moment …');try{await fn()}catch(e){say(german(e&&e.message?e.message:String(e)))}finally{lock(false);tell();if(byId('mfitCloudStatus')?.textContent==='Einen Moment …')say('')}}
 function snapshot(){return window.mfitCaptureLocalData?window.mfitCaptureLocalData():(()=>{const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('mfit_'))d[k]=localStorage.getItem(k)}return d})()}
 window.mfitCloudSignUp=()=>run(async()=>{
  const {email,password}=credentials();if(!email||password.length<8)throw Error('Bitte E-Mail und Passwort mit mindestens 8 Zeichen eingeben.');
  const consent=byId('mfitHealthConsent')?.checked===true;
  if(!consent)throw Error('Bitte lies die Datenschutzerklärung und bestätige ausdrücklich die optionale Verarbeitung deiner Gesundheitsdaten.');
  const consentRecord={version:'1.0',acceptedAt:new Date().toISOString(),purpose:'Ausdrückliche Einwilligung zur Verarbeitung und optionalen Cloud-Speicherung der von dir eingetragenen Gesundheitsdaten nach Art. 9 Abs. 2 lit. a DSGVO.'};
  const {data,error}=await client().auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname,data:{mfit_health_data_consent:consentRecord}}});
  if(error)throw error;
  /* Supabase answers a known address with a user without identities and sends no mail */
  if(!data.session&&data.user&&Array.isArray(data.user.identities)&&!data.user.identities.length)throw Error('Für diese E-Mail gibt es schon ein Konto. Melde dich an.');
  if(data.session)show(data.session);else mailed('signup',email);
  say(data.session?'Konto erstellt und angemeldet.':'Bitte bestätige den Link in deiner E-Mail. Danach kannst du dich anmelden.');
  if(!data.session)window.mfitAccount?.confirm(email);
 });
 window.mfitCloudSignIn=()=>run(async()=>{
  const {email,password}=credentials();if(!email||!password)throw Error('Bitte E-Mail-Adresse und Passwort eingeben.');
  const {data,error}=await client().auth.signInWithPassword({email,password});if(error){if(/not confirmed/i.test(error.message))window.mfitAccount?.confirm(email);throw error;}
  forget();show(data.session);await bringBack(password);
 });
 /* ---------- the old state comes back after signing in ---------- */
 const REAL=['entries','workout_logs','endurance_v210','weight_history','profile','body_measurements','recovery_logs','recovery_pro','templates_v231','own_recipes_v270','saved_meals_v230','custom_exercises_v80','gpx_sessions_v181','workload_logs_v1','symptom_diary_v1','matches_v242','notes_v254','events_v237','active_plan_v210','program_v267','water_history','cycle_v263','shop_items','meal_plan_v240','pantry_v230','session_v210','live_draft'];
 const filled=d=>REAL.some(k=>{let v;try{v=JSON.parse(d['mfit_'+k]||'null')}catch(e){return true}return !!v&&(typeof v!=='object'||Object.values(v).some(x=>x!==null&&x!==''&&!(typeof x==='object'&&!Object.keys(x).length)));});
 const day=t=>t?new Date(t).toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'}):'';
 /* two answers and a cross; the cross changes nothing */
 const choose=(title,html,yes,no)=>new Promise(ok=>{const U=window.mfitUI,b=U.sheet(title,html+'<button type="button" class="m2-block" data-yes>'+yes+'</button><button type="button" class="secondary m2-block" data-no>'+no+'</button>');let done=false;const fin=v=>{if(done)return;done=true;clearInterval(t);U.closeSheet();ok(v);},t=setInterval(()=>{if(!b.isConnected&&!done){done=true;clearInterval(t);ok('');}},200);b.querySelector('[data-yes]').onclick=()=>fin('yes');b.querySelector('[data-no]').onclick=()=>fin('no');});
 const fullRow=async()=>{const {data,error}=await client().from('mfit_user_data').select('data,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;if(data?.data&&(typeof data.data!=='object'||Array.isArray(data.data)))throw Error('Das Cloud-Backup ist ungültig.');return data?.data?data:null;};
 async function load(row,password){
  const payload=await window.mfitVault.open(user,row.data,password),was=snapshot();
  if(filled(was)&&!filled(payload))throw Error('Die Sicherung in der Cloud ist leer. Deine Einträge auf diesem Handy bleiben, wie sie sind.');
  let kept=null;try{kept=localStorage.getItem('__mfit_safety_backup_v1')}catch(e){}
  /* an empty phone must not push an older safety copy with real entries out */
  window.mfitApplyDataSnapshot(payload,{ownerId:user.id,saveSafety:filled(was)||!kept});
  remember(row.updated_at||'',0);say('Dein alter Stand ist wieder da. MFit wird neu gestartet …');setTimeout(()=>location.reload(),700);
 }
 async function bringBack(password){
  const row=await fullRow(),other=owner()&&owner()!==user.id;
  if(!row){say(other?'Angemeldet, aber lokale Daten gehören einem anderen Konto. Ein Cloud-Upload ist gesperrt, bis du das passende Backup wiederherstellst.':'Angemeldet. In diesem Konto liegt noch keine Sicherung.');return;}
  if(!filled(snapshot())){
   if(cloudSize(row.data)<size()+400){say('Angemeldet. Die Sicherung in deinem Konto ist fast leer. Öffne die App oder das Handy mit deinen alten Einträgen, dort fragt MFit dich nach dem Sichern.');return;}
   return load(row,password);
  }
  const l=last();if(!other&&l&&Date.parse(l.t)===Date.parse(row.updated_at))return;
  if(!other&&cloudSize(row.data)<size()*.5){say('Angemeldet. Auf diesem Handy wurde nichts geändert. Den alten Stand kannst du hier jederzeit laden.');setTimeout(offerSave,50);return;}
  const a=await choose('Dein alter Stand ist da','<p>In deinem Konto liegt eine Sicherung vom '+day(row.updated_at)+'.</p><p>Auf diesem Handy sind auch schon Einträge.</p><p class="m2-fine">Wenn du lädst, ersetzt die Sicherung die Einträge auf diesem Handy. MFit hebt sie vorher als Sicherheitskopie auf.</p>','Alten Stand laden','Einträge auf diesem Handy behalten');
  if(a==='yes')return load(row,password);
  say('Angemeldet. Auf diesem Handy wurde nichts geändert. Den alten Stand kannst du hier jederzeit laden.');
 }
 const size=()=>JSON.stringify(snapshot()).length;
 async function offerSave(){
  const a=await choose('Deine Einträge sichern?','<p>Auf diesem Handy sind viel mehr Einträge als in deinem Konto.</p><p>Sichere sie jetzt. Danach meldest du dich in der anderen App an, und alles ist wieder da.</p><p class="m2-fine">Mit „Einwilligen und sichern“ stimmst du zu, dass alle deine Einträge, auch Gesundheitsdaten, verschlüsselt in deinem Konto gespeichert werden.</p>','Einwilligen und sichern','Jetzt nicht');
  if(a!=='yes')return;window.mfit194Navigate?.('profile','account');const c=byId('mfitHealthConsent');if(c)c.checked=true;window.mfitCloudUpload();
 }
 /* at the start, once a day: is the account behind this phone, or this phone behind the account? */
 const MEET='__mfit_cloud_meet_v284';
 async function meet(tries=8){
  if(!user||recoveryMode||window.mfitPrivate?.on())return;const day0=new Date().toLocaleDateString('sv');let seen='';try{seen=localStorage.getItem(MEET)||''}catch(e){return}if(seen===day0)return;
  if(busy||document.hidden||document.querySelector('#m2Sheet,.m2-session.on,#mfitWelcome,#mfitTour,#mfitLegalGate:not([hidden]),#m2Splash')){if(tries>0)setTimeout(()=>meet(tries-1),15000);return;}
  let row;try{row=await fullRow()}catch(e){return}try{localStorage.setItem(MEET,day0)}catch(e){return}
  if(!row||document.querySelector('#m2Sheet,.m2-session.on'))return;const l=last(),mine=l&&Date.parse(l.t)===Date.parse(row.updated_at),full=filled(snapshot()),n=size(),c=cloudSize(row.data);if(owner()&&owner()!==user.id)return;
  if(full&&c<n*.5)return offerSave();
  if(!mine&&c>=(full?n*1.2:n+400)){
   const a=await choose('Dein alter Stand ist da','<p>In deinem Konto liegt eine Sicherung vom '+day(row.updated_at)+'.</p>'+(full?'<p>Auf diesem Handy sind auch schon Einträge.</p><p class="m2-fine">Wenn du lädst, ersetzt die Sicherung die Einträge auf diesem Handy. MFit hebt sie vorher als Sicherheitskopie auf.</p>':''),'Alten Stand laden','Jetzt nicht');
   if(a==='yes'){window.mfit194Navigate?.('profile','account');run(()=>load(row));}
  }
 }
 window.mfitCloudMeet=meet;
 /* a nearly empty phone must not replace a full copy by accident */
 const cloudSize=d=>d.__mfit_box?.c?Math.floor(d.__mfit_box.c.length*.75):JSON.stringify(d).length;
 window.mfitCloudSaveNewPassword=()=>run(async()=>{
  if(!recoveryMode)throw Error('Bitte öffne zuerst den Link aus der Passwort-E-Mail.');
  const password=byId('mfitCloudNewPassword')?.value||'';
  if(password.length<8)throw Error('Das neue Passwort muss mindestens 8 Zeichen haben.');
  const {data,error}=await client().auth.updateUser({password});
  if(error)throw error;
  recoveryMode=false;forget();
  if(byId('mfitCloudNewPassword'))byId('mfitCloudNewPassword').value='';
  show(data.user?{user:data.user}:null);
  say('Dein neues Passwort wurde gespeichert. Du kannst dich jetzt mit dem neuen Passwort anmelden.');
 });
 /* the windows for passwords are in mfit-account.js; errors come back in plain German */
 const plain=async f=>{try{return await f()}catch(e){throw Error(german(e&&e.message?e.message:String(e)))}};
 window.mfitCloudLost=email=>plain(async()=>{const {error}=await client().auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;mailed('recovery',email);});
 window.mfitCloudResend=email=>plain(async()=>{const {error}=await client().auth.resend({type:'signup',email,options:{emailRedirectTo:location.origin+location.pathname}});if(error)throw error;mailed('signup',email);tell();});
 window.mfitCloudChange=(old,password)=>plain(async()=>{if(!user)throw Error('Bitte zuerst anmelden.');const a=await client().auth.signInWithPassword({email:user.email,password:old});if(a.error)throw /invalid/i.test(a.error.message)?Error('Dein jetziges Passwort stimmt nicht.'):a.error;const {error}=await client().auth.updateUser({password});if(error)throw error;});
 window.mfitCloudOthers=()=>run(async()=>{const {error}=await client().auth.signOut({scope:'others'});if(error)throw error;window.mfitUI?.toast('Alle anderen Geräte sind abgemeldet');});
 window.mfitCloudSignOut=()=>run(async()=>{
  if(typeof window.disableMfitPush==='function')await window.disableMfitPush();
  const {error}=await client().auth.signOut();if(error)throw error;
  show(null);say('Abgemeldet. Push-Mitteilungen wurden auf diesem Gerät ausgeschaltet. Deine lokalen Daten und die Kontozuordnung bleiben erhalten.');
 });
 const LAST='__mfit_cloud_last_v1',AUTO='mfit_autobackup_v263',last=()=>{try{const v=JSON.parse(localStorage.getItem(LAST));return v&&user&&v.uid===user.id?v:null}catch(e){return null}},remember=(t,n)=>{try{localStorage.setItem(LAST,JSON.stringify({uid:user.id,t,n}))}catch(e){}};
 async function put(sealed,n){
  const {data:back,error}=await client().from('mfit_user_data').upsert({user_id:user.id,data:sealed.payload,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select('updated_at').single();
  if(error)throw error;sealed.done();remember(back?.updated_at||'',n);
 }
 /* once a week, only when it is safe: same account, known key, nobody else saved in between, and not suddenly much less data */
 async function auto(force){
  if(localStorage.getItem(AUTO)!=='1'||busy||!user||owner()!==user.id||!window.mfitVault?.has(user.id)||window.mfitPrivate?.on())return 'off';
  const l=last();if(!l)return 'off';if(!force&&Date.now()-Date.parse(l.t)<6048e5)return 'fresh';busy=true;
  try{const {data:row,error}=await client().from('mfit_user_data').select('updated_at,enc:data->__mfit_enc').eq('user_id',user.id).maybeSingle();if(error)return 'offline';
   if(row&&Date.parse(row.updated_at)!==Date.parse(l.t))return 'other';const data=snapshot(),n=JSON.stringify(data).length;if(l.n&&n<l.n*.5)return 'small';
   data.__mfit_health_data_consent={version:'1.0',acceptedAt:new Date().toISOString(),purpose:'Einwilligung über „Jede Woche automatisch sichern“, Art. 9 Abs. 2 lit. a DSGVO.'};
   const sealed=await window.mfitVault.seal(user,data,row?.enc||null,false,true);await put(sealed,n);return 'saved';
  }catch(e){return e.message==='key'?'other':'offline';}finally{busy=false;}
 }
 const AT={other:'Pausiert: Ein anderes Handy hat zuletzt gesichert. Lade zuerst die Cloud-Daten oder sichere einmal von Hand.',small:'Pausiert: Auf diesem Handy sind viel weniger Daten als in der letzten Sicherung. Sichere einmal von Hand, wenn das stimmt.'};let autoState='';
 async function autoRun(force){const r=await auto(force);if(r!=='off'&&r!=='fresh')autoState=r;autoRow();if(AT[r])window.mfitUI?.toast('Die automatische Sicherung ist pausiert.',{label:'Ansehen',run:()=>window.mfit194Navigate('profile','account')});return r;}
 function autoRow(){const r=byId('mfitAutoRow'),b=byId('mfitAutoBackup'),i=byId('mfitAutoInfo');if(!r)return;r.hidden=!(user&&window.mfitVault?.has(user.id)&&last());b.checked=localStorage.getItem(AUTO)==='1';const l=last();i.textContent=AT[autoState]||(l?.t?'Letzte Sicherung: '+new Date(l.t).toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'}):'');}
 byId('mfitAutoBackup')?.addEventListener('change',async e=>{if(e.target.checked){if(!await mfitAsk('Automatisch sichern? MFit schickt dann einmal pro Woche alle deine Einträge, auch Gesundheitsdaten, verschlüsselt in dein Konto. Du kannst es jederzeit ausschalten.','Einschalten')){e.target.checked=false;return;}localStorage.setItem(AUTO,'1');autoRun();}else localStorage.removeItem(AUTO);});
 window.mfitCloudAuto=autoRun;
 window.mfitCloudUpload=fresh=>run(async()=>{
  if(!user)throw Error('Bitte zuerst anmelden.');
  const consent=byId('mfitHealthConsent')?.checked===true;
  if(!consent)throw Error('Vor dem Cloud-Upload ist deine ausdrückliche Einwilligung zur Verarbeitung der eingetragenen Gesundheitsdaten erforderlich.');
  const linked=owner();
  if(linked&&linked!==user.id)throw Error('Upload gesperrt: Die lokalen Daten gehören einem anderen Konto. Stelle zuerst das Cloud-Backup des angemeldeten Kontos wieder her.');
  if(!linked&&!await mfitAsk('Diese lokalen MFit-Daten sind noch keinem Konto zugeordnet. Möchtest du sie dem Konto '+(user.email||'')+' zuordnen und in dessen Cloud sichern?','Zuordnen'))return;
  const data=snapshot();if(!Object.keys(data).length)throw Error('Es wurden keine lokalen MFit-Daten gefunden.');
  data.__mfit_health_data_consent={version:'1.0',acceptedAt:new Date().toISOString(),purpose:'Ausdrückliche Einwilligung nach Art. 9 Abs. 2 lit. a DSGVO für die von dir ausgewählten Gesundheitsdaten.'};
  if(!window.mfitVault)throw Error('Die Verschlüsselung wurde nicht geladen. Bitte die App neu öffnen. Es wurde nichts gesendet.');
  const row=await fullRow();
  const l=last(),mine=!!(row&&l&&Date.parse(l.t)===Date.parse(row.updated_at));/* this phone wrote the copy itself */
  if(row&&(!filled(data)&&!mine||JSON.stringify(data).length<cloudSize(row.data)*.5)){
   const a=await choose('Halt, in der Cloud ist mehr','<p>In deinem Konto liegt eine Sicherung vom '+day(row.updated_at)+'.</p><p>Sie enthält viel mehr als dieses Handy. Wenn du jetzt sicherst, ist sie weg.</p>','Alten Stand laden','Trotzdem ersetzen');
   if(a==='yes')return load(row);if(a!=='no')throw Error('Abgebrochen. Es wurde nichts geändert.');
  }
  const count=Object.keys(data).length,sealed=await window.mfitVault.seal(user,data,row?.data.__mfit_enc||null,fresh===true);
  await put(sealed,JSON.stringify(data).length);vaultButton();
  try{localStorage.setItem(OWNER_KEY,user.id)}catch(e){say('Cloud-Backup gespeichert. Die lokale Kontozuordnung konnte nicht gespeichert werden; bestätige sie beim nächsten Upload erneut.');return}
  say('Verschlüsselt in der Cloud gespeichert ('+count+' lokale Datensätze/Einstellungen). Die lokalen Daten sind diesem Konto zugeordnet.');
 });
 window.mfitCloudDeleteAccount=()=>run(async()=>{
  if(!user)throw Error('Bitte zuerst anmelden.');
  const email=user.email||'';
  if(!await mfitAsk('ACHTUNG: Dein MFit-Konto und dein Cloud-Backup werden dauerhaft gelöscht. Deine lokalen Daten auf diesem Gerät bleiben erhalten. Möchtest du fortfahren?','Weiter',{danger:true}))return;
  const typed=await mfitAsk('Zur Bestätigung gib exakt LÖSCHEN ein.','Konto löschen',{danger:true,input:true});
  if(typed!=='LÖSCHEN')throw Error('Löschung abgebrochen. Es wurde nichts geändert.');
  if(typeof window.disableMfitPush==='function')await window.disableMfitPush();
  const {data,error}=await client().functions.invoke('delete-mfit-account',{body:{confirmation:'DELETE_MY_ACCOUNT'}});
  if(error)throw error;
  if(!data||data.deleted!==true)throw Error(data&&data.error?data.error:'Das Konto konnte nicht eindeutig gelöscht werden.');
  try{localStorage.removeItem(OWNER_KEY);localStorage.removeItem('__mfit_cloud_key_v1');localStorage.removeItem(LAST);localStorage.removeItem(AUTO)}catch(e){}
  user=null;show(null);
  say('Dein MFit-Konto und die Cloud-Daten wurden gelöscht. Deine lokalen Daten auf diesem Gerät bleiben erhalten.');
 });
 window.mfitCloudDownload=()=>run(async()=>{
  if(!user)throw Error('Bitte zuerst anmelden.');
  if(!await mfitAsk('Cloud-Daten dieses Kontos auf dieses Gerät laden? Die aktuellen lokalen MFit-Daten werden ersetzt. Vorher wird automatisch ein Sicherheitsbackup erstellt.','Daten laden'))return;
  const row=await fullRow();if(!row)throw Error('Noch kein Cloud-Backup für dieses Konto vorhanden.');
  await load(row);
 });
 async function init(){try{const {data,error}=await client().auth.getSession();if(error)throw error;show(data.session);setTimeout(()=>meet(),4000);setTimeout(()=>autoRun(),9000)}catch(e){say('Cloud momentan nicht verfügbar: '+e.message)}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();