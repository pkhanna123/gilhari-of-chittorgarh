// Local test server: serves the game, tools/*.js, the map picture, and saves pictures posted to /shot/<name>
import http from 'http';import fs from 'fs';
const f=p=>new URL(p,import.meta.url);
http.createServer((q,r)=>{try{const u=q.url.split('?')[0];const m=u.match(/^\/shot\/([a-z0-9-]+)$/);if(q.method=='POST'&&m){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{fs.writeFileSync(f(`../shots/${m[1]}.jpg`),Buffer.concat(b));r.end('ok')});return}
 const t=/^\/(\w+)\.js$/.exec(u);r.setHeader('Content-Type',(t?'text/javascript':'text/html')+'; charset=utf-8');r.setHeader('Cache-Control','no-store');r.setHeader('Access-Control-Allow-Origin','*');
 r.end(fs.readFileSync(f(t?'./'+t[1]+'.js':u=='/debug'?'../data/debug.html':'../docs/index.html')))}catch(e){r.statusCode=500;r.end(String(e))}}).listen(+process.argv[2]||8131,'127.0.0.1');
