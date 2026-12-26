/* MFit v261: "send nothing". The block itself sits in the first script of index.html: with the switch on, the browser
   refuses every connection except to the app's own files. Key: mfit_private_v261 '1' */
(function(){
'use strict';
const U=window.mfitUI,{toast}=U,KEY='mfit_private_v261',$=id=>document.getElementById(id);
const on=()=>{try{return localStorage.getItem(KEY)==='1'}catch(e){return false}};
async function set(v){
 const b=$('mfitPrivate');
 if(v){
  const group=window.mfitCircle?.active()&&window.mfitCircle.has(),push=localStorage.getItem('mfit_push_enabled')==='1';
  if(!await mfitAsk('„Nichts senden“ einschalten?'+(group?' Du verlässt damit deine Live-Gruppe.':'')+(push?' Erinnerungen bei geschlossener App werden ausgeschaltet.':'')+' Online-Suche, Cloud, Live-Gruppe und Spracheingabe gehen dann nicht.','Einschalten')){if(b)b.checked=false;return;}
  /* first take back what lies on the server, only then close the door */
  try{if(push)await window.disableMfitPush();if(group&&!await window.mfitCircle.leave())throw Error();}catch(e){if(b)b.checked=false;return toast('Das geht nur mit Internet, weil zuerst deine Daten vom Server gelöscht werden. Versuch es bitte noch einmal.');}
  try{localStorage.setItem(KEY,'1');}catch(e){if(b)b.checked=false;return toast('Speicher voll. Bitte zuerst ein Backup erstellen.');}
 }else localStorage.removeItem(KEY);
 location.reload();
}
const b=$('mfitPrivate');if(b){b.checked=on();b.addEventListener('change',()=>set(b.checked));}
if(on())$('mfitCloudAccount')?.insertAdjacentHTML('afterbegin','<p class="pv-off">„Nichts senden“ ist an. Anmeldung und Cloud sind deshalb aus.</p>');
window.mfitPrivate={on,set};
const go=()=>{window.mfit194Navigate('profile','settings');setTimeout(()=>{const e=$('privacyCenter');if(!e)return;window.mfitReveal?.(e);const g=e.closest('.mfit193-merged-card')?.querySelector('.mfit193-merged-toggle');if(g?.getAttribute('aria-expanded')==='false')g.click();setTimeout(()=>e.scrollIntoView({block:'start'}),80);},150);};
window.mfitPrivate.open=go;
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Nichts senden','datenschutz privat daten offline wohin gehen meine daten server',go,'Einstellungen']);
})();
