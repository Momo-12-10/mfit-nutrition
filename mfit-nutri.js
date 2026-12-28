/* MFit: "Was fehlt mir?" – how much fibre is missing today and a few foods with a normal portion that close the gap.
   Leaves out what is on the list "Was ich nicht esse". Values without a statement are named, never counted as 0. No storage of its own. */
(function(){
'use strict';
const U=window.mfitUI,F=window.mfitFoods,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U;
/* everyday foods with a lot of fibre, ready to eat or quickly cooked; portion and value come from the food table */
const POOL=['Vollkornbrot','Dinkelvollkornbrot','Roggenbrot','Pumpernickel','Knäckebrot Roggen','Vollkorntoast','Haferflocken','Müsli ungesüßt','Vollkornnudeln gekocht','Vollkornreis gekocht','Quinoa gekocht','Hirse gekocht','Buchweizen gekocht','Bulgur gekocht','Kichererbsennudeln gekocht','Linsennudeln gekocht','Linsen gekocht','Rote Linsen gekocht','Kichererbsen gekocht','Kidneybohnen gekocht','Weiße Bohnen gekocht','Schwarze Bohnen gekocht','Käferbohnen gekocht','Edamame','Hummus','Himbeeren','Brombeeren','Heidelbeeren','Erdbeeren','Birne','Apfel','Orange','Kiwi','Banane','Avocado','Feigen getrocknet','Pflaumen getrocknet','Medjool-Datteln','Brokkoli','Erbsen grün','Kohlsprossen','Karotte','Grünkohl','Fenchel','Fisolen','Süßkartoffel','Mais aus der Dose','Rote Rüben gekocht','Paprika rot','Sauerkraut','Erdäpfel gekocht','Mandeln','Walnüsse','Haselnüsse','Chiasamen','Leinsamen','Kürbiskerne'].map(n=>F.list.find(f=>f.name===n)).filter(Boolean);
const part=f=>f.portion||100,gain=(f,k)=>(Number(f[k])||0)*part(f)/100;
const eaten=()=>data.filter(e=>(e.date||todayKey())===todayKey());
/* 4 foods: enough of the nutrient, not too many kcal, from different groups, not what was eaten already */
function suggest(k,gap,skip=[],n=4){
 const had=new Set(eaten().map(e=>e.name)),left=Math.max(250,goals.kcal-eaten().reduce((s,e)=>s+(+e.kcal||0),0));
 const l=POOL.filter(f=>gain(f,k)>=2&&!skip.includes(f.name)&&(window.mfitDiet?.ok(f)??true)).map(f=>{const g=gain(f,k),kc=f.kcal*part(f)/100;return {f,g,s:Math.min(g,gap,9)*10-Math.max(0,kc-left)/8-kc/25-(had.has(f.name)?25:0)};}).sort((a,b)=>b.s-a.s);
 const o=[],cats=new Set();for(const x of l){if(o.length>=n)break;if(!cats.has(x.f.cat)){cats.add(x.f.cat);o.push(x);}}
 for(const x of l){if(o.length>=n)break;if(!o.includes(x))o.push(x);}
 return o.slice(0,n);
}
const label=f=>window.mfitPlate?.label(f.name)||f.name,portion=f=>f.label&&!/^(Portion|Glas)$/.test(f.label)?'1 '+f.label+' ('+num(part(f))+' '+f.unit+')':num(part(f))+' '+f.unit;
function open(){
 let skip=[],rows=[];const b=sheet('Was fehlt mir?','<div class="nu"></div>',{tall:true}),el=b.querySelector('.nu');
 const show=()=>{
  const l=eaten(),goal=window.mfitFiber.goal(),v=window.mfitFiber.sum(l),gap=Math.max(0,goal-v),miss=[...new Set(window.mfitFiber.gaps(l).map(e=>e.name))].length,done=gap<.5;
  const before=rows.map(x=>x.f.name);rows=done?[]:suggest('fiber',gap,skip);if(!done&&!rows.length&&skip.length){/* all seen: start again, but not with the same ones */skip=before;rows=suggest('fiber',gap,skip);if(!rows.length){skip=[];rows=suggest('fiber',gap);}}
  el.innerHTML='<h3>Ballaststoffe heute</h3><div class="fi-t"><div><b>'+(miss?'≥ ':'')+num(v,1)+' g</b><span>'+(done?'Ziel erreicht':'von '+num(goal)+' g')+'</span></div><span class="m2-bar"><span style="width:'+Math.min(100,v/goal*100)+'%"></span></span></div>'
  +(done?'<p>Für heute passt es. Iss einfach, worauf du Lust hast.</p>':!l.length?'<p>Heute ist noch nichts eingetragen. Das sind gute Ideen für den Anfang.</p>':'<p>Dir fehlen noch etwa <b>'+num(Math.ceil(gap))+' g</b>.</p>')
  +(miss&&!done?'<p class="m2-fine">'+(miss===1?'Bei einem Produkt':'Bei '+miss+' Produkten')+' fehlt die Angabe. Vielleicht hast du schon mehr gegessen.</p>':'')
  +(rows.length?'<h3>Das hilft dir jetzt</h3>'+rows.map((x,i)=>'<div class="f-row"><button type="button" class="f-main" data-nf="'+i+'"><b>'+esc(label(x.f))+'</b><small>'+portion(x.f)+' · '+num(x.f.kcal*part(x.f)/100)+' kcal</small></button><em class="nu-g">+'+num(x.g,1)+' g</em><button type="button" class="m2-icon" data-na="'+i+'" aria-label="'+esc(label(x.f))+' eintragen">'+ico('plus')+'</button></div>').join('')+'<button type="button" class="secondary m2-block" data-more>Andere zeigen</button>':done?'':'<p class="m2-empty">Zu deiner Liste passt gerade kein Vorschlag.</p>')
  +(gap>12&&l.length?'<p class="m2-fine">Du musst nicht alles heute schaffen. Steigere dich langsam und trink genug dazu.</p>':'')
  +'<button type="button" class="p-link nu-v" data-vita>'+ico('food')+'<span><b>Vitamine und Mineralstoffe</b><small>Durchschnitt der letzten 7 Tage</small></span>'+ico('right')+'</button><button type="button" class="p-link nu-v" data-salt>'+ico('food')+'<span><b>Salz</b><small>Heute und woher es kommt</small></span>'+ico('right')+'</button>'+(window.mfitDiet?.link('nutri')||'')+'<button type="button" class="m2-link" data-fiber>Ziel ändern und mehr erfahren</button><p class="m2-fine">Das ist ein Richtwert aus deinen Einträgen, keine medizinische Aussage.</p>';
 };show();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.na){const x=rows[d.na],undo=window.mfitFood.log([[x.f,part(x.f)]]);skip=[];show();toast(label(x.f)+' eingetragen',{label:'Rückgängig',run:()=>{undo();if(b.isConnected)show();}});}
  else if(d.nf)window.mfitFood.show(rows[d.nf].f);
  else if('more' in d){skip.push(...rows.map(x=>x.f.name));show();}});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-missing]'))open();});
window.mfitNutri={open,suggest,pool:POOL};
window.mfitSearch?.commands?.push(['Was fehlt mir?','ballaststoffe fehlen mangel nahrstoffe was soll ich essen lucke',open,'Ernährung']);
U.refresh();
})();
