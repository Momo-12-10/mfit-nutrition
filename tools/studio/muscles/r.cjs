const {chromium}=require('/opt/npm-tools/node_modules/playwright'),http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{fs.readFile(__dirname+q.url.split('?')[0],(e,b)=>{r.writeHead(e?404:200,{'Content-Type':q.url.endsWith('.js')?'text/javascript':q.url.endsWith('.html')?'text/html':'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));p.on('console',e=>console.log(e.text().slice(0,300)));await p.goto('http://127.0.0.1:'+srv.address().port+'/shot.html');await p.waitForFunction('window.ok',null,{timeout:60000});
const ids=process.argv[2]?process.argv[2].split(',').map(Number):[0,...Array(18).keys()].map((x,i)=>i);if(!process.argv[2])ids.push(18);
for(const i of ids)for(const [n,az] of [['f',0],['b',180]]){const d=await p.evaluate(([l,a])=>shot(l,a),[i?[i]:[],az]);fs.writeFileSync(__dirname+'/o-'+i+n+'.png',Buffer.from(d.split(',')[1],'base64'));}
await b.close();srv.close()})();
