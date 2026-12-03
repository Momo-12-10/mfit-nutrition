/* MFit v201 — dedicated navigation, endurance tracking, profile routes and compact coach. */
(function(){
'use strict';
const $=id=>document.getElementById(id),KEY='mfit_endurance_sessions_v201';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[]}catch(e){return[]}};
function render(root=document){
 const host=root.querySelector?.('#mfit201EnduranceHistory')||$('#mfit201EnduranceHistory');if(!host)return;
 const count=root.querySelector?.('#mfit201EnduranceCount')||$('#mfit201EnduranceCount');
 const rows=read().sort((a,b)=>(b.date||'').localeCompare(a.date||''));if(count)count.textContent=rows.length+' '+(rows.length===1?'Einheit':'Einheiten');host.replaceChildren();
 if(!rows.length){host.textContent='Noch keine Ausdauereinheiten gespeichert.';return;}
 rows.slice(0,30).forEach(x=>{const row=document.createElement('div');row.className='mfit201-endurance-row';const title=document.createElement('b');title.textContent=x.type+' · '+x.duration+' min';const meta=document.createElement('span');meta.textContent=(x.date||'')+(x.distance>0?' · '+Number(x.distance).toLocaleString('de-AT',{maximumFractionDigits:2})+' km':'')+' · Belastung '+x.effort+'/10';row.append(title,meta);if(x.note){const note=document.createElement('small');note.textContent=x.note;row.append(note)}host.append(row)});
}
function makeCard(){
 if($('mfit201EnduranceCard'))return $('mfit201EnduranceCard');
 const el=document.createElement('section');el.id='mfit201EnduranceCard';el.className='card';
 el.innerHTML='<div class="row"><div><span class="settings-kicker">ENDURANCE TRACKER</span><h3>Ausdauer dokumentieren</h3><p class="muted">Laufen, Radfahren, Fußball und andere Ausdauereinheiten festhalten.</p></div><span class="pill">AUSDAUER</span></div><div class="grid"><div><label for="mfit201EnduranceType">Sportart</label><select id="mfit201EnduranceType"><option>Laufen</option><option>Radfahren</option><option>Fußball</option><option>Schwimmen</option><option>Wandern</option><option>Sonstiges</option></select></div><div><label for="mfit201EnduranceDate">Datum</label><input id="mfit201EnduranceDate" type="date"></div><div><label for="mfit201EnduranceDuration">Dauer (Minuten)</label><input id="mfit201EnduranceDuration" type="number" min="1" max="1440" placeholder="z. B. 45"></div><div><label for="mfit201EnduranceDistance">Distanz (km, optional)</label><input id="mfit201EnduranceDistance" type="number" min="0" max="1000" step="0.01" placeholder="z. B. 5,0"></div><div><label for="mfit201EnduranceEffort">Anstrengung (1–10)</label><input id="mfit201EnduranceEffort" type="number" min="1" max="10" value="5"></div></div><label for="mfit201EnduranceNote">Notiz (optional)</label><textarea id="mfit201EnduranceNote" rows="2" placeholder="Strecke, Gefühl oder Besonderheiten"></textarea><button type="button" id="mfit201EnduranceSave" style="width:100%;margin-top:10px">Ausdauereinheit speichern</button><p id="mfit201EnduranceStatus" class="muted" role="status" aria-live="polite"></p><div class="mfit201-endurance-history"><div class="row"><b>Verlauf</b><span id="mfit201EnduranceCount" class="muted">0 Einheiten</span></div><div id="mfit201EnduranceHistory" class="muted">Noch keine Ausdauereinheiten gespeichert.</div></div>';
 el.querySelector('#mfit201EnduranceDate').value=today();
 el.querySelector('#mfit201EnduranceSave').addEventListener('click',()=>{
  const duration=Number($('mfit201EnduranceDuration').value),distance=Number(String($('mfit201EnduranceDistance').value).replace(',','.'))||0;
  if(!Number.isFinite(duration)||duration<1){$('mfit201EnduranceStatus').textContent='Bitte eine gültige Dauer in Minuten eintragen.';return}
  if(distance<0||distance>1000){$('mfit201EnduranceStatus').textContent='Bitte eine gültige Distanz eintragen.';return}
  const rows=read();rows.push({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),date:$('mfit201EnduranceDate').value||today(),type:$('mfit201EnduranceType').value,duration,distance,effort:Math.max(1,Math.min(10,Number($('mfit201EnduranceEffort').value)||5)),note:$('mfit201EnduranceNote').value.trim()});
  try{localStorage.setItem(KEY,JSON.stringify(rows.slice(-300)));$('mfit201EnduranceStatus').textContent='Ausdauereinheit gespeichert.';render();$('mfit201EnduranceDuration').value='';$('mfit201EnduranceDistance').value='';$('mfit201EnduranceNote').value=''}catch(e){$('mfit201EnduranceStatus').textContent='Speichern nicht möglich. Prüfe den freien Gerätespeicher.'}
 });
 render(el);return el;
}
const card=makeCard();if($('home')&&!card.parentElement)$('home').append(card);
function clean(){
 document.querySelectorAll('details.mfit-compact-accordion').forEach(d=>{const c=d.querySelector(':scope > .mfit-accordion-content');if(!c)return;const x=c.cloneNode(true);x.querySelectorAll('h1,h2,h3,h4,.settings-kicker,.pill,.mfit-accordion-chevron').forEach(n=>n.remove());if(!x.textContent.trim()&&!x.querySelector('input,select,textarea,button,[role="button"],canvas,svg,iframe,[data-content]'))d.remove()});
 document.querySelectorAll('.mfit193-merged-card').forEach(g=>{const c=g.querySelector(':scope > .mfit193-merged-content');if(c&&!c.children.length)g.remove()});
}
function uncollapse(el){if(!el)return;el.hidden=false;el.classList.remove('mfit-card-collapsed');el.querySelectorAll('.mfit-card-collapse-body').forEach(x=>x.hidden=false);el.querySelectorAll('.mfit-card-collapse-toggle').forEach(x=>x.setAttribute('aria-expanded','true'));const d=el.closest('details.mfit-compact-accordion');if(d)d.open=true}
function accountDelete(){
 const account=$('mfitCloudAccount'),signed=$('mfitCloudSignedIn'),zone=signed?.querySelector('.privacy-danger-zone');if(!account||!zone)return;
 if(zone.parentElement!==account)account.append(zone);
 const button=zone.querySelector('button'),sync=()=>{const active=!!signed&&!signed.hidden;if(button){button.disabled=!active;button.title=active?'Konto und Cloud-Daten dauerhaft löschen':'Nach der Anmeldung verfügbar'};const p=zone.querySelector('p');if(p&&!active)p.textContent='Nach der Anmeldung kannst du hier dein MFit-Konto und das zugehörige Cloud-Backup dauerhaft löschen. Lokale Daten auf diesem Gerät bleiben zunächst erhalten.'};
 sync();if(!signed.dataset.mfit201DeleteObserver){signed.dataset.mfit201DeleteObserver='1';new MutationObserver(sync).observe(signed,{attributes:true,attributeFilter:['hidden']})}
}
function profileView(main,sub){
 const profile=$('profile');if(!profile)return;
 if(main==='profile'){
  const id=sub==='account'?'mfitCloudAccount':sub==='settings'?'mfit194ProfileTools':'profileGoals',target=$(id);
  if(target&&target.parentElement!==profile)profile.append(target);
  [...profile.children].forEach(x=>x.hidden=x!==target);
  if(target)uncollapse(target);if(sub==='account')accountDelete();
 }
 if(main==='progress'&&sub==='goals'){
  const page=$('mfit197-progress-goals'),target=$('profileGoals');
  if(page&&target&&target.parentElement!==page){page.querySelectorAll(':scope > p.muted').forEach(x=>x.remove());page.append(target)}
  if(target)uncollapse(target);
 }
}
function mainAttr(main){document.body.dataset.mfitMain=main||'today'}
const oldPage=window.mfit197ShowPage;
if(typeof oldPage==='function')window.mfit197ShowPage=function(main,sub){
 const result=oldPage(main,sub);mainAttr(main);
 if(main==='training'&&sub==='workout'){const p=$('mfit197-training-workout'),tracker=$('workoutTrackerCard');if(p&&tracker){uncollapse(tracker);const d=[...p.querySelectorAll('details.mfit-compact-accordion')].find(x=>/Training tracken/i.test(x.querySelector('summary')?.textContent||''));if(d)d.open=true}}
 if(main==='progress'&&sub==='endurance'){const p=$('mfit197-progress-endurance');if(p){p.querySelectorAll(':scope > p.muted').forEach(x=>x.remove());if(card.parentElement!==p)p.append(card);render(p)}}
 profileView(main,sub);clean();return result;
};
const oldNavigate=window.mfit194Navigate;if(typeof oldNavigate==='function')window.mfit194Navigate=function(main,sub){const r=oldNavigate(main,sub);mainAttr(main);return r};
const oldShow=window.showTab;if(typeof oldShow==='function')window.showTab=function(tab){const r=oldShow(tab);mainAttr(({home:'today',track:'nutrition',recipes:'nutrition',shop:'nutrition',fitness:'training',profile:'profile',settings:'profile'})[tab]||document.body.dataset.mfitMain);return r};
mainAttr('today');
const css=document.createElement('style');css.textContent='#mfitFreeCoachFab{display:none!important}body[data-mfit-main="today"] #mfitFreeCoachFab{display:block!important;right:10px;bottom:calc(78px + env(safe-area-inset-bottom));padding:7px 10px;font-size:12px;line-height:1.2;min-height:34px;box-shadow:0 4px 14px #0007}#mfitFreeCoach{bottom:calc(126px + env(safe-area-inset-bottom))!important}#mfit201EnduranceCard{margin-top:10px}#mfit201EnduranceCard .mfit201-endurance-history{margin-top:16px;padding-top:12px;border-top:1px solid var(--line,#333)}#mfit201EnduranceHistory{display:grid;gap:8px;margin-top:8px}#mfit201EnduranceHistory .mfit201-endurance-row{display:grid;gap:3px;padding:10px 12px;border:1px solid var(--line,#333);border-radius:11px}#mfit201EnduranceHistory .mfit201-endurance-row span,#mfit201EnduranceHistory .mfit201-endurance-row small{color:var(--muted);font-size:13px;overflow-wrap:anywhere}#mfit201EnduranceCard textarea{width:100%;box-sizing:border-box}@media(max-width:390px){#mfit201EnduranceCard .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}';
document.head.append(css);const obs=new MutationObserver(()=>{clean();accountDelete()});if(document.body)obs.observe(document.body,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',()=>{clean();accountDelete()});
window.mfit201RenderEndurance=render;
})();