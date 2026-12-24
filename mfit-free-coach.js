/* MFit Free Coach v200 — offline, rule-based assistant. No paid API or external AI service. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const styles=`
#mfitFreeCoachFab{position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:9998;border:0;background:var(--surface2);color:var(--text);border-radius:999px;padding:13px 17px;font-weight:750}
#mfitFreeCoach{position:fixed;z-index:9999;right:12px;bottom:calc(148px + env(safe-area-inset-bottom));width:min(420px,calc(100vw - 24px));height:min(620px,calc(100dvh - 180px));background:var(--surface2);color:var(--text);border:0;border-radius:20px;display:none;overflow:hidden;grid-template-rows:auto 1fr auto}
#mfitFreeCoach.open{display:grid}
#mfitFreeCoach header{padding:14px 16px;background:var(--surface2);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between}
#mfitFreeCoach header h2{margin:0;font-size:16px;color:var(--text)}
#mfitFreeCoach header small{display:block;color:var(--muted);font-size:13px;margin-top:3px}
#mfitFreeCoachClose{background:transparent;color:var(--text);border:0;padding:5px 10px}
#mfitFreeCoachLog{padding:14px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.mfit-free-msg{max-width:90%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;line-height:1.45;font-size:14px}
.mfit-free-msg.bot{align-self:flex-start;background:var(--surface2);border:0}
.mfit-free-msg.user{align-self:flex-end;background:var(--surface2);color:var(--text)}
#mfitFreeCoachForm{display:flex;gap:8px;padding:11px;border-top:1px solid var(--line);background:var(--surface2)}
#mfitFreeCoachInput{min-width:0;flex:1;background:var(--surface2);color:var(--text);border:1px solid #46515e;border-radius:12px;padding:12px;font:inherit}
#mfitFreeCoachForm button{background:var(--surface2);color:var(--text);border-radius:12px;padding:10px 14px}
.mfit-free-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.mfit-free-chips button{background:var(--surface2);color:var(--text);border:0;border-radius:999px;padding:7px 10px;font-size:13px}
@media(max-width:480px){#mfitFreeCoach{right:8px;bottom:calc(142px + env(safe-area-inset-bottom));width:calc(100vw - 16px);height:min(68dvh,600px)}}
`;
const style=document.createElement('style');style.textContent='@layer legacy{'+styles+'}';document.head.appendChild(style);
const fab=document.createElement('button');fab.id='mfitFreeCoachFab';fab.type='button';fab.textContent='MFit Coach';fab.setAttribute('aria-expanded','false');
const panel=document.createElement('section');panel.id='mfitFreeCoach';panel.setAttribute('aria-label','MFit Free Coach');
panel.innerHTML='<header><div><h2>MFit Coach</h2><small>Antwortet direkt auf deinem Handy</small></div><button id="mfitFreeCoachClose" type="button" aria-label="Chat schließen"><svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><div id="mfitFreeCoachLog" aria-live="polite"></div><form id="mfitFreeCoachForm"><input id="mfitFreeCoachInput" autocomplete="off" placeholder="Frag mich oder gib einen Befehl …" aria-label="Nachricht"><button type="submit">Senden</button></form>';
document.body.append(fab,panel);
const log=$('mfitFreeCoachLog');
function say(text,who='bot',chips=[]){const node=document.createElement('div');node.className='mfit-free-msg '+who;node.textContent=text;log.appendChild(node);if(chips.length){const wrap=document.createElement('div');wrap.className='mfit-free-chips';chips.forEach(([label,cmd])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>handle(cmd));wrap.appendChild(b)});log.appendChild(wrap)}log.scrollTop=log.scrollHeight}
function open(){panel.classList.add('open');fab.setAttribute('aria-expanded','true');$('mfitFreeCoachInput').focus()}
function close(){panel.classList.remove('open');fab.setAttribute('aria-expanded','false')}
fab.addEventListener('click',()=>panel.classList.contains('open')?close():open());
$('mfitFreeCoachClose').addEventListener('click',close);
function navigate(tab){if(typeof window.showTab==='function'){window.showTab(tab);return true}return false}
function click(id){const el=$(id);if(el){el.click();el.scrollIntoView({behavior:'smooth',block:'center'});return true}return false}
function text(id){return $(id)?.textContent?.trim()||'–'}
function summary(){return 'Dein aktueller Überblick laut App:\nKalorien: '+text('kcalTotal')+'\nProtein: '+text('proteinTotal')+'\nWasser: '+text('waterTotal')+'\nBallaststoffe: '+text('fiberTotal')+'\nTrainingstage (7 Tage): '+text('mfitDashWorkouts')+'\nGewicht: '+text('mfitDashWeight')+'\nDiese Werte stammen aus den Einträgen, die MFit gerade anzeigt.'}
/* English and Russian requests are mapped to the German commands below */
const ASK=[[/pain|hurt|injur|sick|medic|боль|болит|травм|лекарств/,'schmerz'],[/delete|remove|reset|restore|удал|сброс|восстанов/,'löschen'],[/(training|workout|weekly) plan|plan.*(training|workout)|план трен|составь мой план/,'erstelle meinen trainingsplan'],[/meal plan|план питания/,'erstelle meinen essensplan'],[/shopping|покуп/,'einkaufsliste öffnen'],[/recipe|рецепт/,'rezepte öffnen'],[/timer|interval|таймер|интервал/,'timer'],[/profile|профил/,'profil öffnen'],[/settings|настро/,'einstellungen öffnen'],[/values|overview|calories|how much|показател|обзор|калори|сколько/,'übersicht'],[/nutrition|food|eat|питани|еда|еду/,'ernährung öffnen'],[/training|workout|exercise|трениров|упражнен/,'training öffnen'],[/help|what can you|помо|что ты умеешь/,'hilfe'],[/^(hi|hello|hey|привет|здравств)/,'hallo']];
function understand(s){if((window.mfitLang?.()||'de')==='de')return s;return ASK.find(([r])=>r.test(s))?.[1]||s;}
function handle(raw){
 const q=String(raw||'').trim();if(!q)return;say(q,'user');
 const s=understand(q.toLowerCase());
 if(/^(hi|hallo|hey|servus|guten morgen|guten abend)/.test(s)){say('Hallo! Ich kann dir in MFit helfen, Bereiche zu öffnen, deine angezeigten Werte zusammenzufassen und vorhandene Plan-Funktionen zu starten. Was möchtest du machen?', 'bot',[['Tagesübersicht','Wie sehen meine heutigen Werte aus?'],['Trainingsplan erstellen','Erstelle meinen Trainingsplan'],['Ernährung öffnen','Öffne Ernährung']]);return}
 if(/(übersicht|werte|kalorien heute|protein heute|wie viel.*(gegessen|protein|kalorien)|fortschritt heute)/.test(s)){say(summary());return}
 if(/(ernährung öffnen|lebensmittel|essen eintragen|food öffnen)/.test(s)){navigate('track');say('Ich habe den Bereich Ernährung geöffnet. Trage Lebensmittel und Mengen ein und speichere sie dort. Ich speichere nichts ohne deine Eingabe.');return}
 if(/(training öffnen|workout öffnen|übungen öffnen)/.test(s)){navigate('fitness');say('Der Trainingsbereich ist geöffnet.');return}
 if(/(rezepte öffnen|rezeptideen)/.test(s)){navigate('recipes');say('Der Rezeptbereich ist geöffnet.');return}
 if(/(einkaufsliste öffnen|einkaufen)/.test(s)){navigate('shop');say('Deine Einkaufsliste ist geöffnet.');return}
 if(/(profil öffnen|einstellungen öffnen)/.test(s)){navigate(s.includes('profil')?'profile':'settings');say('Ich habe den passenden Bereich geöffnet. Falls die Navigation anders heißt, nutze bitte das Menü.');return}
 if(/(trainingsplan|wochenplan).*(erstellen|machen|planen)|(erstelle|mach).*(trainingsplan|wochenplan)/.test(s)){navigate('fitness');if(click('mfitTrainingPlanControls')){say('Die Trainingsplan-Einstellungen sind geöffnet. Prüfe Trainingsart, Ziel, Trainingstage und Equipment und starte dann „Meinen 7-Tage-Plan erstellen“. Ich ändere keine Trainingsdaten automatisch.')}else say('Öffne bitte den Trainingsbereich und starte dort die Planerstellung.');return}
 if(/(wochenmenü|essensplan|mahlzeitenplan).*(erstellen|machen)|(erstelle|mach).*(essensplan|wochenmenü)/.test(s)){navigate('shop');if(click('mealPlanFocus'))say('Der Bereich für deinen 7-Tage-Ernährungsplan ist geöffnet. Wähle deine Vorgaben und tippe auf „Meine Woche erstellen“.');else say('Öffne Einkaufsliste und dort den 7-Tage-Ernährungsplan.');return}
 if(/(timer|intervall)/.test(s)){navigate('fitness');if(click('mfitIntervalTimer'))say('Der Intervalltimer ist im Trainingsbereich markiert.');else say('Öffne den Trainingsbereich und suche den Intervalltimer.');return}
 if(/(hilfe|was kannst du|befehle|funktionen)/.test(s)){say('Ich bin die kostenlose MFit-Assistentin. Ich kann die vorhandenen App-Bereiche öffnen, deine sichtbaren Tageswerte zusammenfassen und vorhandene Plan-Tools starten. Ich kann keine beliebigen Fragen wie ein großes Sprachmodell beantworten und speichere oder lösche nichts eigenständig.');return}
 if(/(schmerz|verletz|krank|medizin|ciscutan|medikament)/.test(s)){say('Bei Beschwerden kann ich keine Diagnose stellen. Bei starken, zunehmenden oder anhaltenden Schmerzen bitte medizinisch abklären lassen. Ich kann dir helfen, Trainingseinträge oder ein Symptomtagebuch in MFit zu öffnen.');return}
 if(/(lösch|entfern|zurücksetz|backup wiederherstellen|cloud.*(überschreib|restore))/i.test(q)){say('Aus Sicherheitsgründen führe ich keine Löschung, Zurücksetzung oder Wiederherstellung per Chat aus. Bitte nutze dafür die jeweilige App-Funktion direkt und prüfe vorher dein Backup.');return}
 say('Dazu habe ich noch keine passende kostenlose Chat-Aktion. Ich kann aktuell deine sichtbaren Werte zusammenfassen oder vorhandene App-Bereiche öffnen. Versuch zum Beispiel: „Wie sehen meine heutigen Werte aus?“, „Öffne Ernährung“ oder „Trainingsplan erstellen“.');
}
$('mfitFreeCoachForm').addEventListener('submit',e=>{e.preventDefault();const input=$('mfitFreeCoachInput');const v=input.value;input.value='';handle(v)});
say('Hi! Frag mich nach deinen Werten oder sag mir, was ich öffnen soll.', 'bot',[['Tagesübersicht','Wie sehen meine heutigen Werte aus?'],['Trainingsplan','Erstelle meinen Trainingsplan'],['Ernährung öffnen','Öffne Ernährung'],['Einkaufsliste','Öffne Einkaufsliste']]);
})();
