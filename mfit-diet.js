/* MFit: what I do not eat. Groups, vegetarian or vegan, and single foods. Counts for every suggestion, recipe and plan, never for logging.
   Can be a health detail, so it stays on this phone: the key __mfit_avoid_v1 {s:'veggie'|'vegan'|'', g:[groups], w:[words]} has no mfit_ prefix,
   which keeps it out of the backup file and the account. */
(function(){
'use strict';
const U=window.mfitUI,F=window.mfitFoods,{sheet,toast,ico,esc}=U,KEY='__mfit_avoid_v1';
const G=[['pork','Schweinefleisch'],['beef','Rindfleisch'],['meat','Fleisch'],['fish','Fisch'],['shell','Meeresfrüchte'],['dairy','Milchprodukte'],['egg','Eier'],['nuts','Nüsse'],['peanut','Erdnüsse'],['soy','Soja'],['gluten','Gluten'],['sesame','Sesam']],IDS=G.map(g=>g[0]);
const STYLE={veggie:['meat','fish','shell'],vegan:['meat','fish','shell','dairy','egg','honey']};
const get=()=>{let v;try{v=JSON.parse(localStorage.getItem(KEY))}catch(e){}v=v&&typeof v==='object'?v:{};return {s:STYLE[v.s]?v.s:'',g:Array.isArray(v.g)?IDS.filter(x=>v.g.includes(x)):[],w:Array.isArray(v.w)?[...new Set(v.w.filter(x=>typeof x==='string').map(x=>x.replace(/[<>]/g,'').trim().slice(0,40)).filter(x=>x.length>1))].slice(0,60):[]};};
let cur=get();
const put=()=>{try{cur.s||cur.g.length||cur.w.length?localStorage.setItem(KEY,JSON.stringify(cur)):localStorage.removeItem(KEY);return true}catch(e){toast('Speicher voll. Bitte zuerst ein Backup erstellen.');return false}};
const out=()=>new Set([...cur.g,...(STYLE[cur.s]||[]),...(cur.g.includes('meat')?['pork','beef']:[]),...(cur.s?['pork','beef']:[])]),on=()=>!!(cur.s||cur.g.length||cur.w.length);

/* ---------- what is in a food ---------- */
const VEGAN=/vegan|pflanz|soja|hafer|mandel|kokos|reis|erbsen/,RX={
 pork:/schwein|cevap|speck|bacon|spareribs|pulled pork|prosciutto|kantwurst|landjäger|kabanossi|extrawurst|krakauer|salami|leberkäse|frankfurter|debreziner|krainer|bratwurst|berner|weißwurst|blutwurst|leberaufstrich|streichwurst|(?<!palat)schinken|grammel|faschiertes gemischt|faschierte(r braten| laib)|mcrib|ham and/,
 beef:/rind|cevap|kalb|beef|steak|tafelspitz|gulasch|hamburger|cheeseburger|whopper|big mac|kebapfleisch|faschiertes gemischt/,
 meat:/huhn|cevap|hühn|hendl|hähnch|chicken|pute|ente(n|$)|gansl|fleisch(?!tomat)|faschiert|wurst|würst|jerky|hirsch|reh|kaninchen|lamm|wild(?!reis|lachs)|gelatine|gummibär|bolognese|kebap(?!.*falafel)|döner|rindsupp|beuschel/,
 fish:/lachs|thunfisch|thun\b|forelle|zander|karpfen|saibling|kabeljau|scholle|dorade|barsch|heilbutt|pangasius|makrele|sardin|sardell|hering|matjes|(?<!tinten)fisch|sushi(?!reis)|surimi|california roll|kimchi|tonno|worcester|caesar/,
 shell:/garnele|muschel|tintenfisch|calamari|surimi|krabbe|shrimp|california roll|paella/,
 dairy:/milch(?!reis roh)|kefir|ayran|molke|joghurt|skyr|topfen|quark|käse|butter(?!nuss)|obers|sahne|rahm|fraîche|mascarpone|ricotta|mozzarella|burrata|feta|halloumi|parmesan|grana pad|gouda|edamer|emmentaler|tilsiter|cheddar|camembert|brie|gorgonzola|liptauer|quargel|whey|casein|tzatziki|cappuccino|melange|latte|flat white|schoko|nougat|nutella|pudding|pesto|carbonara|hollandaise|caesar|püree|gratin|kroketten|brioche|croissant|granola|hüttenkäse|knoblauchsauce|panna|tiramisu|palatschinken|pancake|waffel|schmarrn|snickers|french toast|golatsche|schaumrolle|zimtschnecke|nusskipferl|semmelknödel|serviettenkn|speckkn|spinatkn|kaspress|risotto|ravioli|tortellini|kräuteraufstrich|kürbiskernauf/,
 egg:/(^|\s)ei(er)?(\s|$)|eiklar|eidotter|eier(?!schwamm)|spiegelei|rührei|omelett|mayonnaise|palatschinken|pancake|waffel(?!.*reis)|brioche|kipferl|croissant|spätzle|nockerl|knödel|carbonara|hollandaise|tartare|cocktailsauce|knoblauchsauce|caesar|kroketten|erdäpfelpuffer|kuchen|schnitte|schmarrn|french toast|golatsche|schaumrolle|zimtschnecke|gnocchi|schupfnudel|mie-nudel|ravioli|tortellini|backhendl|surimi|california roll/,
 nuts:/mandel|waln[uü]|haseln[uü]|cashew|pistazi|pekan|macadamia|paran[uü]|pinien|studentenfutter|nussmisch|nuss-|nusskipferl|nussbrot|nussschok|nutella|granola|müsli|pesto|marzipan|baklava|bowl/,
 peanut:/erdn[uü]|snickers|peanut|studentenfutter|nussmisch|satay|pad thai/,
 soy:/soja|proteinbrot|protein-wrap|protein-müsli|schoko|nougat|tofu|tempeh|edamame|miso|teriyaki|veganes? |vegane |sojagranulat/,
 gluten:/weizen|dinkel|roggen|gerste|grünkern|hafer(?!.*glutenfrei)|brot(?!.*mais)|semmel|weckerl|weckerl|stangerl|brezel|baguette|ciabatta|naan|focaccia|toast(?!schinken)|knäcke|zwieback|wrap(?!.*mais)|bagel|brötchen|bun\b|croissant|kipferl|golatsche|grissini|bruschetta|pumpernickel|kornspitz|flesserl|nudel(?!.*(reis|glas))|spaghetti|pasta|penne|tortellini|ravioli|lasagne|spätzle|nockerl|knödel|gnocchi|couscous|bulgur|ebly|grieß|mehl(?!.*(mandel|kokos|mais))|kleie|keime|seitan|brösel|müsli|granola|cornflakes|flakes|flocken|cerealien|getreide|overnight|porridge|pancake|waffel(?!.*reis)|palatschinken|sojasauce|teriyaki|malzbier|bier|pizzateig|pizza|croutons|röstzwiebel|paniert|schnitzel(?!.*(natur|roh))|nuggets|fischstäb|backfisch|burger|falafel|kroketten|bratensaft|schwammerlsauce|schmarrn|schaumrolle|zimtschnecke|backhendl|calamari frittiert|erdäpfelpuffer/,
 sesame:/sesam|proteinbrot|tahini|hummus|falafel/,
 honey:/honig/};
/* names the patterns would read wrongly */
const FIX={'Honigmelone':[],'Buchweizen gekocht':[],'Reiswaffel mit Schokolade':['dairy','soy'],'Dinkelwaffel':['gluten'],'Smoothie-Bowl':['dairy','nuts','gluten'],'Açaí-Bowl':['nuts','gluten'],'Rindsschnitzel roh':['meat','beef'],'Tintenfisch':['shell'],'Reisnudeln gekocht':[],'Glasnudeln gekocht':[],'Linsennudeln gekocht':[],'Kichererbsennudeln gekocht':[],'Reiswaffel':[],'Maiswaffel':[],'Tortilla Mais':[],'Mandelmehl entölt':['nuts'],'Kokosmehl':[],'Kokosmilch':[],'Kokosmilch light':[],'Kokosdrink':[],'Reisdrink':[],'Erbsendrink':[],'Mandeldrink ungesüßt':['nuts'],'Mandeldrink gesüßt':['nuts'],'Sojadrink ungesüßt':['soy'],'Sojadrink gesüßt':['soy'],'Sojajoghurt natur':['soy'],'Sojajoghurt Frucht':['soy'],'Kokosjoghurt':[],'Haferdrink':['gluten'],'Haferdrink Barista':['gluten'],'Hafercreme zum Kochen':['gluten'],'Sojacreme zum Kochen':['soy'],'Erdnussbutter':['peanut'],'Cashewmus':['nuts'],'Mandelmus':['nuts'],'Kokosöl':[],'Sesamöl':['sesame'],'Butternusskürbis':[],'Erbsenprotein Pulver':[],'Veganes Proteinpulver':['soy'],'Süßkartoffelpommes':[],'Rindsuppe klar':['meat','beef'],'Gemischter Salat ohne Dressing':[],'Balsamico-Dressing':[],'Senf mild':[],'Tomatensauce':[],'Tomatenmark':[],'Passierte Tomaten':[],'Dosentomaten stückig':[],'Ketchup':[],'Sriracha':[],'Barbecuesauce':[],'Guacamole':[],'Marmelade':[],'Ahornsirup':[],'Krautsalat':[],'Wildreis gekocht':[],'Maroni geröstet':[],'Vegane Bratwurst':['soy','gluten'],'Veganes Schnitzel':['soy','gluten'],'Veganes Faschiertes':['soy'],'Veganer Burgerpatty':['soy','gluten'],'Kokosraspeln':[],'Kokoswürfel frisch':[],'Putenschinken':['meat'],'Hühnerschinken':['meat'],'Putenextrawurst':['meat'],'Putensalami':['meat'],'Putenfrankfurter':['meat'],'Hühnerbratwurst':['meat'],'Putenleberkäse':['meat'],'Leberkäse':['meat','pork','beef'],'Laktosefreie Milch 1,5 %':['dairy'],'Milchreis gekocht':['dairy'],'Sorbet':[],'Jalapeños':[],'Räucherlachs':['fish'],'Hirtenkäse':['dairy'],'Veganer Käse Scheiben':[],'Erdäpfel gekocht':[],'Studentenfutter':['nuts','peanut'],'Gemüseaufstrich vegan':[],'Medjool-Datteln':[],'Halbfettmargarine':[],'Margarine':[],'Eierschwammerl':[],'Kernöl':[],'Käferbohnensalat mit Kernöl':[],'Balsamicoessig':[],'Apfelessig':[]};
const CAT={'Geflügel':['meat'],'Rind & Kalb':['meat','beef'],'Schwein & Wild':['meat'],'Wurst & Schinken':['meat'],'Milch & Joghurt':['dairy'],'Käse':['dairy'],'Eier':['egg']};
/* here the table knows what is inside; everything else is a dish or a ready product with unknown extras */
const SURE=/^(Obst|Trockenfrüchte|Gemüse|Kartoffeln|Getreide & Beilagen|Frühstück|Brot & Gebäck|Milch & Joghurt|Käse|Eier|Geflügel|Rind & Kalb|Schwein & Wild|Wurst & Schinken|Fisch & Meeresfrüchte|Hülsenfrüchte & Soja|Pflanzliche Milch & Alternativen|Nüsse & Samen|Fette & Öle)$/;
const memo=new Map();
function inside(name,cat){
 const id=name+'|'+(cat||'');let s=memo.get(id);if(s)return s;
 if(FIX[name])s=new Set(FIX[name]);
 else{const t=String(name).toLowerCase();s=new Set(CAT[cat]||[]);for(const k in RX)if(RX[k].test(t))s.add(k);if(s.has('pork')||s.has('beef'))s.add('meat');
  if(/puten?|hühn|vegan/.test(t)){s.delete('pork');s.delete('beef');}if(/vegan/.test(t))['meat','fish','dairy','egg'].forEach(k=>s.delete(k));}
 memo.set(id,s);return s;
}
/* single foods: "Topfen" also means "Topfen mager" and "Topfencreme"; short words only as a whole word */
const ALIAS={pilz:'champignon schwammerl shiitake kraeuterseitling',nuss:'walnu haselnu cashew pistazi mandel pekan macadamia paranu erdnu',kohl:'kraut brokkoli karfiol'};
const alt=w=>{const n=F.norm(w),y=F.syn?.(n),st=n.replace(/e?n$|e$/,'');return [...new Set([n,n.replace(/quark/,'topfen').replace(/magertopfen/,'topfen mager'),st.length>3?st:n,y,...(ALIAS[st]||'').split(' ')].filter(x=>x&&x.length>1))];};
/* also in the language of the app: "грибы" finds the Russian names */
const hit=(w,name)=>{const T=window.mfitTr?.(name)??name,ns=[...new Set([name,T])].map(x=>' '+F.norm(x)+' ');return alt(w).some(a=>ns.some(n=>a.split(' ').every(x=>x.length<4?n.includes(' '+x+' '):n.includes(x))));};
const word=name=>cur.w.find(w=>hit(w,name));
/* the group or word that speaks against a food, '' if nothing does */
function why(f){
 if(!on()||!f)return '';const name=typeof f==='string'?f:f.name,w=word(name);if(w)return w;const o=out();if(!o.size)return '';const s=inside(name,typeof f==='string'?F.list.find(x=>x.name===f)?.cat:f.cat);
 for(const k of s)if(o.has(k))return G.find(g=>g[0]===k)?.[1]||(cur.s==='vegan'?'Vegan':'Vegetarisch');return '';
}
/* for suggestions: ready products and dishes only count when nobody has to guess */
const ok=f=>!why(f)&&!(out().size&&typeof f==='object'&&f&&f.cat&&!SURE.test(f.cat)&&!FIX[f.name]&&!inside(f.name,f.cat).size);
const partsOk=l=>!on()||l.every(n=>{const f=F.list.find(x=>x.name===n);return f?ok(f):!why(n);});
function recipeOk(r){if(!on()||r.own)return true;const d=window.mfitRecipes?.data?.[r.name];return !word(r.name)&&(d?partsOk(d.ing.map(i=>i.f)):!String(r.name+','+r.desc).split(/[,·]| mit | und /).some(x=>why(x.trim())));}
const mealOk=m=>!on()||!word(m.name)&&!m.ingredients.some(i=>why(i[0]));

/* ---------- screen ---------- */
const label=()=>{const n=cur.g.length+cur.w.length,a=cur.s==='vegan'?'Vegan':cur.s==='veggie'?'Vegetarisch':'';return a&&n?a+' + '+n:a||(n?String(n):'');};
/* the same entry in every place */
const link=(from='')=>'<button type="button" class="m2-link av-l" data-avoid="'+from+'"><span>Was ich nicht esse</span>'+(on()?'<em>'+label()+'</em>':'')+'</button>';
function refresh(){try{window.renderRecipes?.();}catch(e){}U.refresh();document.querySelectorAll('.av-l').forEach(x=>{x.outerHTML=link(x.dataset.avoid);});}
function open(back){
 const b=sheet('Was ich nicht esse','<p>Gilt für alle Vorschläge, Rezepte und Pläne. Eintragen kannst du weiterhin alles.</p><h3>So esse ich</h3><div class="f-chips" role="group" aria-label="So esse ich">'+[['','Alles'],['veggie','Vegetarisch'],['vegan','Vegan']].map(x=>'<button type="button" data-st="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><h3>Das lasse ich weg</h3><div class="f-chips" role="group" aria-label="Das lasse ich weg">'+G.map(x=>'<button type="button" data-gr="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><h3>Einzelne Lebensmittel</h3><div class="m2-searchrow av-s"><input id="avQ" type="text" maxlength="40" enterkeyhint="done" placeholder="z. B. Topfen oder Pilze" aria-label="Lebensmittel, das du nicht isst" autocomplete="off"><button type="button" class="m2-icon" data-add aria-label="Hinzufügen">'+ico('plus')+'</button></div><div class="f-chips av-w"></div><p class="notice av-n"><b>Bei einer Allergie:</b> Schau immer auf die Packung. MFit kennt nicht jede Zutat und keine Spuren.</p><p class="m2-fine">Deine Auswahl bleibt nur auf diesem Handy. Sie kommt nicht ins Backup und nicht in dein Konto.</p>'+(back?'<button type="button" class="m2-block" data-back>Fertig</button>':'<button type="button" class="m2-block" data-close>Fertig</button>')+'<button type="button" class="m2-link" data-none>Alles zurücksetzen</button>',{tall:true}),i=b.querySelector('#avQ');
 const show=()=>{const o=out();b.querySelectorAll('[data-st]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.st===cur.s));b.querySelectorAll('[data-gr]').forEach(x=>{const k=x.dataset.gr,own=cur.g.includes(k);x.setAttribute('aria-pressed',o.has(k));x.disabled=o.has(k)&&!own;});b.querySelector('.av-w').innerHTML=cur.w.map((w,n)=>'<button type="button" data-w="'+n+'" aria-label="'+esc(w)+' entfernen"><span>'+esc(w)+'</span>'+ico('x')+'</button>').join('');b.querySelector('[data-none]').hidden=!on();};
 const save=()=>{if(put()){show();refresh();}};
 const add=()=>{const q=i.value.replace(/[<>]/g,'').trim();if(!q)return;const w=window.mfitDe?.(q)??q;if(w.length<2)return toast('Bitte mindestens 2 Buchstaben eingeben.');if(cur.w.length>=60)return toast('Mehr als 60 Lebensmittel gehen nicht.');if(!cur.w.some(x=>F.norm(x)===F.norm(w)))cur.w.push(w.slice(0,40));i.value='';save();};
 i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add();}});
 b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const d=q.dataset;
  if('st' in d){cur.s=d.st;save();}
  else if(d.gr){const n=cur.g.indexOf(d.gr);n>=0?cur.g.splice(n,1):cur.g.push(d.gr);save();}
  else if('add' in d)add();
  else if(d.w){const w=cur.w.splice(d.w,1)[0];save();toast(w+' entfernt',{label:'Rückgängig',run:()=>{cur.w.push(w);save();}});}
  else if('none' in d){const old=cur;cur={s:'',g:[],w:[]};save();toast('Zurückgesetzt',{label:'Rückgängig',run:()=>{cur=old;save();}});}
  else if('back' in d){if(i.value.trim())add();back();}});
 show();
}
/* back to the page it was opened from */
const BACK={ideas:()=>window.mfitFood.ideas(),fiber:()=>window.mfitFiber.open(),nutri:()=>window.mfitNutri.open(),vita:()=>window.mfitVita.open(),lean:()=>window.mfitLean.open(),plate:()=>window.mfitPlate.choose()};
document.addEventListener('click',e=>{const q=e.target.closest('[data-avoid]');if(q)open(BACK[q.dataset.avoid]);});
window.mfitDiet={open,on,ok,why,partsOk,recipeOk,mealOk,link,label,inside,get:()=>cur,reload(){cur=get();refresh();}};
})();
