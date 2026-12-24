/* MFit v254: winter and Christmas look. 1 December to 6 January Christmas, then frost until the end of February.
   New key: mfit_winter_v254 auto|on|off. Only looks, no data. */
(function(){
'use strict';
const KEY='mfit_winter_v254',root=document.documentElement;
const cfg=()=>{let v='';try{v=localStorage.getItem(KEY)}catch(e){}return ['on','off'].includes(v)?v:'auto';};
function season(d=new Date()){const c=cfg(),m=d.getMonth(),n=d.getDate();if(c==='off')return '';if(m===11||(m===0&&n<=6))return 'xmas';if(m<2)return 'frost';return c==='on'?'frost':'';}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body?.classList.contains('mfit-reduced-motion');
function apply(){const s=season();if(s)root.dataset.winter=s;else delete root.dataset.winter;if(document.body){decorate();snow();}window.mfitLookChanged?.();}
if(season())root.dataset.winter=season();

const HAT='<svg class="w-hat" viewBox="0 0 48 40" aria-hidden="true"><path d="M7 30C9 13 20 3 31 5c7 1 11 7 11 14-4-4-7-4-9-2 2 4 3 8 4 13z" fill="#d3223a"/><path d="M31 5c7 1 11 7 11 14-4-4-7-4-9-2-1-5-3-9-6-11z" fill="#a81529"/><rect x="3" y="27" width="38" height="10" rx="5" fill="#fff"/><circle cx="42" cy="21" r="5" fill="#fff"/></svg>';
function decorate(){
 const s=root.dataset.winter,b=document.querySelector('.brand-lockup');b?.querySelector('.w-hat')?.remove();if(s==='xmas')b?.insertAdjacentHTML('beforeend',eve()?PARTY:HAT);
 const o=document.getElementById('mfitWinterMode');if(o)o.value=cfg();
}
/* string of lights and the village at the end of Today, drawn here */
function lights(){
 if(root.dataset.winter!=='xmas')return '';const n=13,C=['#ff4d5e','#ffd34d','#4fd07a','#58b8ff'];let p='',b='';
 for(let i=0;i<n;i++){const x=12+i*28,y=9+Math.sin((i%4)/3*Math.PI)*11;p+=(i?' ':'')+x+','+y;b+='<g style="--d:'+(i%4)*.35+'s"><path d="M'+(x-2.5)+' '+y+'h5v4h-5z" fill="#3a5a4a"/><path class="w-b" d="M'+x+' '+(y+3.5)+'c4 0 5 4 4 7-1 3-3 4.500-4 4.500s-3-1.500-4-4.500c-1-3 0-7 4-7z" fill="'+C[i%4]+'"/></g>';}
 return '<svg class="w-lights" viewBox="0 0 360 40" aria-hidden="true"><polyline points="'+p+'" fill="none" stroke="#4c7560" stroke-width="1.600" stroke-linejoin="round"/>'+b+'</svg>';
}
/* 31 December and 1 January: fireworks over the village, party hat on the logo */
const eve=(d=new Date())=>root.dataset.winter==='xmas'&&(d.getMonth()===11&&d.getDate()===31||d.getMonth()===0&&d.getDate()===1);
const PARTY='<svg class="w-hat ny" viewBox="0 0 48 40" aria-hidden="true"><path d="M22 4 38 34 6 34z" fill="#3b6bff"/><path d="M17.500 12.500 26 31l-9 3zM27 13.500 38 34h-7z" fill="#ffd34d"/><circle cx="22" cy="5" r="4.500" fill="#ff4d8d"/><rect x="4" y="32" width="36" height="5" rx="2.500" fill="#fff"/></svg>';
const boom=()=>eve()?[[60,44,'#ffd34d',22,0],[150,34,'#ff5f8f',18,.9],[232,40,'#58d3ff',24,1.7],[286,70,'#9dff6b',15,.5],[106,78,'#c48bff',14,2.2]].map(([x,y,c,r,d])=>'<g class="w-fw" style="--d:'+d+'s;transform-origin:'+x+'px '+y+'px" stroke="'+c+'" stroke-width="2" stroke-linecap="round">'+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,q=(i%2?1:.72)*r;return '<path d="M'+(x+Math.cos(a)*r*.32).toFixed(1)+' '+(y+Math.sin(a)*r*.32).toFixed(1)+'L'+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)+'"/>';}).join('')+'<circle cx="'+x+'" cy="'+y+'" r="2.200" fill="#fff" stroke="none"/></g>').join(''):'';
function scene(){
 if(!root.dataset.winter)return '';const tree=(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-3 0h6v8h-6z" fill="#5b4030"/><path d="M0-52 15-28H8L21-9H-21L-8-28h-7z" fill="'+c+'"/><path d="M0-52 6-42q-3 3-6 0t-6 0zM-11-24 0-31l11 7q-5 4-11 0t-11 0zM-21-9l10-9q11 6 22 0l10 9q-7 4-14 0t-14 0-14 0z" fill="#fff" opacity=".92"/></g>';
 return '<svg class="w-scene" viewBox="0 0 390 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10253c"/><stop offset="1" stop-color="#2b5a86"/></linearGradient></defs><rect width="390" height="170" fill="url(#wSky)"/><circle cx="318" cy="38" r="17" fill="#fff6d8"/><circle cx="311" cy="34" r="15" fill="#17314d"/><g fill="#fff">'+[[30,24],[74,48],[120,18],[166,40],[214,20],[256,54],[352,72],[48,74],[196,66]].map(([x,y],i)=>'<circle class="w-star" style="--d:'+i*.4+'s" cx="'+x+'" cy="'+y+'" r="'+(i%3?1.1:1.700)+'"/>').join('')+'</g>'+boom()+'<path d="M0 122q60-46 130-14t120-8 140 4v66H0z" fill="#5f8fb8"/><path d="M0 138q80-34 180-8t210-10v50H0z" fill="#b9d6ea"/>'+tree(40,136,.8,'#1c5b45')+tree(72,142,1.1,'#17503c')+tree(338,132,.95,'#1c5b45')+tree(366,142,1.2,'#17503c')
 +'<g transform="translate(236 92)"><path d="M0 22h54v36H0z" fill="#7a3b2c"/><path d="M-7 24 27-4l34 28z" fill="#fff"/><path d="M40-6h8v14h-8z" fill="#5c2b20"/><g class="w-win" fill="#ffd66b"><rect x="8" y="30" width="12" height="11" rx="1.500"/><rect x="34" y="30" width="12" height="11" rx="1.500"/></g><path d="M23 40h8v18h-8z" fill="#40201a"/></g>'
 +'<path d="M0 152q100-22 200-6t190-6v30H0z" fill="#fff"/><g transform="translate(150 118)"><circle cy="28" r="15" fill="#fff" stroke="#cfe2ef"/><circle cy="6" r="10.500" fill="#fff" stroke="#cfe2ef"/><path d="M-9 0h18M-6-1v-11h12v11" stroke="#22313d" stroke-width="3" fill="#22313d"/><circle cx="-3.500" cy="5" r="1.400" fill="#22313d"/><circle cx="3.500" cy="5" r="1.400" fill="#22313d"/><path d="M0 8l9 2-9 1.500z" fill="#ff8a3d"/><path d="M-9 14q9 6 18 0" stroke="#d3223a" stroke-width="4" fill="none"/><path d="M-13 24l-14-8M13 24l14-8" stroke="#6b4a37" stroke-width="2"/></g></svg>';
}
/* ---------- snow: few flakes, 30 pictures a second, off during a workout and in the background ---------- */
let cv=null,cx=null,F=[],raf=0,last=0;
function size(){const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0);}
const busy=()=>document.hidden||document.querySelector('.m2-session.on,.z-run,.r-story');
function frame(t){
 raf=requestAnimationFrame(frame);if(t-last<32)return;const dt=Math.min(.06,(t-last)/1000);last=t;if(busy()){if(!cv.hidden)cv.hidden=true;return;}cv.hidden=false;
 cx.clearRect(0,0,innerWidth,innerHeight);cx.fillStyle=root.dataset.mfitTheme==='light'?'#8fb6d3':'#fff';
 for(const f of F){f.y+=f.v*dt;f.a+=dt*f.w;const x=f.x+Math.sin(f.a)*14;if(f.y>innerHeight+6){f.y=-6;f.x=Math.random()*innerWidth;}cx.globalAlpha=f.o;cx.beginPath();cx.arc(x,f.y,f.r,0,7);cx.fill();}
}
function snow(){
 const on=root.dataset.winter&&!calm()&&!navigator.webdriver;if(!on){if(raf)cancelAnimationFrame(raf);raf=0;cv?.remove();cv=null;return;}if(cv)return;
 cv=document.createElement('canvas');cv.id='wSnow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);cx=cv.getContext('2d');size();
 F=Array.from({length:Math.min(60,Math.round(innerWidth/9))},()=>{const r=.8+Math.random()**2*2.600;return {x:Math.random()*innerWidth,y:Math.random()*innerHeight,r,v:14+r*13,w:.4+Math.random(),a:Math.random()*6,o:.22+Math.random()*.4};});last=performance.now();raf=requestAnimationFrame(frame);
}
addEventListener('resize',()=>cv&&size());
/* ---------- words ---------- */
function greet(d=new Date()){if(root.dataset.winter!=='xmas')return null;const m=d.getMonth(),n=d.getDate();if(m===11&&n>=24&&n<=26)return ['Frohe Weihnachten','🎄'];if(m===11&&n===31)return ['Guten Rutsch','🎆'];if(m===0&&n===1)return ['Frohes neues Jahr','🥂'];return null;}
const LINES=['Draußen kalt, drinnen stark.','Kekse genießen, Training genießen. Beides geht.','Schneeflocken fangen zählt als Aufwärmen.','Winterkörper heißt: stark und gut eingepackt.','Auch der Schneemann hat klein angefangen.','Warm anziehen, warm machen, loslegen.'];
function line(k){if(!root.dataset.winter)return null;const n=Number(k.slice(-2));return n%2?null:LINES[(n/2)%LINES.length];}
/* ---------- choice in the settings ---------- */
function setting(){const s=document.getElementById('mfitThemeMode');if(!s||document.getElementById('mfitWinterMode'))return;s.insertAdjacentHTML('afterend','<label for="mfitWinterMode">Winter-Design</label><select id="mfitWinterMode"><option value="auto">Automatisch im Winter</option><option value="on">Immer an</option><option value="off">Aus</option></select>');const w=document.getElementById('mfitWinterMode');w.value=cfg();w.addEventListener('change',()=>{try{localStorage.setItem(KEY,w.value)}catch(e){}apply();window.mfitUI?.refresh();});}
document.addEventListener('DOMContentLoaded',()=>{setting();setTimeout(apply,50);});
window.mfitWinter={season:()=>root.dataset.winter||'',lights,scene,greet,line,HAT,apply};
})();
