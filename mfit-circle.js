/* MFit v259: friends. Private group with a ranking and a feed of trainings. Without the server part everything works by link.
   Shared: nickname, training days, minutes, sets, weekly streak, level, name and length of the last trainings. Never food, weight, pain or check-ins.
   New key: mfit_circle_v259 {code,secret,ok:was live,lk:[ids by link],on,show,ch:{id:[emoji,day]},fr:{id:record},hide:[id],seen} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey,weekStart,weekGoal}=U,shift=mfitAddDays,parse=mfitParseDate,KEY='mfit_circle_v259';
const API='https://pxakmojxstpkmfuldxlx.supabase.co/rest/v1/rpc/',PUB='sb_publishable_FxKsCX9D9SiNN1cgwDt2DA_GPs8SkW7';
const EMO=['💪','🔥','👏'],DAY=/^\d{4}-\d{2}-\d{2}$/,CODE=/^[A-Z2-9]{16}$/,ID=/^[a-z0-9]{6,12}$/,txt=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n),int=(v,m)=>Math.max(0,Math.min(m,Math.round(Number(v))||0));
const get=()=>{let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}v=v&&typeof v==='object'&&!Array.isArray(v)?v:{};const f=v.fr&&typeof v.fr==='object'?v.fr:{};return {...v,code:CODE.test(v.code||'')?v.code:'',show:v.show!==false,ch:v.ch&&typeof v.ch==='object'?v.ch:{},hide:Array.isArray(v.hide)?v.hide:[],fr:Object.fromEntries(Object.entries(f).filter(([k])=>ID.test(k)).map(([k,x])=>[k,clean(x)]).filter(x=>x[1]))};};
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify({...get(),...o}));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const rand=(n,abc)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>abc[x%32]).join(''),A32='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a32='abcdefghijklmnopqrstuvwxyz234567';
/* the secret of a group outlives leaving it: only with it the server gives the old seat back. Key: mfit_circle_keys [[code,secret]] */
const OLD='mfit_circle_keys',SEC=/^[a-z0-9]{24,64}$/,olds=()=>{let v=[];try{v=JSON.parse(localStorage.getItem(OLD))}catch(e){}return (Array.isArray(v)?v:[]).filter(x=>Array.isArray(x)&&CODE.test(x[0])&&SEC.test(x[1]))},keep=(c,s)=>{if(CODE.test(c||'')&&SEC.test(s||''))try{localStorage.setItem(OLD,JSON.stringify([[c,s],...olds().filter(x=>x[0]!==c)].slice(0,20)))}catch(e){}};
const F=()=>window.mfitFriends,me=()=>F().pid(),name=()=>F().myName(),active=()=>{const s=get();return !!(s.on&&name())};

/* ---------- own numbers ---------- */
const end=()=>{let v=[];try{v=JSON.parse(localStorage.getItem('mfit_endurance_v210'))}catch(e){}return Array.isArray(v)?v.filter(x=>x&&DAY.test(x.date)):[]};
function trainings(){const m=new Map();workoutLogs.forEach(x=>{if(!DAY.test(x.date))return;const k=x.sessionId||x.date,t=m.get(k)||{d:x.date,t:x.sessionTitle||'Training',m:+x.minutes||0,s:0};t.s+=+x.sets||0;m.set(k,t);});return [...m.values(),...end().map(x=>({d:x.date,t:(x.sport||'Ausdauer')+(+x.km?' '+num(x.km,1)+' km':''),m:+x.min||0,s:0}))].filter(x=>x.d<=todayKey());}
function mine(){
 const s=get(),all=trainings(),w=weekStart(todayKey()),now=all.filter(x=>x.d>=w),by={},g=weekGoal();all.forEach(x=>(by[weekStart(x.d)]??=new Set()).add(x.d));
 let k=(by[w]?.size||0)>=g?w:shift(w,-7),run=0;while(g&&(by[k]?.size||0)>=g&&run<520){run++;k=shift(k,-7);}
 const d=by[w]?.size||0,old=shift(todayKey(),-10);
 return clean({n:name(),w,d,m:now.reduce((a,x)=>a+x.m,0),s:now.reduce((a,x)=>a+x.s,0),k:run,g:g&&d>=g?1:0,l:window.mfitFun?.level()||1,y:window.mfitStart30?.count()||0,u:window.mfitDuel?.mine()||[],p:window.mfitPet?.share()||null,e:window.mfitTrainer?.key()||'',f:s.show?all.filter(x=>x.d>=old).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,5).map(x=>[x.d,x.t,x.m]):[],c:Object.fromEntries(Object.entries(s.ch).filter(([,v])=>Array.isArray(v)&&v[1]>=shift(todayKey(),-7)).slice(-19))});
}
/* everything from outside goes through here */
function clean(x){
 if(!x||typeof x!=='object'||Array.isArray(x))return null;const top=shift(todayKey(),1),c=x.c&&typeof x.c==='object'?x.c:{};
 return {n:txt(x.n,24)||'Freund',w:DAY.test(x.w)?x.w:'2000-01-03',d:int(x.d,7),m:int(x.m,3000),s:int(x.s,900),k:int(x.k,520),g:x.g?1:0,l:int(x.l,99)||1,y:int(x.y,30),...(window.mfitDuel?.clean(x.u).length?{u:window.mfitDuel.clean(x.u)}:{}),...(/^[\w-]{87}$/.test(x.e||'')?{e:x.e}:{}),...(window.mfitPet?.cleanShare(x.p)?{p:window.mfitPet.cleanShare(x.p)}:{}),f:(Array.isArray(x.f)?x.f:[]).filter(q=>Array.isArray(q)&&DAY.test(q[0])&&q[0]<=top).slice(0,5).map(q=>[q[0],txt(q[1],40)||'Training',int(q[2],1000)]),c:Object.fromEntries(Object.entries(c).filter(([k,v])=>ID.test(k)&&Array.isArray(v)&&EMO[v[0]]&&DAY.test(v[1])&&v[1]<=top).slice(0,20).map(([k,v])=>[k,[int(v[0],2),v[1]]]))};
}
/* training days count most, from day 5 on there is nothing extra: rest belongs to it */
const thisWeek=r=>r.w===weekStart(todayKey())?r:{...r,d:0,m:0,s:0,g:0},points=r=>{const x=thisWeek(r);return Math.min(5,x.d)*20+Math.min(40,Math.floor(x.m/10))+(x.g?20:0);};
const T={p:['Punkte',points],d:['Tage trainiert',r=>thisWeek(r).d],k:['Serie',r=>r.w>=shift(weekStart(todayKey()),-7)?r.k:0]};
function table(t='p'){const s=get();return [{id:me(),r:mine(),me:1},...Object.entries(s.fr).filter(([k])=>k!==me()&&!s.hide.includes(k)).map(([id,r])=>({id,r}))].map(x=>({...x,v:T[t][1](x.r)})).sort((a,b)=>b.v-a.v||T.p[1](b.r)-T.p[1](a.r)||(b.me?1:0)-(a.me?1:0)).map((x,i,l)=>{x.pl=i&&l[i-1].v===x.v?l[i-1].pl:i+1;return x;});}
const feed=()=>table().filter(x=>!x.me).flatMap(x=>x.r.f.map((q,i)=>({id:x.id,n:x.r.n,d:q[0],t:q[1],m:q[2],i}))).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,12);
const cheers=()=>table().filter(x=>!x.me&&x.r.c[me()]&&x.r.c[me()][1]>=shift(todayKey(),-3)).map(x=>({n:x.r.n,e:x.r.c[me()][0]}));

/* ---------- server ---------- */
let state='',busy=null,last=0,sent='',timer=0;
async function call(fn,o){
 if(window.mfitPrivate?.on())throw Error('private');let r;try{r=await fetch(API+fn,{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify(o),signal:AbortSignal.timeout?.(12000)});}catch(e){throw Error('offline');}
 if(r.ok)return r.json();let m='';try{m=JSON.stringify(await r.json())}catch(e){}throw Error(r.status===404||/PGRST202/.test(m)?'missing':/mfit_full/.test(m)?'full':/mfit_denied/.test(m)?'denied':'server');
}
async function sync(force){
 const s=get();if(!s.code||!active())return '';if(busy)return busy;const d=mine(),j=JSON.stringify(d);if(!force&&Date.now()-last<3e5&&j===sent)return state;
 busy=(async()=>{try{const l=await call('mfit_circle_sync',{p_code:s.code,p_member:me(),p_secret:s.secret,p_data:d});if(get().code!==s.code)return state;const fr={};(Array.isArray(l)?l:[]).slice(0,30).forEach(x=>{const r=clean(x?.data);if(r&&ID.test(x.id)&&x.id!==me())fr[x.id]=r;});const o=get();(o.lk||[]).forEach(k=>{if(o.fr[k]&&!fr[k])fr[k]=o.fr[k];});put({fr,ok:1});last=Date.now();sent=j;state='live';window.mfitTrainer?.pull();}catch(e){state=e.message;last=Date.now();sent=j;}finally{busy=null;}return state;})();
 return busy;
}
const soon=()=>{if(!get().code||!active())return;clearTimeout(timer);timer=setTimeout(async()=>{const before=JSON.stringify(get().fr);await sync();if(JSON.stringify(get().fr)!==before){U.refresh();paint();}},1500);};
const WHY={private:'„Nichts senden“ ist an. Deinen Stand schickst du selbst per Link.',offline:'Gerade keine Verbindung. Du siehst den letzten Stand.',missing:'Live ist noch nicht eingeschaltet. Bis dahin schickt ihr euch den Stand per Link.',full:'Diese Gruppe ist voll. Es passen 20 Leute hinein.',denied:'Diese Gruppe nimmt deinen Stand nicht an. Verlass sie und tritt neu bei.',server:'Der Server antwortet gerade nicht. Du siehst den letzten Stand.'};

/* ---------- links ---------- */
const base=()=>location.origin+location.pathname,enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
function read(s){s=String(s);const g=s.match(/(?:#g=|MFIT-G-)([A-Z2-9]{16})(?![A-Z0-9])/);if(g)return {code:g[1]};const f=s.match(/#f=([\w-]{20,3000})/);if(!f)return null;try{const j=dec(f[1]);const r=clean(j?.[2]);return j[0]===1&&ID.test(j[1])&&r?{id:j[1],r}:null;}catch(e){return null}}
const live=()=>{const s=get();return !!s.code&&state!=='missing'&&(state==='live'||!!s.ok);},link=()=>live()?base()+'#g='+get().code:base()+'#f='+enc([1,me(),mine()]);
async function send(){
 const X=s=>window.mfitTr?.(s)??s,t=live()?X('Komm in meine MFit-Gruppe. Dann sehen wir, wer diese Woche vorne liegt:'):name()+' · '+X('Mein Stand diese Woche in MFit:'),full=t+'\n'+link();
 try{if(navigator.share)await navigator.share({text:full});else throw Error();}catch(e){if(e.name==='AbortError')return;try{await navigator.clipboard.writeText(full);toast('Kopiert. Füge es in deinen Chat ein.');}catch(_){const b=sheet('Link teilen','<p>Kopiere den Text und schick ihn deinen Freunden.</p><textarea rows="5" readonly></textarea>');b.querySelector('textarea').value=full;b.querySelector('textarea').select();}}
}
/* ---------- join ---------- */
const LIST='<ul class="ci-l"><li class="y"><b>Das sehen deine Freunde</b><span>Spitzname, Trainingstage, Minuten, Sätze, Serie, Level, Begleiter, Duelle und deine letzten Trainings</span></li><li class="n"><b>Das sieht niemand</b><span>Essen, Gewicht, Fotos, Schmerzen, Supplements, E-Mail</span></li></ul>';
function join(code,from){
 const s=get(),b=sheet(code?'Einladung in eine Gruppe':'Freundesgruppe',(from?'<p><b translate="no">'+esc(from)+'</b> hat dir den Stand geschickt.</p>':'')+'<p>Vergleicht euch jede Woche und seht, was die anderen trainieren.</p>'+LIST+'<label for="ciN">Dein Spitzname</label><input id="ciN" maxlength="24" autocomplete="nickname" value="'+esc(name())+'"><label class="ci-c"><input type="checkbox" id="ciS"'+(s.show?' checked':'')+'><span>Auch zeigen, welches Training ich gemacht habe</span></label><button type="button" class="m2-block" data-ok>'+(code||from?'Mitmachen':'Gruppe starten')+'</button>'+(code||from?'':'<button type="button" class="secondary m2-block" data-cx="paste">Ich habe eine Einladung</button>')+'<p class="m2-fine">Nur wer den Link hat, kommt hinein. Du kannst jederzeit aussteigen, dann wird dein Stand gelöscht.</p>',{tall:true});
 b.querySelector('[data-ok]').onclick=async e=>{const n=txt(b.querySelector('#ciN').value,24);if(!n)return toast('Bitte einen Namen eingeben.');F().setName(n);const show=b.querySelector('#ciS').checked,btn=e.currentTarget;btn.disabled=true;
  if(!code&&from){put({on:todayKey(),show});U.refresh();return open();}
  const old=get();keep(old.code,old.secret);if(old.code&&old.code!==code)await call('mfit_circle_leave',{p_code:old.code,p_member:me(),p_secret:old.secret}).catch(()=>{});
  put({on:todayKey(),show,code:code||rand(16,A32),secret:olds().find(x=>x[0]===code)?.[1]||rand(40,a32),ok:0,...(code?{fr:{},hide:[],lk:[]}:{})});const r=await sync(true);U.refresh();if(!b.isConnected)return;
  if(r==='full'||r==='denied'){put({code:''});btn.disabled=false;return toast(WHY[r]);}open();if(!code)toast('Gruppe gestartet. Lade jetzt deine Freunde ein.');
 };
}
function receive(s){
 const r=read(s);if(!r)return false;
 if(r.code){if(r.code===get().code&&active()){open();toast('Du bist schon in dieser Gruppe');}else if(get().code&&active()&&Object.keys(get().fr).length)mfitAsk('Du bist schon in einer Gruppe. Möchtest du in die neue wechseln?','Wechseln').then(y=>y?join(r.code):open());else join(r.code);return true;}
 if(r.id===me()){toast('Das ist dein eigener Link');return true;}const fr=get().fr;if(!fr[r.id]&&Object.keys(fr).length>=30){toast('Mehr als 30 Freunde gehen nicht.');return true;}
 fr[r.id]=r.r;put({fr,lk:[...new Set([...(get().lk||[]),r.id])],hide:get().hide.filter(x=>x!==r.id)});U.refresh();if(active()){open();toast('Stand aktualisiert');}else join('',r.r.n);return true;
}
function paste(){const b=sheet('Einladung einfügen','<p>Kopiere die Nachricht deines Freundes und füge sie hier ein.</p><label for="ciP">Link oder Code</label><textarea id="ciP" rows="4"></textarea><button type="button" class="m2-block" data-ok>Übernehmen</button>');b.querySelector('[data-ok]').onclick=()=>{const v=b.querySelector('#ciP').value;if(!receive(v)){if(/#c=|MFIT-/.test(v))F().receive(v);else toast('Dieser Code passt nicht. Kopiere bitte den ganzen Link.');}};}

/* ---------- screens ---------- */
const when=d=>d>=todayKey()?'heute':d===shift(todayKey(),-1)?'gestern':parse(d).toLocaleDateString('de-AT',{weekday:'short',day:'numeric',month:'short'}),hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7),face=(x,c='')=>'<i class="ci-a '+c+'" style="--h:'+hue(x.id)+'" translate="no" aria-hidden="true">'+esc([...x.r.n][0].toUpperCase())+'</i>',nm=x=>'<b translate="no">'+esc(x.r.n)+'</b>'+(x.me?' <em>(du)</em>':'');
const unit=(t,v)=>t==='p'?(v===1?'Punkt':'Punkte'):t==='d'?(v===1?'Tag':'Tage'):(v===1?'Woche':'Wochen');
/* the companion stands on the podium; people without one get their letter */
const buddy=x=>x.r.p&&window.mfitPet?.art?'<span class="ci-b" aria-hidden="true">'+window.mfitPet.art(x.r.p[0],x.r.p[1],'',x.r.p[2])+'</span>':face(x,'big');
const daysLeft=()=>{const n=7-(parse(todayKey()).getDay()+6)%7;return n===1?'Endet heute':'Noch '+n+' Tage';};
/* one sentence: how far it is to the next place */
function chase(l){const m=l.find(x=>x.me);if(!m||l.length<2)return '';if(m.pl===1){const n=l.find(x=>!x.me);const d=m.v-n.v;return !m.v?'Trainier heute, dann führst du.':d>0?'Du führst mit '+num(d)+(d===1?' Punkt':' Punkten')+' Vorsprung.':'Gleichstand an der Spitze!';}
 const up=l.filter(x=>x.v>m.v).at(-1),d=up.v-m.v;return 'Noch '+num(d)+(d===1?' Punkt':' Punkte')+' bis Platz '+up.pl+'.';}
const line=x=>'<li class="'+(x.me?'me':'')+'"><u>'+x.pl+'</u>'+face(x)+'<div>'+nm(x)+'</div><strong>'+num(x.v)+'</strong></li>';
const podium=(l,t)=>{const p=l.slice(0,3);return p.length<2?'':'<div class="ci-p n'+p.length+'">'+[p[1],p[0],p[2]].filter(Boolean).map(x=>'<div class="p'+x.pl+(x.me?' me':'')+'">'+(x.pl===1&&x.v?'<span class="ci-k" aria-hidden="true">👑</span>':'')+buddy(x)+'<span class="ci-n">'+nm(x)+'</span><strong>'+num(x.v)+'</strong><u>'+x.pl+'</u></div>').join('')+'</div>';};
const dots=r=>'<span class="ci-d" aria-hidden="true">'+Array.from({length:7},(_,i)=>'<s class="'+(i<thisWeek(r).d?'on':'')+'"></s>').join('')+'</span>';
let tab='p';
function body(){
 const s=get(),l=table(tab),f=feed(),c=cheers(),solo=l.length<2;
 return (c.length?'<div class="ci-x">'+c.map(x=>'<p><i>'+EMO[x.e]+'</i><span><b translate="no">'+esc(x.n)+'</b> <span>feuert dich an</span></span></p>').join('')+'</div>':'')
 +(solo?'<p class="m2-empty">Noch bist du allein hier. Schick deinen Freunden den Link.</p>':'<div class="f-chips ci-t" role="group" aria-label="Rangliste">'+Object.keys(T).map(k=>'<button type="button" data-ct="'+k+'" aria-pressed="'+(k===tab)+'">'+T[k][0]+'</button>').join('')+'</div>'+podium(l,tab))
 +'<ol class="ci-r">'+l.map(x=>{const w=thisWeek(x.r);return '<li class="'+(x.me?'me':'')+'"><u>'+x.pl+'</u>'+face(x)+'<div>'+nm(x)+dots(x.r)+'<small>'+(w.d===1?'1 Tag':w.d+' Tage')+' · '+num(w.m)+' Min. · '+(w.s===1?'1 Satz':num(w.s)+' Sätze')+'</small>'+(x.r.y?'<small>Neujahrs-Challenge: '+x.r.y+' von 30</small>':'')+'</div><strong>'+num(x.v)+'<small>'+unit(tab,x.v)+'</small></strong></li>';}).join('')+'</ol>'
 +'<button type="button" class="m2-block" data-ci="send">'+(live()?'Freunde einladen':'Meinen Stand schicken')+'</button>'+(live()?'':'<button type="button" class="secondary m2-block" data-ci="paste">Link von Freunden einfügen</button>')
 +(solo?'':'<h3>Was sie machen</h3>'+(f.length?'<div class="ci-f">'+f.map(q=>{const o=s.ch[q.id],on=o&&o[1]>=q.d;return '<div>'+face({id:q.id,r:q})+'<p><b translate="no">'+esc(q.n)+'</b><span>'+esc(q.t)+'</span><small>'+when(q.d)+(q.m?' · '+num(q.m)+' Min.':'')+'</small></p>'+(q.i?'':'<span class="ci-e">'+EMO.map((e,k)=>'<button type="button" data-ch="'+q.id+'" data-e="'+k+'" aria-pressed="'+!!(on&&o[0]===k)+'" aria-label="Anfeuern">'+e+'</button>').join('')+'</span>')+'</div>';}).join('')+'</div>':'<p class="m2-empty">In den letzten Tagen hat noch niemand etwas eingetragen.</p>'))
 +'<p class="m2-fine ci-s">'+(WHY[state]||(live()?'Der Stand kommt automatisch, sobald jemand die App öffnet.':''))+'</p><p class="m2-fine">20 Punkte pro Trainingstag, höchstens 5 Tage. Dazu 1 Punkt je 10 Minuten bis 40 und 20 für dein Wochenziel. Pausen gehören dazu.</p><button type="button" class="m2-link" data-ci="set">Name und Einstellungen</button>';
}
function paint(){const b=document.querySelector('#m2Sheet .ci');if(b)b.innerHTML=body();}
function open(){
 if(!active())return join();const b=sheet('Bestenliste','<div class="ci">'+body()+'</div>',{tall:true});
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;if(d.ct){tab=d.ct;paint();}else if(d.ch){const s=get(),k=+d.e,o=s.ch[d.ch],off=o&&o[0]===k&&o[1]===todayKey();if(off)delete s.ch[d.ch];else s.ch[d.ch]=[k,todayKey()];put({ch:s.ch});if(!off){window.mfitMotion?.burst(q,null,14);toast(live()?'Angefeuert':'Angefeuert. Dein Freund sieht es mit deinem nächsten Link.');}paint();sync(true);}else if(d.ci==='send')send();else if(d.ci==='paste')paste();else if(d.ci==='set')settings();});
 if(get().code)sync(true).then(()=>{paint();});
}
function settings(){
 const s=get(),l=[...table().filter(x=>!x.me),...Object.entries(s.fr).filter(([k])=>s.hide.includes(k)).map(([id,r])=>({id,r,h:1}))],b=sheet('Name und Einstellungen',LIST+'<label for="ciN">Dein Spitzname</label><input id="ciN" maxlength="24" autocomplete="nickname" value="'+esc(name())+'"><label class="ci-c"><input type="checkbox" id="ciS"'+(s.show?' checked':'')+'><span>Auch zeigen, welches Training ich gemacht habe</span></label><button type="button" class="m2-block" data-ok>Speichern</button>'+(l.length?'<h3>Freunde ausblenden</h3><div class="ci-h">'+l.map(x=>'<label class="ci-c"><input type="checkbox" data-h="'+x.id+'"'+(x.h?' checked':'')+'><span translate="no">'+esc(x.r.n)+'</span></label>').join('')+'</div>':'')+'<button type="button" class="secondary m2-block" data-paste>Andere Einladung einfügen</button><button type="button" class="m2-link" data-out>Gruppe verlassen und meinen Stand löschen</button>',{tall:true});
 b.addEventListener('change',e=>{const h=e.target.dataset.h;if(h){const x=get().hide.filter(k=>k!==h);if(e.target.checked)x.push(h);put({hide:x});U.refresh();}});
 b.querySelector('[data-ok]').onclick=()=>{const n=txt(b.querySelector('#ciN').value,24);if(!n)return toast('Bitte einen Namen eingeben.');F().setName(n);put({show:b.querySelector('#ciS').checked});sync(true);U.refresh();open();};b.querySelector('[data-paste]').onclick=paste;
 b.querySelector('[data-out]').onclick=async()=>{if(!await mfitAsk('Gruppe wirklich verlassen? Deine Trainings bleiben in deiner App.','Verlassen',{danger:true}))return;if(await leave()){closeSheet();U.refresh();toast('Du hast die Gruppe verlassen');}else toast('Das geht nur mit Internet. Versuch es bitte später noch einmal.');};
}
/* the own row has to be gone from the server before the key to it is thrown away */
async function leave(forget){const s=get();if(s.code)try{await call('mfit_circle_leave',{p_code:s.code,p_member:me(),p_secret:s.secret});}catch(e){if(e.message!=='missing')return false;}clearTimeout(timer);if(forget)localStorage.removeItem(OLD);else keep(s.code,s.secret);localStorage.removeItem(KEY);state='';sent='';last=0;return true;}
function card(){
 soon();if(!active())return '<section class="m2-block-card ci-card"><div class="m2-rowhead"><h2>Freunde</h2></div><div class="ci-j" aria-hidden="true"><i style="--h:210">L</i><i style="--h:42">M</i><i style="--h:330">S</i></div><p>Bestenliste für dich und deine Freunde: Wer trainiert diese Woche am meisten, und was machen die anderen gerade?</p><button type="button" class="m2-block" data-cx="join">Gruppe starten</button><button type="button" class="secondary m2-block" data-cx="paste">Einladung einfügen</button></section>';
 const l=table(),c=chase(l),rest=l.slice(3,6),mi=l.findIndex(x=>x.me);if(mi>5)rest[2]=l[mi];return '<section class="m2-block-card ci-card'+(l.length>1?' ci-hero':'')+'"><div class="m2-rowhead"><h2>Bestenliste</h2><span>'+daysLeft()+'</span></div>'+(l.length>1?podium(l,'p')+(c?'<p class="ci-go">'+c+'</p>':'')+(rest.length?'<ul class="ci-r ci-mini">'+rest.map(line).join('')+'</ul>':''):'<p class="m2-empty">Noch bist du allein hier. Schick deinen Freunden den Link.</p>')+'<button type="button" class="m2-block" data-cx="open">Bestenliste öffnen</button></section>';
}
/* one line on the start page, only for people with friends in the app */
function row(){
 soon();const NW=(b,c)=>'<button type="button" class="m2-block-card ci-row" data-cx="open"><span class="ci-j" aria-hidden="true"><i style="--h:210">L</i><i style="--h:42">M</i></span><span><b>'+b+'</b><small>'+c+'</small></span>'+ico('right')+'</button>';if(!active())return NW('Trainiere mit Freunden','Gruppe starten oder Einladung einfügen');const l=table();if(l.length<2)return NW('Lade deine Freunde ein','Noch bist du allein in der Gruppe');const m=l.find(x=>x.me),f=feed().find(x=>x.d>=todayKey()),c=cheers()[0];
 return '<button type="button" class="m2-block-card ci-row" data-home="friends"><span class="ci-j">'+l.filter(x=>!x.me).slice(0,3).map(x=>face(x)).join('')+'</span><span><b>Platz '+m.pl+' von '+l.length+'</b><small>'+(c?EMO[c.e]+' <span translate="no">'+esc(c.n)+'</span> <span>feuert dich an</span>':f?'<span translate="no">'+esc(f.n)+'</span> <span>hat heute trainiert</span>':'Bestenliste diese Woche')+'</small></span>'+ico('right')+'</button>';
}
const RUN={join:()=>open(),paste,open};
document.addEventListener('click',e=>{const b=e.target.closest('[data-cx]');if(b)RUN[b.dataset.cx]();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon();});
function hash(){if(!/^#[gf]=/.test(location.hash))return;window.mfitInvite=true;const h=location.hash;history.replaceState(null,'',location.pathname+location.search);const go=()=>{if(document.querySelector('#onboarding,.mfit-legal-gate')&&localStorage.getItem('mfit_setup_done')!=='1')return setTimeout(go,1500);if(!receive(h))toast('Dieser Code passt nicht. Kopiere bitte den ganzen Link.');};setTimeout(go,1200);}
window.addEventListener('hashchange',hash);hash();
window.mfitCircle={api:call,auth:()=>{const s=get();return s.code&&active()?{p_code:s.code,p_member:me(),p_secret:s.secret}:null},enc,dec,txt,open,card,row,receive,read,clean,points,table,mine,sync,leave,hide:id=>put({hide:[...new Set([...get().hide,id])]}),link,paste,state:()=>state,active,has:()=>!!get().code};
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Freunde','bestenliste rangliste gruppe vergleichen leaderboard was machen die anderen',open,'Fortschritt'],['Einladung einfügen','freund gruppe link code beitreten',paste,'Fortschritt']);
U.refresh();
})();
