/* MFit v271: fibre next to protein, carbs and fat, with a daily amount and foods that bring a lot of it.
   Adults: 30 g (guiding value for Germany, Austria and Switzerland). Under 18: 2 g per MJ of the own calorie goal (EFSA).
   New key: mfit_fiber_goal_v271 "10"-"60", only when the person sets an own amount */
(function(){
'use strict';
const U=window.mfitUI,F=window.mfitFoods,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,KEY='mfit_fiber_goal_v271';
const age=()=>{try{const a=Number(JSON.parse(localStorage.getItem('mfit_profile')||'null')?.age);return a>0?a:0}catch(e){return 0}};
const auto=()=>{const a=age();return a&&a<18?Math.max(12,Math.min(30,Math.round(goals.kcal*.004184*2))):30;},own=()=>{const v=Math.round(Number(localStorage.getItem(KEY)));return v>=10&&v<=60?v:0;},goal=()=>own()||auto();
const day=k=>data.filter(e=>(e.date||todayKey())===k),sum=l=>l.reduce((a,e)=>a+(Number(e.fiber)||0),0);
const GOOD=['Vollkornbrot','Haferflocken','Linsen gekocht','Himbeeren','Kichererbsen gekocht','Vollkornnudeln gekocht','Birne','Brokkoli','Chiasamen','Erbsen grün','Apfel','Kidneybohnen gekocht'].map(n=>F.list.find(x=>x.name===n)).filter(Boolean);
function open(){
 let g=goal(),b;const k=todayKey(),l=day(k),v=sum(l),top=l.filter(e=>Number(e.fiber)>=.5).sort((a,c)=>c.fiber-a.fiber).slice(0,4),young=age()&&age()<18;
 b=sheet('Ballaststoffe','<div class="fi-t"></div><h3>Dein Tagesziel</h3><div class="fi-g"><div class="z-step"><button type="button" data-by="-1" aria-label="Weniger">−</button><b></b><button type="button" data-by="1" aria-label="Mehr">+</button></div><button type="button" class="m2-link" data-auto>Empfehlung nehmen</button></div><p class="m2-fine">'+(young?'Unter 18 hängt es davon ab, wie viel du isst. Für dich sind etwa '+auto()+' g am Tag passend.':'Für Erwachsene werden mindestens 30 g am Tag empfohlen.')+'</p>'
 +(top.length?'<h3>Heute dabei</h3><div class="fi-l">'+top.map(e=>'<div><span>'+esc(e.name)+'</span><b>'+num(e.fiber,1)+' g</b></div>').join('')+'</div>':'')
 +'<h3>Hier steckt viel drin</h3><div class="fi-l">'+GOOD.map((f,i)=>'<button type="button" data-f="'+i+'"><span><b>'+esc(f.name)+'</b><small>'+num(f.portion)+' '+f.unit+'</small></span><em>'+num(f.fiber*f.portion/100,1)+' g</em>'+ico('plus')+'</button>').join('')+'</div><h3>Gut zu wissen</h3><p>Ballaststoffe machen lange satt und tun deinem Darm und deinem Herzen gut.</p><p>Isst du bisher wenig davon, steigere dich langsam und trink genug. Sonst kann der Bauch zwicken.</p><p class="m2-fine">Bei einer Darmkrankheit oder nach einer Operation frag zuerst deinen Arzt.</p>',{tall:true});
 const show=()=>{const p=Math.min(100,v/g*100),r=Math.max(0,g-v);b.querySelector('.fi-t').innerHTML='<div><b>'+num(v,1)+' g</b><span>'+(r>0?'Noch '+num(r)+' g bis zum Ziel':'Ziel erreicht')+'</span></div><span class="m2-bar"><span style="width:'+p+'%"></span></span>';b.querySelector('.fi-g b').textContent=g+' g';b.querySelector('[data-auto]').hidden=!own();};show();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if(d.by){g=Math.max(10,Math.min(60,Math.round((g+5*d.by)/5)*5));try{localStorage.setItem(KEY,g)}catch(x){return toast('Speicher voll. Bitte zuerst ein Backup erstellen.')}show();U.refresh();}
  else if('auto' in d){localStorage.removeItem(KEY);g=auto();show();U.refresh();}
  else if(d.f)window.mfitFood.show(GOOD[d.f]);});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-fiber]'))open();});document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-fiber]')){e.preventDefault();open();}});
window.mfitFiber={goal,auto,open,sum,today:()=>sum(day(todayKey()))};
window.mfitSearch?.commands?.push(['Ballaststoffe','ballaststoff faser darm vollkorn fibre fiber клетчатка ziel wie viel',open,'Ernährung']);
U.refresh();
})();
