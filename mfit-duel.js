/* MFit v267: page for friends, 24-hour duels, two teams of the week, companions of friends.
   Everything travels inside the friends record (nickname group). New key: mfit_duel_v267 {l:{id:{f:friend,n:name,x:exercise,d:start in minutes,s:score,no,won,seen}}} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey,weekStart}=U,KEY='mfit_duel_v267',C=()=>window.mfitCircle,DAY=1440;
const X=[['Liegestütze','Wdh.','Brust'],['Kniebeugen','Wdh.','Beine'],['Plank','Sek.','Bauch'],['Crunches','Wdh.','Bauch']],I=/^[a-z0-9]{6}$/,ID=/^[a-z0-9]{6,12}$/,now=()=>Math.floor(Date.now()/6e4);
const get=()=>{let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}const o={};Object.entries(v?.l&&typeof v.l==='object'?v.l:{}).forEach(([i,q])=>{if(I.test(i)&&q&&ID.test(q.f)&&X[q.x]&&Number.isInteger(q.d))o[i]={...q,s:Number.isInteger(q.s)?q.s:-1};});return o;};
const put=l=>{const k=Object.keys(l).sort((a,b)=>l[b].d-l[a].d).slice(0,60);try{localStorage.setItem(KEY,JSON.stringify({l:Object.fromEntries(k.map(x=>[x,l[x]]))}));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
/* what friends get from me, and the check of what comes in */
const mine=()=>Object.entries(get()).filter(([,q])=>!q.no&&q.d>now()-3*DAY).sort((a,b)=>b[1].d-a[1].d).slice(0,6).map(([i,q])=>[i,q.f,q.x,q.d,q.s]);
const clean=u=>(Array.isArray(u)?u:[]).filter(q=>Array.isArray(q)&&I.test(q[0])&&ID.test(q[1])&&X[q[2]]&&Number.isInteger(q[3])&&q[3]>0&&q[3]<now()+30&&Number.isInteger(q[4])).slice(0,6).map(q=>[q[0],q[1],q[2],q[3],Math.max(-1,Math.min(999,q[4]))]);
const friends=()=>(C()?.table()||[]).filter(x=>!x.me),me=()=>window.mfitFriends.pid();
function all(){
 const l=get(),o=[];let ch=false;
 Object.entries(l).forEach(([i,q])=>{if(q.no)return;const fr=friends().find(x=>x.id===q.f),r=fr?.r.u?.find(u=>u[0]===i&&u[1]===me()),their=r?r[4]:Number.isInteger(q.t)?q.t:null,over=now()>=q.d+DAY,done=q.s>=0&&their>=0&&their!==null||over;if(r&&q.t!==r[4]){q.t=r[4];ch=true;}let res='';if(done){const a=q.s,b=their??-1;res=a<0&&b<0?'none':a>b?'win':a===b?'draw':'lose';if(their===null&&a>=0)res='none';if(res==='win'&&!q.won){q.won=todayKey();ch=true;fresh=i;}}o.push({i,...q,n:fr?.r.n||q.n,their,over,done,res,left:Math.max(0,q.d+DAY-now())});});
 if(ch)put(l);
 friends().forEach(x=>(x.r.u||[]).forEach(u=>{if(u[1]===me()&&!l[u[0]]&&u[3]>now()-DAY)o.push({i:u[0],f:x.id,n:x.r.n,x:u[2],d:u[3],s:-1,their:u[4],ask:1,left:Math.max(0,u[3]+DAY-now())});}));
 return o.sort((a,b)=>b.d-a.d);
}
let fresh='';
/* at most three duels a week bring coins */
const coins=()=>{const w={};Object.values(get()).forEach(q=>{if(q.won)w[weekStart(q.won)]=(w[weekStart(q.won)]||0)+1;});return Object.values(w).reduce((a,n)=>a+Math.min(3,n)*25,0);};
const news=()=>{try{return (window.mfitTrainer?.news()||0)+all().filter(q=>q.ask||!q.done&&q.s<0&&!q.ask||q.done&&!q.seen&&q.res&&q.res!=='none').length;}catch(e){return 0}};
const t=m=>m>=60?'noch '+Math.floor(m/60)+' Std.':'noch '+Math.max(1,m)+' Min.',val=(v,x)=>v==null||v<0?'–':num(v)+' '+X[x][1];
function row(q){
 const name='<b translate="no">'+esc(q.n)+'</b>',st=q.ask?'fordert dich heraus':q.done?{win:'Du hast gewonnen!',lose:'Dein Freund war stärker',draw:'Unentschieden',none:'Ohne Ergebnis beendet'}[q.res]:q.s<0?'Du bist dran':'Warte auf das Ergebnis';
 return '<div class="du-r '+(q.res||'')+'"><div>'+name+'<small>'+X[q.x][0]+' · '+(q.done?'beendet':t(q.left))+'</small><span>'+st+'</span></div>'+(q.done||q.s>=0?'<p><span><small>Du</small><em>'+val(q.s,q.x)+'</em></span><span><small translate="no">'+esc(q.n)+'</small><em>'+(q.done?val(q.their,q.x):'?')+'</em></span></p>':'')+(q.ask?'<div class="du-b"><button type="button" data-du="yes" data-i="'+q.i+'">Annehmen</button><button type="button" class="secondary" data-du="no" data-i="'+q.i+'">Nein, danke</button></div>':!q.done&&q.s<0?'<div class="du-b"><button type="button" data-du="go" data-i="'+q.i+'">Los geht’s</button></div>':'')+'</div>';
}
function duels(){const l=all().filter(q=>!q.done||now()-q.d<4*DAY).slice(0,6);if(fresh){fresh='';setTimeout(()=>{toast('Duell gewonnen!');window.mfitMotion?.party();},500);}return '<section class="m2-block-card du-c"><div class="m2-rowhead"><h2>Duell</h2><span>24 Stunden</span></div>'+(l.length?l.map(row).join(''):'<p class="m2-empty">Fordere einen Freund heraus. Wer in 24 Stunden mehr schafft, gewinnt 25 Münzen.</p>')+'<button type="button" class="m2-block" data-du="new">Freund herausfordern</button></section>';}
function create(){
 const fr=friends();if(!C().active()||!fr.length){toast('Lade zuerst einen Freund in deine Gruppe ein.');return C().open();}let f=fr[0].id,x=0;const b=sheet('Freund herausfordern','<h3>Wen?</h3><div class="f-chips" data-a></div><h3>Welche Übung?</h3><div class="f-chips" data-b></div><button type="button" class="m2-block" data-ok>Herausfordern</button><p class="m2-fine">Beide haben 24 Stunden Zeit und einen Versuch. Sauber zählt mehr als viel. Bei Schmerzen hör auf.</p>');
 const show=()=>{b.querySelector('[data-a]').innerHTML=fr.map(q=>'<button type="button" data-f="'+q.id+'" aria-pressed="'+(q.id===f)+'" translate="no">'+esc(q.r.n)+'</button>').join('');b.querySelector('[data-b]').innerHTML=X.map((q,i)=>'<button type="button" data-x="'+i+'" aria-pressed="'+(i===x)+'">'+q[0]+'</button>').join('');};show();
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;if(d.f){f=d.f;show();}else if(d.x){x=+d.x;show();}else if('ok' in d){const l=get();if(Object.values(l).some(y=>y.f===f&&!y.no&&now()<y.d+DAY&&y.s<0))return toast('Mit diesem Freund läuft schon ein Duell.');const i=Array.from(crypto.getRandomValues(new Uint8Array(6)),y=>(y%36).toString(36)).join('');l[i]={f,n:fr.find(y=>y.id===f).r.n,x,d:now(),s:-1};if(!put(l))return;closeSheet();C().sync(true);U.refresh();toast('Herausgefordert. Jetzt bist du dran.',{label:'Starten',run:()=>play(i)});}});
}
function play(i){const q=get()[i];if(!q||q.s>=0)return;window.mfitGames.count(q.x,v=>{const l=get();if(!l[i]||l[i].s>=0)return;l[i].s=Math.max(0,Math.min(999,Math.round(v)));if(put(l)){C().sync(true);U.refresh();toast('Dein Ergebnis zählt: '+val(l[i].s,q.x));}});}
/* ---------- two teams, made anew every week, the same on every phone ---------- */
const hash=s=>[...s].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,7);
function teams(){const l=C()?.table()||[];if(!C()?.active()||l.length<3)return null;const w=weekStart(todayKey()),s=l.slice().sort((a,b)=>hash(a.id+w)-hash(b.id+w)||(a.id<b.id?-1:1)),T=[[],[]];s.forEach((x,i)=>T[i%2].push(x));const p=T.map(q=>Math.round(q.reduce((a,x)=>a+C().points(x.r),0)/q.length));return {T,p,my:T[0].some(x=>x.me)?0:1};}
function teamCard(){const q=teams();if(!q)return C()?.active()?'<section class="m2-block-card"><div class="m2-rowhead"><h2>Team gegen Team</h2></div><p class="m2-empty">Ab 3 Leuten teilt MFit eure Gruppe jede Woche in zwei Teams.</p></section>':'';const N=['Blitz','Donner'],sum=q.p[0]+q.p[1]||1;return '<section class="m2-block-card te-c"><div class="m2-rowhead"><h2>Team gegen Team</h2><span>Diese Woche</span></div><div class="te-t">'+[0,1].map(k=>'<div class="t'+k+(q.my===k?' me':'')+'"><b>'+(k?'🌩️':'⚡')+' '+N[k]+'</b><strong>'+num(q.p[k])+'</strong><small translate="no">'+q.T[k].map(x=>x.me?window.mfitTr?.('Du')??'Du':esc(x.r.n)).join(', ')+'</small></div>').join('')+'</div><span class="te-b" aria-hidden="true"><i style="width:'+q.p[0]/sum*100+'%"></i></span><p class="m2-fine">Es zählt der Schnitt der Punkte im Team. Am Montag gibt es neue Teams.</p></section>';}
function pets(){const l=(C()?.table()||[]).filter(x=>x.r.p);if(l.length<2)return '';return '<section class="m2-block-card"><div class="m2-rowhead"><h2>Eure Begleiter</h2></div><div class="pt-al">'+l.slice(0,12).map(x=>'<div>'+window.mfitPet.art(x.r.p[0],x.r.p[1],'',x.r.p[2])+'<b translate="no">'+(x.me?window.mfitTr?.('Du')??'Du':esc(x.r.n))+'</b><small>'+window.mfitPet.stages[x.r.p[1]][1]+'</small></div>').join('')+'</div></section>';}
/* ---------- the page ---------- */
function page(){
 const h=document.getElementById('mfit197-progress-friends');if(!h)return;let el=document.getElementById('mfitFriendsPage');if(!el){h.querySelectorAll(':scope > p.muted').forEach(x=>x.remove());el=document.createElement('div');el.id='mfitFriendsPage';h.appendChild(el);}
 const on=C().active();el.innerHTML=C().card()+(window.mfitTrainer?.card()||'')+(on?duels()+teamCard()+pets():'')+(window.mfitFriends.card()||'')+(window.mfitTrainer?.tellRow()||'');
 if(!h.hidden&&on){const l=get();let ch=false;all().forEach(q=>{if(q.done&&l[q.i]&&!l[q.i].seen){l[q.i].seen=1;ch=true;}});if(ch)put(l);}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-du]');if(!b)return;const {du,i}=b.dataset;if(du==='new')return create();if(du==='go')return play(i);const q=all().find(x=>x.i===i&&x.ask);if(!q)return;const l=get();l[i]={f:q.f,n:q.n,x:q.x,d:q.d,s:-1,...(du==='no'?{no:1}:{})};if(put(l)){C().sync(true);U.refresh();if(du==='yes')play(i);}});
window.mfitDuel={mine,clean,all,coins,news,teams,page,create,kinds:X};
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Freund herausfordern','duell gegen freund wette battle',create,'Freunde'],['Team gegen Team','gruppe teams mannschaft freunde',()=>window.mfit194Navigate('progress','friends'),'Freunde']);
U.refresh();
})();
