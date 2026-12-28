// Release v198: compact monochrome design system and responsive layout polish
// Release v197: dedicated navigation pages, unified progress views and single weekly workout goal\n// Release v196: emergency recovery — rebuilt CSS and disconnected-node guard
// Release v195: unified monochrome design system, consolidated CSS, SVG headings and accessible form labels\n// Release v180: first-run legal confirmation and simplified settings
// Release v165: complete feature bundle and cache refresh
// Release v155: isolated stylesheet to bypass stale cached CSS
// Release v154: stronger black controls and compact section collapse menu
// Release v153: force black clickable food categories, tiles and navigation
// Release v152: graphite monochrome theme and neutral appearance controls
// Release v151: strengthened monochrome palette
// Release v150: Release-Abschluss und Versionsprüfung
// Release v149: Versions- und Installationsressourcen synchronisiert
// Release v148: Offline-Cache für neue Funktionen aktualisiert
// Release v147: verbesserte Bedienbarkeit der Dashboard-Bereiche
// Release v146: einheitliche monochrome Berichts- und Suchfelder
// Release v145: kompaktere mobile Aktionsflächen
// Release v144: Bereichssteuerung zum Ein- und Ausklappen
// Release v143: Lebensmittel-Favoriten mit Suche
// Release v142: Berichte- und Backup-Schnellzugriff
// Release v141: monochrome graphite design across controls, inputs, navigation and cards
// Release v140: final release metadata and validation
// Release v139: offline cache refresh
// Release v138: accessibility labels and keyboard support
// Release v137: small-screen responsive layout
// Release v136: recent foods quick-entry shortcuts
// Release v138: accessibility labels and keyboard support
// Release v137: small-screen responsive layout
// Release v136: recent foods quick-entry shortcuts
// Release v135: save reusable food favorites
// Release v134: four-category settings navigation
// Release v133: bottom navigation and iPhone safe-area polish
// Release v132: food favorites and simplified settings
// Release v131: compact settings and restored bottom navigation
// Release v130: final cache and install manifest validation
// Release v129: installability and cache validation
// Release v128: dashboard visibility controls
// Release v127: accessibility and reduced-motion refinements
// Release v126: mobile layout refinements
// Release v125: daily nutrition ring polish
// Release v124: one-tap hydration quick action
// Release v123: weekly training activity and muscle-group overview
// Release v122: bodyweight, recovery and meal split views
// Releases v156–165: smart meals, meal library, weekly reports, exercise library, sleep, goals, search and backup
// Release v167: Austrian privacy and imprint drafts, explicit health-data consent
// Release v166: fixes startup accordion, local deletion, workout dates, password recovery and account deletion order
// Release v168: Intervalltimer
// Release v169: Matchday-Modus
// Release v170: sport-specific warm-up assistant
// Release v171: barbell plate calculator
// Release v172: weekly workload overview
// Release v173: private local symptom diary
// Release v174: season planning calendar
// Release v175: privacy details for training load and symptom entries
// Release v176: translations for all added training tools
// Release v177: new fitness tool cards collapsed by default
// Release v178: fix warm-up assistant start behavior
// Release v179: complete privacy and training-tool bundle
// Release v181: daily overview, local GPX import, mobility timer and share image
// Release v182: Web Push receive handler and notification navigation
// Release v199: local-date correctness and reliable training-tool controls
const CACHE='mfit-performance-v302';
const FILES=['./mfit-v197.js','./','./index.html','./manifest.webmanifest','./icon.svg','./apple-touch-icon.png','./mfit-base.css','./mfit-design.css','./mfit-motion.css','./mfit-motion.js','./mfit-winter.css','./mfit-seasons.css','./mfit-extra.css','./mfit-seasons.js','./mfit-pet.js','./mfit-winter.js','./mfit-fun.js','./mfit-photos.js','./mfit-supps.js','./mfit-suppscan.js','./mfit-circle.js','./mfit-start30.js','./mfit-private.js','./mfit-vault.js','./mfit-basics.js','./mfit-welcome.js','./mfit-notify.js','./mfit-keep.js','./mfit-play.js','./mfit-film.js','./mfit-games.js','./mfit-duel.js','./mfit-fiber.js','./mfit-lean.js','./mfit-flex.js','./mfit-account.js','./mfit-trainer.js','./mfit-plateau.js','./mfit-import.js','./mfit-rtext.js','./mfit-home.js','./mfit-tidy.js','./mfit-app.js','./mfit-voice.js','./mfit-session.js','./mfit-foods.js','./mfit-products.js','./mfit-plate.js','./mfit-plan4.js','./mfit-body.js','./mfit-mission.js','./mfit-train.js','./mfit-circuit.js','./mfit-calendar.js','./mfit-recipes.js','./mfit-goals.js','./mfit-football.js','./mfit-search.js','./mfit-words.js','./mfit-more.js','./mfit-skills.js','./mfit-friends.js','./mfit-food-ui.js','./mfit-scan.js','./mfit-diet.js','./mfit-nutri.js','./mfit-vita.js','./mfit-salt.js','./mfit-pulse.js','./mfit-figures.js','./vendor/supabase.js','./icons/icon-192.png','./mfit-calisthenics.js','./fonts/sofia-sans-condensed-cyrillic-wght-normal.woff2','./fonts/sofia-sans-condensed-latin-ext-wght-normal.woff2','./fonts/sofia-sans-condensed-latin-wght-normal.woff2','./fonts/sofia-sans-cyrillic-wght-normal.woff2','./fonts/sofia-sans-latin-ext-wght-normal.woff2','./fonts/sofia-sans-latin-wght-normal.woff2','./mfit-v195.js','./app-core.js','./app.js','./mfit-plus.js','./i18n.js','./workout-planner.js','./mfit-advanced.js','./mfit-cloud.js','./mfit-pro.js','./mfit-ultimate.js','./mfit-extras.js','./mfit-next.js','./mfit-ui.js','./mfit-enhancements.js','./mfit-v165.js','./mfit-v181.js','./mfit-v191.js','./mfit-v193.js','./mfit-v194.js','./privacy.html','./impressum.html','./nutzungsbedingungen.html','./mfit-interval-timer.js','./mfit-matchday.js','./mfit-warmup.js','./mfit-plate-calculator.js','./mfit-workload.js','./mfit-symptom-diary.js','./mfit-season-plan.js','./mfit-free-coach.js'];

/* every push has to show something. If the thing is already done today, the text becomes a short praise. */
const DONE={de:{food:'Schon eingetragen. Stark! ✅',water:'Du hast heute genug getrunken. Super! ✅',log:'Alle Mahlzeiten sind drin. Schönen Abend! ✅',train:'Heute schon trainiert. Ruh dich aus! ✅'},en:{food:'Already logged. Nice! ✅',water:'You drank enough today. Great! ✅',log:'All meals are in. Have a nice evening! ✅',train:'Already trained today. Get some rest! ✅'},ru:{food:'Уже записано. Отлично! ✅',water:'Сегодня воды достаточно. Супер! ✅',log:'Все приёмы пищи записаны. Хорошего вечера! ✅',train:'Сегодня уже была тренировка. Отдыхай! ✅'},es:{food:'Ya registrado. ¡Muy bien! ✅',water:'Hoy ya has bebido suficiente. ¡Genial! ✅',log:'Todas las comidas están registradas. ¡Buenas noches! ✅',train:'Hoy ya has entrenado. ¡Descansa! ✅'},fr:{food:'Déjà noté. Bravo ! ✅',water:'Tu as assez bu aujourd’hui. Super ! ✅',log:'Tous les repas sont notés. Bonne soirée ! ✅',train:'Tu t’es déjà entraîné aujourd’hui. Repose-toi ! ✅'},tr:{food:'Zaten kaydedildi. Harika! ✅',water:'Bugün yeterince içtin. Süper! ✅',log:'Tüm öğünler kayıtlı. İyi akşamlar! ✅',train:'Bugün zaten antrenman yaptın. Dinlen! ✅'}};
/* the server knows German, English and Russian; the phone puts in the other languages */
const PUSH={es:{breakfast:['Buenos días ☀️','Hora de desayunar. Regístralo después.'],lunch:['Pausa para comer 🍝','Come algo rico y regístralo en MFit.'],snack:['¿Un pequeño extra? 🍎','Un snack te da energía para el resto del día.'],dinner:['Hora de cenar 🥗','Que aproveche, y regístralo rápido.'],water:['Bebe algo 💧','Un vaso de agua te sentará bien ahora.'],log:['¿Todo registrado? 📝','Mira rápido si falta algo en tu diario.'],train:['¿Listo para entrenar? 💪','¿Sin tiempo? Con diez minutos también vale.'],sleep:['Hora de dormir 🌙','Deja el móvil y que descanses.'],test:['MFit 💪','¡Las notificaciones funcionan!']},fr:{breakfast:['Bonjour ☀️','C’est l’heure du petit-déjeuner. Note-le après.'],lunch:['Pause déjeuner 🍝','Mange quelque chose de bon et note-le dans MFit.'],snack:['Un petit extra ? 🍎','Un en-cas te donne de l’énergie pour le reste de la journée.'],dinner:['C’est l’heure du dîner 🥗','Bon appétit, et note-le vite.'],water:['Bois un coup 💧','Un verre d’eau te ferait du bien maintenant.'],log:['Tout noté ? 📝','Regarde vite s’il manque quelque chose dans ton journal.'],train:['Prêt pour ta séance ? 💪','Pas le temps ? Dix minutes suffisent aussi.'],sleep:['C’est l’heure de dormir 🌙','Pose ton téléphone et dors bien.'],test:['MFit 💪','Les notifications fonctionnent !']},tr:{breakfast:['Günaydın ☀️','Kahvaltı zamanı. Sonra kaydet.'],lunch:['Öğle molası 🍝','Güzel bir şeyler ye ve MFit’e kaydet.'],snack:['Küçük bir ekstra? 🍎','Ara öğün sana günün geri kalanı için enerji verir.'],dinner:['Akşam yemeği zamanı 🥗','Afiyet olsun, hemen kaydet.'],water:['Bir şeyler iç 💧','Şimdi bir bardak su sana iyi gelir.'],log:['Hepsi kayıtlı mı? 📝','Günlüğünde eksik var mı, hemen bak.'],train:['Antrenmana hazır mısın? 💪','Vaktin yok mu? On dakika da yeter.'],sleep:['Uyku zamanı 🌙','Telefonunu bırak ve iyi uyu.'],test:['MFit 💪','Bildirimler çalışıyor!']}};
async function pushText(data){
 try{const r=await (await caches.open('mfit-status')).match('./mfit-status.json'),s=r&&await r.json(),d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const o=PUSH[s?.lang]?.[data.kind];if(o){data.title=o[0];data.body=o[1];}if(s&&s.d===t&&s[data.kind]===true){const l=DONE[s.lang]||DONE.de;return l[data.kind]||l.food;}}catch(e){}
 return data.body;
}
self.addEventListener('push',event=>{
 let data={title:'MFit Performance',body:'Du hast eine Erinnerung.',tag:'mfit-reminder'};
 try{if(event.data){const incoming=event.data.json();data={...data,...incoming};}}catch(e){}
 event.waitUntil(pushText(data).then(body=>self.registration.showNotification(data.title||'MFit Performance',{
  body:body||'Du hast eine Erinnerung.',
  tag:data.tag||'mfit-reminder',
  icon:'./apple-touch-icon.png',
  badge:'./icon.svg',
  data:{url:'./'+(/^[a-z]{3,10}$/.test(data.kind||'')?'#o='+data.kind:''),kind:data.kind||''}
 })));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification.data&&event.notification.data.url||'./',self.location.origin).href;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
  for(const client of clients){if(client.url.startsWith(self.location.origin)&&'focus'in client){client.postMessage({type:'mfit-open',kind:event.notification.data?.kind||''});return client.focus();}}
  return self.clients.openWindow(target);
 }));
});

const EXTRA=['./data/naehrstoffe.txt','./mfit-i18n-en.js','./mfit-i18n-ru.js','./mfit-i18n-tr.js','./mfit-i18n-fr.js','./mfit-i18n-es.js','./data/produkte.txt','./mfit-3d.js','./img/ex/pseudoPush-0.webp','./img/ex/pseudoPush-1.webp','./img/hero/pseudoPush.webp','./img/ex/closePush-0.webp','./img/ex/closePush-1.webp','./img/hero/closePush.webp','./img/ex/declinePush-0.webp','./img/ex/declinePush-1.webp','./img/hero/declinePush.webp','./img/ex/proneW-0.webp','./img/ex/proneW-1.webp','./img/hero/proneW.webp','./img/ex/proneT-0.webp','./img/ex/proneT-1.webp','./img/hero/proneT.webp','./img/ex/scapRow-0.webp','./img/ex/scapRow-1.webp','./img/hero/scapRow.webp','./img/ex/calfOne-0.webp','./img/ex/calfOne-1.webp','./img/hero/calfOne.webp','./img/ex/revCrunch-0.webp','./img/ex/revCrunch-1.webp','./img/hero/revCrunch.webp','./img/ex/tuckLever-0.webp','./img/ex/tuckLever-1.webp','./img/hero/tuckLever.webp','./img/ex/seatedKnee-0.webp','./img/ex/seatedKnee-1.webp','./img/hero/seatedKnee.webp','./img/ex/rdlOne-0.webp','./img/ex/rdlOne-1.webp','./img/hero/rdlOne.webp','./img/ex/latStretch-0.webp','./img/ex/latStretch-1.webp','./img/hero/latStretch.webp','./img/ex/crossArm-0.webp','./img/ex/crossArm-1.webp','./img/hero/crossArm.webp','./img/ex/triStretch-0.webp','./img/ex/triStretch-1.webp','./img/hero/triStretch.webp','./img/ex/threadTwist-0.webp','./img/ex/threadTwist-1.webp','./img/hero/threadTwist.webp','./img/ex/wallAngel-0.webp','./img/ex/wallAngel-1.webp','./img/hero/wallAngel.webp','./img/ex/wristStretch-0.webp','./img/ex/wristStretch-1.webp','./img/hero/wristStretch.webp','./img/ex/deepSquat-0.webp','./img/ex/deepSquat-1.webp','./img/hero/deepSquat.webp','./img/ex/sideLunge-0.webp','./img/ex/sideLunge-1.webp','./img/hero/sideLunge.webp','./img/ex/figureFour-0.webp','./img/ex/figureFour-1.webp','./img/hero/figureFour.webp','./img/ex/sidePlankKnee-0.webp','./img/ex/sidePlankKnee-1.webp','./img/hero/sidePlankKnee.webp','./img/ex/skater-0.webp','./img/ex/skater-1.webp','./img/ex/sprint-0.webp','./img/ex/sprint-1.webp','./img/hero/skater.webp','./img/hero/sprint.webp','./img/food/beeren-pancakes.webp','./img/food/chicken-burrito-bowl.webp','./img/food/chicken-rice-power-bowl.webp','./img/food/garnelen-pasta.webp','./img/food/haehnchen-avocado-wrap.webp','./img/food/haehnchen-reis-bowl.webp','./img/food/haehnchen-reis-salat.webp','./img/food/lachs-gemuese-teller.webp','./img/food/lachs-poke-bowl.webp','./img/food/lachs-reis-teller.webp','./img/food/linsen-tofu-pfanne.webp','./img/food/mediterrane-pasta.webp','./img/food/omelette-salat-toast.webp','./img/food/protein-pancakes.webp','./img/food/skyr-beeren-bowl.webp','./img/food/spaghetti-tomatensauce.webp','./img/ex/armCircle-0.webp','./img/ex/armCircle-1.webp','./img/ex/butterfly-0.webp','./img/ex/butterfly-1.webp','./img/ex/calfStretch-0.webp','./img/ex/calfStretch-1.webp','./img/ex/catCow-0.webp','./img/ex/catCow-1.webp','./img/ex/chestStretch-0.webp','./img/ex/chestStretch-1.webp','./img/ex/childPose-0.webp','./img/ex/childPose-1.webp','./img/ex/cobra-0.webp','./img/ex/cobra-1.webp','./img/ex/hamStretch-0.webp','./img/ex/hamStretch-1.webp','./img/ex/hipFlexor-0.webp','./img/ex/hipFlexor-1.webp','./img/ex/kneeLift-0.webp','./img/ex/kneeLift-1.webp','./img/ex/legSwing-0.webp','./img/ex/legSwing-1.webp','./img/ex/quadStretch-0.webp','./img/ex/quadStretch-1.webp','./img/ex/torsoTwist-0.webp','./img/ex/torsoTwist-1.webp','./img/hero/armCircle.webp','./img/hero/butterfly.webp','./img/hero/calfStretch.webp','./img/hero/catCow.webp','./img/hero/chestStretch.webp','./img/hero/childPose.webp','./img/hero/cobra.webp','./img/hero/hamStretch.webp','./img/hero/hipFlexor.webp','./img/hero/kneeLift.webp','./img/hero/legSwing.webp','./img/hero/quadStretch.webp','./img/hero/torsoTwist.webp','./img/hero/activeHang.webp','./img/hero/ausRow.webp','./img/hero/backExtension.webp','./img/hero/backSquat.webp','./img/hero/barDip.webp','./img/hero/bench.webp','./img/hero/birdDog.webp','./img/hero/boxSquat.webp','./img/hero/broad.webp','./img/hero/bulgarian.webp','./img/hero/cableRow.webp','./img/hero/calfRaise.webp','./img/hero/calfRaiseFloor.webp','./img/hero/chestPass.webp','./img/hero/chestPress.webp','./img/hero/chestRow.webp','./img/hero/cmj.webp','./img/hero/crunch.webp','./img/hero/curl.webp','./img/hero/deadBug.webp','./img/hero/deadlift.webp','./img/hero/dipHold.webp','./img/hero/dips.webp','./img/hero/farmer.webp','./img/hero/farmerHold.webp','./img/hero/fingers.webp','./img/hero/fly.webp','./img/hero/frontSquat.webp','./img/hero/gluteBridge.webp','./img/hero/gobletSquat.webp','./img/hero/hammer.webp','./img/hero/handstand.webp','./img/hero/handstandFree.webp','./img/hero/handstandShrug.webp','./img/hero/heelTap.webp','./img/hero/hipThrust.webp','./img/hero/hollow.webp','./img/hero/inclineBench.webp','./img/hero/inclinePush.webp','./img/hero/kneeRaise.webp','./img/hero/lateral.webp','./img/hero/legCurl.webp','./img/hero/legExtension.webp','./img/hero/legPress.webp','./img/hero/lsit.webp','./img/hero/lsitFull.webp','./img/hero/lsitOne.webp','./img/hero/lsitTuck.webp','./img/hero/lunge.webp','./img/hero/march.webp','./img/hero/mobility.webp','./img/hero/muscleUp.webp','./img/hero/nordic.webp','./img/hero/oneArmRow.webp','./img/hero/overheadExt.webp','./img/hero/pelvicTilt.webp','./img/hero/pike.webp','./img/hero/pikePush.webp','./img/hero/pistol.webp','./img/hero/plank.webp','./img/hero/plankHigh.webp','./img/hero/pogo.webp','./img/hero/press.webp','./img/hero/pullUp.webp','./img/hero/pulldown.webp','./img/hero/pushUp.webp','./img/hero/pushdown.webp','./img/hero/rdl.webp','./img/hero/reverseFly.webp','./img/hero/ringRow.webp','./img/hero/rotThrow.webp','./img/hero/russianTwist.webp','./img/hero/scapPull.webp','./img/hero/scapPush.webp','./img/hero/sidePlank.webp','./img/hero/squat.webp','./img/hero/stand.webp','./img/hero/stepUp.webp','./img/hero/walk.webp','./img/ex/barDip-0.webp','./img/ex/barDip-1.webp','./img/ex/dips-0.webp','./img/ex/dips-1.webp','./img/ex/handstandFree-0.webp','./img/ex/handstandFree-1.webp','./img/ex/handstandShrug-0.webp','./img/ex/handstandShrug-1.webp','./img/ex/lsitFull-0.webp','./img/ex/lsitFull-1.webp','./img/ex/lsitOne-0.webp','./img/ex/lsitOne-1.webp','./img/ex/lsitTuck-0.webp','./img/ex/lsitTuck-1.webp','./img/ex/muscleUp-0.webp','./img/ex/muscleUp-1.webp','./vendor/html5-qrcode.min.js','./models/mfit-body.bin','./img/ex/activeHang-0.webp','./img/ex/activeHang-1.webp','./img/ex/atlas-arms.webp','./img/ex/atlas-back.webp','./img/ex/atlas-chest.webp','./img/ex/atlas-core.webp','./img/ex/atlas-lower.webp','./img/ex/atlas-shoulders.webp','./img/ex/ausRow-0.webp','./img/ex/ausRow-1.webp','./img/ex/backExtension-0.webp','./img/ex/backExtension-1.webp','./img/ex/backSquat-0.webp','./img/ex/backSquat-1.webp','./img/ex/bench-0.webp','./img/ex/bench-1.webp','./img/ex/birdDog-0.webp','./img/ex/birdDog-1.webp','./img/ex/boxSquat-0.webp','./img/ex/boxSquat-1.webp','./img/ex/broad-0.webp','./img/ex/broad-1.webp','./img/ex/bulgarian-0.webp','./img/ex/bulgarian-1.webp','./img/ex/cableRow-0.webp','./img/ex/cableRow-1.webp','./img/ex/calfRaise-0.webp','./img/ex/calfRaise-1.webp','./img/ex/calfRaiseFloor-0.webp','./img/ex/calfRaiseFloor-1.webp','./img/ex/chestPass-0.webp','./img/ex/chestPass-1.webp','./img/ex/chestPress-0.webp','./img/ex/chestPress-1.webp','./img/ex/chestRow-0.webp','./img/ex/chestRow-1.webp','./img/ex/cmj-0.webp','./img/ex/cmj-1.webp','./img/ex/crunch-0.webp','./img/ex/crunch-1.webp','./img/ex/curl-0.webp','./img/ex/curl-1.webp','./img/ex/deadBug-0.webp','./img/ex/deadBug-1.webp','./img/ex/deadlift-0.webp','./img/ex/deadlift-1.webp','./img/ex/dipHold-0.webp','./img/ex/dipHold-1.webp','./img/ex/farmer-0.webp','./img/ex/farmer-1.webp','./img/ex/farmerHold-0.webp','./img/ex/farmerHold-1.webp','./img/ex/fingers-0.webp','./img/ex/fingers-1.webp','./img/ex/fly-0.webp','./img/ex/fly-1.webp','./img/ex/frontSquat-0.webp','./img/ex/frontSquat-1.webp','./img/ex/gluteBridge-0.webp','./img/ex/gluteBridge-1.webp','./img/ex/gobletSquat-0.webp','./img/ex/gobletSquat-1.webp','./img/ex/hammer-0.webp','./img/ex/hammer-1.webp','./img/ex/handstand-0.webp','./img/ex/handstand-1.webp','./img/ex/heelTap-0.webp','./img/ex/heelTap-1.webp','./img/ex/hipThrust-0.webp','./img/ex/hipThrust-1.webp','./img/ex/hollow-0.webp','./img/ex/hollow-1.webp','./img/ex/inclineBench-0.webp','./img/ex/inclineBench-1.webp','./img/ex/inclinePush-0.webp','./img/ex/inclinePush-1.webp','./img/ex/kneeRaise-0.webp','./img/ex/kneeRaise-1.webp','./img/ex/lateral-0.webp','./img/ex/lateral-1.webp','./img/ex/legCurl-0.webp','./img/ex/legCurl-1.webp','./img/ex/legExtension-0.webp','./img/ex/legExtension-1.webp','./img/ex/legPress-0.webp','./img/ex/legPress-1.webp','./img/ex/lsit-0.webp','./img/ex/lsit-1.webp','./img/ex/lunge-0.webp','./img/ex/lunge-1.webp','./img/ex/march-0.webp','./img/ex/march-1.webp','./img/ex/mobility-0.webp','./img/ex/mobility-1.webp','./img/ex/nordic-0.webp','./img/ex/nordic-1.webp','./img/ex/oneArmRow-0.webp','./img/ex/oneArmRow-1.webp','./img/ex/overheadExt-0.webp','./img/ex/overheadExt-1.webp','./img/ex/pelvicTilt-0.webp','./img/ex/pelvicTilt-1.webp','./img/ex/pike-0.webp','./img/ex/pike-1.webp','./img/ex/pikePush-0.webp','./img/ex/pikePush-1.webp','./img/ex/pistol-0.webp','./img/ex/pistol-1.webp','./img/ex/plank-0.webp','./img/ex/plank-1.webp','./img/ex/plankHigh-0.webp','./img/ex/plankHigh-1.webp','./img/ex/pogo-0.webp','./img/ex/pogo-1.webp','./img/ex/press-0.webp','./img/ex/press-1.webp','./img/ex/pullUp-0.webp','./img/ex/pullUp-1.webp','./img/ex/pulldown-0.webp','./img/ex/pulldown-1.webp','./img/ex/pushUp-0.webp','./img/ex/pushUp-1.webp','./img/ex/pushdown-0.webp','./img/ex/pushdown-1.webp','./img/ex/rdl-0.webp','./img/ex/rdl-1.webp','./img/ex/reverseFly-0.webp','./img/ex/reverseFly-1.webp','./img/ex/ringRow-0.webp','./img/ex/ringRow-1.webp','./img/ex/rotThrow-0.webp','./img/ex/rotThrow-1.webp','./img/ex/russianTwist-0.webp','./img/ex/russianTwist-1.webp','./img/ex/scapPull-0.webp','./img/ex/scapPull-1.webp','./img/ex/scapPush-0.webp','./img/ex/scapPush-1.webp','./img/ex/sidePlank-0.webp','./img/ex/sidePlank-1.webp','./img/ex/squat-0.webp','./img/ex/squat-1.webp','./img/ex/stand-0.webp','./img/ex/stand-1.webp','./img/ex/stepUp-0.webp','./img/ex/stepUp-1.webp','./img/ex/walk-0.webp','./img/ex/walk-1.webp'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&key!=='mfit-status').map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
 // Bilder und 3D-Modell im Hintergrund für offline laden
 caches.open(CACHE).then(async cache=>{for(const f of EXTRA){try{if(!await cache.match(f))await cache.add(f)}catch(e){}}});
});
const VERSION='302';
/* the woman was chosen: her pictures and model for offline use as well */
self.addEventListener('message',event=>{if(event.data?.type==='mfit-woman')event.waitUntil(caches.open(CACHE).then(async c=>{for(const f of ['./models/mfit-body-w.bin',...[...FILES,...EXTRA].filter(f=>/^\.\/img\/(ex|hero)\//.test(f)).map(f=>f.replace('./img/','./img/w/'))])try{if(!await c.match(f))await c.add(f)}catch(e){}}));});
/* after a repaired start: put missing files back for offline use */
self.addEventListener('message',event=>{if(event.data?.type==='mfit-fill')event.waitUntil(caches.open(CACHE).then(async c=>{for(const f of FILES)try{if(!await c.match(f))await c.add(new Request(f,{cache:'reload'}))}catch(e){}}));});
/* a request that hangs or fails is sent once more */
const once=(q,o)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('slow')),15000);fetch(q,o).then(r=>{clearTimeout(t);ok(r);},e=>{clearTimeout(t);no(e);});});
const net=q=>once(q).then(r=>{if(r.status>=500||r.status===429)throw Error(r.status);return r;}).catch(()=>new Promise(r=>setTimeout(r,600)).then(()=>fetch(q.url,{cache:'reload',credentials:'same-origin'})));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 if(url.searchParams.has('check'))return; // Versionsabfrage immer direkt vom Server
 const clean=url.origin+url.pathname,isPage=event.request.mode==='navigate';
 const store=response=>{if(response.ok&&response.type==='basic'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(clean,copy));}return response;};
 if(isPage){
  event.respondWith(Promise.race([fetch(event.request,{cache:'no-store'}).then(r=>{if(r.status>=500)throw Error(r.status);return store(r);}),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),8000))]).catch(()=>caches.open(CACHE).then(cache=>cache.match(clean).then(hit=>hit||cache.match('./index.html')).then(hit=>hit||fetch(event.request)))));
  return;
 }
 const wanted=url.searchParams.get('v');
 // Gehört die Anfrage zu einer anderen Version, nie die alte Datei liefern, solange Internet da ist.
 if(wanted&&wanted!==VERSION){event.respondWith(net(event.request).catch(()=>caches.match(clean).then(hit=>hit||Response.error())));return;}
 event.respondWith(caches.open(CACHE).then(cache=>cache.match(clean)).catch(()=>null).then(hit=>hit||net(event.request).then(store)));
});
