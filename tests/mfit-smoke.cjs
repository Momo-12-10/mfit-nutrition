const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
fs.mkdirSync(path.resolve(__dirname, '..', 'artifacts'), {recursive:true});
const root = path.resolve(__dirname, '..');
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
let browser;
const server = http.createServer((req,res)=>{
  let pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(pathname==='/') pathname='/index.html';
  const file=path.join(root,pathname.replace(/^\/+/,''));
  if(!file.startsWith(root)){res.writeHead(403);return res.end();}
  fs.readFile(file,(err,buf)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(buf);});
});
(async()=>{
 await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:360,height:800},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];
 const log=s=>console.log('[smoke] '+s);
 page.setDefaultTimeout(12000);
 await page.route('https://**/*',route=>{const req=route.request();if(req.url().startsWith('https://cdn.jsdelivr.net/'))return route.fulfill({status:200,contentType:'application/javascript',body:'window.supabase=window.supabase||{createClient:function(){return {auth:{}}}};'});if(req.resourceType()==='image')return route.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="#20242b"/></svg>'});return route.continue();});
 page.on('pageerror',e=>errors.push('pageerror: '+e.message));
 page.on('requestfailed',r=>errors.push('requestfailed: '+r.url()+' '+(r.failure()?.errorText||'')));
 page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
 await page.addInitScript(()=>{
  if(localStorage.getItem('mfit_smoke_seeded')==='1')return;
  localStorage.setItem('mfit_smoke_seeded','1');
  const now=new Date(),date=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
  const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
  localStorage.setItem('mfit_setup_done','1');
  localStorage.setItem('mfit_legal_acceptance_v1',JSON.stringify({version:'1.0',terms:true,privacyAcknowledged:true,acceptedAt:new Date().toISOString()}));
  localStorage.setItem('mfit_entries',JSON.stringify([{date:date(now),name:'Test Skyr',amount:250,unit:'g',meal:'Frühstück',kcal:160,protein:27,carbs:10,fat:1,drink:0},{date:date(yesterday),name:'Test Banane',amount:120,unit:'g',meal:'Snack',kcal:100,protein:1,carbs:23,fat:0,drink:0}]));
  localStorage.setItem('mfit_water','450');
  localStorage.setItem('mfit_workout_logs',JSON.stringify([{id:1,date:date(now),exercise:'Test workout',muscle:'Ganzkörper',sets:3,reps:10,weight:0}]));
 });
 log('opening app');
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded',timeout:20000});
 log('app DOM ready');
 const exerciseNesting=await page.locator('#mfitExerciseCatalog').evaluate(el=>!!el.closest('#mfitExerciseLibrary'));
 if(!exerciseNesting)throw new Error('#mfitExerciseCatalog is outside #mfitExerciseLibrary');
 await Promise.race([
  page.evaluate(()=>{const wrap=document.createElement('div'),input=document.createElement('input');wrap.append(input);document.body.append(wrap);wrap.remove();return new Promise(resolve=>requestAnimationFrame(()=>resolve(true)));}),
  new Promise((_,reject)=>setTimeout(()=>reject(new Error('Disconnected-node observer scan timed out')),3000))
 ]);
 await page.evaluate(()=>window.showTab('fitness'));
 const revealFitness=async()=>page.evaluate(()=>{document.querySelectorAll('#fitness details:not([open])').forEach(d=>d.open=true);document.querySelectorAll('#fitness .mfit193-merged-toggle').forEach(t=>{if(t.getAttribute('aria-expanded')!=='true')t.click()});document.querySelectorAll('#fitness .mfit-card-collapse-toggle').forEach(t=>{const card=t.closest('.mfit-collapsible-card,.card');if(card?.classList.contains('mfit-card-collapsed'))t.click()})});
 await revealFitness();
 if(!await page.locator('#workoutExercise').isVisible()){const diag=await page.locator('#workoutExercise').evaluate(el=>{const chain=[];for(let n=el;n&&n!==document.body;n=n.parentElement)chain.push({tag:n.tagName,id:n.id,cls:n.className,hidden:n.hidden,display:getComputedStyle(n).display,visibility:getComputedStyle(n).visibility,expanded:n.getAttribute('aria-expanded')});return {fitnessVisible:!!document.querySelector('#fitness')&&getComputedStyle(document.querySelector('#fitness')).display,chain}});throw new Error('Workout tracker remains hidden after opening fitness accordions: '+JSON.stringify(diag));}
 await page.locator('#workoutExercise').fill('v196 Testeintrag');
 const beforeTraining=await page.evaluate(()=>JSON.parse(localStorage.getItem('mfit_workout_logs')||'[]').length);
 await page.getByRole('button',{name:'Trainingseintrag speichern'}).click();
 await page.waitForFunction(()=>document.querySelector('#workoutStatus')?.textContent.includes('gespeichert'));
 const afterTraining=await page.evaluate(()=>({count:JSON.parse(localStorage.getItem('mfit_workout_logs')||'[]').length,exercise:JSON.parse(localStorage.getItem('mfit_workout_logs')||'[]').at(-1)?.exercise}));
 if(afterTraining.count!==beforeTraining+1||afterTraining.exercise!=='v196 Testeintrag')throw new Error('Trainingseintrag did not persist: '+JSON.stringify(afterTraining));
 await Promise.race([page.evaluate(()=>document.querySelector('#workoutStatus')?.textContent),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Page stopped responding after training save')),3000))]);
 await page.locator('#mfitLiveWorkout').waitFor({state:'attached'});
 await revealFitness();
 await page.locator('#mfitLiveWorkout button[onclick="mfitStartLiveWorkout()"]').click();
 await page.locator('#mfitLiveExercise').fill('v196 Live-Test');
 await page.locator('#mfitLiveWeight').fill('20');
 await page.locator('#mfitLiveReps').fill('8');
 await page.locator('#mfitLiveWorkout button[onclick="mfitAddLiveExercise()"]').click();
 await page.locator('#mfitLiveWorkout button[onclick="mfitFinishLiveWorkout()"]').click();
 await page.waitForFunction(()=>document.querySelector('#mfitLiveMessage')?.textContent.includes('Workout gespeichert'));
 const afterLive=await page.evaluate(()=>({logs:JSON.parse(localStorage.getItem('mfit_workout_logs')||'[]'),draft:localStorage.getItem('mfit_live_draft')}));
 if(!afterLive.logs.some(x=>x.exercise==='v196 Live-Test')||afterLive.draft!==null)throw new Error('Live workout did not finish and persist cleanly');
 await Promise.race([page.evaluate(()=>document.querySelector('#mfitLiveMessage')?.textContent),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Page stopped responding after live workout finish')),3000))]);
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:path.resolve(__dirname,'..','artifacts','mfit-v196-stage1-390.png'),fullPage:true});
 log('v196 emergency interactions passed; 390px screenshot saved');

 const v195=await page.evaluate(()=>{
  const controls=[...document.querySelectorAll('input:not([type=hidden]),select,textarea')];
  const unlabeled=controls.filter(el=>!el.labels||!el.labels.length).map(el=>el.id||el.outerHTML.slice(0,90));
  const tiny=[...document.querySelectorAll('button')].filter(el=>el.getClientRects().length&&el.getBoundingClientRect().height<43.5).map(el=>el.textContent.trim().slice(0,25));
  const small=[...document.querySelectorAll('p,label,small,.muted,.settings-kicker,.pill')].filter(el=>el.getClientRects().length&&el.textContent.trim()&&parseFloat(getComputedStyle(el).fontSize)<11.9).map(el=>({text:el.textContent.trim().slice(0,24),size:getComputedStyle(el).fontSize}));
  const emojiHeadings=[...document.querySelectorAll('h2,h3')].filter(el=>!el.querySelector('.mfit195-heading-icon')&&/^\s*[\p{Extended_Pictographic}\u24C2-\u3299]/u.test(el.textContent));
  const multiPrimary=[...document.querySelectorAll('.card,.mfit193-merged-card')].filter(card=>[...card.querySelectorAll('button')].filter(btn=>btn.closest('.card,.mfit193-merged-card')===card&&!btn.matches('.mfit-card-collapse-toggle,.mfit193-merged-toggle,.theme-swatch,.mfit-collapse-menu-toggle,[data-action-role="toggle"],[data-action-role="icon"]')&&!btn.classList.contains('danger')&&!btn.classList.contains('secondary')&&!btn.classList.contains('mfit195-secondary-action')).length>1).map(card=>card.id||card.querySelector('h2,h3')?.textContent||'unnamed');

  return {unlabeled,tiny:tiny.slice(0,12),small:small.slice(0,12),emojiHeadings:emojiHeadings.map(el=>el.textContent.trim()),multiPrimary,accent:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),headerHeight:document.querySelector('.mfit-app-header')?.getBoundingClientRect().height,svgNav:[...document.querySelectorAll('.mfit194-nav button')].every(el=>!!el.querySelector('svg')),
  navStacked:[...document.querySelectorAll('.mfit194-nav button')].every(el=>getComputedStyle(el).flexDirection==='column'),subnavHidden:document.querySelector('.mfit194-subnav')?.hidden&&getComputedStyle(document.querySelector('.mfit194-subnav')).display==='none'};
 });
 if(v195.unlabeled.length)throw new Error('Form fields without associated labels: '+v195.unlabeled.join(', '));
 if(v195.tiny.length)throw new Error('Buttons below 44px touch height: '+v195.tiny.join(', '));
 if(v195.small.length)throw new Error('Text below 12px: '+JSON.stringify(v195.small));
 if(v195.emojiHeadings.length)throw new Error('Emoji remain in section headings: '+v195.emojiHeadings.join(' | '));
 if(v195.multiPrimary.length)throw new Error('Cards have more than one primary action: '+v195.multiPrimary.join(' | '));
 const accentChannels=(v195.accent.match(/[0-9a-f]{2}/gi)||[]).map(x=>parseInt(x,16));
 if(accentChannels.length!==3||Math.max(...accentChannels)-Math.min(...accentChannels)>35)throw new Error('Accent color is not monochrome: '+v195.accent);
 if(v195.headerHeight>76)throw new Error('Header is not compact: '+v195.headerHeight);
 if(!v195.svgNav)throw new Error('Navigation contains a non-SVG icon');
 if(!v195.navStacked)throw new Error('Navigation icons are not stacked above their labels');
 if(!v195.subnavHidden)throw new Error('Empty Today subnavigation is still visible');
 const linkedCss=await page.locator('link[rel="stylesheet"]').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
 if(linkedCss.length!==2||linkedCss.some(x=>/mfit-(monochrome|v165|v181|v191|v192|v193|v194)\.css/.test(x)))throw new Error('Legacy stylesheets are still loaded: '+linkedCss.join(', '));
 log('v195 monochrome design, consolidated CSS, SVG headings, labels and accessible target sizes verified');
 const mainNav=page.locator('.mfit194-nav button');
 if(await mainNav.count()!==5)throw new Error('Part C must expose exactly five main navigation items');
 const mainLabels=await mainNav.evaluateAll(buttons=>buttons.map(button=>button.getAttribute('aria-label')));
 if(mainLabels.map(x=>x.trim()).join('|')!=='Heute|Ernährung|Training|Fortschritt|Profil')throw new Error('Unexpected Part C main navigation: '+JSON.stringify(mainLabels));
 await page.locator('.mfit194-nav button[data-main="nutrition"]').click();
 if(!(await page.locator('#track').isVisible())||await page.locator('.mfit194-subnav button').count()!==3)throw new Error('Nutrition tab or its three subpages did not open');
 await page.locator('.mfit194-subnav button[data-sub="recipes"]').click();
 if(!(await page.locator('#recipes').isVisible()))throw new Error('Recipes subpage did not open');
 await page.locator('.mfit194-subnav button[data-sub="shopping"]').click();
 if(!(await page.locator('#shop').isVisible()))throw new Error('Shopping subpage did not open');
 await page.locator('.mfit194-nav button[data-main="training"]').click();
 if(!(await page.locator('#fitness').isVisible())||await page.locator('.mfit194-subnav button').count()!==4)throw new Error('Training tab or its four subpages did not open');
 await page.locator('.mfit194-subnav button[data-sub="plan"]').click();
 if(!(await page.locator('#fitness').isVisible()))throw new Error('Training plan navigation failed');
 await page.locator('.mfit194-nav button[data-main="progress"]').click();
 if(!(await page.locator('#home').isVisible())||await page.locator('.mfit194-subnav button').count()!==6)throw new Error('Progress tab or its six subpages did not open');
 await page.locator('.mfit194-subnav button[data-sub="body"]').click();
 if(!(await page.locator('#profile').isVisible()))throw new Error('Body progress subpage did not open');
 await page.locator('.mfit194-nav button[data-main="profile"]').click();
 await page.locator('.mfit194-subnav button[data-sub="settings"]').click();
 if(!(await page.locator('#settings').isVisible()))throw new Error('Settings subpage did not open');
 await page.locator('.mfit194-nav button[data-main="today"]').click();
 if(!(await page.locator('#home').isVisible()))throw new Error('Today tab did not return to dashboard');
 log('five-area navigation and all subpages verified');
 const homeCardCount=await page.locator('#home > .mfit193-merged-card, #home > .card').count();
 if(homeCardCount>5)throw new Error('Today dashboard contains more than five cards: '+homeCardCount);
 if(!(await page.locator('#dailyQuote').evaluate(el=>!!el.closest('.mfit193-merged-card'))))throw new Error('Daily mindset note is not inside the quick-access section');
 for(const id of ['sugarTotal','todayList','sumVitC','customWaterAmount','mfit165Search']){
  const el=page.locator('#'+id);if(await el.count()&&!(await el.evaluate(node=>!!node.closest('#mfit194NutritionDetails'))))throw new Error('Daily nutrition detail was not moved into the diary: '+id);
 }
 if(!(await page.locator('#mfit194ProfileTools').count()))throw new Error('Dashboard settings were not moved to the profile section');
 log('Today dashboard limited to five cards; secondary details moved to matching sections');
 await page.setViewportSize({width:390,height:900});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:path.resolve(__dirname,'..','artifacts','part-c-navigation-390.png')});
 await page.setViewportSize({width:360,height:800});
 await page.waitForSelector('#mfitTodayPanel',{state:'attached'});
 await page.waitForSelector('#mfit181Mobility',{state:'attached'});
 await page.waitForSelector('#mfit181Gpx',{state:'attached'});
 await page.waitForSelector('#mfit181Share',{state:'attached'});
 log('new cards mounted');
 await page.waitForSelector('#mfit165MealSuggestions',{state:'attached'});
 const suggestionsGroup=page.locator('.mfit193-merged-card').filter({has:page.locator('#mfit165MealSuggestions')});if(await suggestionsGroup.locator('.mfit193-merged-toggle').getAttribute('aria-expanded')==='false')await suggestionsGroup.locator('.mfit193-merged-toggle').click();
 await page.waitForSelector('#mfit165MealSuggestions',{state:'visible'});
 const goalSuggestion=await page.locator('#mfit165MealSuggestions').innerText();
 if(!goalSuggestion.includes('2640 kcal')||!goalSuggestion.includes('123 g Protein')||goalSuggestion.includes('kein Kalorienziel'))throw new Error('Meal suggestions did not apply the 2800 kcal / 150 g targets to the seeded 160 kcal / 27 g entry: '+goalSuggestion);
 const emptyAccordions=await page.evaluate(()=>[...document.querySelectorAll('#settings details.mfit-compact-accordion')].filter(d=>{const c=d.querySelector('.mfit-accordion-content');return !c||(!c.textContent.trim()&&!c.querySelector('input,select,textarea,button,[role="button"],canvas,svg'))}).map(d=>d.querySelector('summary')?.innerText||'empty'));
 if(emptyAccordions.length)throw new Error('Empty settings accordions remain: '+emptyAccordions.join(' | '));
 const sharedGoals=await page.evaluate(()=>({profile:document.getElementById('mfitChallengeWorkouts')?.value,stored:localStorage.getItem('mfit_weekly_training_goal_v192')}));
 if(sharedGoals.profile!==sharedGoals.stored)throw new Error('Weekly workout goal differs from its shared saved value: '+JSON.stringify(sharedGoals));
 const calendarMarkers=await page.evaluate(()=>({training:document.querySelector('.mfit191-dots .training')?.textContent,competition:document.querySelector('.mfit191-dots .competition')?.textContent,rest:document.querySelector('.mfit191-dots .rest')?.textContent,phase:document.querySelector('.mfit191-dots .phase')?.textContent}));
 log('checking Part A content');
 const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,buttons:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent.trim().slice(0,30),left:r.left,right:r.right}}).filter(x=>x.left < -1 || x.right > document.documentElement.clientWidth+1)}));
 if(layout.scrollWidth>layout.width+1)throw new Error('Horizontal page overflow at 360px: '+JSON.stringify(layout));
 if(layout.buttons.length)throw new Error('Buttons outside viewport at 360px: '+JSON.stringify(layout.buttons.slice(0,8)));
 log('checking viewport and existing data');
 await page.waitForFunction(()=>{const groups=[...document.querySelectorAll('.mfit193-merged-card')].map(x=>x.dataset.mfit193Group);return groups.includes('Timer-Werkzeuge')&&groups.includes('Ziele, Level & Meilensteine')});
 const quickGroup=page.locator('.mfit193-merged-card').filter({has:page.locator('#mfitTodayPanel')});
 if(!(await quickGroup.count())||!(await quickGroup.locator('#mfitQuickActions').count())){const debug=await page.evaluate(()=>({groups:[...document.querySelectorAll('.mfit193-merged-card')].map(x=>x.dataset.mfit193Group),todayParent:document.getElementById('mfitTodayPanel')?.parentElement?.outerHTML.slice(0,600),quickParent:document.getElementById('mfitQuickActions')?.parentElement?.outerHTML.slice(0,600)}));throw new Error('Pinned favourites were not consolidated with the Today overview: '+JSON.stringify(debug));}
 const mergedAudit=await page.evaluate(()=>({hidden:[...document.querySelectorAll('.mfit193-merged-content')].map(x=>({group:x.parentElement.dataset.mfit193Group,hidden:x.hidden})),groups:[...document.querySelectorAll('.mfit193-merged-card')].map(x=>x.dataset.mfit193Group),weeklyCardGroup:document.querySelector('.weekly-momentum-card')?.closest('.mfit193-merged-card')?.dataset.mfit193Group,nestedCards:document.querySelectorAll('.mfit193-merged-card .card').length,nestedGroups:document.querySelectorAll('.mfit193-merged-card .mfit193-merged-card').length,barcodeDuplicate:!!document.getElementById('mfit165Barcode'),exerciseDuplicate:!!document.getElementById('mfit165ExerciseLibrary'),deleteButtons:document.querySelectorAll('#settings .privacy-danger-zone button.danger').length,candidates:['mfitIntervalTimer','mfitWarmup','mfit181Mobility','mfitLiveWorkout','mfitChallenges','mfit191Challenge','mfitAchievementCenter','mfit165Goals'].map(id=>{const el=document.getElementById(id);return {id,exists:!!el,cls:el?.className,parent:el?.parentElement?.id||el?.parentElement?.className,group:el?.closest('.mfit193-merged-card')?.dataset.mfit193Group}})}));
 if(mergedAudit.groups.length<10)throw new Error('Too few unified sections were mounted: '+JSON.stringify(mergedAudit.groups));
 if(mergedAudit.hidden.length!==mergedAudit.groups.length||mergedAudit.hidden.some(x=>!x.group||(x.group!=='Performance-Coach & Ernährungstipps'&&!x.hidden)))throw new Error('Unified sections are not single, collapsed accordions: '+JSON.stringify(mergedAudit.hidden));
 if(mergedAudit.nestedCards||mergedAudit.nestedGroups)throw new Error('Nested cards/groups remain inside consolidated sections: '+JSON.stringify(mergedAudit));
 if(!mergedAudit.groups.includes('Timer-Werkzeuge')||!mergedAudit.groups.includes('Kalender & Trainingsplanung'))throw new Error('Timer or goals tools are not in their unified groups: '+JSON.stringify(mergedAudit));
 if(mergedAudit.weeklyCardGroup!=='Wochen- & Monatsauswertung')throw new Error('Weekly momentum card was not moved into the unified report: '+JSON.stringify(mergedAudit.weeklyCardGroup));
 if(mergedAudit.barcodeDuplicate||mergedAudit.exerciseDuplicate)throw new Error('Duplicate barcode or exercise library card remains: '+JSON.stringify(mergedAudit));
 if(mergedAudit.deleteButtons>0)throw new Error('Duplicate local data deletion button remains in privacy panel.');

 const todayStats=await page.evaluate(()=>({training:document.getElementById('mfitTodayTraining')?.textContent,meals:document.getElementById('mfitTodayMeals')?.textContent,water:document.getElementById('mfitTodayWater')?.textContent}));
 if(todayStats.training!=='1'||todayStats.meals!=='1'||todayStats.water!=='450 ml')throw new Error('Today dashboard values are incorrect: '+JSON.stringify(todayStats));
 const dataBefore=await page.evaluate(()=>({entries:JSON.parse(localStorage.getItem('mfit_entries')||'[]').length,water:localStorage.getItem('mfit_water')}));
 if(dataBefore.entries!==2||dataBefore.water!=='450')throw new Error('Existing sample user data changed during startup: '+JSON.stringify(dataBefore));
 const yesterdayCard=page.locator('#mfit181YesterdayCopy');
 await page.locator('.mfit193-merged-card').filter({has:yesterdayCard}).locator('.mfit193-merged-toggle').click();
 await page.locator('#mfit181PreviewYesterday').click();
 if(!(await page.locator('#mfit181YesterdayPreview').innerText()).includes('Test Banane'))throw new Error('Yesterday preview did not show previous-day entry');
 page.once('dialog',d=>d.accept());
 await page.locator('#mfit181YesterdayPreview button').click();
 const copied=await page.evaluate(()=>JSON.parse(localStorage.getItem('mfit_entries')||'[]').filter(x=>x.name==='Test Banane').length);
 if(copied!==2)throw new Error('Yesterday copy did not append the entry as expected');
 await page.evaluate(()=>window.showTab('fitness'));
 await page.locator('#fitness').waitFor({state:'visible'});
 log('checking yesterday copy');
 const gpxCard=page.locator('#mfit181Gpx');
 const trainingGroup=page.locator('.mfit193-merged-card').filter({has:gpxCard});
 if(await trainingGroup.evaluate(el=>el.parentElement?.id!=='fitness'))throw new Error('Training group is still nested inside a legacy accordion');
 if(await trainingGroup.locator('.mfit193-merged-toggle').getAttribute('aria-expanded')==='false')await trainingGroup.locator('.mfit193-merged-toggle').click();
 const gpx='<?xml version="1.0"?><gpx version="1.1" creator="MFit" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Test route</name><trkseg><trkpt lat="48.200000" lon="16.300000"><time>2026-01-01T10:00:00Z</time></trkpt><trkpt lat="48.209000" lon="16.300000"><time>2026-01-01T10:06:00Z</time></trkpt></trkseg></trk></gpx>';
 await page.locator('#mfit181GpxFile').setInputFiles({name:'test.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(gpx)});
 await page.waitForFunction(()=>document.querySelector('#mfit181GpxStatus')?.textContent.includes('gespeichert'));
 const gpxRows=await page.locator('#mfit181GpxHistory').innerText();
 if(!gpxRows.includes('1.00 km'))throw new Error('GPX distance calculation failed: '+gpxRows);
 log('checking GPX import');
 const shareCard=page.locator('#mfit181Share');
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#mfit181ShareButton').click()]);
 if(!download.suggestedFilename().endsWith('.png'))throw new Error('Share card did not produce PNG download');
 await page.evaluate(()=>window.showTab('settings'));
 await page.locator('#settings').waitFor({state:'visible'});
 const settingsCategory=page.locator('.mfit-settings-category').first();
 if(await settingsCategory.count()){
  const icon=await settingsCategory.locator('svg').count();
  const copy=await settingsCategory.locator('.mfit-category-copy').evaluate(el=>({display:getComputedStyle(el).display,direction:getComputedStyle(el).flexDirection,children:[...el.children].map(x=>x.tagName)}));
  if(!icon||copy.display!=='flex'||copy.direction!=='column')throw new Error('Settings category icon or two-line label layout is incorrect: '+JSON.stringify({icon,copy}));
 }

 const backupCard=page.locator('#mfit165Backup');
 const backupGroup=page.locator('.mfit193-merged-card').filter({has:backupCard});
 await backupGroup.locator('.mfit193-merged-toggle').click();
 const [backup]=await Promise.all([page.waitForEvent('download'),page.evaluate(()=>window.mfit165ExportBackup())]);
 const backupPath=await backup.path();
 if(!backupPath)throw new Error('Backup export did not create a file');
 const backupJson=JSON.parse(fs.readFileSync(backupPath,'utf8'));
 if(!backupJson.localStorage['mfit_gpx_sessions_v181'])throw new Error('GPX summaries are missing from the existing MFit backup');
 await page.evaluate(()=>localStorage.removeItem('mfit_gpx_sessions_v181'));
 const restoreNavigation=page.waitForNavigation({waitUntil:'domcontentloaded'});
 page.once('dialog',d=>d.accept());
 await page.locator('#mfit165RestoreFile').setInputFiles(backupPath);
 await restoreNavigation;
 await page.waitForSelector('#mfitTodayPanel',{state:'attached'});
 const restored=await page.evaluate(()=>({gpx:JSON.parse(localStorage.getItem('mfit_gpx_sessions_v181')||'[]').length,entries:JSON.parse(localStorage.getItem('mfit_entries')||'[]').length}));
 if(restored.gpx!==1||restored.entries!==3)throw new Error('Backup restore did not restore existing and new data: '+JSON.stringify(restored));
 log('checking backup restore');
 await Promise.race([page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true)),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Service worker did not become ready within 12 seconds')),12000))]);
 log('checking service worker and offline mode');
 await page.reload({waitUntil:'domcontentloaded'});
 await Promise.race([page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true)),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Service worker did not become ready after reload')),12000))]);
 log('going offline');
 await context.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForSelector('#mfitTodayPanel',{state:'attached'});
 await context.setOffline(false);
 log('offline page loaded');
 await context.setOffline(false);
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:900});
  await page.waitForTimeout(150);
  const check=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,offscreen:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent.trim().slice(0,24),left:r.left,right:r.right}}).filter(x=>x.left < -1 || x.right > document.documentElement.clientWidth+1)}));
  if(check.scrollWidth>check.width+1)throw new Error('Horizontal overflow at '+width+'px: '+JSON.stringify(check));
  if(check.offscreen.length)throw new Error('Off-screen button at '+width+'px: '+JSON.stringify(check.offscreen.slice(0,5)));
  if(width===320){
   const compact=await page.evaluate(()=>{
    const brand=document.querySelector('.brand-lockup')?.getBoundingClientRect(),actions=document.querySelector('.mfit-header-actions')?.getBoundingClientRect();
    const nav=[...document.querySelectorAll('.mfit194-nav button')].map(b=>({label:b.innerText.trim(),button:b.getBoundingClientRect().width,labelWidth:b.querySelector('span')?.getBoundingClientRect().width}));
    return {brandOverlap:!!brand&&!!actions&&brand.right>actions.left+1,nav};
   });
   if(compact.brandOverlap)throw new Error('Header brand overlaps its action buttons at 320px');
   if(compact.nav.some(x=>x.labelWidth>x.button+1))throw new Error('Bottom navigation label overflows its 320px button: '+JSON.stringify(compact.nav));
  }
  await page.screenshot({path:path.resolve(__dirname,'..','artifacts','part-d-'+width+'.png'),fullPage:true});
  log('responsive screenshot saved: '+width+'px');
 }
 await page.setViewportSize({width:390,height:900});
 await page.evaluate(()=>window.showTab('shop'));
 await page.locator('#mealBudgetPeriod').scrollIntoViewIfNeeded();
 await page.locator('.meal-preferences summary').click();
 await page.screenshot({path:path.resolve(__dirname,'..','artifacts','part-d-shop-390.png')});
 await page.evaluate(()=>window.showTab('fitness'));
 const calendar=page.locator('#mfit191Calendar');
 if(await calendar.count()){const toggle=page.locator('.mfit193-merged-card').filter({has:calendar}).locator('.mfit193-merged-toggle');if(await toggle.count()&&await toggle.getAttribute('aria-expanded')==='false')await toggle.click();await calendar.scrollIntoViewIfNeeded();const calendarLayout=await page.locator('#mfit191CalendarGrid').evaluate(el=>({display:getComputedStyle(el).display,columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,legend:getComputedStyle(document.querySelector('.mfit191-calendar-legend')).display,legendItems:[...document.querySelectorAll('.mfit191-calendar-legend span')].map(x=>getComputedStyle(x).display)}));if(calendarLayout.display!=='grid'||calendarLayout.columns!==7||calendarLayout.legend!=='flex'||calendarLayout.legendItems.some(x=>!['inline-flex','flex'].includes(x)))throw new Error('Training calendar grid or legend layout is broken: '+JSON.stringify(calendarLayout));await page.screenshot({path:path.resolve(__dirname,'..','artifacts','part-d-fitness-390.png')});}
 await page.evaluate(()=>window.showTab('settings'));
 await page.locator('#settings').waitFor({state:'visible'});
 const designGroup=page.locator('.mfit193-merged-card').filter({has:page.locator('#appAppearance')});if(await designGroup.locator('.mfit193-merged-toggle').getAttribute('aria-expanded')==='false')await designGroup.locator('.mfit193-merged-toggle').click();
 await page.locator('#appAppearance').scrollIntoViewIfNeeded();
 await page.screenshot({path:path.resolve(__dirname,'..','artifacts','part-d-settings-390.png')});

 if(errors.length)throw new Error('Browser console/page errors: '+errors.join(' | '));
 console.log('PASS: 320/390/1280px responsive layouts, meal plan, fitness calendar, settings, goals, accordions, existing data preservation, yesterday preview/copy, GPX import, share PNG, backup restore, offline reload; no console/page errors.');
 await browser.close();server.close();
})().catch(async err=>{console.error(err);process.exitCode=1;if(browser)await browser.close().catch(()=>{});server.close();});
