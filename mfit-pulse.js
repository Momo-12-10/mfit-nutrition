/* MFit: heart rate zones after Karvonen. Nothing that is typed in here is kept: no storage, no cloud, gone when the sheet closes.
   Highest pulse: 208 - 0.7 x age (Tanaka 2001), the same for men and women. Zones: share of the heart rate reserve, ACSM.
   The formulas are often about 10 beats off, so the talk test stands next to every zone. */
(function(){
'use strict';
const U=window.mfitUI,{sheet,ico,num}=U;
/* [name, from, to (share of the reserve), how it feels, class] */
const Z=[['Locker',.30,.40,'Du kannst dich ganz normal unterhalten.','a'],['Mittel',.40,.60,'Reden geht, singen nicht.','b'],['Anstrengend',.60,.90,'Ganze Sätze gehen nicht mehr.','c'],['Fast maximal',.90,1,'Reden geht nicht mehr. Nur sehr kurz.','d']];
const maxOf=age=>Math.round(208-.7*age);
/* beats of every zone without gaps; the last one is open */
function zones(age,rest,own){const mx=own||maxOf(age),at=p=>Math.round(rest+(mx-rest)*p);return {max:mx,z:Z.map(([n,a,b],i)=>[at(a),i===Z.length-1?0:at(b)-1])};}
const age=()=>{try{const a=Number(JSON.parse(localStorage.getItem('mfit_profile')||'null')?.age);return a>=14&&a<=100?a:''}catch(e){return ''}};
function open(){
 const b=sheet('Puls-Bereiche','<div class="pu"><p>Sieh, bei welchem Puls du locker, mittel oder anstrengend trainierst.</p><div class="grid m2-keep2"><div><label for="puA">Alter</label><input id="puA" type="number" inputmode="numeric" min="14" max="100" autocomplete="off" value="'+age()+'"></div><div><label for="puR">Ruhepuls</label><input id="puR" type="number" inputmode="numeric" min="30" max="130" autocomplete="off" placeholder="z. B. 60"></div></div><p class="m2-fine">Ruhepuls messen: morgens im Liegen 30 Sekunden zählen, mal 2.</p>'
 +'<details class="pu-o"><summary>Ich kenne meinen Maximalpuls</summary><label for="puM">Eigener Maximalpuls</label><input id="puM" type="number" inputmode="numeric" min="120" max="230" autocomplete="off"><p class="m2-fine">Nur eintragen, wenn er ärztlich oder bei einem Test gemessen wurde. Bitte nicht selbst austesten.</p></details>'
 +'<div class="su-w"><b>Der Rechner passt nicht für alle</b><p>Betablocker und manche andere Medikamente senken den Puls, dann stimmen die Zahlen nicht. Bei Herzproblemen, in der Schwangerschaft oder bei Beschwerden frag zuerst deinen Arzt.</p></div><div class="pu-r" aria-live="polite"></div>'
 +'<details><summary>So wird gerechnet</summary><p class="m2-fine">Maximalpuls: 208 minus 0,7 mal Alter. Davon wird der Ruhepuls abgezogen. Von diesem Rest nimmt MFit den Anteil des Bereichs und zählt den Ruhepuls wieder dazu (Karvonen-Formel).</p></details><p class="m2-fine">Nichts davon wird gespeichert.</p></div>',{tall:true}),q=s=>b.querySelector(s),val=s=>{const x=q(s),v=x.value.trim();return x.validity?.badInput?NaN:v===''?null:Math.round(Number(v.replace(',','.')));};
 const show=()=>{
  const a=val('#puA'),r=val('#puR'),teen=a!==null&&a<18,o=q('.pu-o');o.hidden=teen;const m=teen?null:val('#puM'),out=q('.pu-r'),say=t=>{out.innerHTML='<p class="m2-empty">'+t+'</p>';};
  if(a===null||r===null)return say('Trag Alter und Ruhepuls ein.');
  if(!(a>=14&&a<=100))return say('Bitte ein Alter zwischen 14 und 100 eintragen.');
  if(!(r>=30&&r<=130))return say('Bitte einen Ruhepuls zwischen 30 und 130 eintragen.');
  if(m!==null&&!(m>=120&&m<=230))return say('Bitte einen Maximalpuls zwischen 120 und 230 eintragen.');
  const R=zones(a,r,m);if(R.max-r<40)return say('Ruhepuls und Maximalpuls passen nicht zusammen. Bitte prüfen.');
  out.innerHTML=(r>100||r<40?'<div class="su-w"><b>Auffälliger Ruhepuls</b><p>Miss noch einmal in Ruhe. Bleibt er über 100 oder unter 40, frag deinen Arzt.</p></div>':'')
  +'<div class="m2-rowhead"><h3>Deine Bereiche</h3><span>Schläge pro Minute, ungefähr</span></div><ul class="pu-z">'+Z.map((z,i)=>'<li class="'+z[4]+'"><span><b>'+z[0]+'</b><small>'+z[3]+'</small></span><em translate="no">'+(R.z[i][1]?num(R.z[i][0])+'–'+num(R.z[i][1]):num(R.z[i][0])+'+')+'</em></li>').join('')+'</ul>'
  +'<p class="pu-m"><span>'+(m?'Dein Maximalpuls':'Geschätzter Maximalpuls')+'</span> <b>'+num(R.max)+'</b></p>'
  +'<p>'+(teen?'Du wächst noch, deshalb sind die Zahlen besonders ungenau. Richte dich lieber danach, wie gut du reden kannst.':'Die Zahlen liegen oft um 10 Schläge daneben. Fühlt es sich anders an, zählt dein Gefühl.')+'</p><p class="m2-fine">Bei Schmerzen in der Brust, Schwindel oder starker Atemnot sofort aufhören und Hilfe holen.</p>';
 };
 b.addEventListener('input',show);show();
}
const row=()=>'<button type="button" class="m2-block-card v7-row" data-pulse><i class="v7-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20.500 4.700 13a4.700 4.700 0 0 1 6.600-6.700l.7.700.7-.700A4.700 4.700 0 0 1 19.300 13z"/><path d="M7.500 12.200h2.300l1.400-2.400 1.900 4.400 1.300-2h2.100"/></svg></i><span><b>Puls-Bereiche</b><small>Wie anstrengend ist dein Training?</small></span>'+ico('right')+'</button>';
document.addEventListener('click',e=>{if(e.target.closest('[data-pulse]'))open();});
window.mfitSearch?.commands?.push(['Puls-Bereiche','herzfrequenz karvonen ruhepuls maximalpuls zone ausdauer cardio laufen rechner',open,'Ausdauer']);
window.mfitPulse={open,row,zones,maxOf};window.mfitUI.refresh();
})();
