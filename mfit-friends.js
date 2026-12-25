/* MFit v231: challenges with friends. No server: the whole challenge and one result travel inside a link or code.
   New keys: mfit_challenges_v231 [{i,t,g,s,e,n,extra:[{d,v}],fr:{pid:{n,v,d}}}], mfit_friend_id_v231, mfit_friend_name_v231 */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const TYPES={days:['Trainingstage','Tage',62,8],minutes:['Trainingsminuten','Min.',20000,300],pushups:['Liegestütze','Wdh.',50000,500],pullups:['Klimmzüge','Wdh.',20000,100],km:['Laufen und Gehen','km',2000,30],sets:['Sätze Krafttraining','Sätze',5000,60]};
const all=()=>{const v=read('mfit_challenges_v231',[]);return Array.isArray(v)?v.filter(clean):[]},save=l=>write('mfit_challenges_v231',l.slice(0,40));
const DAY=/^\d{4}-\d{2}-\d{2}$/,txt=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const span=c=>Math.round((mfitParseDate(c.e)-mfitParseDate(c.s))/864e5)+1;
function clean(c){return c&&typeof c==='object'&&/^[a-z0-9]{4,16}$/.test(c.i)&&Object.hasOwn(TYPES,c.t)&&DAY.test(c.s)&&DAY.test(c.e)&&c.e>=c.s&&span(c)<=62&&c.g>=1&&c.g<=TYPES[c.t][2];}
const pid=()=>{let v=localStorage.getItem('mfit_friend_id_v231');if(!/^[a-z0-9]{6,12}$/.test(v||'')){v=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>(x%36).toString(36)).join('');try{localStorage.setItem('mfit_friend_id_v231',v)}catch(e){}}return v;},myName=()=>txt(localStorage.getItem('mfit_friend_name_v231'),24);
function auto(c){
 const inn=x=>x.date>=c.s&&x.date<=c.e&&x.date<=todayKey(),w=workoutLogs.filter(inn),ev=read('mfit_endurance_v210',[]),e=(Array.isArray(ev)?ev:[]).filter(x=>x&&inn(x)),reps=r=>w.filter(x=>r.test(x.exercise)&&(!x.unit||x.unit==='Wdh.')).reduce((s,x)=>s+(+x.sets||1)*(+x.reps||0),0);
 if(c.t==='days')return new Set([...w,...e].map(x=>x.date)).size;
 if(c.t==='sets')return w.reduce((s,x)=>s+(+x.sets||0),0);
 if(c.t==='minutes'){const m=new Map();w.forEach(x=>m.set(x.sessionId||x.date,+x.minutes||0));return [...m.values()].reduce((s,x)=>s+x,0)+e.reduce((s,x)=>s+(+x.min||0),0);}
 if(c.t==='km')return e.filter(x=>['Laufen','Gehen'].includes(x.sport)).reduce((s,x)=>s+(+x.km||0),0);
 return reps(c.t==='pushups'?/liegest|push-?up/i:/klimmz|pull-?up|chin-?up/i);
}
const value=c=>Math.round((auto(c)+(c.extra||[]).reduce((s,x)=>s+(+x.v||0),0))*10)/10;
const status=c=>{const t=todayKey();return t<c.s?'startet am '+mfitParseDate(c.s).toLocaleDateString('de-AT',{day:'numeric',month:'short'}):t>c.e?'beendet':(n=>n===0?'letzter Tag':n===1?'noch 1 Tag':'noch '+n+' Tage')(Math.round((mfitParseDate(c.e)-mfitParseDate(t))/864e5));};
/* ---------- code ---------- */
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function dec(s){try{const m=String(s).match(/(?:#c=|MFIT-)([\w-]{20,900})/);if(!m)return null;const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(j)||j[0]!==1)return null;const c={i:String(j[1]),t:String(j[2]),g:Number(j[3]),s:String(j[4]),e:String(j[5]),n:txt(j[6],40)};if(!clean(c))return null;const p=Array.isArray(j[7])&&/^[a-z0-9]{6,12}$/.test(j[7][0])?{id:j[7][0],n:txt(j[7][1],24)||'Freund',v:Math.max(0,Math.min(TYPES[c.t][2]*2,Number(j[7][2])||0)),d:DAY.test(j[7][3])&&j[7][3]<=mfitAddDays(todayKey(),1)?j[7][3]:todayKey()}:null;return {c,p};}catch(e){return null}}
const code=c=>enc([1,c.i,c.t,c.g,c.s,c.e,c.n,[pid(),myName(),value(c),todayKey()]]);
const link=c=>location.origin+location.pathname+'#c='+code(c);
async function send(c){
 const X=s=>window.mfitTr?.(s)??s,t=myName()+' · '+X(c.n)+': '+num(value(c),1)+' / '+num(c.g)+' '+X(TYPES[c.t][1])+'\n'+X('In MFit öffnen oder dort unter „Code einfügen“ einsetzen:');
 try{if(navigator.share)await navigator.share({text:t+'\n'+link(c)});else throw Error();}catch(e){if(e.name==='AbortError')return;try{await navigator.clipboard.writeText(t+'\n'+link(c));toast('Kopiert. Füge es in deinen Chat ein.');}catch(_){const b=sheet('Code teilen','<p>Kopiere den Text und schick ihn deinen Freunden.</p><textarea rows="6" readonly></textarea>');b.querySelector('textarea').value=link(c);b.querySelector('textarea').select();}}
}
function named(run){if(myName())return run();const b=sheet('Wie heißt du?','<p>Deine Freunde sehen diesen Namen neben deinem Stand.</p><label for="cMe">Name oder Spitzname</label><input id="cMe" maxlength="24" autocomplete="nickname"><button type="button" class="m2-block" data-ok>Weiter</button>');b.querySelector('[data-ok]').onclick=()=>{const v=txt($('cMe').value,24);if(!v)return toast('Bitte einen Namen eingeben.');localStorage.setItem('mfit_friend_name_v231',v);closeSheet();run();};}
/* ---------- screens ---------- */
const table=c=>[{n:myName()||'Du',v:value(c),me:true},...Object.values(c.fr||{}).map(f=>({n:f.n,v:f.v,d:f.d}))].sort((a,b)=>b.v-a.v);
function card(){
 const l=all().sort((a,b)=>b.e.localeCompare(a.e)),t=todayKey(),on=l.filter(c=>c.e>=t),old=l.filter(c=>c.e<t).slice(0,3);
 return '<section class="m2-block-card"><div class="m2-rowhead"><h2>Challenges mit Freunden</h2></div>'+([...on,...old].map(c=>{const v=value(c);return '<button type="button" class="c-row" data-ch="'+c.i+'"><span><b>'+esc(c.n)+'</b><small>'+status(c)+(Object.keys(c.fr||{}).length?' · Platz '+(table(c).findIndex(x=>x.me)+1)+' von '+table(c).length:'')+'</small></span><em>'+num(v,1)+' / '+num(c.g)+'</em><span class="m2-bar"><span style="width:'+Math.min(100,v/c.g*100)+'%"></span></span></button>'}).join('')||'<p class="m2-empty">Starte eine Challenge und schick sie per Chat an deine Freunde. Jeder sammelt in der eigenen App.</p>')+'<div class="m2-addrow"><button type="button" data-cnew>'+ico('plus')+'Neue Challenge</button><button type="button" class="secondary" data-cpaste>Code einfügen</button></div></section>';
}
function create(){
 let t='days',d=14;const b=sheet('Neue Challenge','<h3>Was zählt?</h3><div class="f-chips" id="cT">'+Object.keys(TYPES).map(k=>'<button type="button" data-t="'+k+'">'+TYPES[k][0]+'</button>').join('')+'</div><h3>Wie lange?</h3><div class="f-chips" id="cD">'+[7,14,30].map(x=>'<button type="button" data-d="'+x+'">'+x+' Tage</button>').join('')+'</div><label for="cG">Ziel <span id="cU"></span></label><input id="cG" inputmode="numeric"><label for="cN">Name</label><input id="cN" maxlength="40"><button type="button" class="m2-block" data-ok>Challenge starten</button>',{tall:true});let own=false;
 const show=re=>{b.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===t));b.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.d===d));$('cU').textContent='in '+TYPES[t][1];if(re)$('cG').value=Math.max(1,Math.round(TYPES[t][3]*d/14));if(!own)$('cN').value=$('cG').value+' '+(t==='days'?'Trainingstage':t==='km'?'km':TYPES[t][0])+' in '+d+' Tagen';};
 $('cN').oninput=()=>own=true;$('cG').oninput=()=>show();
 b.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.t){t=x.dataset.t;show(true);}else if(x.dataset.d){d=+x.dataset.d;show(true);}else if('ok' in x.dataset){const g=Math.round(Number($('cG').value));if(!(g>=1&&g<=TYPES[t][2]))return toast('Bitte ein Ziel von 1 bis '+num(TYPES[t][2])+' eingeben.');if(t==='days'&&g>d)return toast('Mehr als '+d+' Trainingstage gehen sich nicht aus.');const c={i:Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),t,g,s:todayKey(),e:mfitAddDays(todayKey(),d-1),n:txt($('cN').value,40)||TYPES[t][0],extra:[],fr:{}};named(()=>{if(save([c,...all()])){U.refresh();detail(c.i);}});}});
 show(true);
}
function detail(i){
 const c=all().find(x=>x.i===i);if(!c)return;const T=TYPES[c.t],v=value(c),run=todayKey()>=c.s&&todayKey()<=c.e;
 const b=sheet(c.n,'<p>'+num(c.g)+' '+T[1]+' · '+T[0]+' · '+status(c)+'</p><ol class="c-table">'+table(c).map((x,k)=>'<li class="'+(x.me?'me':'')+'"><i>'+(k+1)+'</i><span><b>'+esc(x.n)+(x.me&&myName()?' (du)':'')+'</b><span class="m2-bar"><span style="width:'+Math.min(100,x.v/c.g*100)+'%"></span></span>'+(x.d?'<small>Stand '+mfitParseDate(x.d).toLocaleDateString('de-AT',{day:'numeric',month:'short'})+'</small>':'')+'</span><em>'+num(x.v,1)+'</em></li>').join('')+'</ol><button type="button" class="m2-block" data-send>'+(Object.keys(c.fr||{}).length?'Meinen Stand schicken':'Freunde einladen')+'</button>'+(run&&c.t!=='days'?'<label for="cAdd">Extra eintragen ('+T[1]+')</label><div class="h-add"><input id="cAdd" inputmode="decimal" placeholder="z. B. 20"><button type="button" class="m2-icon" data-add aria-label="Eintragen">'+ico('plus')+'</button></div>':'')+'<p class="m2-fine">Deine Trainings zählen automatisch. Den Stand deiner Freunde siehst du, wenn sie dir ihren Link schicken. Neue Links aktualisieren die Liste.</p><button type="button" class="m2-link" data-del>Challenge löschen</button>',{tall:true});
 b.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const l=all(),q=l.find(y=>y.i===i);
  if('send' in x.dataset)named(()=>send(q));
  else if('add' in x.dataset){const n=Number(String($('cAdd').value).replace(',','.'));if(!(n>0&&n<=T[2]))return toast('Bitte eine Zahl eingeben.');(q.extra??=[]).push({d:todayKey(),v:n});save(l);U.refresh();detail(i);toast(num(n,1)+' '+T[1]+' eingetragen',{label:'Rückgängig',run:()=>{const m=all();m.find(y=>y.i===i)?.extra.pop();save(m);U.refresh();if($('m2Sheet'))detail(i);}});window.mfitMore?.checkBadges();}
  else if('del' in x.dataset){save(l.filter(y=>y.i!==i));closeSheet();U.refresh();toast('Challenge gelöscht',{label:'Rückgängig',run:()=>{save([q,...all()]);U.refresh();}});}
 });
}
function receive(s){
 const r=dec(s);if(!r)return toast('Dieser Code passt nicht. Kopiere bitte den ganzen Link.');const {c,p}=r,l=all(),h=l.find(x=>x.i===c.i),mine=p&&p.id===pid();
 const put=q=>{if(p&&!mine&&(p.n!=='Freund'||p.v)){const f=(q.fr??={});if((f[p.id]&&f[p.id].d<=p.d)||(!f[p.id]&&Object.keys(f).length<30))f[p.id]={n:p.n,v:p.v,d:p.d};}};
 if(h){put(h);save(l);U.refresh();detail(h.i);toast(mine?'Das ist dein eigener Link':p?p.n+' steht bei '+num(p.v,1)+' '+TYPES[c.t][1]:'Challenge geöffnet');return;}
 const b=sheet('Challenge-Einladung','<h2>'+esc(c.n)+'</h2><p>'+(p?esc(p.n)+' lädt dich ein: ':'')+num(c.g)+' '+TYPES[c.t][1]+' ('+TYPES[c.t][0]+'), '+mfitParseDate(c.s).toLocaleDateString('de-AT',{day:'numeric',month:'long'})+' bis '+mfitParseDate(c.e).toLocaleDateString('de-AT',{day:'numeric',month:'long'})+'.</p><button type="button" class="m2-block" data-ok>Mitmachen</button><button type="button" class="secondary m2-block" data-close>Nicht jetzt</button>');
 b.querySelector('[data-ok]').onclick=()=>named(()=>{const q={...c,extra:[],fr:{}};put(q);if(save([q,...all()])){U.refresh();detail(q.i);}});
}
function paste(){const b=sheet('Code einfügen','<p>Kopiere die Nachricht deines Freundes und füge sie hier ein.</p><label for="cCode">Link oder Code</label><textarea id="cCode" rows="4"></textarea><button type="button" class="m2-block" data-ok>Übernehmen</button>');b.querySelector('[data-ok]').onclick=()=>receive($('cCode').value);}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.ch)detail(d.ch);else if('cnew' in d)create();else if('cpaste' in d)paste();});
function hash(){if(!location.hash.startsWith('#c='))return;window.mfitInvite=true;const h=location.hash;history.replaceState(null,'',location.pathname+location.search);const go=()=>{if(document.querySelector('#onboarding,.mfit-legal-gate')&&localStorage.getItem('mfit_setup_done')!=='1')return setTimeout(go,1500);receive(h);};setTimeout(go,900);}
window.addEventListener('hashchange',hash);hash();
window.mfitFriends={pid,myName,setName:v=>{try{localStorage.setItem('mfit_friend_name_v231',txt(v,24))}catch(e){}},card,receive,won:()=>all().filter(c=>value(c)>=c.g).length};U.refresh();
})();
