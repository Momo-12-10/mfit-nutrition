/* MFit v250: natural coach voice from ready-made sound files (data/voice/<language>.bin).
   mode "musik": short clips on top of other music, screen stays on.
   mode "lock": the whole session is one sound track, so it goes on while the phone is locked.
   Voices: Thorsten (CC0), Cori (public domain), Dmitri (CC0), made with Piper. New key: mfit_voice_v250 */
(function(){
'use strict';
const KEY='mfit_voice_v250',FB=96,FS=.024,packs={},LG=()=>window.mfitLang?.()||'de';
const cfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}return {mode:c.mode==='lock'?'lock':'musik',v:c.v==='handy'?'handy':'neu'};};
const setCfg=o=>{try{localStorage.setItem(KEY,JSON.stringify({...cfg(),...o}))}catch(e){}};
const norm=t=>String(t).toLowerCase().replace(/[’']/g,'').replace(/[^0-9a-zäöüß]+/g,' ').trim();
/* pack = 8 digits, index, sound frames of 24 ms */
function load(){const l=LG();return packs[l]?.p||(packs[l]={p:fetch('./data/voice/'+l+'.bin?v=287').then(r=>{if(!r.ok)throw Error('voice');return r.arrayBuffer();}).then(b=>{const u=new Uint8Array(b),n=Number(new TextDecoder().decode(u.subarray(0,8)));packs[l].ix=JSON.parse(new TextDecoder().decode(u.subarray(8,8+n)));packs[l].u=u.subarray(8+n);return true;}).catch(e=>{delete packs[l];return false;})}).p;}
const pack=()=>{const p=packs[LG()];return p?.u?p:null;};
/* longest known wording first; own exercise names become "your next exercise" */
function keys(text){
 const p=pack();if(!p)return null;const w=norm(text).replace(/(\d+) komma 5 kilo/g,'$1 komma fünf kilo').replace(/\d+ komma \d+ kilo/g,'').split(' ').filter(Boolean),o=[];let gap=false;
 for(let i=0;i<w.length;){let hit=0;for(let j=Math.min(w.length,i+32);j>i;j--)if(p.ix[w.slice(i,j).join(' ')]){hit=j;break;}
  if(hit){o.push(w.slice(i,hit).join(' '));i=hit;gap=false;}else{if(!gap&&!/^\d+$/.test(w[i])&&o.at(-1)!=='deine nächste übung')o.push('deine nächste übung');gap=!/^\d+$/.test(w[i]);i++;}}
 return o;
}
const cut=k=>{const p=pack(),[a,n]=p.ix[k];return p.u.subarray(a*FB,(a+n)*FB);},len=k=>pack().ix[k][1];
const quiet=n=>{const o=[],s=cut('_silence'),m=s.length/FB;while(n>0){const x=Math.min(n,m);o.push(s.subarray(0,x*FB));n-=x;}return o;};
const mp3=parts=>new Blob(parts,{type:'audio/mpeg'});
let A=null,url='',q=[],job=0,trk=null,broken=0,own=-9e3,wait=0;
function el(){if(!A){A=document.createElement('audio');A.preload='auto';A.setAttribute('playsinline','');A.hidden=true;document.body.appendChild(A);
 /* it plays: earlier hangs no longer count */A.addEventListener('timeupdate',()=>{if(A.currentTime>.2)broken=0;});
 A.addEventListener('ended',()=>{if(trk){trk=null;}else next();});
 A.addEventListener('pause',()=>{if(trk&&performance.now()-own>700&&!A.ended)trk.on?.pause?.();});}return A;}
const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};
function put(blob){own=performance.now();const a=el();a.pause();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);a.src=url;return a.play();}
/* iPhone: the player must be started once by a tap */
let open=false;
function unlock(){if(trk)return;session(cfg().mode==='lock'?'playback':'transient');if(cfg().v==='handy'&&cfg().mode!=='lock')return;load();if(open)return;const go=()=>{if(open||trk||q.length)return;const p=pack();try{put(mp3(quiet(4))).then(()=>{open=true;}).catch(()=>{});}catch(e){}};if(pack())go();else{try{const a=el();a.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';a.play().then(()=>{open=true;}).catch(()=>{});}catch(e){}}}
function next(){const n=q.shift();if(!n)return;const id=job;put(n.blob).catch(()=>fail(id,n));clearTimeout(wait);wait=setTimeout(()=>{if(id===job&&A&&!A.ended&&A.currentTime===0)fail(id,n);},1800);}
function fail(id,n){if(id!==job)return;job++;q=[];clearTimeout(wait);broken++;n.fail?.();}
/* true = this voice takes care of it */
function say(text,back){
 if(trk)return true;const c=cfg();if(c.v==='handy'||broken>1)return false;const k=keys(text);if(!k){load();return false;}if(!k.length)return true;
 session('transient');job++;q=[];let part=[],n=0;const flush=()=>{if(part.length)q.push({blob:mp3([...part,...quiet(3)]),fail:back});part=[];n=0;};
 /* parts under five seconds: Android then only lowers the music */
 k.forEach(x=>{const f=len(x);if(n&&(n+f)*FS>4.6)flush();part.push(cut(x));n+=f;});flush();next();return true;
}
/* events: [{t:seconds, text, beep, tick}], from: position now, len: end, tail: quiet seconds after it */
function track(o){
 if(!pack()||broken>1)return false;const parts=[];let at=0;const pos=t=>Math.round((t-o.from)/FS),add=k=>{parts.push(cut(k));at+=len(k);},till=n=>{if(n>at){parts.push(...quiet(n-at));at=n;}};
 const ev=o.events.filter(e=>e.t>=o.from-.3).sort((a,b)=>a.t-b.t);
 ev.forEach((e,i)=>{const s=pos(e.t);if(e.tick&&at>s)return;till(s);if(e.beep)add('_beep');if(e.tick)add('_tick');if(e.text){const nx=ev.slice(i+1).find(x=>!x.tick),end=nx?pos(nx.t):Infinity;for(const k of keys(e.text)){if(at+len(k)>end&&k.length>12)break;add(k);}}});
 till(pos(o.len));job++;q=[];clearTimeout(wait);const me=trk={from:o.from,on:o.on||{}};session('playback');
 tail??=new Blob(quiet(Math.round(60/FS)));const more=[];for(let i=0;i<Math.ceil((o.tail??30)/60);i++)more.push(tail);
 put(new Blob([...parts,...more],{type:'audio/mpeg'})).then(()=>{open=true;}).catch(()=>{if(trk===me){trk=null;broken++;}});setTimeout(()=>{if(trk===me&&A.currentTime===0&&!A.paused){trk=null;broken++;}},12000);media(o);return true;
}
let tail=null;
function media(o){const m=navigator.mediaSession;if(!m)return;try{m.metadata=new MediaMetadata({title:window.mfitTr?.(o.title||'Training')??o.title,artist:'MFit',artwork:[{src:new URL('./apple-touch-icon.png',location.href).href,sizes:'180x180',type:'image/png'}]});}catch(e){}
 const h=(a,f)=>{try{m.setActionHandler(a,f||null)}catch(e){}};h('play',()=>{o.on?.play?.();});h('pause',()=>{o.on?.pause?.();});h('nexttrack',o.on?.next?()=>o.on.next():null);h('previoustrack',null);h('seekforward',null);h('seekbackward',null);}
const pos=()=>trk&&A&&!A.paused?trk.from+A.currentTime:null;
function stop(){job++;q=[];trk=null;clearTimeout(wait);if(A){own=performance.now();A.pause();}try{if(navigator.mediaSession){navigator.mediaSession.metadata=null;['play','pause','nexttrack'].forEach(a=>navigator.mediaSession.setActionHandler(a,null));}}catch(e){}session('auto');}
/* let the last sentence finish */
function release(){const me=trk;if(!me)return;me.on={};setTimeout(()=>{if(trk===me)stop();},4500);}
const lock=()=>cfg().mode==='lock';
/* choice inside the start windows */
const TXT={musik:['Mit Musik','Musik läuft weiter und wird leiser, wenn die Stimme spricht. Lass den Bildschirm an.'],lock:['Handy gesperrt','Die Stimme spricht auch weiter, wenn das Handy aus ist. Musik aus anderen Apps stoppt dabei.']};
const row=()=>'<div class="vo-mode"><div class="f-chips" role="group" aria-label="Stimme und Musik">'+Object.keys(TXT).map(k=>'<button type="button" data-vmode="'+k+'" aria-pressed="'+(cfg().mode===k)+'">'+TXT[k][0]+'</button>').join('')+'</div><p class="m2-fine" data-vtext>'+TXT[cfg().mode][1]+'</p></div>';
document.addEventListener('click',e=>{const b=e.target.closest('[data-vmode],[data-vkind],[data-vopen]');if(!b)return;const d=b.dataset;if('vopen' in d)return sheet();
 if(d.vmode){setCfg({mode:d.vmode});if(d.vmode==='lock')setCfg({v:'neu'});}else{setCfg({v:d.vkind});if(d.vkind==='handy')setCfg({mode:'musik'});}
 const c=cfg();document.querySelectorAll('[data-vmode]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vmode===c.mode));document.querySelectorAll('[data-vkind]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.vkind===c.v));document.querySelectorAll('[data-vtext]').forEach(x=>x.textContent=TXT[c.mode][1]);broken=0;load();window.mfitSession?.voiceChanged?.();window.mfitCircuit?.voiceChanged?.();});
function sheet(){
 const U=window.mfitUI,T=window.mfitSession.tools,c=cfg(),b=U.sheet('Stimme und Musik','<label class="t-check"><input type="checkbox" id="voOn"'+(T.opt().voice?' checked':'')+'><span>Trainer-Stimme beim Training</span></label><h3>Wie trainierst du?</h3>'+row()+'<h3>Welche Stimme?</h3><div class="f-chips"><button type="button" data-vkind="neu" aria-pressed="'+(c.v==='neu')+'">Natürliche Stimme</button><button type="button" data-vkind="handy" aria-pressed="'+(c.v==='handy')+'">Stimme vom Handy</button></div><button type="button" class="m2-block" data-votest>Stimme testen</button><p class="m2-fine" id="voM" role="status"></p><p class="m2-fine">Beides zugleich, Musik aus einer anderen App und Stimme bei gesperrtem Handy, erlaubt Apple nur Apps aus dem App Store.</p>',{tall:true});load();
 b.querySelector('#voOn').onchange=e=>T.setOpt({voice:e.target.checked});
 b.querySelector('[data-votest]').onclick=()=>{unlock();const m=b.querySelector('#voM');m.textContent='Hörst du etwas?';load().then(()=>{
  if(lock()&&!window.mfitSession.active()){const ok=track({title:'Stimme testen',from:0,len:16,tail:10,events:[{t:0,text:'Achtung, das Handy kann jetzt aus.'},{t:9,beep:1,text:'Los. Klimmzüge, 8 Wiederholungen'}],on:{}});m.textContent=ok?'Sperr jetzt dein Handy. Nach neun Sekunden spricht die Stimme noch einmal.':'Dein Handy gibt gerade keine Stimme aus. Schließ MFit ganz und öffne es neu.';if(ok)setTimeout(()=>{if(!window.mfitSession.active()&&!window.mfitCircuit?.active?.())stop();},22000);}
  else T.testVoice(ok=>{m.textContent=ok?'Die Stimme läuft. Hörst du nichts, dann mach das Handy lauter und schalte den Stummschalter an der Seite aus.':'Dein Handy gibt gerade keine Stimme aus. Schließ MFit ganz und öffne es neu.';});});};
}
/* pause and go on from the lock screen */
const halt=()=>{if(A){own=performance.now();A.pause();}},go=()=>{A?.play().catch(()=>{});};
/* have it ready, also without internet later */
window.addEventListener('load',()=>setTimeout(()=>{if(cfg().v==='neu'&&(window.mfitSession?.tools.opt().voice||localStorage.getItem('mfit_guide_voice_v245')==='1'))load();},4000));
window.mfitVoice={halt,go,cfg,setCfg,load,keys,say,track,stop,release,unlock,pos,lock,row,sheet,tracking:()=>!!trk,playing:()=>!!(A&&!A.paused&&A.currentTime>0),ready:()=>!!pack()};
})();
