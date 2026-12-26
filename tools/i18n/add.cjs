/* Add new texts in every language at once.
   node tools/i18n/add.cjs file.txt   one line per text: German|English|Russian|Spanish|French|Turkish, {} for values.
   Known German texts are replaced. Writes en and ru directly, the others as a part file "xx-90.txt", then builds them. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),root=path.join(__dirname,'../..'),P=(...x)=>path.join(__dirname,...x),L=['en','ru','es','fr','tr'];
const rows=fs.readFileSync(process.argv[2],'utf8').split('\n').filter(l=>l.trim()).map(l=>l.split('|')),holes=s=>(s.match(/\{\d?\}/g)||[]).length,bad=rows.filter(r=>r.length!==6||r.some(x=>!x.trim())||r.some(x=>holes(x)!==holes(r[0])));
if(bad.length){console.error('wrong lines:\n'+bad.map(r=>r.join('|')).join('\n'));process.exit(1);}
for(const [i,l] of [[1,'en'],[2,'ru']]){const f=path.join(root,'mfit-i18n-'+l+'.js');let s=fs.readFileSync(f,'utf8').replace(/\s*\};\s*$/,'');for(const r of rows){const k=JSON.stringify(r[0])+':',at=s.indexOf('\n'+k),v=k+JSON.stringify(r[i]);if(at>=0){const e=s.indexOf('\n',at+1);const tail=e<0?'':s.slice(e);s=s.slice(0,at+1)+v+(e<0?'':',')+tail;}else s=s.replace(/,?\s*$/,'')+',\n'+v;}fs.writeFileSync(f,s+'\n};\n');}
execFileSync('node',[P('build.cjs'),'export'],{stdio:'inherit'});
const src=JSON.parse(fs.readFileSync(P('source.json'),'utf8')),num=new Map(src.map(x=>[x.e,x.n]));
[['es',3],['fr',4],['tr',5]].forEach(([l,i])=>{const f=P('parts',l+'-90.txt'),old=new Map(fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(x=>[+x.slice(0,x.indexOf('\t')),x.slice(x.indexOf('\t')+1)]):[]),have=new Set();for(const q of fs.readdirSync(P('parts')).filter(q=>q.startsWith(l+'-')&&q.endsWith('.txt')&&q!==l+'-90.txt'))for(const x of fs.readFileSync(P('parts',q),'utf8').split('\n'))have.add(+x.split('\t')[0]);
 for(const r of rows){const n=num.get(r[1]);if(!n)throw Error('no number: '+r[1]);if(!have.has(n))old.set(n,r[i]);}fs.writeFileSync(f,[...old].sort((a,b)=>a[0]-b[0]).map(x=>x[0]+'\t'+x[1]).join('\n')+'\n');execFileSync('node',[P('build.cjs'),'build',l],{stdio:'inherit'});});
