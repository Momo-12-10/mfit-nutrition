/* MFit v231: start options (time, easier day), own templates. New keys: mfit_templates_v231 */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,mapMuscle}=U,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const templates=()=>{const v=read('mfit_templates_v231',[]);return Array.isArray(v)?v.filter(t=>t&&t.id&&Array.isArray(t.ex)):[]};
const LEGS=['Beine','Gesäß','Waden'];
const secs=e=>{const n=Number((String(e.reps).match(/\d+/g)||[10]).at(-1)),w=e.unit==='Min.'?n*60:e.unit==='Sek.'?n+10:n*3.500+8;return e.sets*(w+(Number(e.rest)||90));};
const minutes=ex=>Math.max(5,Math.round((ex.reduce((s,e)=>s+secs(e),0)+ex.length*45+180)/300)*5);
/* shorten: first fewer sets on later exercises, then leave out the last ones */
function shorten(ex,max){
 const o=ex.map(e=>({...e,sets:Number(e.sets)||3}));let g=0;const t=()=>(o.reduce((s,e)=>s+secs(e),0)+o.length*45+180)/60;
 while(t()>max+2&&g++<200){let i=-1;for(let k=o.length-1;k>=0;k--)if(o[k].sets>2){i=k;break;}if(i>=0&&o.some(e=>e.sets>2)){o[i].sets--;continue;}if(o.length>2){o.pop();continue;}const m=o.findIndex(e=>e.sets>1);if(m<0)break;o[m].sets--;}
 return o;
}
function easier(ex,legsOnly){return ex.map(e=>{const leg=LEGS.includes(mapMuscle(e.muscle));if(legsOnly&&!leg)return e;return {...e,sets:Math.max(1,Math.ceil((Number(e.sets)||3)/2))};}).filter(e=>!(legsOnly&&/sprung|jump|pogo|nordic/i.test(e.name)));}
function match(){const own=window.mfitCalendar?.matchSoon(),m1=String((read('mfit_matchday_v1',{})||{}).date||'').slice(0,10),d=[own,m1>=U.todayKey()?m1:null].filter(Boolean).sort()[0];if(!d)return null;const k=String(d).slice(0,10),n=Math.round((mfitParseDate(k)-mfitParseDate(U.todayKey()))/864e5);return n>=0&&n<=2?{n,text:n===0?'Heute ist Spieltag':n===1?'Morgen ist Spieltag':'In 2 Tagen ist Spieltag'}:null;}
function prestart(title,ex,o={}){
 const sk=o.stretch,sm=sk&&window.mfitCircuit?.stretchMin(sk);
 if(window.mfitSession.active()||!ex.length)return window.mfitSession.start(title,ex);
 const bd=window.mfitBody?.adapt(ex),orig=ex;if(bd)ex=bd.ex;
 const full=minutes(ex),mt=ex.some(e=>LEGS.includes(mapMuscle(e.muscle)))?match():null,rec=recoveryLogs.find(x=>x.date===U.todayKey()),low=rec&&(rec.energy<=4||rec.soreness>=7);let max=0,easy=!!mt||!!low;
 const opts=[15,30,45].filter(x=>x<full-4),b=sheet(title,''+(bd?'<label class="t-check"><input type="checkbox" id="tBody" checked><span><b>'+esc(bd.why)+'</b><small>'+bd.log.map(l=>esc(l[0])+(l[1]?' → '+esc(l[1]):' fällt weg')).join('<br>')+'</small></span></label>':'')+'<h3>Wie viel Zeit hast du?</h3><div class="f-chips t-time">'+opts.map(x=>'<button type="button" data-t="'+x+'">'+x+' Min.</button>').join('')+'<button type="button" data-t="0">Alles (ca. '+full+' Min.)</button></div><label class="t-check"><input type="checkbox" id="tEasy"'+(easy?' checked':'')+'><span><b>'+(mt?'Beine schonen':'Heute lockerer')+'</b><small>'+(mt?mt.text+'. Beinübungen werden halbiert, Sprünge fallen weg.':low?'Dein Check-in war niedrig. Halb so viele Sätze reichen heute.':'Halb so viele Sätze')+'</small></span></label><label class="t-check"><input type="checkbox" id="tWarm"'+((sk?localStorage.getItem('mfit_stretch_first_v247')!=='0':localStorage.getItem('mfit_warm_v267')!=='0')?' checked':'')+'><span><b>'+(sk?'Zuerst dehnen':'Zuerst aufwärmen')+'</b><small>'+(sk?(sk==='ober'?'Oberkörper':'Unterkörper')+', '+sm+' Minuten mit Figur und Stimme':'3 Minuten mit Figur und Stimme</small><small class="t-w">'+(window.mfitCircuit?.warmList(ex)||[]).map(x=>'<span>'+x+'</span>').join(', '))+'</small></span></label><ol class="m2-exlist plain" id="tList"></ol><button type="button" class="m2-block" data-go>'+ico('play')+'Los geht es</button>',{tall:true});
 let cur=ex;const show=()=>{cur=easy?easier(ex,!!mt):ex;if(max)cur=shorten(cur,max);b.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',Number(x.dataset.t)===max));$('tList').innerHTML=cur.map(e=>'<li>'+mfitFigure(e.name,e.muscle,'xs')+'<span>'+esc(e.name)+'</span><em>'+e.sets+' × '+esc(e.reps)+(e.unit&&e.unit!=='Wdh.'?' '+e.unit:'')+'</em></li>').join('')+'<li class="t-sum"><span>'+cur.length+' Übungen</span><em>ca. '+minutes(cur)+' Min.</em></li>';};
 b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{max=Number(x.dataset.t);show();});if(bd)$('tBody').onchange=e=>{ex=e.target.checked?bd.ex:orig;show();};$('tEasy').onchange=e=>{easy=e.target.checked;show();};b.querySelector('[data-go]').onclick=()=>{const w=$('tWarm').checked;localStorage.setItem(sk?'mfit_stretch_first_v247':'mfit_warm_v267',w?'1':'0');closeSheet();if(w&&sk)window.mfitCircuit.stretch(sk,title,cur);else if(w&&window.mfitCircuit)window.mfitCircuit.warm(title,cur);else window.mfitSession.start(title,cur);};show();
}
/* ---------- templates ---------- */
function saveTemplate(name,ex,id){
 const t={id:id||Date.now(),name:name==='Freies Training'?'Mein Training':name,ex:ex.map(e=>({...e}))},b=sheet(id?'Vorlage bearbeiten':'Neue Vorlage','<label for="tName">Name</label><input id="tName" maxlength="50" value="'+esc(t.name)+'" placeholder="z. B. Oberkörper"><div id="tEx"></div><button type="button" class="secondary m2-block" data-add>'+ico('plus')+'Übung hinzufügen</button><button type="button" class="m2-block" data-ok>Vorlage speichern</button>'+(id?'<button type="button" class="m2-link" data-del>Vorlage löschen</button>':''),{tall:true});
 const keep=()=>{t.name=$('tName').value;b.querySelectorAll('[data-k]').forEach(i=>{t.ex[i.dataset.i][i.dataset.k]=i.dataset.k==='sets'?Math.max(1,Math.min(12,Number(i.value)||3)):i.value.trim()||'10';});};
 const show=()=>{$('tEx').innerHTML=t.ex.map((e,i)=>'<div class="t-ex">'+mfitThumb(e.name)+'<div><b>'+esc(e.name)+'</b><div class="t-in"><input inputmode="numeric" aria-label="Sätze" value="'+esc(e.sets)+'" data-k="sets" data-i="'+i+'"><span>×</span><input aria-label="Wiederholungen oder Dauer" value="'+esc(e.reps)+'" data-k="reps" data-i="'+i+'"><span>'+esc(e.unit||'Wdh.')+'</span></div></div><button type="button" class="m2-icon ghost" data-up="'+i+'" aria-label="Nach oben"'+(i?'':' disabled')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14.500 6-6 6 6"/></svg></button><button type="button" class="m2-icon ghost" data-x="'+i+'" aria-label="'+esc(e.name)+' entfernen">'+ico('x')+'</button></div>').join('')||'<p class="m2-empty">Füge deine ersten Übungen hinzu.</p>';};
 b.addEventListener('click',ev=>{const k=ev.target.closest('button');if(!k)return;const d=k.dataset;
  if('add' in d){keep();window.mfitSession.pick(x=>saveTemplate(t.name,[...t.ex,{name:x.name,muscle:x.muscle,unit:x.unit||'Wdh.',hint:x.hint,sets:3,reps:x.reps||'10'}],id));}
  else if(d.up){keep();const i=Number(d.up);[t.ex[i-1],t.ex[i]]=[t.ex[i],t.ex[i-1]];show();}
  else if(d.x){keep();t.ex.splice(d.x,1);show();}
  else if('del' in d){const l=templates(),i=l.findIndex(x=>x.id===id),o=l.splice(i,1)[0];write('mfit_templates_v231',l);closeSheet();U.refresh();toast('Vorlage gelöscht',{label:'Rückgängig',run:()=>{const n=templates();n.splice(i,0,o);write('mfit_templates_v231',n);U.refresh();}});}
  else if('ok' in d){keep();if(!t.name.trim())return toast('Bitte einen Namen eingeben.');if(!t.ex.length)return toast('Bitte mindestens eine Übung hinzufügen.');const l=templates(),i=l.findIndex(x=>x.id===t.id);if(i>=0)l[i]=t;else l.unshift(t);if(write('mfit_templates_v231',l.slice(0,60))){closeSheet();U.refresh();toast('Vorlage gespeichert');}}
 });show();
}
window.mfitTrain={prestart,saveTemplate,templates,minutes,shorten,easier,match};
})();
