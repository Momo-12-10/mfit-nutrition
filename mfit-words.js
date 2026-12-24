/* MFit v233: short lines that fit the moment. Same line all day, no pressure about food or weight. */
(function(){
'use strict';
const L={
 night:['Schlaf ist auch Training.','Muskeln wachsen im Bett. Gute Nacht!','Der beste Satz für jetzt: Licht aus.','Morgen brauchst du die Energie. Ab ins Bett.'],
 done:['Erledigt. Das kann dir keiner mehr nehmen.','Heute geliefert. Jetzt gut essen und runterkommen.','Stark. Der schwerste Teil war das Anfangen.','Haken dran. Dein Körper baut jetzt um.','Sauber gemacht. Morgen spürst du, wofür.'],
 rest:['Pause ist Teil vom Plan.','Heute wird gebaut, nicht gebrochen.','Locker bleiben. Morgen geht mehr.','Ruhetag heißt: Spaziergang, Schlaf, gutes Essen.'],
 match:['Heute zählt’s. Vertrau deinem Training.','Spieltag. Kopf frei, Beine frisch.','Aufwärmen, durchatmen, abliefern.'],
 back:['Schön, dass du da bist. Klein anfangen reicht.','Neustart? Perfekter Tag dafür.','Ein Satz. Dann schauen wir weiter.','Du fängst nicht bei null an.'],
 start:['Jeder Profi hatte einen ersten Tag.','Heute ist Tag eins. Merk ihn dir.','Fang leicht an. Hauptsache, du fängst an.'],
 goal:['Wochenziel geschafft. Alles ab jetzt ist Bonus.','Woche im Sack. Genieß es.','Ziel erreicht. Du bist richtig drin.'],
 morning:['Der Tag gehört dir. Hol ihn dir.','Erst Wasser, dann die Welt.','Früh dran. Das wird ein guter Tag.','Aufstehen war Satz eins.'],
 day:['Zwanzig Minuten schlagen null Minuten.','Dein Handy kann warten. Die Hantel nicht.','Saubere Technik ist das neue schwer.','Eine Wiederholung mehr als letztes Mal. Mehr braucht es nicht.','Motivation kommt beim Machen.','Du musst nicht wollen. Nur anfangen.','Stark wird man an ganz normalen Tagen.','Mach es so, dass du morgen stolz bist.','Kein perfekter Moment. Nur dieser.','Heute schwitzen, morgen grinsen.','Dranbleiben ist deine Superkraft.','Schuhe an. Der Rest ergibt sich.'],
 evening:['Noch eine Runde? Kurz zählt auch.','Der Tag ist noch nicht vorbei.','Zehn Minuten dehnen und der Abend ist gerettet.','Abends stark, nachts tief schlafen.']
};
const pick=(k,day)=>{let h=7;for(const c of day+k)h=(h*31+c.charCodeAt(0))>>>0;return L[k][h%L[k].length];};
function line(o){
 const h=o.hour;let k='day';
 if(h>=23||h<4)k='night';else if(o.match)k='match';else if(o.done)k='done';else if(o.goal)k='goal';else if(o.rest)k='rest';else if(o.never)k='start';else if(o.gap>=6)k='back';else if(h<10)k='morning';else if(h>=19)k='evening';
 return pick(k,o.day);
}
const finish=['Eine Einheit mehr als die Version von gestern.','Das war Arbeit. Und du hast sie gemacht.','Trink was, iss was, sei stolz.','Wieder eine Einheit auf deinem Konto.','So sieht Dranbleiben aus.','Dein zukünftiges Ich sagt danke.'];
window.mfitWords={line,finish:n=>finish[n%finish.length],all:L};
if(typeof dictionaries!=='undefined'){/* other languages: keep it neutral */
 const E={night:'Sleep is training too.',done:'Done. Nobody can take that away.',rest:'Rest is part of the plan.',match:'Game day. Trust your training.',back:'Good to see you. Start small.',start:'Every pro had a first day.',goal:'Weekly goal done. The rest is a bonus.',morning:'The day is yours.',day:'Twenty minutes beat zero minutes.',evening:'One more round? Short counts too.'},
 R={night:'Сон тоже тренировка.',done:'Готово. Это уже не отнять.',rest:'Отдых входит в план.',match:'День игры. Доверься тренировкам.',back:'Рады видеть. Начни с малого.',start:'У каждого профи был первый день.',goal:'Цель недели достигнута.',morning:'Этот день твой.',day:'Двадцать минут лучше, чем ноль.',evening:'Ещё подход? Коротко тоже считается.'};
 for(const k in L)L[k].forEach(t=>{dictionaries.en[t]??=E[k];if(dictionaries.ru)dictionaries.ru[t]??=R[k];});}
})();
