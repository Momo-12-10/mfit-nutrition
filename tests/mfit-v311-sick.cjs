// v311: ill days, another workout on any day, bars above and below
const run=require('./lib/phone'),assert=require('assert');
run('v311 sick',async({phone,day,shot,fit,ready})=>{
 const log=n=>({id:n,exercise:'Dips',muscle:'Brust',sets:2,reps:8,weight:0,unit:'Wdh.',date:day(n),sessionId:'s'+n,sessionTitle:'x',minutes:30});
 const p=await phone('de',390,{mfit_active_plan_v210:'vier',mfit_plan4_hint_v247:'1',mfit_workout_logs_v79:undefined});
 await p.evaluate(l=>{workoutLogs.push(...l);mfitUI.refresh();},[log(3),log(4),log(5)]);
 await p.waitForSelector('[data-keep=sick]');await shot(p,'1-home');
 await p.click('[data-keep=other]');assert.ok(await p.locator('#m2Sheet [data-i]').count()>=4);await shot(p,'2-other');
 await p.click('#m2Sheet [data-i] >> nth=2');await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>/Upper B/.test(document.body.innerText)),'chosen workout opens');
 await p.reload();await ready(p);await p.evaluate(l=>{workoutLogs.length=0;workoutLogs.push(...l);mfitUI.refresh();},[log(1),log(2),log(3)]);
 const before=await p.evaluate(()=>mfitUI.streak());
 await p.click('[data-keep=sick]');await p.click('#m2Sheet [data-keep=sickon]');
 assert.ok(await p.evaluate(()=>mfitKeep.sickNow()&&mfitUI.planFor(mfitUI.todayKey()).rest));
 assert.equal(await p.evaluate(()=>mfitUI.streak()),before,'streak stays');
 assert.equal(await p.locator('[data-keep=ten],[data-keep=sick],[data-act=plan]').count(),0);await shot(p,'3-sick');
 /* five ill days long ago do not break the streak either */
 assert.equal(await p.evaluate(([a,b])=>{localStorage.mfit_sick_v311=JSON.stringify({l:[[a,b]]});workoutLogs.length=0;return 0},[day(6),day(0)]),0);
 await p.evaluate(l=>{workoutLogs.push(...l);mfitUI.refresh();},[log(0),log(7),log(8)]);assert.equal(await p.evaluate(()=>mfitUI.streak()),3);
 await p.evaluate(a=>{workoutLogs.length=0;localStorage.mfit_sick_v311=JSON.stringify({l:[[a,'']]});mfitUI.refresh();},day(2));
 await p.click('[data-keep=wellask]');await shot(p,'4-well');await p.click('#m2Sheet [data-keep=wellsoft]');
 assert.ok(await p.evaluate(()=>!mfitKeep.sickNow()&&mfitKeep.backOn()&&!mfitUI.planFor(mfitUI.todayKey()).focus?.includes('Besserung')));
 for(const [L,W] of [['ru',320],['es',360],['fr',375],['tr',360]]){const q=await phone(L,W,{mfit_active_plan_v210:'vier',mfit_plan4_hint_v247:'1'});await q.waitForSelector('[data-keep=sick]');await q.evaluate(()=>document.querySelector('.w-lights')?.remove());await fit(q,'#mfit197TodayPanel',L);await q.click('[data-keep=sick]');await fit(q,'#m2Sheet',L+' sheet');await q.click('#m2Sheet [data-keep=sickon]');await q.evaluate(()=>document.querySelector('.w-lights')?.remove());await fit(q,'#mfit197TodayPanel',L+' sick');await shot(q,'5-'+L);}
});
