(function(){
'use strict';
const $=id=>document.getElementById(id);
let timer=null,remaining=null,round=1,phase='work',running=false,started=false;
let settings={work:40,rest:20,rounds:8};
function init(){
 const root=$('fitness');if(!root||$('mfitIntervalTimer'))return;
 const card=document.createElement('article');card.id='mfitIntervalTimer';card.className='card';
 card.innerHTML='<span class="settings-kicker">MFIT TRAINING TOOL</span><h2>Intervalltimer</h2><p class="muted">Arbeits- und Pausenphasen mit Runden, Signalton, Vibration und optionalen Sprachansagen.</p><div class="grid"><div><label for="mfitIntWork">Arbeit (Sek.)</label><input id="mfitIntWork" type="number" min="1" max="3600" value="40"></div><div><label for="mfitIntRest">Pause (Sek.)</label><input id="mfitIntRest" type="number" min="0" max="3600" value="20"></div><div><label for="mfitIntRounds">Runden</label><input id="mfitIntRounds" type="number" min="1" max="99" value="8"></div></div><label class="mfit-int-voice-toggle"><input id="mfitIntVoice" type="checkbox"> Sprachansagen aktivieren (Start, Pause, letzte 3 Sekunden)</label><div id="mfitIntDisplay" class="big" style="text-align:center;margin:18px 0">00:40</div><div id="mfitIntPhase" class="muted" style="text-align:center">Bereit</div><div class="grid" style="margin-top:12px"><button type="button" onclick="mfitIntervalStart()">Start / Fortsetzen</button><button type="button" class="secondary" onclick="mfitIntervalPause()">Pause</button><button type="button" class="secondary" onclick="mfitIntervalReset()">Reset</button></div><p id="mfitIntStatus" class="muted" aria-live="polite"></p>';
 root.appendChild(card);const voice=$('mfitIntVoice');if(voice){try{voice.checked=localStorage.getItem('mfit_timer_voice')==='true';voice.addEventListener('change',()=>localStorage.setItem('mfit_timer_voice',String(voice.checked)))}catch(e){}}
 read();remaining=settings.work;render();
}
function read(){
 const number=(id,fallback,min,max,integer=true)=>{const raw=Number($(id)?.value);if(!Number.isFinite(raw))return fallback;const value=integer?Math.floor(raw):raw;return Math.max(min,Math.min(max,value))};
 settings={work:number('mfitIntWork',40,1,3600),rest:number('mfitIntRest',20,0,3600),rounds:number('mfitIntRounds',8,1,99)};
}
function render(){
 const d=$('mfitIntDisplay'),p=$('mfitIntPhase');if(d){const n=Math.max(0,remaining??settings.work);d.textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 if(p)p.textContent=running?(phase==='work'?'Arbeit':'Pause')+' · Runde '+round+' / '+settings.rounds:started?'Pausiert · '+(phase==='work'?'Arbeit':'Pause')+' · Runde '+round+' / '+settings.rounds:'Bereit · Runde 1 / '+settings.rounds;
}
function speak(message){if(!$('mfitIntVoice')?.checked)return;if(window.mfitVoice?.say(message))return;if(!('speechSynthesis'in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(window.mfitTr?.(message)??message);u.lang=document.documentElement.lang==='en'?'en-US':document.documentElement.lang==='ru'?'ru-RU':'de-AT';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
function signal(){try{if(navigator.vibrate)navigator.vibrate([180,80,180]);const C=window.AudioContext||window.webkitAudioContext;if(C){const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.12;o.start();o.stop(c.currentTime+.22);o.onended=()=>c.close()}}catch(e){}}
function stop(){running=false;if(timer){clearInterval(timer);timer=null}}
function tick(){
 if(!running)return;remaining=Math.max(0,remaining-1);if(remaining>0&&remaining<=3)speak(String(remaining));
 if(remaining===0){signal();if(phase==='work'&&settings.rest>0){phase='rest';remaining=settings.rest;speak('Pause')}else if(round<settings.rounds){round++;phase='work';remaining=settings.work;speak('Arbeit')}else{stop();const s=$('mfitIntStatus');if(s)s.textContent='Intervalltraining abgeschlossen.';speak('Abgeschlossen')}}
 render();
}
window.mfitIntervalStart=function(){
 if(running)return;if(!started){read();remaining=settings.work;round=1;phase='work';started=true}
 running=true;const s=$('mfitIntStatus');if(s)s.textContent='Timer läuft.';if(remaining===0)remaining=phase==='rest'?settings.rest:settings.work;speak('Start');render();if(!timer)timer=setInterval(tick,1000);
};
window.mfitIntervalPause=function(){if(!started||!running)return;stop();speak('Pause');const s=$('mfitIntStatus');if(s)s.textContent='Pausiert.';render()};
window.mfitIntervalReset=function(){stop();read();remaining=settings.work;round=1;phase='work';started=false;const s=$('mfitIntStatus');if(s)s.textContent='Zurückgesetzt.';if('speechSynthesis'in window)speechSynthesis.cancel();render()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();