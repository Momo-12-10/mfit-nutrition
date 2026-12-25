/* New languages for MFit.
   node tools/i18n/build.cjs export      -> tools/i18n/source.txt (number, tab, English, tab, German as help) and source.json
   node tools/i18n/build.cjs check xx    -> what is missing or wrong in tools/i18n/parts/xx-*.txt
   node tools/i18n/build.cjs build xx    -> writes mfit-i18n-xx.js and adds the language to i18n.js and sw.js, only when nothing is missing
   A part file has one line per text: number, tab, translation. parts/xx-meta.json holds name, locale, plural, of, row, join, date, title, rtl, extra (whole German texts that need their own wording). */
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'../..'),P=(...x)=>path.join(__dirname,...x);
const read=f=>fs.readFileSync(f,'utf8'),[cmd,lang]=process.argv.slice(2);
const flat=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\t/g,'\\t'),back=s=>s.replace(/\\(.)/g,(m,c)=>c==='n'?'\n':c==='t'?'\t':c);
const edge=(e,v)=>(e.match(/^\s*/)[0])+v.trim()+(e.trim()?e.match(/\s*$/)[0]:"");
const holes=s=>(s.match(/\{\d?\}/g)||[]).sort().join();
function texts(){
 const w={};vm.runInNewContext(read(path.join(root,'mfit-i18n-en.js')),{window:w});const all={};
 const src=read(path.join(root,'i18n.js')),stop=src.indexOf('const originalText');const c={window:{}};vm.runInNewContext(src.slice(src.indexOf('const dictionaries'),stop)+';window.d=dictionaries.en',c);
 let late='';for(const m of src.slice(stop).matchAll(/^Object\.assign\(dictionaries\.en,\{[\s\S]*?\}\);$/gm))late+=m[0]+'\n';const e={dictionaries:{en:{}}};vm.runInNewContext(late,e);
 Object.assign(all,c.window.d,e.dictionaries.en);
 for(const m of read(path.join(root,'mfit-free-coach.js')).matchAll(/\bL\('((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)','/g)){const u=s=>vm.runInNewContext("'"+s+"'");if(u(m[1]).length>1&&!(u(m[1]) in w.mfitI18n.en))all[u(m[1])]=u(m[2]);}
 return Object.assign(all,w.mfitI18n.en);
}
if(cmd==='export'){
 const t=texts(),by=new Map();for(const k in t){const e=String(t[k]);if(!by.has(e))by.set(e,[]);by.get(e).push(k);}
 /* a number belongs to its English text for ever: known texts keep theirs, new ones go to the end */
 const old=fs.existsSync(P('source.json'))?JSON.parse(read(P('source.json'))):[],num=new Map(old.map(x=>[x.e,x.n]));let top=old.reduce((a,x)=>Math.max(a,x.n),0);const l=[...by].map(([e,keys])=>({n:num.get(e)||++top,e,keys})).sort((a,b)=>a.n-b.n);fs.writeFileSync(P('source.json'),JSON.stringify(l));
 fs.writeFileSync(P('source.txt'),l.map(x=>x.n+'\t'+flat(x.e)+(x.e.length<26&&x.keys[0]!==x.e?'\t'+flat(x.keys[0]):'')).join('\n')+'\n');console.log(l.length+' texts, '+l.reduce((a,x)=>a+x.e.length,0)+' characters');
}else if(cmd==='check'||cmd==='build'){
 if(!/^[a-z]{2}$/.test(lang||''))throw Error('language code missing');const src=JSON.parse(read(P('source.json'))),got=new Map(),bad=[];
 for(const f of fs.readdirSync(P('parts')).filter(f=>f.startsWith(lang+'-')&&f.endsWith('.txt')).sort())for(const l of read(P('parts',f)).split('\n')){if(!l.trim())continue;const i=l.indexOf('\t');if(i<1||!/^\d+$/.test(l.slice(0,i))){bad.push(f+': '+l.slice(0,60));continue;}got.set(+l.slice(0,i),back(l.slice(i+1).trim()));}
 const miss=src.filter(x=>!got.get(x.n)).map(x=>x.n);for(const x of src){const v=got.get(x.n);if(v&&holes(v)!==holes(x.e))bad.push(x.n+' placeholders: '+x.e.slice(0,50)+' -> '+v.slice(0,50));}
 const same=src.filter(x=>got.get(x.n)===x.e&&!x.keys.includes(x.e)&&x.e.split(' ').length>3).map(x=>x.n);if(same.length>25)bad.push(same.length+' long texts are still English: '+same.slice(0,20));
 const mf=P('parts',lang+'-meta.json'),meta=fs.existsSync(mf)?JSON.parse(read(mf)):null;if(!meta?.name||!meta?.locale||!meta?.plural||!meta?.join)bad.push('meta file incomplete');
 console.log(lang+': '+(src.length-miss.length)+' of '+src.length+' texts. Missing: '+(miss.length?miss.slice(0,40).join(' ')+(miss.length>40?' ...':''):'none')+(bad.length?'\nProblems:\n'+bad.slice(0,40).join('\n'):''));
 if(miss.length||bad.length)process.exit(1);
 if(cmd==='build'){
  const o={};for(const x of src)for(const k of x.keys)o[k]=edge(x.e,got.get(x.n));const {name,locale,extra,...rest}=meta;for(const k in extra||{})if(!src.some(x=>x.keys.includes(k)))o[k]=extra[k];
  fs.writeFileSync(path.join(root,'mfit-i18n-'+lang+'.js'),'/* MFit: '+name+'. Made by tools/i18n/build.cjs, change the files in tools/i18n/parts. */\nwindow.mfitI18nMeta=window.mfitI18nMeta||{};window.mfitI18nMeta.'+lang+'='+JSON.stringify(rest)+';\nwindow.mfitI18n=window.mfitI18n||{};window.mfitI18n.'+lang+'={\n'+Object.entries(o).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n};\n');
  let i=read(path.join(root,'i18n.js'));if(!new RegExp('^'+lang+':\\[','m').test(i)){i=i.replace(/(const LANGS=\{\n[\s\S]*?)\n\};/,(m,a)=>a+',\n'+lang+":['"+name+"','"+locale+"']\n};");fs.writeFileSync(path.join(root,'i18n.js'),i);}
  let s=read(path.join(root,'sw.js'));if(!s.includes('mfit-i18n-'+lang+'.js')){s=s.replace("'./mfit-i18n-ru.js'","'./mfit-i18n-ru.js','./mfit-i18n-"+lang+".js'");fs.writeFileSync(path.join(root,'sw.js'),s);}
  console.log('built '+name);
 }
}else console.log('export | check xx | build xx');
