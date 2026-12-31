// The hill: a flat-topped plateau inside the real wall line, steep sides, the plain below,
// tanks cut into the top, level pads under the monuments and the gate road benched into the slope.
import * as THREE from 'three';
import {R,clamp,lerp,smooth,fbm,cv,tx,groundTextures,weatherTex} from './tex.js';
export const G=5,X0=-600,X1=640,Z0=-1280,Z1=1860,PLAIN=-74;
const segD=(px,pz,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/l,0,1);return[Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t),t]};
export const inPoly=(x,z,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const polyDist=(x,z,poly)=>{let d=1e9;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const t=segD(x,z,poly[j],poly[i])[0];if(t<d)d=t}return inPoly(x,z,poly)?-d:d};
export function makeTerrain(map,pads){
 const nx=(X1-X0)/G+1,nz=(Z1-Z0)/G+1,h=new Float32Array(nx*nz),sd=new Float32Array(nx*nz);
 const wall=map.wall;
 // 1. rough inside/outside by painting the wall polygon, then exact distance only near the edge
 const mc=cv(nx,nz,g=>{g.fillStyle='#000';g.fillRect(0,0,nx,nz);g.fillStyle='#fff';g.beginPath();wall.forEach((p,i)=>g[i?'lineTo':'moveTo']((p[0]-X0)/G+.5,(p[1]-Z0)/G+.5));g.fill()}).getContext('2d').getImageData(0,0,nx,nz).data;
 const BIG=1e4;for(let i=0;i<nx*nz;i++)sd[i]=BIG;
 // cells near the wall line get exact distances
 const mark=new Uint8Array(nx*nz);for(let k=0,j=wall.length-1;k<wall.length;j=k++){const a=wall[j],b=wall[k],x0=Math.min(a[0],b[0])-45,x1=Math.max(a[0],b[0])+45,z0=Math.min(a[1],b[1])-45,z1=Math.max(a[1],b[1])+45;
  for(let iz=Math.max(0,Math.floor((z0-Z0)/G));iz<=Math.min(nz-1,Math.ceil((z1-Z0)/G));iz++)for(let ix=Math.max(0,Math.floor((x0-X0)/G));ix<=Math.min(nx-1,Math.ceil((x1-X0)/G));ix++){const i=iz*nx+ix,d=segD(X0+ix*G,Z0+iz*G,a,b)[0];if(d<sd[i])sd[i]=d;mark[i]=1}}
 // the rest: two-pass spread from the marked band
 const rel=(i,j,w)=>{if(sd[j]+w<sd[i])sd[i]=sd[j]+w};
 for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){const i=iz*nx+ix;if(ix)rel(i,i-1,G);if(iz)rel(i,i-nx,G);if(ix&&iz)rel(i,i-nx-1,G*1.414);if(ix<nx-1&&iz)rel(i,i-nx+1,G*1.414)}
 for(let iz=nz-1;iz>=0;iz--)for(let ix=nx-1;ix>=0;ix--){const i=iz*nx+ix;if(ix<nx-1)rel(i,i+1,G);if(iz<nz-1)rel(i,i+nx,G);if(ix<nx-1&&iz<nz-1)rel(i,i+nx+1,G*1.414);if(ix&&iz<nz-1)rel(i,i+nx-1,G*1.414)}
 for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){const i=iz*nx+ix;const inside=mark[i]?inPoly(X0+ix*G,Z0+iz*G,wall):mc[i*4]>127;if(inside)sd[i]=-sd[i]}
 const top=(x,z)=>(fbm(x/170+3,z/170+7,3)-.5)*5.5+(fbm(x/23,z/23,2)-.5)*.5;
 const base=(x,z,d)=>{if(d<=0)return top(x,z)*smooth(0,25,-d+4);const t=top(x,z)*smooth(25,0,d)*.16;const drop=9*smooth(-1,6,d)+(-PLAIN-9)*Math.pow(smooth(4,185,d),.85);return t-drop+(fbm(x/40,z/40,3)-.5)*9*smooth(8,60,d)*smooth(240,150,d)};
 for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){const i=iz*nx+ix;h[i]=base(X0+ix*G,Z0+iz*G,sd[i])}
 const idx=(x,z)=>[clamp((x-X0)/G,0,nx-1.001),clamp((z-Z0)/G,0,nz-1.001)];
 const getH=(x,z)=>{const[fx,fz]=idx(x,z),ix=fx|0,iz=fz|0,u=fx-ix,v=fz-iz,i=iz*nx+ix;return lerp(lerp(h[i],h[i+1],u),lerp(h[i+nx],h[i+nx+1],u),v)};
 const getD=(x,z)=>{const[fx,fz]=idx(x,z),ix=fx|0,iz=fz|0,u=fx-ix,v=fz-iz,i=iz*nx+ix;return lerp(lerp(sd[i],sd[i+1],u),lerp(sd[i+nx],sd[i+nx+1],u),v)};
 const each=(x0,x1,z0,z1,f)=>{for(let iz=Math.max(0,Math.floor((z0-Z0)/G));iz<=Math.min(nz-1,Math.ceil((z1-Z0)/G));iz++)for(let ix=Math.max(0,Math.floor((x0-X0)/G));ix<=Math.min(nx-1,Math.ceil((x1-X0)/G));ix++)f(iz*nx+ix,X0+ix*G,Z0+iz*G)};
 const bb=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}return[a,b,c,d]};
 // 2. tanks and ponds
 const waters=[];for(const w of map.water){const[a,b,c,d]=bb(w.p);let rim=1e9;for(const q of w.p)rim=Math.min(rim,getH(q[0],q[1]));const big=(b-a)*(d-c)>2500,kund=/Kund|Baori|Bawri/i.test(w.n),y=rim-(kund?1.6:.55),depth=kund?4:2.2;
  each(a-12,b+12,c-12,d+12,(i,x,z)=>{const t=polyDist(x,z,w.p);if(t<0)h[i]=Math.min(h[i],y-depth*smooth(0,kund?1.5:9,-t)-.25);else if(t<9)h[i]=lerp(Math.min(h[i],rim+.15),h[i],smooth(2,9,t))});waters.push({n:w.n,p:w.p,y,rim,kund,big,bb:[a,b,c,d]})}
 // 3. the gate road
 const ramp=map.ramp,rl=[0];for(let i=1;i<ramp.length;i++)rl.push(rl[i-1]+Math.hypot(ramp[i][0]-ramp[i-1][0],ramp[i][1]-ramp[i-1][1]));const RL=rl.at(-1);
 const yBot=getH(ramp[0][0],ramp[0][1])-2,yTop=getH(ramp.at(-1)[0],ramp.at(-1)[1]);const rampY=s=>lerp(yBot,yTop,Math.pow(clamp(s/RL,0,1),.92));
 const rampAt=(x,z)=>{let bd=1e9,bs=0;for(let i=1;i<ramp.length;i++){const[d,t]=segD(x,z,ramp[i-1],ramp[i]);if(d<bd){bd=d;bs=rl[i-1]+(rl[i]-rl[i-1])*t}}return[bd,bs]};
 {const[a,b,c,d]=bb(ramp);each(a-20,b+20,c-20,d+20,(i,x,z)=>{if(sd[i]<-3)return;const[dd,s]=rampAt(x,z);if(dd<18){const ry=rampY(s);h[i]=lerp(ry,h[i],smooth(5,h[i]>ry?12:17,dd))}})}
 // 4. level pads under the monuments
 for(const p of pads){const c=Math.cos(p.yaw||0),s=Math.sin(p.yaw||0),m=p.m??7,r=Math.hypot(p.hx,p.hz)+m+G;if(p.water){const w=waters.find(w=>inPoly(p.x,p.z,w.p));p.y=w?w.y:getH(p.x,p.z);continue}p.y=p.fixY??getH(p.x,p.z)+(p.lift||0);
  each(p.x-r,p.x+r,p.z-r,p.z+r,(i,x,z)=>{const dx=x-p.x,dz=z-p.z,lx=Math.abs(dx*c-dz*s)-p.hx,lz=Math.abs(dx*s+dz*c)-p.hz,o=Math.max(lx,lz,0)===0?0:Math.hypot(Math.max(lx,0),Math.max(lz,0));if(o<m)h[i]=lerp(p.y-.12,h[i],smooth(.5,m,o))})}
 // ---- mesh
 const geo=new THREE.PlaneGeometry(X1-X0,Z1-Z0,nx-1,nz-1);geo.rotateX(-Math.PI/2);geo.translate((X0+X1)/2,0,(Z0+Z1)/2);const pos=geo.attributes.position;for(let i=0;i<nx*nz;i++)pos.setY(i,h[i]);geo.computeVertexNormals();
 // ---- what covers the ground: r = road, g = bare/paved, b = no grass
 const MS=1,mw=(X1-X0)/MS,mh=(Z1-Z0)/MS;const mask=cv(mw,mh,g=>{g.fillStyle='#000';g.fillRect(0,0,mw,mh);g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';const T=p=>[(p[0]-X0)/MS,(p[1]-Z0)/MS];
  const line=(p,w,c)=>{g.strokeStyle=c;g.lineWidth=w/MS;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...T(q)));g.stroke()};const fill=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...T(q)));g.fill()};
  for(const r of map.roads){if(r.k=='r')line(r.p,r.h=='tertiary'?5:3.6,'#ff00ff');else line(r.p,r.k=='s'?2.2:1.7,'#00c0a0')}
  line(ramp,6.5,'#40ffff');for(const w of waters){fill(w.p,'#0000ff');line([...w.p,w.p[0]],w.kund?3:5,'#0060ff')}
  for(const p of pads){g.save();g.translate(...T([p.x,p.z]));g.rotate(-(p.yaw||0));g.fillStyle=p.grass?'#000000':'#00a0ff';const e=p.pave??1.5;g.fillRect(-(p.hx+e)/MS,-(p.hz+e)/MS,(p.hx+e)*2/MS,(p.hz+e)*2/MS);g.restore()}
  line([...wall,wall[0]],5,'#005060')});
 const maskC=cv(mw,mh,g=>{g.filter='blur(1.1px)';g.drawImage(mask,0,0)});const maskT=new THREE.CanvasTexture(maskC);maskT.anisotropy=4;maskT.flipY=false;maskT.wrapS=maskT.wrapT=THREE.ClampToEdgeWrapping;
 const md=maskC.getContext('2d').getImageData(0,0,mw,mh).data;const maskAt=(x,z)=>{const i=(clamp((z-Z0)/MS|0,0,mh-1)*mw+clamp((x-X0)/MS|0,0,mw-1))*4;return[md[i],md[i+1],md[i+2]]};
 // heights as a texture, for the grass blades
 const hd=new Float32Array(nx*nz*4);for(let i=0;i<nx*nz;i++){hd[i*4]=h[i]}const hT=new THREE.DataTexture(hd,nx,nz,THREE.RGBAFormat,THREE.FloatType);hT.magFilter=hT.minFilter=THREE.NearestFilter;hT.needsUpdate=true;
 const gt=groundTextures();const mat=new THREE.MeshStandardMaterial({roughness:.97,metalness:0});
 const U={tG:{value:gt.grass},tD:{value:gt.dirt},tR:{value:gt.rock},tA:{value:gt.road},tM:{value:maskT},uW:{value:weatherTex},uO:{value:new THREE.Vector4(X0,Z0,X1-X0,Z1-Z0)},uWet:{value:0}};
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vWp;varying float vNy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=transformed;vNy=normal.y;');
  s.fragmentShader='varying vec3 vWp;varying float vNy;uniform sampler2D tG,tD,tR,tA,tM,uW;uniform vec4 uO;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  {vec2 p=vWp.xz;vec4 mk=texture2D(tM,(p-uO.xy)/uO.zw);float n1=texture2D(uW,p*.0037).r,n2=texture2D(uW,p*.019+.5).r,n3=texture2D(uW,p*.11).g;
   vec3 g=mix(texture2D(tG,p*.31).rgb,texture2D(tG,p*.047).rgb,.5);g*=mix(vec3(.78,.86,.62),vec3(1.22,1.12,.9),n1);
   vec3 d=mix(texture2D(tD,p*.27).rgb,texture2D(tD,p*.05).rgb,.4);vec3 r=mix(texture2D(tR,p*.15).rgb,texture2D(tR,p*.031).rgb,.5);vec3 a=texture2D(tA,p*.4).rgb;g*=1.55;d=mix(vec3(dot(d,vec3(.333))),d,.5)*vec3(1.02,.98,.9);a=mix(vec3(dot(a,vec3(.333))),a,.3)*vec3(.92,.9,.86);r=mix(vec3(dot(r,vec3(.333))),r,.6)*vec3(1.,.97,.9);
   float bare=smoothstep(.5,.66,n2*.7+n3*.45);vec3 c=mix(g,d,bare*.85);
   float farm=smoothstep(-58.,-70.,vWp.y);vec2 fc=floor(p/46.+texture2D(uW,p*.004).g*1.6);float fr=fract(sin(dot(fc,vec2(12.9,78.2)))*43758.5);vec3 field=mix(vec3(.19,.26,.08),vec3(.42,.36,.17),fr)*(.8+.4*n3);c=mix(c,field,farm);
   float slope=1.-vNy;c=mix(c,r*(.8+.5*n2),smoothstep(.16,.42,slope+n3*.08));
   c=mix(c,d*vec3(1.06,1.02,.96),mk.g*.92);c=mix(c,mix(a,r,.25)*(.85+.3*n3),mk.r);
   diffuseColor.rgb=c;}`)};
 const mesh=new THREE.Mesh(geo,mat);mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;
 return{mesh,getH,getD,waters,ramp,rl,RL,rampY,rampAt,maskT,maskAt,hT,nx,nz,pads}}
