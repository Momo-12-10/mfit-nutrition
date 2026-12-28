/* MFit: short explanations, folded in where they are needed: at the exercise, in the exercise menu of a running workout and on the plan page.
   Checked against the ACSM position stand on resistance training 2026 (about 10 sets per muscle and week, twice a week, strength with about 80 %,
   no clear plus from going to failure) and two reviews on the order of strength and endurance (2017). No storage. */
(function(){
'use strict';
const T={
 lift:['Heben, halten, senken','Beim Heben wird der Muskel kürzer. Beim Senken arbeitet er weiter, während er länger wird. Lass das Gewicht also nicht fallen, sondern führ es langsam zurück.'],
 grow:['So wachsen Muskeln','Rund 10 Sätze pro Muskel und Woche sind ein guter Richtwert. Verteil sie auf mindestens zwei Tage.'],
 power:['So wirst du stärker','Schweres Gewicht, etwa 80 % von deinem Maximum, 2 bis 3 Sätze pro Übung und lange Pausen. Fang damit erst an, wenn die Technik sitzt.'],
 limit:['Muss ich bis ans Limit gehen?','Nein. Hör auf, wenn noch ein, zwei saubere Wiederholungen gehen.'],
 more:['Wann mehr Gewicht?','Erst wenn sich das jetzige Gewicht in allen Sätzen sicher anfühlt.'],
 order:['Was kommt zuerst?','Was viel Konzentration braucht, also Technik und Gleichgewicht. Ist dir Kraft wichtig, trainier sie vor der Ausdauer.'],
 arm:['Bizeps und Trizeps','Der Bizeps beugt den Arm, der Trizeps streckt ihn. Während der eine Pause macht, kann der andere arbeiten.'],
 calf:['Zwei Wadenmuskeln','Der obere läuft über Knie und Fuß, der tiefe nur über den Fuß. Darum fühlt sich Wadenheben im Sitzen anders an als im Stehen.'],
 side:['Schräge Bauchmuskeln','Sie drehen den Rumpf und neigen ihn zur Seite. Der quere Bauchmuskel darunter hält wie ein Gürtel.']};
const html=keys=>keys.map(k=>'<details class="kw"><summary>'+T[k][0]+'</summary><p>'+T[k][1]+'</p></details>').join('');
const CALF=/^calf(?!Stretch)/,SIDE=/^(russianTwist|sidePlank|sidePlankKnee|rotThrow|cableTwist)$/,STILL=/hold|hang|stretch|plank|handstand|pike$|lsit|lever|pose|cobra|butterfly|hipflexor|threadtwist|figurefour|crossarm|deepsquat|mobility|stand$|walk|farmer|sprint|skater|cmj|broad|pogo|circle|swing|torso|catcow|chestpass|rotthrow|kneelift/i;
/* what fits one exercise: something about its muscle first, then lifting and lowering */
function keys(name,muscle){const id=window.mfit3D?.find(name)||'',k=[];if(CALF.test(id))k.push('calf');else if(SIDE.test(id))k.push('side');else if(/^(Bizeps|Trizeps)$/.test(muscle||''))k.push('arm');if(id&&!STILL.test(id))k.push('lift');return k;}
const exercise=(name,muscle)=>{const k=keys(name,muscle);return k.length?'<h3>Gut zu wissen</h3>'+html(k):'';};
/* last card of the plan page */
let el=null;function plan(page){if(!page)return;if(!el){el=document.createElement('section');el.id='mfitKnow';el.className='m2-block-card';el.innerHTML='<h2>Gut zu wissen</h2>'+html(['grow','power','limit','more','order']);}if(page.lastElementChild!==el)page.append(el);}
const show=()=>{window.mfit194Navigate('training','plan');setTimeout(()=>{plan(document.getElementById('mfit197-training-plan'));el?.scrollIntoView({block:'start'});},200);};
window.mfitKnow={T,html,keys,exercise,plan};
window.mfitSearch?.commands?.push(['Gut zu wissen','erklärung muskelaufbau kraft sätze pro woche limit steigern reihenfolge pause wissen lernen',show,'Training']);
window.mfitUI.refresh();
})();
