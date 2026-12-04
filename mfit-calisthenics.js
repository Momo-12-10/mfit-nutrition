/* MFit Performance v206 — exercise photos for the full weekly plan */
(function () {
  'use strict';
  const KEY = 'mfit_calisthenics_progress_v1';
  const days = [
    { id:'mon', label:'Mo', title:'Montag', focus:'Push + Handstand-Grundlagen', exercises:[
      ['Scapular Push-ups','2 × 8','Arme gestreckt lassen. Schulterblätter kontrolliert auseinander- und zusammenführen.','Schultern'],
      ['Wand-Handstand · Bauch zur Wand','2 × 5–8 Sek.','Nur so weit hochlaufen, wie du sicher kontrollieren kannst. Hände schulterbreit, Arme gestreckt und Schultern aktiv nach oben drücken. 2–3 Minuten Pause.','Schultern'],
      ['Dip Support Hold','2 × 15 Sek.','Oben auf den Barren stützen. Arme gestreckt, Nacken lang und Schultern stabil halten. Sobald die Schultern hochziehen oder die Position instabil wird, abbrechen.','Trizeps'],
      ['Liegestütze','3 × 8–12','Körper gerade halten, Bauch und Gesäß anspannen und Ellbogen schräg nach hinten führen.','Brust'],
      ['Pike Push-ups','2 × 4','Hüfte hoch, Kopf kontrolliert zwischen den Händen absenken. Nur schmerzfrei und mit sauberer Schulterposition. Bei Schulterbeschwerden auslassen.','Schultern'],
      ['Beckenkippen','3 × 12','Rückenlage, Knie gebeugt. Beim Ausatmen das Becken sanft kippen und den unteren Rücken Richtung Boden bringen. Je Wiederholung etwa 3 Sekunden halten.','Bauch'],
      ['Bent Knee March','2 × 8 je Seite','Rückenlage, Knie gebeugt. Bauch sanft anspannen und abwechselnd einen Fuß wenige Zentimeter anheben, ohne dass das Becken kippt.','Bauch'],
      ['Tuck Hollow Hold','2 × 5–8 Sek.','Knie angewinkelt, Schultern nur leicht anheben. Unteren Rücken am Boden halten und weiteratmen. Sofort leichter machen, wenn der Rücken abhebt.','Bauch']
    ]},
    { id:'tue', label:'Di', title:'Dienstag', focus:'Pull + Muscle-up-Vorbereitung', exercises:[
      ['Unterstützter Active Hang','2 × 10–15 Sek.','Greife die Stange und stelle die Füße leicht auf eine Box oder den Boden, damit du einen Teil deines Gewichts abnimmst. Schultern kontrolliert aktivieren, ohne in den Nacken zu ziehen. Nur schmerzfrei.','Rücken'],
      ['Scapular Pull-ups','2 × 8','Arme gestreckt lassen und den Körper durch kontrollierte Schulterblattbewegung leicht anheben.','Rücken'],
      ['Saubere Klimmzüge','3 × 5','Ohne Schwung hochziehen. Nur Wiederholungen zählen, die du kontrolliert ausführen kannst; 2 Wiederholungen Reserve lassen.','Rücken'],
      ['Explosive Klimmzüge','2 × 3','Zügig nach oben ziehen, aber nur so explosiv, wie die Technik stabil bleibt. Nicht bis zum Versagen.','Rücken'],
      ['Australian Rows','3 × 10','Körper gerade halten und Brust kontrolliert zur Stange ziehen.','Rücken'],
      ['Hanging Knee Raises','2 × 8–10','Knie kontrolliert anheben, ohne zu schwingen. Bei Griff- oder Schulterermüdung beenden.','Bauch'],
      ['Dead Bug Heel Taps','2 × 8 je Seite','Rückenlage, Beine in Tischposition. Eine Ferse langsam zum Boden tippen und zurückführen. Unteren Rücken am Boden halten; nur so weit absenken, wie die Position stabil bleibt.','Bauch'],
      ['Farmer Hold / Farmer Carry','2 × 20–30 Sek.','Nimm zwei leichte Kurzhanteln. Stehe aufrecht, halte die Griffe fest und gehe langsam oder halte die Position. Schultern entspannt und stabil, Handgelenke gerade. Beende den Satz, bevor der Griff komplett aufmacht.','Unterarme']
    ]},
    { id:'wed', label:'Mi', title:'Mittwoch', focus:'Beine + Core-Stabilität', exercises:[
      ['Bulgarian Split Squats','3 × 8–10 je Bein','Hinteren Fuß stabil auf eine niedrige Erhöhung legen. Langsam 2–3 Sekunden absenken, vorderes Knie folgt der Fußrichtung. Mit Körpergewicht starten und nur so tief gehen, wie du stabil und schmerzfrei bleibst.','Beine'],
      ['Assisted Pistol Squats zur Box','2 × 5–6 je Bein','Mit einer Hand an einer stabilen Stütze festhalten und kontrolliert zu einer hohen Box oder Bank absetzen. Höhe so wählen, dass Knie und Fuß stabil bleiben. Nicht in die Tiefe zwingen.','Beine'],
      ['Nordic Curl · unterstützte Teilbewegung','2 × 3–4','Knie gut polstern und Füße sicher fixieren. Mit den Händen abfangen und nur ein kleines Stück langsam nach vorne lehnen; mit den Händen zurückdrücken. Nur mit sicherer Fixierung und ohne Schmerzen.','Beinrückseite'],
      ['Wadenheben','3 × 12–15','Am Geländer oder an einer Wand leicht festhalten. Fersen kontrolliert absenken, über den Fußballen hochdrücken und oben 1 Sekunde halten. Kein Federn.','Waden'],
      ['Bird Dog','2 × 8 je Seite','Im Vierfüßlerstand gegenüberliegenden Arm und Bein langsam ausstrecken. Becken bleibt ruhig und zeigt zum Boden; nicht ins Hohlkreuz ausweichen. Kurz halten und kontrolliert zurückführen.','Bauch'],
      ['Side Plank auf Knien','2 × 20–25 Sek. je Seite','Unterarm unter der Schulter und Knie angewinkelt am Boden. Hüfte anheben, Kopf und Rumpf in einer Linie halten und ruhig atmen. Bei nachlassender Form absetzen.','Bauch'],
      ['Dead Bug Heel Taps','2 × 8 je Seite','Rückenlage, Beine in Tischposition. Eine Ferse langsam zum Boden tippen und zurückführen. Nur so weit absenken, wie der untere Rücken am Boden bleibt.','Bauch']
    ]},
    { id:'thu', label:'Do', title:'Donnerstag', focus:'Handstandtechnik + Körperspannung', exercises:[
      ['Pike Hold','2 × 15 Sek.','Hände und Füße am Boden, Hüfte hoch. Schultern aktiv und Arme gestreckt halten.','Schultern'],
      ['Hoher Stütz','2 × 15–20 Sek.','Hände unter den Schultern, Arme gestreckt, Bauch und Gesäß leicht anspannen.','Ganzkörper'],
      ['Wand-Handstand · Bauch zur Wand','2 × 5 Sek.','Nur wiederholen, wenn du frisch bist und sicher absteigen kannst. Kein erzwungenes Näherkommen an die Wand.','Schultern'],
      ['Scapular Push-ups','2 × 8','Im hohen Stütz die Schulterblätter kontrolliert bewegen, Ellbogen bleiben gestreckt.','Schultern'],
      ['Dead Bug','2 × 8 je Seite','Gegengleichen Arm und Bein langsam strecken. Den unteren Rücken kontrolliert am Boden halten.','Bauch']
    ]},
    { id:'fri', label:'Fr', title:'Freitag', focus:'Oberkörper + Core', exercises:[
      ['Klimmzüge','3 × 5','Saubere Wiederholungen, ohne Schwung und mit 2 Wiederholungen Reserve.','Rücken'],
      ['Liegestütze','3 × 10','Körperlinie halten und kontrolliert absenken.','Brust'],
      ['Ring Rows','2 × 10','Körper gerade halten, Ringe zur Brust ziehen und langsam zurückführen.','Rücken'],
      ['Beckenkippen','2 × 12','Beim Ausatmen das Becken sanft kippen und den unteren Rücken Richtung Boden bringen.','Bauch'],
      ['Dead Bug Heel Taps','3 × 8 je Seite','Ferse langsam absenken und zurückführen. Nur so weit, wie der Rücken stabil bleibt.','Bauch'],
      ['Tuck Hollow Hold','2 × 8–12 Sek.','Knie angewinkelt, Schultern leicht anheben. Unteren Rücken am Boden halten; bei Kontrollverlust Satz beenden.','Bauch'],
      ['Finger Extensions mit Gummiband','2 × 15','Lege ein leichtes Gummiband um die Fingerspitzen. Öffne die Finger langsam gegen den Widerstand und führe sie kontrolliert zurück. Nicht bis zum Brennen erzwingen.','Unterarme']
    ]},
    { id:'sat', label:'Sa', title:'Samstag · optional', focus:'Leichte Technik und Beweglichkeit', optional:true, exercises:[
      ['Pike Hold','2 × 15 Sek.','Nur locker und ohne Schulterermüdung.','Schultern'],
      ['L-Sit-Vorbereitung','2 × 8–10 Sek.','Mit Füßen am Boden oder auf einer Erhöhung unterstützen. Schultern nicht hochziehen.','Bauch'],
      ['Handgelenk- und Schulterbeweglichkeit','5–8 Min.','Sanfte, schmerzfreie Bewegungen ohne Druck in Endpositionen.','Ganzkörper'],
      ['Lockere Bewegung','10–15 Min.','Spaziergang oder leichte Mobilität. Kein zusätzliches hartes Krafttraining.','Ganzkörper']
    ]},
    { id:'sun', label:'So', title:'Sonntag', focus:'Regeneration', rest:true, exercises:[
      ['Regeneration','Ruhetag','Kein Kraft- oder Skilltraining nötig. Spaziergang und leichte Bewegung sind optional.','Ganzkörper']
    ]}
  ];
  const levels = [
    ['Stufe 1 · Beckenkippen','3 × 12 · je 3 Sekunden halten','Rückenlage, Knie gebeugt. Beim Ausatmen das Becken sanft nach hinten kippen, sodass der untere Rücken Richtung Boden kommt. Normal weiteratmen.'],
    ['Stufe 2 · Bent Knee March','3 × 8 je Seite','Aus der Rückenlage einen Fuß langsam wenige Zentimeter anheben und absetzen. Becken und Rücken bleiben ruhig.'],
    ['Stufe 3 · Dead Bug Heel Taps','3 × 8 je Seite','Beine in Tischposition. Eine Ferse langsam zum Boden führen und zurückholen. Nur so weit absenken, wie der Rücken stabil bleibt.'],
    ['Stufe 4 · Tuck Hollow Hold','3 × 8–12 Sekunden','Knie angewinkelt, Schultern leicht anheben und unteren Rücken am Boden halten. Ruhig weiteratmen. Erst später ein Bein und danach beide Beine weiter strecken.']
  ];
  // Sichtbare Übungsfotos. Die URLs zeigen auf passende, öffentlich erreichbare Übungsabbildungen.
  const exerciseImages = {
    'Scapular Push-ups':'https://assets.st-note.com/img/1761461102-BkM0ZUe1qSVbHr5ELzJlQKOo.jpg',
    'Wand-Handstand · Bauch zur Wand':'https://livingyogacentre.wordpress.com/wp-content/uploads/2019/04/handstands.jpg',
    'Dip Support Hold':'https://cdn.mos.cms.futurecdn.net/3R5p8MQyW4meUvnvru4PUB-1200-80.jpg',
    'Liegestütze':'https://www.ilovefit.org/wp-content/uploads/2017/08/flexiones-hombros.jpg',
    'Pike Push-ups':'https://tarzanweb.jp/uploads/2023/04/852_28-0015-1536x1536.jpg',
    'Beckenkippen':'https://media.licdn.com/dms/image/v2/D4E10AQGhHgl1PVxjUw/image-shrink_800/B4EZktgQMfIIAc-/0/1757405054410?e=2147483647&t=6CGM7EK10H2v6GyxLTR2XVeCq9H-9P6mg5UsvlfB_aw&v=beta',
    'Bent Knee March':'https://media.licdn.com/dms/image/v2/D4E10AQGhHgl1PVxjUw/image-shrink_800/B4EZktgQMfIIAc-/0/1757405054410?e=2147483647&t=6CGM7EK10H2v6GyxLTR2XVeCq9H-9P6mg5UsvlfB_aw&v=beta',
    'Tuck Hollow Hold':'https://i0.wp.com/e3rehab.com/wp-content/uploads/2023/02/Untitled-design-4.jpg?resize=800%2C450&ssl=1',
    'Unterstützter Active Hang':'https://i.pinimg.com/originals/1b/50/33/1b50334c9742d3206e7d60d36816e345.jpg',
    'Scapular Pull-ups':'https://i.pinimg.com/originals/1b/50/33/1b50334c9742d3206e7d60d36816e345.jpg',
    'Saubere Klimmzüge':'https://i.pinimg.com/originals/1b/50/33/1b50334c9742d3206e7d60d36816e345.jpg',
    'Explosive Klimmzüge':'https://i.pinimg.com/originals/1b/50/33/1b50334c9742d3206e7d60d36816e345.jpg',
    'Australian Rows':'https://assets.st-note.com/img/1761461102-BkM0ZUe1qSVbHr5ELzJlQKOo.jpg',
    'Hanging Knee Raises':'https://i.pinimg.com/originals/1b/50/33/1b50334c9742d3206e7d60d36816e345.jpg',
    'Dead Bug Heel Taps':'https://i0.wp.com/e3rehab.com/wp-content/uploads/2023/02/Untitled-design-4.jpg?resize=800%2C450&ssl=1',
    'Farmer Hold / Farmer Carry':'https://i0.wp.com/e3rehab.com/wp-content/uploads/2023/10/Grip-Strength-and-Endurance-scaled.jpg?fit=2560%2C1440&ssl=1',
    'Bulgarian Split Squats':'https://ik.imagekit.io/02fmeo4exvw/blogs/blog-fitlife-072815-5.jpg',
    'Assisted Pistol Squats zur Box':'https://cdn.shopify.com/s/files/1/0641/2979/4268/files/Box_Supported_Pistol_Squats.jpg?v=1753673219',
    'Nordic Curl · unterstützte Teilbewegung':'https://www.bodybuildingmealplan.com/wp-content/uploads/Nordic-Hamstring-Curl-Machine.jpg',
    'Wadenheben':'https://contents.melos.media/wp-content/uploads/2020/12/05122553/collage4-1360x960.jpg',
    'Bird Dog':'https://media.licdn.com/dms/image/v2/D4E10AQGhHgl1PVxjUw/image-shrink_800/B4EZktgQMfIIAc-/0/1757405054410?e=2147483647&t=6CGM7EK10H2v6GyxLTR2XVeCq9H-9P6mg5UsvlfB_aw&v=beta',
    'Side Plank auf Knien':'https://static.wixstatic.com/media/d109f6_775700d1af0d4abf936c47e0c57e8f3e~mv2.png/v1/fill/w_980%2Ch_551%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/d109f6_775700d1af0d4abf936c47e0c57e8f3e~mv2.png',
    'Pike Hold':'https://tarzanweb.jp/uploads/2023/04/852_28-0015-1536x1536.jpg',
    'Hoher Stütz':'https://www.ilovefit.org/wp-content/uploads/2017/08/flexiones-hombros.jpg',
    'Dead Bug':'https://i0.wp.com/e3rehab.com/wp-content/uploads/2023/02/Untitled-design-4.jpg?resize=800%2C450&ssl=1',
    'Klimmzüge':'https://i.pinimg.com/originals/1b/50/33/1b50334c9742d3206e7d60d36816e345.jpg',
    'Ring Rows':'https://assets.st-note.com/img/1761461102-BkM0ZUe1qSVbHr5ELzJlQKOo.jpg',
    'Finger Extensions mit Gummiband':'https://s1.abcstatics.com/media/bienestar/2023/02/10/Manos-kQG-U502211604337lXG-510x435%40abc.JPG',
    'L-Sit-Vorbereitung':'https://i0.wp.com/e3rehab.com/wp-content/uploads/2023/10/Grip-Strength-and-Endurance-scaled.jpg?fit=2560%2C1440&ssl=1',
    'Handgelenk- und Schulterbeweglichkeit':'https://livingyogacentre.wordpress.com/wp-content/uploads/2019/04/handstands.jpg',
    'Lockere Bewegung':'https://contents.melos.media/wp-content/uploads/2020/12/05122553/collage4-1360x960.jpg',
    'Regeneration':'https://contents.melos.media/wp-content/uploads/2020/12/05122553/collage4-1360x960.jpg'
  };
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function mondayKey() {
    const d = new Date();
    d.setHours(0,0,0,0);
    const shift = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - shift);
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }
  function loadState() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    if (saved.week !== mondayKey()) saved = { week:mondayKey(), done:[], level:Number.isInteger(saved.level) && saved.level >= 1 && saved.level <= 4 ? saved.level : 1, day:'mon' };
    if (!Array.isArray(saved.done)) saved.done = [];
    if (!Number.isInteger(saved.level) || saved.level < 1 || saved.level > 4) saved.level = 1;
    if (!days.some(day => day.id === saved.day)) saved.day = 'mon';
    return saved;
  }
  let state = loadState();
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function injectStyles() {
    if (document.getElementById('mfitCalisthenicsStyles')) return;
    const style = document.createElement('style');
    style.id = 'mfitCalisthenicsStyles';
    style.textContent = '.mfit-cal-card{margin:12px 0;padding:17px;border:1px solid rgba(174,194,218,.12);border-radius:20px;background:linear-gradient(150deg,rgba(24,34,46,.98),rgba(16,24,33,.98));color:#f4f7fb}.mfit-cal-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.mfit-cal-kicker{font-size:10px;letter-spacing:1.2px;font-weight:800;color:#aab5c2}.mfit-cal-card h2{font-size:18px;margin:5px 0 7px}.mfit-cal-muted{color:#98a7b8;font-size:12px;line-height:1.5}.mfit-cal-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:14px 0}.mfit-cal-stat{padding:10px;border:1px solid #2a3745;border-radius:12px;background:#111923}.mfit-cal-stat b{display:block;font-size:16px}.mfit-cal-stat small{display:block;color:#9aa8b8;font-size:10px;line-height:1.35}.mfit-cal-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:13px 0}.mfit-cal-day{min-width:0;padding:9px 2px;border:1px solid #344252;border-radius:10px;background:#202b38;color:#e8edf4;font-size:12px}.mfit-cal-day[aria-pressed=true]{background:#d7dde5;color:#111820;border-color:#d7dde5}.mfit-cal-progress{height:6px;border-radius:10px;background:#2a3542;overflow:hidden;margin:8px 0 13px}.mfit-cal-progress span{display:block;height:100%;background:#cbd3dd}.mfit-cal-day-title{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:12px 0}.mfit-cal-day-title h3{margin:0;font-size:16px}.mfit-cal-exercise{padding:11px 0;border-top:1px solid rgba(174,194,218,.12)}.mfit-cal-exercise-top{display:flex;align-items:flex-start;gap:9px}.mfit-cal-done{flex:0 0 28px;width:28px;min-height:28px;padding:0;border:1px solid #465465;border-radius:8px;background:#151e29;color:#f4f7fb}.mfit-cal-done[aria-pressed=true]{background:#d7dde5;color:#111820;border-color:#d7dde5}.mfit-cal-exercise-copy{flex:1;min-width:0}.mfit-cal-exercise-copy b{display:block;font-size:13px}.mfit-cal-dose{display:block;margin-top:3px;color:#aab5c2;font-size:11px}.mfit-cal-cue{margin:7px 0 0 37px;color:#aab5c2;font-size:12px;line-height:1.5}.mfit-cal-photo-link{display:block;margin:9px 0 2px 37px;max-width:100%;border:1px solid #394858;border-radius:12px;overflow:hidden;background:#0d141c}.mfit-cal-photo{display:block;width:100%;max-height:210px;object-fit:contain;background:#0d141c}.mfit-cal-visual{display:flex;align-items:center;gap:12px;margin:9px 0 2px 37px;padding:13px;border:1px solid #394858;border-radius:12px;background:linear-gradient(135deg,#182330,#101820);color:#e8edf4;min-height:76px}.mfit-cal-visual-icon{display:grid;place-items:center;flex:0 0 52px;height:52px;border-radius:12px;background:#263444;font-size:27px}.mfit-cal-visual b{display:block;font-size:12px}.mfit-cal-visual small{display:block;margin-top:4px;color:#aab5c2;font-size:11px;line-height:1.4}.mfit-cal-photo-error{display:none}.mfit-cal-actions{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0 0 37px}.mfit-cal-actions button,.mfit-cal-reset{min-height:34px;padding:7px 10px;border:1px solid #394858;border-radius:9px;background:#202b38;color:#edf2f7;font-size:11px}.mfit-cal-core{margin-top:16px;padding-top:14px;border-top:1px solid rgba(174,194,218,.14)}.mfit-cal-core h3{font-size:15px;margin:0 0 6px}.mfit-cal-level{padding:10px 0;border-top:1px solid rgba(174,194,218,.10)}.mfit-cal-level b{display:block;font-size:12px}.mfit-cal-level small{display:block;color:#aab5c2;margin:3px 0;font-size:11px}.mfit-cal-level p{margin:4px 0 0;color:#aab5c2;font-size:12px;line-height:1.5}.mfit-cal-select{width:100%;margin:7px 0;padding:10px;border:1px solid #344252;border-radius:10px;background:#0d141c;color:#f4f7fb}.mfit-cal-prep{margin:10px 0;padding:11px 12px;border:1px solid #394858;border-radius:12px;background:#111923;color:#cbd5df;font-size:12px;line-height:1.55}.mfit-cal-prep b{display:block;color:#f1f5f9;font-size:12px;margin-bottom:4px}.mfit-cal-note{margin-top:13px;padding:11px 12px;border:1px solid #414b58;border-radius:12px;background:#141c26;color:#c5cfda;font-size:12px;line-height:1.5}.mfit-cal-empty{padding:14px;border:1px solid #344252;border-radius:12px;color:#aab5c2;font-size:13px}.mfit-cal-reset{margin-top:10px}@media(max-width:390px){.mfit-cal-card{padding:14px}.mfit-cal-stat{padding:8px 6px}.mfit-cal-stat b{font-size:14px}.mfit-cal-stat small{font-size:9px}.mfit-cal-day{font-size:11px}}';
    document.head.appendChild(style);
  }
  function dayHtml(day) {
    const total = day.exercises.length;
    const doneCount = day.exercises.filter((ex, index) => state.done.indexOf(day.id + ':' + index) !== -1).length;
    const exerciseHtml = day.exercises.map((ex, index) => {
      const id = day.id + ':' + index;
      const done = state.done.indexOf(id) !== -1;
      const track = day.rest ? '' : '<div class="mfit-cal-actions"><button type="button" data-track="' + esc(ex[0]) + '" data-muscle="' + esc(ex[3]) + '" data-dose="' + esc(ex[1]) + '">Im Workout tracken</button></div>';
      const photoUrl = exerciseImages[ex[0]];
      const visualIcon = /hang|klimmzug|row|pull|farmer|finger/i.test(ex[0]) ? '🧗' : /push|liegestütz|dip|pike|handstand|stütz/i.test(ex[0]) ? '🤸' : /squat|curl|waden|bein/i.test(ex[0]) ? '🦵' : /dead bug|hollow|becken|plank|bird dog|knee raise|core/i.test(ex[0]) ? '🧩' : /mobil|regeneration|bewegung/i.test(ex[0]) ? '🧘' : '🏋️';
      const fallback = '<div class="mfit-cal-visual"><span class="mfit-cal-visual-icon" aria-hidden="true">' + visualIcon + '</span><span><b>Übungsansicht: ' + esc(ex[0]) + '</b><small>Bild gerade nicht verfügbar – die genaue Ausführung steht in der Anleitung darüber.</small></span></div>';
      const photo = photoUrl ? '<a class="mfit-cal-photo-link" href="' + photoUrl + '" target="_blank" rel="noopener"><img class="mfit-cal-photo" src="' + photoUrl + '" alt="Übungsreferenz: ' + esc(ex[0]) + '" loading="lazy" onerror="this.parentNode.style.display=&#39;none&#39;;this.parentNode.nextElementSibling.style.display=&#39;flex&#39;"></a><div class="mfit-cal-photo-error">' + fallback + '</div>' : fallback;
      return '<div class="mfit-cal-exercise"><div class="mfit-cal-exercise-top"><button type="button" class="mfit-cal-done" data-done="' + esc(id) + '" aria-pressed="' + String(done) + '" aria-label="' + (done ? 'Erledigt' : 'Als erledigt markieren') + '">' + (done ? '✓' : '○') + '</button><div class="mfit-cal-exercise-copy"><b>' + esc(ex[0]) + '</b><small class="mfit-cal-dose">' + esc(ex[1]) + '</small></div></div><p class="mfit-cal-cue">' + esc(ex[2]) + '</p>' + photo + track + '</div>';
    }).join('');
    return '<div class="mfit-cal-day-title"><div><h3>' + esc(day.title) + '</h3><div class="mfit-cal-muted">' + esc(day.focus) + '</div></div><span class="mfit-cal-muted">' + (day.rest ? 'Pause' : doneCount + '/' + total + ' erledigt') + '</span></div>' +
      (day.id === 'wed' ? '<div class="mfit-cal-prep"><b>Mittwoch · Beine + Core | ca. 40–55 Minuten</b><strong>Aufwärmen · 5–7 Minuten:</strong> lockeres Gehen oder Radfahren, danach 10 lockere Kniebeugen, 8 Hüftbeugen ohne Gewicht und 10 Wadenhebungen. <br><strong>Pausen:</strong> 90–120 Sekunden bei den Beinübungen, 45–60 Sekunden bei Core. Erst die Beinübungen, danach Bird Dog, Side Plank und Dead Bug. Arbeite kontrolliert und beende jeden Satz mit etwa 2 sauberen Wiederholungen Reserve. Bei Schmerzen abbrechen.</div>' : '') +
      (day.rest ? '<div class="mfit-cal-empty">Heute ist Regeneration eingeplant. Du musst nichts nachholen.</div>' : exerciseHtml) +
      '<button type="button" class="mfit-cal-reset" data-reset="' + esc(day.id) + '">Diesen Tag zurücksetzen</button>';
  }
  function render() {
    const root = document.getElementById('mfitCalisthenicsPlan');
    if (!root) return;
    const day = days.find(item => item.id === state.day) || days[0];
    const total = day.exercises.length;
    const doneCount = day.exercises.filter((ex, index) => state.done.indexOf(day.id + ':' + index) !== -1).length;
    const weekDone = state.done.length;
    const weekTotal = days.reduce((sum, item) => sum + (item.rest ? 0 : item.exercises.length), 0);
    const gripHtml = '<div class="mfit-cal-core"><h3>Griffkraft & Handstärke</h3><p class="mfit-cal-muted">Ziel: länger sicher greifen und hängen können. Trainiere kontrolliert, nicht bis zum völligen Griffversagen.</p><div class="mfit-cal-level"><b>1 · Unterstützter Active Hang</b><small>2 × 10–15 Sekunden · Dienstag</small><p>Wenn du noch nicht lange hängen kannst, stelle die Füße leicht auf eine Box und nimm so viel Unterstützung wie nötig. Steigere die Haltezeit langsam um 2–5 Sekunden, sobald beide Sätze sauber sind.</p></div><div class="mfit-cal-level"><b>2 · Farmer Hold / Carry</b><small>2 × 20–30 Sekunden · Dienstag</small><p>Leichte Kurzhanteln, aufrechter Stand, Handgelenke gerade und Schultern ruhig. Gewicht so wählen, dass du sicher absetzen kannst.</p></div><div class="mfit-cal-level"><b>3 · Finger Extensions</b><small>2 × 15 · Freitag</small><p>Finger mit einem leichten Gummiband öffnen. Das trainiert die Gegenspieler der Greifmuskulatur.</p></div><p class="mfit-cal-muted">Zwischen Griffkraft-Sätzen 60–90 Sekunden pausieren. Bei Schulter-, Ellbogen- oder Handgelenkschmerz abbrechen. Keine langen oder einarmigen Hängeversuche erzwingen.</p></div>';
    root.innerHTML = '<div class="mfit-cal-head"><div><span class="mfit-cal-kicker">DEIN PERSÖNLICHER TRAININGSPLAN</span><h2>Calisthenics & Core</h2><p class="mfit-cal-muted">Technik, Körperspannung und Kraft Schritt für Schritt aufbauen.</p></div><span aria-hidden="true" style="font-size:25px">◈</span></div>' +
      '<div class="mfit-cal-stats"><div class="mfit-cal-stat"><b>5 Tage</b><small>Haupttraining</small></div><div class="mfit-cal-stat"><b>3 Tage</b><small>Core-Fokus</small></div><div class="mfit-cal-stat"><b>2 Tage</b><small>Handstandtechnik</small></div></div>' +
      '<div class="mfit-cal-muted">Wochenfortschritt: ' + weekDone + ' von ' + weekTotal + ' Übungen markiert</div><div class="mfit-cal-progress"><span style="width:' + Math.min(100, weekDone / Math.max(1, weekTotal) * 100) + '%"></span></div>' +
      '<div class="mfit-cal-days" role="group" aria-label="Trainingstag auswählen">' + days.map(item => '<button type="button" class="mfit-cal-day" data-day="' + item.id + '" aria-pressed="' + String(item.id === day.id) + '">' + item.label + '</button>').join('') + '</div>' +
      dayHtml(day) + gripHtml +
      '<div class="mfit-cal-core"><h3>Core-Progression · deine aktuelle Stufe</h3><p class="mfit-cal-muted">Du startest auf Stufe 1. Steigere erst, wenn du die Bewegung kontrolliert und ohne Ausweichen ausführen kannst.</p><label class="mfit-cal-muted" for="mfitCalCoreLevel">Aktuelle Stufe</label><select id="mfitCalCoreLevel" class="mfit-cal-select">' + levels.map((level, index) => '<option value="' + (index + 1) + '"' + (state.level === index + 1 ? ' selected' : '') + '>' + esc(level[0]) + '</option>').join('') + '</select>' +
      levels.map((level, index) => '<div class="mfit-cal-level"><b>' + esc(level[0]) + '</b><small>' + esc(level[1]) + '</small><p>' + esc(level[2]) + '</p></div>').join('') +
      '</div><div class="mfit-cal-note"><b>Wichtige Technikregel:</b> Beim Hollow Hold sofort die Bewegung verkleinern oder den Satz beenden, sobald der untere Rücken vom Boden abhebt. Nicht die Luft anhalten. Handstand nur mit sicherem Abstieg und ohne Schulter-, Nacken- oder Handgelenkschmerz. Keine Dips, solange die Schulterposition dabei instabil wird.</div>';
    root.querySelector('#mfitCalCoreLevel').addEventListener('change', function (event) { state.level = Number(event.target.value) || 1; saveState(); });
  }
  function trackExercise(button) {
    const exercise = document.getElementById('workoutExercise');
    const muscle = document.getElementById('workoutMuscle');
    const sets = document.getElementById('workoutSets');
    const reps = document.getElementById('workoutReps');
    const tracker = document.getElementById('workoutTrackerCard');
    if (!exercise || !tracker) return;
    exercise.value = button.getAttribute('data-track') || '';
    if (muscle) {
      const wanted = button.getAttribute('data-muscle') || 'Ganzkörper';
      const option = Array.from(muscle.options).find(item => item.value === wanted || item.textContent.trim() === wanted);
      if (option) muscle.value = option.value;
    }
    const dose = button.getAttribute('data-dose') || '';
    const match = dose.match(/^(\d+)\s*[×x]/i);
    if (sets && match) sets.value = match[1];
    if (reps) {
      const value = dose.match(/[×x]\s*([\d–-]+)/i);
      if (value) reps.value = value[1].split(/[–-]/)[0];
    }
    if (typeof window.showTab === 'function') window.showTab('fitness');
    setTimeout(function () { tracker.scrollIntoView({ behavior:'smooth', block:'start' }); }, 120);
  }
  function bind() {
    const fitness = document.getElementById('fitness');
    const planner = fitness && fitness.querySelector('.workout-planner-card');
    if (!fitness || document.getElementById('mfitCalisthenicsPlan')) return;
    injectStyles();
    const card = document.createElement('article');
    card.id = 'mfitCalisthenicsPlan';
    card.className = 'mfit-cal-card';
    card.setAttribute('aria-label', 'Calisthenics und Core Trainingsplan');
    card.innerHTML = '<div class="mfit-cal-head"><div><span class="mfit-cal-kicker">DEIN PERSÖNLICHER TRAININGSPLAN</span><h2>Calisthenics & Core</h2><p class="mfit-cal-muted">Technik, Körperspannung und Kraft Schritt für Schritt aufbauen.</p></div></div><div class="mfit-cal-empty">Trainingsplan wird geladen …</div>';
    if (planner && planner.parentNode === fitness) planner.insertAdjacentElement('afterend', card);
    else fitness.insertBefore(card, fitness.firstChild);
    card.addEventListener('click', function (event) {
      const dayButton = event.target.closest('[data-day]');
      if (dayButton) { state.day = dayButton.getAttribute('data-day'); saveState(); render(); return; }
      const doneButton = event.target.closest('[data-done]');
      if (doneButton) {
        const id = doneButton.getAttribute('data-done');
        const index = state.done.indexOf(id);
        if (index === -1) state.done.push(id); else state.done.splice(index, 1);
        saveState(); render(); return;
      }
      const resetButton = event.target.closest('[data-reset]');
      if (resetButton) { const prefix = resetButton.getAttribute('data-reset') + ':'; state.done = state.done.filter(id => id.indexOf(prefix) !== 0); saveState(); render(); return; }
      const trackButton = event.target.closest('[data-track]');
      if (trackButton) { trackExercise(trackButton); return; }
    });
    render();
  }
  function boot() {
    bind();
    if (!document.getElementById('mfitCalisthenicsPlan')) {
      const observer = new MutationObserver(function () { if (!document.getElementById('mfitCalisthenicsPlan')) bind(); });
      observer.observe(document.getElementById('fitness') || document.body, { childList:true, subtree:true });
      setTimeout(function () { observer.disconnect(); }, 5000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once:true });
  else boot();
})();