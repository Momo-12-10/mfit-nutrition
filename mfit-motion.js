/* MFit v251: movement and small celebrations. Only looks, no data. Quiet when the phone asks for less motion. */
(function(){
'use strict';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('mfit-reduced-motion')||document.documentElement.classList.contains('mfit-reduced-motion'),spring='cubic-bezier(.2,1.35,.4,1)';
/* ---------- particles ---------- */
let cv=null,cx=null,P=[],raf=0,last=0;
function layer(){if(!cv){cv=document.createElement('canvas');cv.id='fxLayer';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);cx=cv.getContext('2d');}const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0);cv.hidden=false;}
function frame(t){
 const dt=Math.min(.04,(t-last)/1000||.016);last=t;cx.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>(p.l-=dt)>0&&p.y<innerHeight+40);
 for(const p of P){p.vy+=p.g*dt;p.vx*=1-p.d*dt;p.vy*=1-p.d*.4*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.s*dt;cx.save();cx.globalAlpha=Math.min(1,p.l*2.5);cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillStyle=p.c;if(p.k==='o'){cx.beginPath();cx.arc(0,0,p.r,0,7);cx.fill();}else{cx.scale(1,Math.cos(p.a*2.3));cx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);}cx.restore();}
 if(P.length)raf=requestAnimationFrame(frame);else{raf=0;cv.hidden=true;}
}
function go(){layer();if(!raf){last=performance.now();raf=requestAnimationFrame(frame);}}
const accent=()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#a8ee3c',R=(a,b)=>a+Math.random()*(b-a);
function burst(el,color,n=14){if(calm()||!el)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,C=color?[color,'#ffffff']:[accent(),'#ffd34d','#ffffff'];for(let i=0;i<n;i++){const a=R(0,6.28),v=R(90,260);P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:420,d:2,l:R(.4,.75),a,s:0,r:R(2,4.5),k:'o',c:C[i%C.length]});}go();}
let lastParty=0;
function party(){if(calm()||Date.now()-lastParty<2500)return;lastParty=Date.now();const C=[accent(),'#ff6b8b','#4db8ff','#ffd34d','#ff9a4d','#b592ff'];for(const s of [0,1])for(let i=0;i<55;i++)P.push({x:s?innerWidth+8:-8,y:innerHeight*.62,vx:(s?-1:1)*R(120,560),vy:-R(380,900),g:900,d:1.1,l:R(1.6,3),a:R(0,6),s:R(-9,9),r:R(4,7),k:i%4?'r':'o',c:C[i%C.length]});go();navigator.vibrate?.([30,40,60]);}
/* ---------- numbers count up ---------- */
function count(b,from=0){
 if(navigator.webdriver||calm()||!b||b.childElementCount)return;const t=b.textContent,m=t.match(/^(\D*)(\d[\d\s.,\u00a0\u202f’']*)([\s\S]*)$/);if(!m||/[.,]\d{1,2}\s*$/.test(m[2]))return;const end=Number(m[2].replace(/\D/g,''));if(!(end>9))return;
 const pad=(m[2].match(/\s*$/)||[''])[0],t0=performance.now(),D=750;const f=n=>{if(!b.isConnected)return;const p=Math.min(1,(n-t0)/D),v=Math.round(from+(end-from)*(1-(1-p)**4));if(p<1){b.textContent=m[1]+v.toLocaleString('de-AT')+pad+m[3];requestAnimationFrame(f);}else b.textContent=t;};b.textContent=m[1]+Math.round(from).toLocaleString('de-AT')+pad+m[3];requestAnimationFrame(f);
}
/* ---------- a page comes in: cards one after the other ---------- */
const CARDS='.m2-hello,.m2-week,.m2-energy,.m2-train,.m2-tile,.m2-block-card,.lf-tile,.z-row>button,.z-tiles>button,.k-grid>*,.b-grid>*,.mfit197-section,.mfit193-merged-section,.recipe-card,main .card,.r-months>*,.ms-card,.h-card';
let begun=false;
function enter(){
 if(calm())return;const H=innerHeight,pg=[...document.querySelectorAll('main .mfit197-page,#mfit197TodayPanel,main > section')].filter(e=>!e.hidden&&!e.classList.contains('hidden')&&e.getClientRects().length).pop();if(!pg)return;
 /* read everything first, then move: at most eight cards that are really on the screen */
 const list=[];for(const e of pg.querySelectorAll(CARDS)){const r=e.getBoundingClientRect();if(r.top>H)break;if(r.height&&r.bottom>0&&!e.parentElement.closest('.m2-block-card,.card,.recipe-card,.mfit197-section'))list.push(e);if(list.length>7)break;}
 list.forEach((e,i)=>e.animate([{opacity:0,transform:'translate3d(0,14px,0)'},{opacity:1,transform:'none'}],{duration:260,delay:i*16,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
 if(begun)return;begun=true;pg.querySelectorAll('.m2-gaugewrap svg .fill').forEach(e=>{const d=getComputedStyle(e).strokeDasharray;if(d&&d!=='none')e.animate([{strokeDasharray:'0 '+(d.split(/[ ,]+/).pop()||'999')},{strokeDasharray:d}],{duration:800,delay:150,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'});});
}
let far=()=>{};const old=window.mfitAfterNavigate;window.mfitAfterNavigate=function(...a){const r=old?.apply(this,a);requestAnimationFrame(()=>{far();enter();});return r;};
/* ---------- taps ---------- */
const soon=(sel,f)=>setTimeout(()=>{const e=document.querySelector(sel);if(e)f(e);},30);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||calm())return;const d=b.dataset;
 if(d.a==='tick'&&b.getAttribute('aria-pressed')!=='true'){const q='.m2-session [data-a=tick][data-e="'+d.e+'"][data-s="'+d.s+'"]';soon(q,x=>{if(x.getAttribute('aria-pressed')==='true'){burst(x);x.animate([{transform:'scale(.6)'},{transform:'scale(1.25)'},{transform:'none'}],{duration:420,easing:spring});const c=document.querySelector('.m2-session [data-v=done]')?.textContent.split('/').map(Number);if(c&&c[0]===c[1]&&c[1]>0)party();}});}
 else if(d.act==='water'||d.act==='water250'){const r={getBoundingClientRect:(q=>()=>q)(b.getBoundingClientRect())};burst(r,'#4db8ff',18);soon('.m2-water .m2-big',x=>x.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'none'}],{duration:420,easing:spring}));}
 else if('habit' in d)soon('[data-habit="'+CSS.escape(d.habit)+'"]',x=>x.getAttribute('aria-pressed')==='true'&&burst(x));
 else if(b.closest('.f-row')&&b.classList.contains('m2-icon'))burst(b,null,10);
},true);
/* ---------- something to celebrate ---------- */
new MutationObserver(l=>{for(const r of l)for(const n of r.addedNodes){if(n.nodeType!==1)continue;if(n.id==='m2Sheet'&&n.querySelector('.b-new,.m2-sheet [data-share],.sm-new')||n.matches?.('.z-run')&&0)party();if(n.id==='m2Sheet'){const t=n.querySelector('.m2-sheet-head b')?.textContent||'';if([t,window.mfitDe?.(t)].includes('Training gespeichert'))party();if(!calm())[...n.querySelector('.m2-sheet-body').children].slice(0,9).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:320,delay:60+i*30,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards'}));}}}).observe(document.body,{childList:true});
let seen='';setInterval(()=>{const t=document.getElementById('m2Toast'),x=t?.classList.contains('on')?t.textContent:'';if(x&&x!==seen&&/Mission geschafft|Neue Bestzeit|geschafft|Neues Abzeichen|Ziel erreicht|New best|mission done|New badge|reached|рекорд|выполнена|Новая награда|достигнута/i.test(x))party();seen=x;const z=document.querySelector('.z-run[data-p=end]');if(z&&!z.dataset.fx){z.dataset.fx='1';party();}},700);
/* the bars at the top only get a background when content moves below them */
far=e=>{const m=document.querySelector('main');if(!e||e.target===m||e.target===document)document.body.classList.toggle('fx-scrolled',(m?.scrollTop||0)>4||scrollY>4);};document.addEventListener('scroll',far,{capture:true,passive:true});
addEventListener('load',()=>setTimeout(enter,120));
window.mfitMotion={burst,party,enter,count};
})();
/* iPhone app: the page is sometimes as much shorter than the screen as the clock bar is high, and a dark strip stays below. --edge-gap is the missing part. */
(()=>{if(!navigator.standalone||!/iPhone/.test(navigator.userAgent))return;const r=document.documentElement,set=()=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;const up=innerHeight>innerWidth,g=up?Math.max(screen.width,screen.height)-r.clientHeight:0;const short=g>=15&&g<=70;r.style.setProperty('--edge-gap',(short?g:0)+'px');r.classList.toggle('edge-short',short);};
 set();addEventListener('resize',set);addEventListener('orientationchange',()=>setTimeout(set,400));addEventListener('pageshow',set);})();
