/* MFit v245: 15,000 branded products on the phone. Data: data/produkte.txt (Open Food Facts, ODbL 1.0), loaded when needed, works offline. */
(function(){
'use strict';
const n=window.mfitFoods.norm;let list=null,busy=null,codes=null,words=null;
const V=document.querySelector('meta[name=mfit-version]')?.content||'';
function load(){
 return busy||(busy=fetch('./data/produkte.txt?v='+V).then(r=>{if(!r.ok)throw Error(r.status);return r.text();}).then(async t=>{
  const L=t.split('\n'),cats=(L.find(l=>l.startsWith('#gruppen '))||'').slice(9).split('|'),o=[];let t0=performance.now();
  for(const l of L){if(!l||l[0]==='#')continue;const p=l.split('|');if(p.length<13)continue;
   o.push({name:p[0],brand:p[1],kcal:+p[2],protein:+p[3],carbs:+p[4],fat:+p[5],fiber:+p[6]||0,...(p[6]===''?{fna:1}:{}),sugar:+p[7]||0,portion:+p[8],label:'Portion',unit:p[9]==='m'?'ml':'g',drink:p[9]==='m'&&cats[+p[11]]==='Getränke',code:p[10],cat:cats[+p[11]],at:p[12]==='A',k:' '+n(p[1]+' '+p[0])});
   if(performance.now()-t0>14){await new Promise(r=>setTimeout(r));t0=performance.now();}}
  list=o;return o;}).catch(e=>{busy=null;throw e;}));
}
/* fast: every word must occur; whole words and word starts rank higher. One typo is repaired only when nothing fits. */
function hits(w,limit){
 const r=[];for(const f of list){let s=0,ok=true;for(const x of w){const i=f.k.indexOf(' '+x);if(i>=0)s+=f.k[i+1+x.length]===' '||i+1+x.length===f.k.length?10:6;else if(x.length>2&&f.k.includes(x))s+=2;else{ok=false;break;}}if(ok){if(f.at)s+=2.500;if(f.brand&&w.includes(n(f.brand)))s+=2;s-=f.k.length*.04;r.push([s,f]);}}
 r.sort((a,b)=>b[0]-a[0]);const seen=new Set(),o=[];for(const [,f] of r){const k=f.k+Math.round(f.kcal/10);if(seen.has(k))continue;seen.add(k);o.push(f);if(o.length>=limit)break;}return o;
}
function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));}
function search(q,limit=25){
 if(!list)return [];const w=n(q).split(' ').filter(Boolean);if(!w.length||w.join('').length<2)return [];const a=hits(w,limit);if(a.length||w.every(x=>x.length<4))return a;
 const z=window.mfitFoods.split(q).split(' ');if(z.length>w.length){const c=hits(z,limit);if(c.length)return c;}
 if(!words){const c=new Map();list.forEach(f=>f.k.split(' ').forEach(x=>x.length>3&&c.set(x,(c.get(x)||0)+1)));words=[...c].sort((x,y)=>y[1]-x[1]).map(x=>x[0]);}
 return hits(w.map(x=>x.length<4?x:words.includes(x)?x:words.find(y=>near(x,y))||x),limit);
}
function byCode(c){if(!list)return null;if(!codes){codes=new Map();list.forEach(f=>f.code&&codes.set(f.code.replace(/^0+/,''),f));}return codes.get(String(c).replace(/^0+/,''))||null;}
/* own brands of the big shops in Austria: brand name -> shop */
const SHOPS={Billa:/\bclever\b|\bbilla\b|ja!? ?nat(ü|u)rlich/i,Spar:/\bs-?budget\b|\bspar\b|natur\*?pur/i,Hofer:/\bmilfina\b|\bhofer\b|zur(ü|u)ck zum ursprung/i,Lidl:/\bmilbona\b|\blidl\b|\bpilos\b|\bcombino\b/i,Penny:/\bpenny\b/i};
/* things from Austria first, then by name */
function byShop(s,limit=80){if(!list||!SHOPS[s])return [];return list.filter(f=>SHOPS[s].test(f.brand)).sort((a,b)=>b.at-a.at||a.name.localeCompare(b.name,'de')).slice(0,limit);}
/* the list of 2021 has no group for these; the few that hide in others are found by name */
const NOT=/sauce|soße|sosse|chips|snack|senf|würz|käse|cheese|gouda|saft|orange|limo|drink|style|veggie|vegan|vegetar|wie |nach art|rub\b|fix\b|milch|dressing|ketchup|mayo|sandwich|tramezzini|pesto|paste\b|curry|marinade|für |spread|gummi|schoko|pasta|gratin|torte|wrap|datteln|onigiri|tuc|bifidus|jam$|jalapeno|party|eiersalat|ei[ -]|zwiebel-sahne|pizza|\(|meerrettich|merretich|capelin|gevulde|oregano|bolognese|rolls|salzige|bandnudel|sweet chili|suppennudel|tom yum/i;
const GR={'Fleisch und Wurst':/salami|leberwurst|teewurst|mettwurst|schinken|würstchen|jerky|jamon serrano|serrano|speckmantel|hähnchen|fleischsalat|fleischwurst|blutwurst|rotwurst|puten extra|kebab/i,'Fisch und Meeresfrüchte':/lachs|thunfisch|tunfisch|hering/i,'Fertiggerichte':/suppe|serviettenkn/i};
function byGroup(g,limit=60){if(!list||!GR[g])return [];return list.filter(f=>GR[g].test(f.name)&&!NOT.test(f.name)).sort((a,b)=>b.at-a.at||a.name.localeCompare(b.name,'de')).slice(0,limit);}
window.mfitProducts={byGroup,byShop,SHOPS:Object.keys(SHOPS),load,search,byCode,ready:()=>!!list,count:()=>list?.length||0,BRANDS:['Milka','Haribo','Lindt','Kinder','Manner','Pringles','Lorenz','Katjes','Coca-Cola','Rauch','Spar','Milbona','Ehrmann','Müller','Landliebe','Alnatura','Knorr','Heinz','Barilla','Philadelphia','Schärdinger','Exquisa']};
})();
