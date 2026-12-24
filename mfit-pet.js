/* MFit v265: a small companion that grows with every training day. It never gets ill, hungry, sad or smaller. Food and weight do not count.
   New key: mfit_pet_v265 {k:kind,n:name,d:day it came,st:last stage seen,off:not on the start page} */
(function(){
'use strict';
const U=window.mfitUI,{sheet,closeSheet,toast,ico,esc,num,todayKey}=U,KEY='mfit_pet_v265',DAY=/^\d{4}-\d{2}-\d{2}$/;
const K={puschel:['Puschel',['#ffb457','#ff8f3d','#fff0d6']],moosi:['Moosi',['#8fd46a','#5fae45','#eefbdc']],blubbo:['Blubbo',['#6cc8f5','#3a9fd8','#e2f6ff']],wolla:['Wolla',['#c3a5ff','#9a78ea','#f4edff']]};
const ST=[[0,'Baby'],[3,'Knirps'],[8,'Racker'],[20,'Sportler'],[45,'Champion'],[90,'Legende']],GET=['','Stirnband','Hantel','Trikot','Umhang','Krone'];
function get(){let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}return v&&K[v.k]&&DAY.test(v.d)?{k:v.k,n:String(v.n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,16)||K[v.k][0],d:v.d,st:Math.max(0,Math.min(5,v.st|0)),off:!!v.off}:null;}
const put=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
function days(p){let e=[];try{e=JSON.parse(localStorage.getItem('mfit_endurance_v210'))||[]}catch(x){}return new Set([...workoutLogs,...(Array.isArray(e)?e:[])].map(x=>x?.date).filter(d=>DAY.test(d||'')&&d>=p.d&&d<=todayKey())).size;}
/* never goes back, also when an entry is deleted */
const stage=p=>{const n=days(p);let s=0;ST.forEach((x,i)=>{if(n>=x[0])s=i;});return Math.max(s,p.st);};

/* ---------- drawing: one body, four characters, more with every stage ---------- */
function art(k,s,m=''){
 const [a,b,c]=K[k][1],sleep=m==='sleep',joy=m==='joy',arm=s>1;
 const top={puschel:'<path d="M58 66Q34 10 56 8q22 6 28 44zM142 66q24-56 2-58-22 6-28 44z" fill="'+a+'"/><path d="M60 50q-10-28 0-32 10 8 14 30zM140 50q10-28 0-32-10 8-14 30z" fill="'+c+'"/>',moosi:'<path d="M100 46V22" stroke="'+b+'" stroke-width="6" stroke-linecap="round"/><path d="M100 26Q74 28 68 6q28-4 32 20zM100 26q26 2 32-20-28-4-32 20z" fill="'+b+'"/>',blubbo:'<path d="M100 48Q82 26 100 6q18 20 0 42z" fill="'+b+'"/><path d="M40 104Q14 88 12 116q14 12 32 6zM160 104q26-16 28 12-14 12-32 6z" fill="'+b+'"/>',wolla:'<g fill="'+c+'"><circle cx="66" cy="52" r="17"/><circle cx="86" cy="40" r="19"/><circle cx="112" cy="40" r="19"/><circle cx="134" cy="52" r="17"/></g><path d="M44 74q-22-6-24 12 14 12 28 2zM156 74q22-6 24 12-14 12-28 2z" fill="'+b+'"/>'}[k];
 const eyes=sleep?'<path d="M66 106q9 8 18 0M116 106q9 8 18 0" stroke="#1b2329" stroke-width="5" fill="none" stroke-linecap="round"/>':joy?'<path d="M66 108q9-13 18 0M116 108q9-13 18 0" stroke="#1b2329" stroke-width="5.500" fill="none" stroke-linecap="round"/>':'<g class="pt-e"><circle cx="75" cy="103" r="10" fill="#1b2329"/><circle cx="125" cy="103" r="10" fill="#1b2329"/><circle cx="78" cy="99" r="3.500" fill="#fff"/><circle cx="128" cy="99" r="3.500" fill="#fff"/></g>';
 return '<svg class="pt st'+s+'" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="184" rx="'+(44+s*4)+'" ry="8" fill="rgba(0,0,0,.18)"/><g class="pt-b">'+(s>3?'<path d="M54 118Q22 160 28 184q36 6 72 0t72 0q6-24-26-66z" fill="#d3223a"/><path d="M54 118Q40 140 34 180" stroke="#a81529" stroke-width="4" fill="none"/>':'')+top
 +'<ellipse cx="74" cy="178" rx="17" ry="10" fill="'+b+'"/><ellipse cx="126" cy="178" rx="17" ry="10" fill="'+b+'"/><path d="M100 44c42 0 62 32 62 72 0 42-24 64-62 64s-62-22-62-64c0-40 20-72 62-72z" fill="'+a+'"/><ellipse cx="100" cy="146" rx="38" ry="30" fill="'+c+'"/>'
 +(s>2?'<path d="M46 144q54 22 108 0-6 36-54 36t-54-36z" fill="#2b6fe0"/><text x="100" y="172" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">M</text>':'')
 +(arm?'<path d="M44 128q-22 4-20 '+(joy?'-22':'20')+'" stroke="'+b+'" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M156 128q22 4 20 '+(joy?'-22':'20')+'" stroke="'+b+'" stroke-width="15" fill="none" stroke-linecap="round"/><g transform="translate(176 '+(joy?100:150)+')"><rect x="-16" y="-3" width="32" height="6" rx="3" fill="#8a949b"/><rect x="-22" y="-11" width="9" height="22" rx="3" fill="#2b3338"/><rect x="13" y="-11" width="9" height="22" rx="3" fill="#2b3338"/></g>':'')
 +(s>0?'<path d="M44 84q56-22 112 0l1-14q-57-24-114 0z" fill="#ff4d5e"/><path d="M50 78q50-19 100 0" stroke="#fff" stroke-width="3" fill="none"/>':'')
 +eyes+'<circle cx="58" cy="121" r="8" fill="#ff7b8f" opacity=".5"/><circle cx="142" cy="121" r="8" fill="#ff7b8f" opacity=".5"/>'+(sleep?'<circle cx="100" cy="122" r="5" fill="#1b2329"/>':'<path d="M88 117q12 '+(joy?'20':'12')+' 24 0'+(joy?'z':'')+'" stroke="#1b2329" stroke-width="4.500" fill="'+(joy?'#8d1f35':'none')+'" stroke-linecap="round" stroke-linejoin="round"/>')
 +(s>4?'<path d="M66 50l-6-34 22 16 18-24 18 24 22-16-6 34q-34-12-68 0z" fill="#f5c542" stroke="#c98a12" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="34" r="5" fill="#e0263a"/>':'')+'</g>'+(sleep?'<g fill="#fff" font-weight="800"><text x="150" y="50" font-size="24">z</text><text x="168" y="30" font-size="17">z</text></g>':'')+'</svg>';
}
const eggArt=(k,n)=>{const [a,b,c]=K[k][1];return '<svg class="pt st2" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="184" rx="50" ry="8" fill="rgba(0,0,0,.18)"/><path d="M100 22c36 0 60 58 60 94 0 40-26 66-60 66s-60-26-60-66c0-36 24-94 60-94z" fill="'+c+'"/><g fill="'+a+'"><circle cx="76" cy="80" r="13"/><circle cx="128" cy="100" r="16"/><circle cx="84" cy="142" r="15"/><circle cx="134" cy="150" r="9"/></g>'+(n>0?'<path d="M72 112l14-14 14 18 16-20 12 16" stroke="#5a4632" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>':'')+(n>1?'<path d="M42 118l18-10 12 4M128 112l14-8 16 12M100 116l-6 26" stroke="#5a4632" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>':'')+'</svg>';};

/* ---------- mood: only good ones ---------- */
const night=()=>{const h=new Date().getHours();return h>=22||h<6;},trained=()=>{const t=todayKey();let e=[];try{e=JSON.parse(localStorage.getItem('mfit_endurance_v210'))||[]}catch(x){}return workoutLogs.some(x=>x.date===t)||Array.isArray(e)&&e.some(x=>x?.date===t);};
const mood=()=>night()?'sleep':trained()?'joy':'';
const SAY={sleep:['Schläft tief und fest. Du auch bald?'],joy:['Stark! Das Training hat uns beiden gutgetan.','Wir sind heute richtig gut drauf!','Fühlst du das? Wir wachsen.'],'':['Schön, dass du da bist!','Ruhetage sind zum Wachsen da.','Ich warte gern. Sag Bescheid, wenn du loslegst.','Zusammen macht es mehr Spaß.','Ein paar Kniebeugen? Oder kuscheln?']};
const line=(m,i)=>{const l=SAY[m];return l[((i%l.length)+l.length)%l.length];},dn=()=>Number(todayKey().slice(-2));

/* ---------- windows ---------- */
function adopt(){
 let k='puschel',n=0;const b=sheet('Dein Begleiter','<p>Such dir ein Ei aus. Dein Begleiter wächst mit jedem Trainingstag. In Pausen wartet er gemütlich auf dich und wird nie krank.</p><div class="pt-pick"></div><button type="button" class="m2-block" data-take>Dieses Ei nehmen</button>',{tall:true}),pk=b.querySelector('.pt-pick');
 const show=()=>pk.innerHTML=Object.keys(K).map(x=>'<button type="button" data-k="'+x+'" aria-pressed="'+(x===k)+'">'+eggArt(x,0)+'<b>'+K[x][0]+'</b></button>').join('');show();
 pk.addEventListener('click',e=>{const x=e.target.closest('[data-k]');if(x){k=x.dataset.k;show();}});
 b.querySelector('[data-take]').addEventListener('click',()=>{closeSheet();const h=sheet('Es wackelt!','<button type="button" class="pt-stage" style="width:100%" aria-label="Auf das Ei tippen"></button><p class="pt-t" role="status">Tippe dreimal auf das Ei.</p>',{tall:true}),s=h.querySelector('.pt-stage');s.innerHTML=eggArt(k,0);
  s.addEventListener('click',()=>{if(n>2)return;n++;navigator.vibrate?.(30);if(n<3){s.innerHTML=eggArt(k,n);s.classList.remove('crack');void s.offsetWidth;s.classList.add('crack');h.querySelector('.pt-t').textContent=n===1?'Noch zweimal!':'Noch einmal!';return;}
   if(!put({k,n:K[k][0],d:todayKey(),st:0}))return;s.innerHTML=art(k,0,'joy');s.classList.add('hop');window.mfitMotion?.party();h.querySelector('.pt-t').outerHTML='<label for="ptN">Wie soll er heißen?</label><input id="ptN" maxlength="16" autocomplete="off" value="'+K[k][0]+'"><button type="button" class="m2-block" data-name>Hallo sagen</button>';h.querySelector('[data-name]').onclick=()=>{const p=get();p.n=h.querySelector('#ptN').value;put(p);U.refresh();closeSheet();open();};U.refresh();});});
}
function open(){
 const p=get();if(!p)return adopt();const s=stage(p),d=days(p),nx=ST[s+1],left=nx?Math.max(1,nx[0]-d):0,m=mood();let i=dn();
 const b=sheet(p.n,'<button type="button" class="pt-stage'+(night()?' night':'')+'" style="width:100%" aria-label="Streicheln"><span class="pt-say" role="status"><span>'+line(m,i)+'</span></span>'+art(p.k,s,m)+'</button><div class="pt-up"><b>'+ST[s][1]+'</b>'+(nx?'<span class="m2-bar"><span style="width:'+Math.min(100,Math.max(4,(d-ST[s][0])/(nx[0]-ST[s][0])*100))+'%"></span></span><small>'+(left===1?'Noch 1 Trainingstag bis '+nx[1]:'Noch '+left+' Trainingstage bis '+nx[1])+'</small>':'<small>Ganz oben angekommen. Was für ein Team!</small>')+'</div><h3>So wächst er</h3><div class="pt-al">'+ST.map((x,j)=>'<div class="'+(j<=s?'':'no')+'">'+art(p.k,j)+'<b>'+x[1]+'</b><small>'+(j<=s?GET[j]||'Geschlüpft':x[0]+' Tage')+'</small></div>').join('')+'</div><button type="button" class="secondary m2-block" data-set>Name und Aussehen</button><p class="m2-fine">Nur Trainingstage zählen, Essen und Gewicht nicht. Pausen machen ihm nichts aus.</p>',{tall:true}),g=b.querySelector('.pt-stage');
 b.querySelector('h2')?.setAttribute('translate','no');
 g.addEventListener('click',()=>{const nm=night()?'sleep':'joy';g.querySelector('.pt').outerHTML=art(p.k,s,nm);g.querySelector('.pt-say span').textContent=nm==='sleep'?'Psst … er schläft.':line(m||'',++i);g.classList.remove('hop');void g.offsetWidth;if(nm!=='sleep'){g.classList.add('hop');window.mfitMotion?.burst(g,null,10);}navigator.vibrate?.(15);clearTimeout(g.t);g.t=setTimeout(()=>{if(g.isConnected)g.querySelector('.pt').outerHTML=art(p.k,s,mood());},1600);});
 b.querySelector('[data-set]').addEventListener('click',settings);
}
function settings(){
 const p=get();if(!p)return;const b=sheet('Name und Aussehen','<label for="ptN">Name</label><input id="ptN" maxlength="16" autocomplete="off" value="'+esc(p.n)+'"><div class="pt-pick"></div><label class="ci-c"><input type="checkbox" id="ptS"'+(p.off?'':' checked')+'><span>Auf der Startseite zeigen</span></label><button type="button" class="m2-block" data-ok>Speichern</button>',{tall:true}),pk=b.querySelector('.pt-pick'),s=stage(p);
 const show=()=>pk.innerHTML=Object.keys(K).map(x=>'<button type="button" data-k="'+x+'" aria-pressed="'+(x===p.k)+'">'+art(x,s)+'<b>'+K[x][0]+'</b></button>').join('');show();
 pk.addEventListener('click',e=>{const x=e.target.closest('[data-k]');if(x){p.k=x.dataset.k;show();}});b.querySelector('[data-ok]').onclick=()=>{const c=get();if(put({...c,k:p.k,n:b.querySelector('#ptN').value,off:!b.querySelector('#ptS').checked})){U.refresh();open();}};
}
function row(always){
 const p=get();if(!p)return '<button type="button" class="m2-block-card pt-row" data-pet>'+eggArt('puschel',1).replace('st2','st0')+'<span><b>Da wackelt ein Ei!</b><small>Hol dir deinen Begleiter</small></span>'+ico('right')+'</button>';
 const s=stage(p);if(s>p.st){put({...p,st:s});setTimeout(()=>{toast(p.n+' ist gewachsen!',{label:'Ansehen',run:open});window.mfitMotion?.party();},2200);}if(p.off&&!always)return '';
 return '<button type="button" class="m2-block-card pt-row" data-pet>'+art(p.k,s,mood())+'<span><b translate="no">'+esc(p.n)+'</b><small>'+line(mood(),dn())+'</small></span>'+ico('right')+'</button>';
}
document.addEventListener('click',e=>{if(e.target.closest('[data-pet]'))open();});
if(window.mfitSearch?.commands)window.mfitSearch.commands.push(['Dein Begleiter','haustier tier ei wesen pet',()=>open(),'Mehr'],['Jahreszeiten-Design','frühling sommer herbst winter farben aussehen',()=>window.mfitSeasons.show(),'Einstellungen']);
window.mfitPet={open,row,card:()=>row(true),get,days,stage,art,kinds:K,stages:ST};U.refresh();
})();
