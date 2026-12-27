// own drawings instead of emojis: pictures of pasted recipes and the big food groups
const assert=require('assert'),fs=require('fs'),path=require('path');require('./lib/phone.js')('food drawings',async({phone,P})=>{
const EMO=/\p{Extended_Pictographic}/u,src=fs.readFileSync(path.join(__dirname,'../mfit-rtext.js'),'utf8');assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(src),'no emoji left in the recipe file');
const KEY=/KEY='([^']+)'/.exec(src)[1],used=[...src.slice(src.indexOf('const PIC='),src.indexOf('COL=')).matchAll(/,'(\w+)'\]/g)].map(x=>x[1]),drawn=[...src.slice(src.indexOf('const DRAW='),src.indexOf('const PIC=')).matchAll(/^ (\w+):/gm)].map(x=>x[1]);
assert.equal(new Set(used).size,20);for(const u of [...used,'plate'])assert.ok(drawn.includes(u),u+' is drawn');
for(const W of [390,320]){const p=await phone('de',W,{mfit_profile:P(25)});
 await p.evaluate(KEY=>{const R=[['Omelett','3 Eier\n50 g Käse\n1 Paprika'],['Reispfanne','200 g Hühnerbrust\n150 g Reis\n1 Karotte'],['Zwiebelsuppe','300 g Zwiebeln\n10 g Salz']];localStorage.setItem(KEY,JSON.stringify(R.map(([t,x],i)=>({...mfitRecipeText.parse(t+'\n2 Portionen\nZutaten\n'+x+'\nZubereitung\nAlles kochen.'),id:'abc'+i}))));},KEY);
 await p.reload();await p.waitForFunction(()=>window.mfitStarted&&!document.getElementById('m2Splash'));await p.evaluate(()=>mfit194Navigate('nutrition','recipes'));
 await p.waitForFunction(()=>document.querySelectorAll('.recipe-card img[src^="data:image/svg"]').length>=3);
 const pics=await p.evaluate(()=>[...document.querySelectorAll('.recipe-card')].map(c=>[c.textContent,[...c.querySelectorAll('img')].map(i=>i.src).find(u=>u.startsWith('data:image/svg'))]).filter(x=>x[1]).map(([t,u])=>[t.slice(0,20),decodeURIComponent(u)]));
 assert.ok(pics.length>=3,'three recipes');for(const [t,s] of pics){assert.ok(!EMO.test(s)&&!s.includes('<text')&&!s.includes('undefined'),t);assert.ok(s.split('<g transform').length>1,t+' shows food');}
 /* the browser can really draw it */
 assert.ok(await p.evaluate(u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src='data:image/svg+xml,'+encodeURIComponent(u.slice(u.indexOf(',')+1));}),pics[0][1]));
 await p.evaluate(()=>mfit194Navigate('nutrition','diary'));await p.click('#m2Diary .m2-addrow button');await p.evaluate(()=>[...document.querySelectorAll('#m2Sheet .f-tabs button')].pop().click());await p.waitForFunction(()=>document.querySelectorAll('.f-gr svg.sy').length===4);
 assert.ok(!EMO.test(await p.innerText('.f-gr')));await p.context().close();}
});
