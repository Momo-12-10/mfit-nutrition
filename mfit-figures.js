/* MFit v220: exercise pictures and the interactive 3D view. Pictures and models are made for MFit (figure based on the CC0 MakeHuman mesh). */
(function(){
'use strict';
const RX=[
 [/prone w/,'proneW'],[/prone t/,'proneT'],[/scapular row/,'scapRow'],[/pseudo planche/,'pseudoPush'],[/close-?grip|enge liege/,'closePush'],[/decline push/,'declinePush'],[/single leg calf|einbeiniges waden/,'calfOne'],[/reverse crunch/,'revCrunch'],[/front lever/,'tuckLever'],[/seated knee/,'seatedKnee'],[/single leg rdl|einbeiniges kreuz/,'rdlOne'],[/latissimus dehnen/,'latStretch'],[/schulter hinten dehnen/,'crossArm'],[/trizeps dehnen/,'triStretch'],[/brustwirbel/,'threadTwist'],[/wandengel/,'wallAngel'],[/handgelenke dehnen/,'wristStretch'],[/tiefe hocke/,'deepSquat'],[/seitlicher ausfall/,'sideLunge'],[/gesäß dehnen/,'figureFour'],
 [/skater|sidestep|pendellauf|richtungswechsel/,'skater'],[/sprint/,'sprint'],[/armkreis/,'armCircle'],[/rumpfdreh/,'torsoTwist'],[/beinschw/,'legSwing'],[/knieheben im stehen|kniehebelauf/,'kneeLift'],[/katze/,'catCow'],[/kindhaltung/,'childPose'],[/kobra/,'cobra'],[/hüftbeuger/,'hipFlexor'],[/oberschenkel vorne dehnen/,'quadStretch'],[/beinrückseite dehnen/,'hamStretch'],[/waden dehnen/,'calfStretch'],[/schmetterling/,'butterfly'],[/brust dehnen/,'chestStretch'],[/muscle-?up/,'muscleUp'],[/freier handstand|freestanding/,'handstandFree'],[/schulterheben im handstand/,'handstandShrug'],[/dips an der stange|bar dip/,'barDip'],[/dip support|stützhalte/,'dipHold'],[/dip/,'dips'],[/tuck l-?sit/,'lsitTuck'],[/l-?sit.*ein bein/,'lsitOne'],[/l-?sit-?vor/,'lsit'],[/l-?sit/,'lsitFull'],[/finger ext/,'fingers'],[/farmer hold/,'farmer'],[/farmer/,'farmer'],[/rotationswurf|rotation|woodchop/,'rotThrow'],[/brustpass|medizinball/,'chestPass'],
 [/explosiver? liege|erhöht/,'inclinePush'],[/scapular push/,'scapPush'],[/pike push/,'pikePush'],[/pike/,'pike'],[/handstand/,'handstand'],[/handgelenk|beweglich|mobil/,'mobility'],[/lockere bewegung|spazier|gehen/,'walk'],[/regeneration/,'stand'],
 [/liegest|push-?up/,'pushUp'],[/hoher stütz|high plank/,'plankHigh'],[/side plank.*knie/,'sidePlankKnee'],[/side plank|seitst/,'sidePlank'],[/plank|unterarmst/,'plank'],
 [/active hang|aktiv.*häng/,'activeHang'],[/scapular pull/,'scapPull'],[/latzug|lat.?pull/,'pulldown'],[/klimmz|pull-?up|chin-?up/,'pullUp'],[/knee raise|beinheben|leg raise/,'kneeRaise'],
 [/australian|inverted/,'ausRow'],[/ring row/,'ringRow'],[/brustgest/,'chestRow'],[/kabelrudern|cable row/,'cableRow'],[/einarm|kurzhantelrud/,'oneArmRow'],[/rudern|row/,'cableRow'],
 [/becken/,'pelvicTilt'],[/march/,'march'],[/heel tap/,'heelTap'],[/dead bug/,'deadBug'],[/hollow/,'hollow'],[/bird/,'birdDog'],[/crunch|sit-?up/,'crunch'],[/russian/,'russianTwist'],[/back ext|rückenstr/,'backExtension'],
 [/bulgar/,'bulgarian'],[/pistol/,'pistol'],[/goblet/,'gobletSquat'],[/front ?squat|frontkniebeuge/,'frontSquat'],[/box ?squat/,'boxSquat'],[/kniebeuge.*langh|back ?squat|^kniebeuge$/,'backSquat'],[/kniebeuge|squat/,'squat'],
 [/ausfall|lunge/,'lunge'],[/step/,'stepUp'],[/beinpresse|leg press/,'legPress'],[/beinstreck|leg ext/,'legExtension'],[/nordic/,'nordic'],[/beinbeug|leg curl/,'legCurl'],[/rumän|hinge|rdl|good morning/,'rdl'],[/kreuzheb|deadlift/,'deadlift'],[/hip thrust/,'hipThrust'],[/glute|brücke/,'gluteBridge'],[/wadenheben stehend/,'calfRaise'],[/waden|calf/,'calfRaiseFloor'],
 [/schräg|incline/,'inclineBench'],[/bankdr|bench/,'bench'],[/brustpresse|chest press/,'chestPress'],[/reverse|face ?pull|butterfly rev/,'reverseFly'],[/fly|butterfly/,'fly'],[/schulterdr|shoulder press|military|overhead press/,'press'],[/seithe|lateral/,'lateral'],
 [/hammer/,'hammer'],[/überkopf|overhead/,'overheadExt'],[/trizeps|pushdown/,'pushdown'],[/curl|bizeps/,'curl'],[/counterm|sprungkniebeuge|jump squat/,'cmj'],[/weitspr|broad/,'broad'],[/pogo|fußgelenk|seilspr/,'pogo']
];
const BYM={'Brust':[1],'Rücken':[8,9],'oberer Rücken':[9],'unterer Rücken':[10],'Schultern':[2],'hintere Schulter':[15],'Bizeps':[3],'Trizeps':[4],'Unterarme':[5],'Bauch':[6],'Rumpf':[6,7],'Beine':[12,13],'Quadrizeps':[12],'Beinrückseite':[13],'Gesäß':[11],'Waden':[14],'Ganzkörper':[1,8,12]};
const NAMES={1:'Brust',2:'Schultern',3:'Bizeps',4:'Trizeps',5:'Unterarme',6:'Bauch',7:'Seitliche Bauchmuskeln',8:'Breiter Rücken',9:'Oberer Rücken',10:'Unterer Rücken',11:'Gesäß',12:'Vordere Oberschenkel',13:'Hintere Oberschenkel',14:'Waden',15:'Hintere Schulter'};
const V='?v=283',esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* man or woman: the own choice, otherwise what the profile says. Pictures and 3D model follow. Key: mfit_body_v282 m|w */
let who=['',''],fem=false;const woman=()=>{let a='',b='';try{a=localStorage.getItem('mfit_body_v282')||'';b=localStorage.getItem('mfit_profile')||''}catch(e){}if(a!==who[0]||b!==who[1]){who=[a,b];try{fem=a==='w'||a!=='m'&&JSON.parse(b||'{}')?.sex==='female'}catch(e){fem=false}}return fem;};
const keep=()=>{if(woman())navigator.serviceWorker?.controller?.postMessage({type:'mfit-woman'});};setTimeout(keep,20000);
window.mfitWoman=woman;window.mfitKeepFigure=keep;window.mfitImg=()=>woman()?'./img/w/':'./img/';
const find=n=>{const s=String(n||'').toLowerCase();for(const [r,id] of RX)if(r.test(s))return id;return null;};
const src=(id,f)=>''+mfitImg()+'ex/'+id+'-'+f+'.webp'+V;
/* Preview button. Two frames fade into each other so the movement is visible without starting 3D. */
window.mfitFigure=(name,muscle,cls)=>{const id=find(name)||'stand';return '<button type="button" class="m3-fig'+(cls?' '+cls:'')+'" data-fig="'+esc(name)+'" data-figm="'+esc(muscle||'')+'" aria-label="'+esc(name)+' in 3D ansehen"><img src="'+src(id,0)+'" alt="" width="480" height="360" loading="lazy" decoding="async"><img class="b" src="'+src(id,1)+'" alt="" width="480" height="360" loading="lazy" decoding="async"><span>3D</span></button>';};
window.mfitThumb=name=>'<img class="m3-thumb" src="'+src(find(name)||'stand',1)+'" alt="" width="480" height="360" loading="lazy" decoding="async">';
let lib=null,buf=null;const bufs={};
const body=()=>{const f=woman()?'mfit-body-w.bin':'mfit-body.bin';return bufs[f]=bufs[f]||fetch('./models/'+f+V).then(r=>{if(!r.ok)throw Error('model');return r.arrayBuffer()}).catch(e=>{delete bufs[f];throw e});};
const mod=()=>lib||(lib=import('./mfit-3d.js'+V).catch(e=>{lib=null;throw e}));
const load=()=>Promise.all([mod(),body()]).then(([m,b])=>{buf=b;m.setOutfit?.(window.mfitLook?.()||{});window.mfit3D.ready=true;return m;});
function note(name){const k=String(name).toLowerCase(),sk=window.mfitSkills?.note(k)||window.mfitCircuit?.note?.(k)||window.mfitFootball?.note?.(k)||window.mfitPlan4?.note(k);if(sk)return sk;const e=(window.mfitAllExercises?.()||[]).find(x=>x.name.toLowerCase()===k);if(e?.note)return e.note;for(const d of window.mfitCalisthenicsDays||[])for(const x of d.exercises)if(x[0].toLowerCase()===k)return x[2];return 'Bewege dich kontrolliert, halte die Körperposition stabil und vermeide Schwung.';}
window.mfit3D={note,load:()=>load().then(m=>({m,buf})),find,NAMES,BYM,src};
window.mfitOpen3D=function(name,muscle){
 const U=window.mfitUI,id=find(name)||'stand',hold=/plank|hold|hang|handstand|pike$|hoher|stützhalte|l-sit/i.test(name)&&!/schulterheben/i.test(name);
 const b=U.sheet(name,'<div class="m3-stage"><img src="'+src(id,0)+'" alt=""><canvas aria-label="3D-Modell: '+esc(name)+'. Zum Drehen wischen."></canvas><button type="button" class="m2-icon m3-play" aria-label="Pause" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg></button><p class="m3-hint">Zum Drehen wischen</p></div><div class="m3-legend"></div><h3>So geht es</h3><p class="m3-note">'+esc(note(name))+'</p><button type="button" class="m2-block" data-add>'+(window.mfitSession?.active()?'Zum laufenden Training hinzufügen':'Training mit dieser Übung starten')+'</button>',{tall:true});
 b.querySelector('[data-add]').onclick=()=>{U.closeSheet();const today=(new Date().getDay()+6)%7,ds=window.mfitCalisthenicsDays||[],hit=[ds[today],...ds].flatMap(d=>d?d.exercises:[]).find(x=>x[0]===name);window.mfitSession.add(hit?U.parseDose(hit[0],hit[1],hit[3],hit[2]):{name,muscle:U.mapMuscle(muscle||'Ganzkörper'),sets:3,reps:hold?'20':'10',unit:hold?'Sek.':'Wdh.'});};
 const legend=(p,s)=>{b.querySelector('.m3-legend').innerHTML=[[p,'Hauptmuskeln','p'],[s,'Unterstützend','s']].filter(x=>x[0].length).map(([l,t,c])=>'<div><i class="'+c+'"></i><span><small>'+t+'</small>'+l.map(i=>NAMES[i]).join(', ')+'</span></div>').join('');};
 load().then(m=>{
  const c=b.querySelector('canvas');if(!c?.isConnected)return;let v;
  try{v=new m.Viewer(c,buf);}catch(e){fail();return;}
  const own=!find(name),pri=own?m.musclesFor(muscle):m.MOVES[id].pri||[],sec=own?[]:m.MOVES[id].sec||[];v.load(id,pri,sec);legend(pri,sec);
  const st=c.parentElement,fit=()=>v.size(st.clientWidth,st.clientHeight);fit();let play=true,t0=performance.now(),el=0,last=t0,drag=null;
  const step=n=>{if(!c.isConnected){v.dispose();return;}if(play&&!document.hidden)el+=Math.min(60,n-last);last=n;v.move(el/1000,/dehnen|kindhaltung|schmetterling|hüftbeuger|kobra/i.test(name)?5.2:0,{hold});v.draw();if(!st.classList.contains('on'))st.classList.add('on');requestAnimationFrame(step);};requestAnimationFrame(step);
  c.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,v.az,v.el];c.setPointerCapture(e.pointerId);b.querySelector('.m3-hint')?.remove();});
  c.addEventListener('pointermove',e=>{if(!drag)return;v.az=drag[2]-(e.clientX-drag[0])*.6;v.el=Math.max(-4,Math.min(70,drag[3]+(e.clientY-drag[1])*.35));});
  ['pointerup','pointercancel'].forEach(k=>c.addEventListener(k,()=>drag=null));
  const pb=b.querySelector('.m3-play');pb.onclick=()=>{play=!play;pb.setAttribute('aria-pressed',play);pb.setAttribute('aria-label',play?'Pause':'Abspielen');pb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(play?'<path d="M9 6v12M15 6v12"/>':'<path d="M8 5.5v13l10.500-6.500z" fill="currentColor"/>')+'</svg>';};
  new ResizeObserver(()=>c.isConnected&&fit()).observe(st);
 }).catch(fail);
 function fail(){const s=b.querySelector('.m3-stage');if(!s)return;s.innerHTML=window.mfitFigure(name,muscle);s.querySelector('button').outerHTML='<div class="m3-fig">'+s.querySelector('button').innerHTML.replace(/<span>.*/,'')+'</div>';s.insertAdjacentHTML('beforeend','<p class="m3-hint">3D ist gerade nicht verfügbar</p>');}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-fig]');if(b){e.preventDefault();e.stopPropagation();window.mfitOpen3D(b.dataset.fig,b.dataset.figm);}});
})();
