/* MFit: salt of today, from products that name it on the pack (scan, online search, own products).
   A food without a value is named as "keine Angabe", never counted as 0, so the sum is "at least".
   Guiding value: DGE, up to 6 g a day (from 11 years on; shown here from 15). No storage of its own. */
(function(){
'use strict';
const U=window.mfitUI,{sheet,ico,esc,num,todayKey}=U,MAX=6,has=e=>window.mfitFood.hasSalt(e);
const age=()=>{try{return Number(JSON.parse(localStorage.getItem('mfit_profile')||'null')?.age)||0}catch(e){return 0}};
const today=()=>data.filter(e=>(e.date||todayKey())===todayKey());
/* water has none worth naming, and nothing eaten with 0 kcal belongs on the list */
function result(l=today()){const m=new Map(),miss=new Set();let sum=0,n=0;for(const e of l)if(has(e)){n++;sum+=e.salt;if(e.salt>=.05)m.set(e.name,(m.get(e.name)||0)+e.salt);}else if(Number(e.kcal)>0)miss.add(e.name);return {sum,n,src:[...m].sort((a,b)=>b[1]-a[1]),miss:[...miss]};}
function open(){
 const r=result(),a=age(),limit=!a||a>=15,over=r.sum>MAX;
 sheet('Salz','<div class="sa"><h3>Salz heute</h3><div class="fi-t"><div>'+(r.n?'<b>'+(r.miss.length?'≥ ':'')+num(r.sum,1)+' g</b>':'<b class="vt-na">keine Angabe</b>')+(limit?'<span>empfohlen sind höchstens '+MAX+' g</span>':'')+'</div>'+(limit&&r.n?'<span class="m2-bar"><span style="width:'+Math.min(100,r.sum/MAX*100).toFixed(0)+'%"></span></span>':'')+'</div>'
 +(limit&&over?'<p>Heute war es mehr als empfohlen. Ein einzelner Tag macht nichts, wichtig ist, wie du meistens isst.</p>':'')
 +(!r.n?'<p>Scanne ein Produkt oder trag den Wert von der Packung ein. Dann siehst du hier, wie viel Salz drin war.</p>':'')
 +(r.src.length?'<h3>Daher kommt es</h3><div class="fi-l">'+r.src.slice(0,5).map(([n,g])=>'<div><span>'+esc(n)+'</span><b>'+num(g,1)+' g</b></div>').join('')+'</div>':'')
 +(r.miss.length?'<h3>Keine Angabe</h3><div class="fi-l">'+r.miss.slice(0,5).map(n=>'<div><span>'+esc(n)+'</span><b class="f-na">keine Angabe</b></div>').join('')+(r.miss.length>5?'<p class="m2-fine">und '+(r.miss.length-5)+' weitere</p>':'')+'</div>':'')
 +'<h3>Gut zu wissen</h3><p>MFit kennt den Wert nur von Produkten mit Angabe. Salz beim Kochen und Nachsalzen fehlt. Deine echte Menge ist deshalb meist höher.</p><p>Viel Salz steckt oft in Brot, Wurst, Käse und Fertiggerichten.</p><p class="m2-fine">Richtwert der Deutschen Gesellschaft für Ernährung (DGE). Hast du hohen Blutdruck oder eine Herz- oder Nierenkrankheit, frag deine Ärztin oder deinen Arzt.</p></div>',{tall:true});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-salt]'))open();});
window.mfitSalt={open,result};
window.mfitSearch?.commands?.push(['Salz','salz natrium kochsalz blutdruck salt sodium соль sal sel tuz',open,'Ernährung']);
})();
