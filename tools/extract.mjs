// Turns OpenStreetMap data (data/osm.json, ODbL) into the game's ground plan. Distances are halved (S=0.5).
import fs from 'fs';
const S=.5,LAT0=24.887,LON0=74.646;
const P=(la,lo)=>[+((lo-LON0)*100700*S).toFixed(1),+(-(la-LAT0)*110900*S).toFixed(1)];
const d=JSON.parse(fs.readFileSync('data/osm.json','utf8')).elements;
const G=e=>e.geometry.map(p=>P(p.lat,p.lon));
function dp(pts,eps){if(pts.length<3)return pts;let m=0,k=0;const[a,b]=[pts[0],pts.at(-1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;for(let i=1;i<pts.length-1;i++){const t=Math.abs((pts[i][0]-a[0])*dz-(pts[i][1]-a[1])*dx)/L;if(t>m){m=t;k=i}}return m>eps?[...dp(pts.slice(0,k+1),eps).slice(0,-1),...dp(pts.slice(k),eps)]:[a,b]}
const simp=(pts,eps)=>{const closed=pts.length>3&&pts[0][0]==pts.at(-1)[0]&&pts[0][1]==pts.at(-1)[1];if(!closed)return dp(pts,eps);const h=pts.length>>1;return[...dp(pts.slice(0,h+1),eps).slice(0,-1),...dp(pts.slice(h),eps)]};
const by=id=>d.find(e=>e.id==id);
const outline=simp(G(by(782250688)),1.2),wall=simp(G(by(549769775)),1.2);
const inPoly=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const near=(p)=>inPoly(p,outline)||outline.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<25);
const out={S,LAT0,LON0,outline,wall,walls:[],water:[],roads:[],gates:[],places:[]};
for(const e of d){const t=e.tags||{};
 if(e.type=='node'&&t.historic=='city_gate'){out.gates.push({n:t.name,p:P(e.lat,e.lon)});continue}
 if(e.type!='way'||!e.geometry)continue;const g=G(e);
 if(t.natural=='water'&&t.name!='Gambhiri'){if(near(g[0]))out.water.push({n:t.name||'',p:simp(g,.6)});continue}
 if(t.barrier&&e.id!=549769775&&e.id!=782250688&&t.barrier!='fence'){if(near(g[0])||near(g.at(-1)))out.walls.push({k:t.barrier,cliff:t.natural=='cliff'?1:0,p:simp(g,1)});}
 if(t.highway){const k=['steps'].includes(t.highway)?'s':['footway','path','pedestrian','track'].includes(t.highway)?'p':'r';const inside=g.filter(near).length;if(inside>=Math.min(2,g.length))out.roads.push({k,h:t.highway,n:t.name||'',p:simp(g,.7)});continue}
 if(t.name&&e.bounds&&e.id!=782250688){const a=P(e.bounds.maxlat,e.bounds.minlon),b=P(e.bounds.minlat,e.bounds.maxlon);if(near([(a[0]+b[0])/2,(a[1]+b[1])/2]))out.places.push({n:t.name,c:[+((a[0]+b[0])/2).toFixed(1),+((a[1]+b[1])/2).toFixed(1)],w:+(b[0]-a[0]).toFixed(1),d:+(b[1]-a[1]).toFixed(1),p:simp(g,.5)})}
}
const rel=by(7853639);if(rel&&rel.bounds){const a=P(rel.bounds.maxlat,rel.bounds.minlon),b=P(rel.bounds.minlat,rel.bounds.maxlon);out.places.push({n:'Fateh Prakash Palace',c:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:b[0]-a[0],d:b[1]-a[1],p:[]})}
// the real road up through the seven gates: shortest way along mapped roads, visiting the gates in order
{const adj=new Map(),key=p=>p.lat.toFixed(7)+','+p.lon.toFixed(7),pt=new Map();
 for(const e of d)if(e.type=='way'&&e.tags?.highway&&e.geometry)for(let i=0;i<e.geometry.length;i++){const a=e.geometry[i],ka=key(a);pt.set(ka,P(a.lat,a.lon));if(!adj.has(ka))adj.set(ka,[]);if(i){const kb=key(e.geometry[i-1]);adj.get(ka).push(kb);adj.get(kb).push(ka)}}
 const nearest=p=>{let b,bd=1e9;for(const[k,q]of pt){const t=Math.hypot(q[0]-p[0],q[1]-p[1]);if(t<bd){bd=t;b=k}}return b};
 const dij=(a,b)=>{const D=new Map([[a,0]]),prev=new Map(),Q=[a],done=new Set();while(Q.length){Q.sort((x,y)=>D.get(x)-D.get(y));const u=Q.shift();if(done.has(u))continue;done.add(u);if(u==b)break;for(const v of adj.get(u)){const A=pt.get(u),B=pt.get(v),nd=D.get(u)+Math.hypot(A[0]-B[0],A[1]-B[1]);if(nd<(D.get(v)??1e9)){D.set(v,nd);prev.set(v,u);Q.push(v)}}}const path=[];for(let u=b;u;u=prev.get(u))path.unshift(pt.get(u));return path};
 const order=['Padan Pol','Bhairav Pol','Hanuman Pol','Ganesh Pol','Jorla Pol','Laxman Pol','Ram Pol'].map(n=>out.gates.find(g=>g.n==n));
 let ramp=[];const gi=[];for(let i=0;i<order.length-1;i++){const seg=dij(nearest(order[i].p),nearest(order[i+1].p));gi.push(ramp.length);ramp.push(...(i?seg.slice(1):seg))}gi.push(ramp.length-1);
 // carry on 30 m past Ram Pol onto the plateau
 out.ramp=ramp;out.rampGates=gi;let L=0;for(let i=1;i<ramp.length;i++)L+=Math.hypot(ramp[i][0]-ramp[i-1][0],ramp[i][1]-ramp[i-1][1]);console.log('ramp pts',ramp.length,'length',L|0,'gate idx',gi.join())}
fs.writeFileSync('src/map.json',JSON.stringify(out));
const n=a=>a.reduce((s,o)=>s+(o.p?.length||0),0);
console.log('outline',outline.length,'wall',wall.length,'walls',out.walls.length,n(out.walls),'water',out.water.length,n(out.water),'roads',out.roads.length,n(out.roads),'gates',out.gates.length,'places',out.places.length,(fs.statSync('src/map.json').size/1024|0)+'KB');
for(const g of out.gates)console.log('gate',g.n,g.p);for(const p of out.places)console.log(p.n,p.c,p.w,'x',p.d);for(const w of out.water)console.log('water',w.n,w.p[0]);
// debug picture
const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);const x0=Math.min(...xs)-40,x1=Math.max(...xs)+40,z0=Math.min(...zs)-40,z1=Math.max(...zs)+40;
const pl=(p,c,w,f='none')=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" stroke="${c}" stroke-width="${w}" fill="${f}"/>`;
let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${z0} ${x1-x0} ${z1-z0}" style="background:#f4efe2;width:100%">`+pl(outline,'#b9a','1','#e9e2cc')+pl(wall,'#532','1.6');
for(const w of out.walls)s+=pl(w.p,w.cliff?'#a50':'#853',1);for(const w of out.water)s+=pl(w.p,'#27a',.5,'#6bd');
for(const r of out.roads)s+=pl(r.p,r.k=='r'?'#555':r.k=='s'?'#d0d':'#a84',r.k=='r'?1.6:.8);
for(const p of out.places)s+=(p.p.length?pl(p.p,'#c22',.6,'#f99'):'')+`<text x="${p.c[0]+3}" y="${p.c[1]}" font-size="7">${p.n.replace(/&/g,'and')}</text>`;
s+=pl(out.ramp,'#f0f',1.2);for(const g of out.gates)s+=`<circle cx="${g.p[0]}" cy="${g.p[1]}" r="3" fill="#0a0"/><text x="${g.p[0]-45}" y="${g.p[1]}" font-size="7" fill="#060">${g.n}</text>`;
fs.writeFileSync('data/debug.html','<body style="margin:0">'+s+'</svg>');
