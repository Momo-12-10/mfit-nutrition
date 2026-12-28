// legal pages: no leftovers of a merge, no visible "\n", one current version number, readable on a small phone
const assert=require('assert'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const v=fs.readFileSync(root+'/sw.js','utf8').match(/VERSION='(\d+)'/)[1];
for(const f of fs.readdirSync(root).filter(f=>/\.(html|js|css)$/.test(f)))assert.ok(!/^(<{7} |={7}$|>{7} )/m.test(fs.readFileSync(path.join(root,f),'utf8')),'merge leftovers in '+f);
(async()=>{const {chromium}=require('playwright'),b=await chromium.launch();for(const f of ['privacy.html','nutzungsbedingungen.html','impressum.html']){const s=fs.readFileSync(path.join(root,f),'utf8');assert.deepEqual([...new Set([...s.matchAll(/\?v=(\d+)/g)].map(m=>m[1]))],[v],f);assert.equal((s.match(/<title>/g)||[]).length,1,f);
 const p=await b.newPage({viewport:{width:320,height:700}});await p.goto('file://'+path.join(root,f));const t=await p.innerText('body');assert.ok(t.length>400&&!/\\n|undefined|\[[A-ZÄÖÜ][^\]]*\]/.test(t),f+' text');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),f+' width');await p.close();}
await b.close();console.log('legal pages ok');})().catch(e=>{console.error(e);process.exit(1)});
