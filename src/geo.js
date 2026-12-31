// Building kit: every wall, pillar and spire is made from these pieces. Each solid piece also
// becomes a collision box (it may be rotated), so the squirrel can run on it and climb it.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {R,smooth,clamp} from './tex.js';
const CELL=8;
export function makeBuilder(){
 const bat=new Map(),cols=[],grid=new Map();
 let F={ox:0,oy:0,oz:0,yaw:0,c:1,s:0},chunk='misc';
 const B={cols,bat};
 B.frame=(ox,oy,oz,yaw,name,fn)=>{const o=F,oc=chunk;F={ox,oy,oz,yaw,c:Math.cos(yaw),s:Math.sin(yaw)};if(name)chunk=name;try{fn()}finally{F=o;chunk=oc}};
 B.F=()=>F;
 B.w=(x,z)=>[F.ox+x*F.c+z*F.s,F.oz-x*F.s+z*F.c];
 B.wy=y=>F.oy+y;
 function wuv(g){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;if(!u)return;for(let i=0;i<p.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));ny>.5?u.setXY(i,p.getX(i),p.getZ(i)):nx>.5?u.setXY(i,p.getZ(i),p.getY(i)):u.setXY(i,p.getX(i),p.getY(i))}}
 B.wuv=wuv;
 B.put=(m,g,color=0xffffff,o)=>{o=o||{};if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=p.count,c=new THREE.Color(color),a=new Float32Array(n*3);g.computeBoundingBox();const y0=g.boundingBox.min.y,hh=g.boundingBox.max.y-y0,tint=o.flat?1:1+(R()-.5)*.1,gr=!o.flat&&hh>1.1;
  for(let i=0;i<n;i++){let k=tint;if(gr){const y=p.getY(i)-y0;k*=.74+.26*smooth(0,.9,y)}a[i*3]=c.r*k;a[i*3+1]=c.g*k;a[i*3+2]=c.b*k}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
  if(F.yaw)g.rotateY(F.yaw);g.translate(F.ox,F.oy,F.oz);const key=chunk+'|'+m;let l=bat.get(key);if(!l)bat.set(key,l=[]);l.push(g)};
 B.col=(x0,x1,y0,y1,z0,z1,o)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,[x,z]=B.w(cx,cz),c={x,z,hx:(x1-x0)/2,hz:(z1-z0)/2,c:F.c,s:F.s,y0:F.oy+y0,y1:F.oy+y1,...o};cols.push(c);
  const ex=Math.abs(c.hx*c.c)+Math.abs(c.hz*c.s)+.6,ez=Math.abs(c.hx*c.s)+Math.abs(c.hz*c.c)+.6;for(let i=Math.floor((x-ex)/CELL);i<=Math.floor((x+ex)/CELL);i++)for(let j=Math.floor((z-ez)/CELL);j<=Math.floor((z+ez)/CELL);j++){const k=i*4096+j;let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(c)}return c};
 B.box=(m,x0,x1,y0,y1,z0,z1,color,solid=true,o)=>{if(x1-x0<1e-3||y1-y0<1e-3||z1-z0<1e-3)return;if(m){const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);wuv(g);B.put(m,g,color,o)}if(solid)B.col(x0,x1,y0,y1,z0,z1)};
 B.cyl=(m,x,y0,y1,z,r0,r1,color,solid,seg=10,o)=>{const g=new THREE.CylinderGeometry(r1,r0,y1-y0,seg);g.translate(x,(y0+y1)/2,z);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r0*6.28,u.getY(i)*(y1-y0));B.put(m,g,color,o);if(solid){const r=Math.max(r0,r1)*.82;B.col(x-r,x+r,y0,y1,z-r,z+r)}};
 B.ball=(m,x,y,z,r,color,sy=1,half=false,o)=>{const g=new THREE.SphereGeometry(r,16,half?7:12,0,6.2832,0,half?Math.PI/2:Math.PI);g.scale(1,sy,1);g.translate(x,y,z);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*r*6,u.getY(i)*r*3*sy);B.put(m,g,color,o)};
 B.cone=(m,x,y0,y1,z,r,color,seg=8,o)=>{const g=new THREE.ConeGeometry(r,y1-y0,seg);g.translate(x,(y0+y1)/2,z);B.put(m,g,color,o)};
 // the filled part above an arched opening. types: r round, p pointed, c cusped (many small lobes)
 const prof=(t,u)=>{const a=Math.abs(u);if(t=='r')return Math.sqrt(Math.max(0,1-a*a));const b=Math.pow(1-Math.pow(a,1.7),.62);return t=='c'?Math.max(0,b-.09*Math.abs(Math.sin(u*Math.PI*3.5))*(a<.98?1:0)):b};
 B.rise=(t,w,hh)=>Math.min(hh*.6,w*(t=='r'?.5:t=='p'?.62:.55));
 function archGeo(t,w,rise,depth){const s=new THREE.Shape(),hw=w/2;s.moveTo(-hw,0);s.lineTo(-hw,rise+.001);s.lineTo(hw,rise+.001);s.lineTo(hw,0);const N=t=='c'?28:14;for(let i=1;i<N;i++){const u=1-2*i/N;s.lineTo(u*hw,prof(t,u)*rise)}s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:2});return g}
 // wall along local x (thickness z0..z1) or along z; holes = [{a0,a1,y0,y1,arch}] sorted, not overlapping
 function wall(ax,m,a0,a1,c0,c1,y0,y1,holes,color){const e=(p,q,r,s,solid=true)=>ax=='x'?B.box(m,p,q,r,s,c0,c1,color,solid):B.box(m,c0,c1,r,s,p,q,color,solid);let p=a0;
  for(const h of holes||[]){e(p,h.a0,y0,y1);e(h.a0,h.a1,y0,h.y0);let top=h.y1;if(h.arch){const w=h.a1-h.a0,rise=B.rise(h.arch,w,h.y1-h.y0);const g=archGeo(h.arch,w,rise,c1-c0);if(ax=='x')g.translate((h.a0+h.a1)/2,h.y1-rise,c0);else{g.rotateY(-Math.PI/2);g.translate(c1,h.y1-rise,(h.a0+h.a1)/2)}wuv(g);B.put(m,g,color);B.col(...(ax=='x'?[h.a0,h.a1,h.y1-rise*.35,h.y1,c0,c1]:[c0,c1,h.y1-rise*.35,h.y1,h.a0,h.a1]))}
   e(h.a0,h.a1,top,y1);p=h.a1}e(p,a1,y0,y1)}
 B.wallX=(m,x0,x1,z0,z1,y0,y1,holes,color)=>wall('x',m,x0,x1,z0,z1,y0,y1,holes,color);
 B.wallZ=(m,z0,z1,x0,x1,y0,y1,holes,color)=>wall('z',m,z0,z1,x0,x1,y0,y1,holes,color);
 // evenly spaced arched openings along a wall
 B.holes=(a0,a1,n,w,y0,y1,arch)=>{const hs=[],s=(a1-a0)/n;for(let i=0;i<n;i++){const c=a0+s*(i+.5);hs.push({a0:c-w/2,a1:c+w/2,y0,y1,arch})}return hs};
 // steps climbing in dir: 0 +x, 1 +z, 2 -x, 3 -z, between y0 and y1 across the run
 B.stairs=(m,x0,x1,y0,y1,z0,z1,dir,color,sh=.19)=>{const n=Math.max(1,Math.round((y1-y0)/sh)),h=(y1-y0)/n;for(let i=0;i<n;i++){const t0=i/n,t1=1;let a=[x0,x1,z0,z1];if(dir==0)a=[x0+(x1-x0)*t0,x1,z0,z1];if(dir==2)a=[x0,x1-(x1-x0)*t0,z0,z1];if(dir==1)a=[x0,x1,z0+(z1-z0)*t0,z1];if(dir==3)a=[x0,x1,z0,z1-(z1-z0)*t0];B.box(m,a[0],a[1],y0+i*h,y0+(i+1)*h,a[2],a[3],color)}};
 // carved column: square base, eight-sided shaft, round drum, bracket capital
 B.pillar=(x,z,y0,y1,w=.5,color='#fff',m='carved')=>{const h=y1-y0;B.box(m,x-w*.62,x+w*.62,y0,y0+h*.1,z-w*.62,z+w*.62,color,false);B.box(m,x-w/2,x+w/2,y0+h*.1,y0+h*.34,z-w/2,z+w/2,color,false);B.cyl(m,x,y0+h*.34,y0+h*.62,z,w*.5,w*.47,color,false,8);B.cyl(m,x,y0+h*.62,y0+h*.8,z,w*.47,w*.44,color,false,16);B.cyl(m,x,y0+h*.8,y0+h*.88,z,w*.5,w*.72,color,false,8);B.box(m,x-w*.85,x+w*.85,y0+h*.88,y1,z-w*.85,z+w*.85,color,false);B.col(x-w/2,x+w/2,y0,y1,z-w/2,z+w/2)};
 B.post=(x,z,y0,y1,w=.3,color='#fff',m='stone')=>{B.box(m,x-w*.6,x+w*.6,y0,y0+.18,z-w*.6,z+w*.6,color,false);B.box(m,x-w/2,x+w/2,y0+.18,y1-.2,z-w/2,z+w/2,color,false);B.box(m,x-w*.75,x+w*.75,y1-.2,y1,z-w*.75,z+w*.75,color,false);B.col(x-w/2,x+w/2,y0,y1,z-w/2,z+w/2)};
 // domed kiosk on posts, seen all over Rajput roofs
 B.chhatri=(x,y,z,r=1.2,h=2.2,color='#fff',m='stone',n=4)=>{for(let i=0;i<n;i++){const a=Math.PI/4+i*6.2832/n;B.post(x+Math.cos(a)*r*.82,z+Math.sin(a)*r*.82,y,y+h,r*.17,color,m)}B.box(m,x-r*1.28,x+r*1.28,y+h,y+h+.14,z-r*1.28,z+r*1.28,color,false);B.cyl(m,x,y+h+.14,y+h+.4,z,r*1.02,r,color,false,n==4?4:16);B.ball(m,x,y+h+.4,z,r*.95,color,.82,true);B.cyl('brass',x,y+h+.4+r*.72,y+h+.4+r*1.25,z,.07,.02,'#c9a94e',false,6);B.col(x-r,x+r,y+h,y+h+.5,z-r,z+r);B.col(x-r*.6,x+r*.6,y+h+.5,y+h+.4+r*.7,z-r*.6,z+r*.6)};
 // curved north-Indian temple spire with ribbed disc and pot finial. w = base width, H = height
 B.shikhara=(x,y,z,w,H,color='#fff',mini=true)=>{const N=Math.max(7,Math.round(H/1.1)),th=H/N;const W=t=>w*(1-.74*Math.pow(t,1.75));for(let i=0;i<N;i++){const t0=i/N,a=W(t0),b=W((i+1)/N),y0=y+i*th,y1=y0+th;
   const g=new THREE.CylinderGeometry(b*.5*1.414,a*.5*1.414,th,4,1);g.rotateY(Math.PI/4);g.translate(x,(y0+y1)/2,z);wuv(g);B.put('carved',g,color);
   // offsets on each face, like the projecting bands of the real towers
   for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const pw=a*.52,pd=a*.07;B.box('carved',x+dx*a*.5-(dx?pd:pw/2),x+dx*a*.5+(dx?pd:pw/2),y0,y1-.05,z+dz*a*.5-(dz?pd:pw/2),z+dz*a*.5+(dz?pd:pw/2),color,false)}
   B.box('stone',x-a*.52,x+a*.52,y0,y0+.07,z-a*.52,z+a*.52,color,false);if(i%2==0)B.col(x-a/2,x+a/2,y0,y0+th*2,z-a/2,z+a/2)}
  const top=W(1),ty=y+H;B.cyl('stone',x,ty,ty+top*.18,z,top*.5,top*.5,color,false,12);const am=new THREE.SphereGeometry(top*.8,24,8);am.scale(1,.42,1);const p=am.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.07*Math.cos(a*18);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}am.computeVertexNormals();am.translate(x,ty+top*.5,z);B.put('stone',am,color);
  B.ball('brass',x,ty+top*1.02,z,top*.3,'#d4b25a',1.1);B.cyl('brass',x,ty+top*1.3,ty+top*1.9,z,top*.1,.02,'#d4b25a',false,6);B.col(x-top*.7,x+top*.7,ty,ty+top*.85,z-top*.7,z+top*.7);
  if(mini&&w>3)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=dx&&dz?.36:.42;B.shikhara(x+dx*w*.36,y,z+dz*w*.36,w*.36,H*k,color,false)}
  return ty+top*1.9};
 // saffron temple flag on a pole
 B.flag=(x,y,z,h=3)=>{B.cyl('wood',x,y,y+h,z,.035,.03,'#8a6a40',false,5);B.flags.push([...B.w(x,z),F.oy+y+h-.3])};B.flags=[];
 // battlements along local x
 B.merlons=(x0,x1,y,z0,z1,color,m='stone',mw=.75,mh=.85,gap=.42)=>{const n=Math.max(1,Math.floor((x1-x0)/(mw+gap))),s=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*s+gap/2;B.box(m,a,a+s-gap,y,y+mh*.72,z0,z1,color,false,{flat:1});const g=new THREE.CylinderGeometry(0,(s-gap)*.5*1.414,mh*.36,4,1);g.rotateY(Math.PI/4);g.scale(1,1,(z1-z0)/(s-gap));g.translate(a+(s-gap)/2,y+mh*.72+mh*.18,(z0+z1)/2);B.put(m,g,color,{flat:1})}B.col(x0,x1,y,y+mh*.8,z0,z1)};
 B.merlonsZ=(z0,z1,y,x0,x1,color,m)=>{const o=F;B.frame(...B.w(0,0).slice(0,1),o.oy,B.w(0,0)[1],o.yaw-Math.PI/2,null,()=>B.merlons(z0,z1,y,-x1,-x0,color,m))};
 // projecting balcony with a little curved roof
 B.jharokha=(x,y,z,dir,w=1.8,color='#fff',m='stone')=>{const d=.9,[ux,uz]=[[1,0],[0,1],[-1,0],[0,-1]][dir],px=-uz,pz=ux;const P=(a,b)=>[x+ux*a+px*b,z+uz*a+pz*b];const bx=(m2,a0,a1,y0,y1,b0,b1,solid)=>{const p=P(a0,b0),q=P(a1,b1);B.box(m2,Math.min(p[0],q[0]),Math.max(p[0],q[0]),y0,y1,Math.min(p[1],q[1]),Math.max(p[1],q[1]),color,solid)};
  bx(m,0,d,y-.22,y,-w/2,w/2,true);bx('carved',0,d*.75,y-.6,y-.22,-w*.4,w*.4,false);for(const b of[-w/2+.1,w/2-.1]){const p=P(d-.1,b);B.post(p[0],p[1],y,y+1.55,.14,color,m)}bx(m,d-.08,d,y,y+.5,-w/2,w/2,false);bx(m,-.05,d+.25,y+1.55,y+1.68,-w/2-.2,w/2+.2,true);const c=P(d*.45,0);B.ball(m,c[0],y+1.68,c[1],w*.42,color,.6,true)};
 B.finish=(scene,mats)=>{const meshes=[];for(const[key,l]of bat){const[ch,m]=key.split('|');const g=mergeGeometries(l,false);l.forEach(x=>x.dispose());g.computeBoundingSphere();g.computeBoundingBox();const mesh=new THREE.Mesh(g,mats[m]);mesh.name=key;mesh.castShadow=m!='glow';mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);meshes.push(mesh)}bat.clear();return meshes};
 // ---- collision queries
 const near=(x,z)=>grid.get(Math.floor(x/CELL)*4096+Math.floor(z/CELL))||[];
 B.near=near;
 const loc=(c,x,z)=>{const dx=x-c.x,dz=z-c.z;return[dx*c.c-dz*c.s,dx*c.s+dz*c.c]};
 B.ground=(x,z,y,step)=>{let g=-1e9,hit=null;for(const c of near(x,z)){if(c.y1>y+step||c.y1<=g)continue;const[lx,lz]=loc(c,x,z);if(Math.abs(lx)<=c.hx&&Math.abs(lz)<=c.hz){g=c.y1;hit=c}}return g};
 B.ceil=(x,z,y)=>{let g=1e9;for(const c of near(x,z)){if(c.y0<y||c.y0>=g)continue;const[lx,lz]=loc(c,x,z);if(Math.abs(lx)<=c.hx&&Math.abs(lz)<=c.hz)g=c.y0}return g};
 // push a standing cylinder (radius r, height h) out of the boxes; returns the last wall normal touched
 B.push=(p,r,h,step)=>{let hit=null;for(const c of near(p.x,p.z)){if(p.y+step>=c.y1||p.y+h<=c.y0)continue;const[lx,lz]=loc(c,p.x,p.z),dx=Math.abs(lx)-c.hx,dz=Math.abs(lz)-c.hz;if(dx>=r||dz>=r)continue;
   if(dx>dz){const s=lx<0?-1:1,d=(r-dx)*s;p.x+=d*c.c;p.z-=d*c.s;hit={nx:s*c.c,nz:-s*c.s,c}}else{const s=lz<0?-1:1,d=(r-dz)*s;p.x+=d*c.s;p.z+=d*c.c;hit={nx:s*c.s,nz:s*c.c,c}}}return hit};
 B.solidAt=(x,y,z)=>{for(const c of near(x,z)){if(y<c.y0||y>c.y1)continue;const[lx,lz]=loc(c,x,z);if(Math.abs(lx)<=c.hx&&Math.abs(lz)<=c.hz)return true}return false};
 return B}
