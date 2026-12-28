// no word is cut without a hyphen ("Ganzkörpe-r"), nothing is wider than the phone: every page, all languages, 390 px and 320 px with large text
const assert=require('assert');require('./lib/phone.js')('whole words',async({phone,P})=>{
const split=(p,area)=>p.evaluate(area=>{
 /* where the word is cut, e.g. 9: */
 const cut=(n,x)=>{const g=document.createRange();let t=null;for(let i=0;i<x[0].length;i++){g.setStart(n,x.index+i);g.setEnd(n,x.index+i+1);const r=[...g.getClientRects()].pop();if(!r)continue;if(t!==null&&r.top>t+4)return i+':';t=r.top}return '0:'};const f=()=>{const o=new Map(),w=document.createTreeWalker(document.querySelector(area),4);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||!e.getClientRects().length||e.closest('svg,script,style'))continue;let i=0;for(const x of n.nodeValue.matchAll(/[\p{L}]{3,}/gu)){const g=document.createRange();g.setStart(n,x.index);g.setEnd(n,x.index+x[0].length);if(new Set([...g.getClientRects()].map(q=>Math.round(q.top))).size>1)(o.get(n)||o.set(n,new Set()).get(n)).add(cut(n,x)+x[0]+' <'+e.tagName+'.'+e.className+' '+(e.parentElement.className||'')+' in '+(e.closest('[id]')?.id||'')+'> '+Math.round(e.getBoundingClientRect().width)+'px');}}return o};
 /* with normal wrapping only the breaks with a hyphen are left */
 const a=f(),s=document.createElement('style');s.textContent='*{overflow-wrap:normal!important;word-break:normal!important}';document.head.append(s);const b=f();s.remove();const out=[];for(const [n,x] of a)for(const w of x)if(![...(b.get(n)||[])].some(y=>y.split(' <')[0]===w.split(' <')[0]))out.push(w);return [...new Set(out)];},area);
const bad=[];
for(const l of (process.env.L||'de,en,ru,es,fr,tr').split(','))for(const w of [390,320]){const p=await phone(l,w,{mfit_profile:P(25),...(w===320?{mfit_large_text:'1'}:{})});
 await p.evaluate(()=>{const f=n=>mfitFoods.list.find(x=>x.name===n);mfitFood.log([[f('Hühnerbrust gebraten'),300],[f('Vollkornbrot'),250]],'Mittagessen')});
 const pages=[['today']];for(const m of ['nutrition','training','progress','profile']){await p.evaluate(m=>mfit194Navigate(m),m);await p.waitForTimeout(150);pages.push(...(await p.evaluate(()=>[...document.querySelectorAll('.mfit194-subnav button')].map(b=>b.dataset.sub))).map(s=>[m,s]));}
 pages.push(['progress','endurance'],['progress','recovery']);
 for(const g of pages){await p.evaluate(a=>mfit194Navigate(...a),g);await p.waitForTimeout(250);const at=[l,w,...g].join(' ');for(const x of await split(p,'main'))bad.push(at+': '+x);const o=await p.evaluate(()=>{const m=document.querySelector('main');return m.scrollWidth-m.clientWidth});if(o>1)bad.push(at+' too wide '+o);}
 await p.context().close();}
if(bad.length)console.log(bad.join('\n'));assert.equal(bad.length,0);
});
