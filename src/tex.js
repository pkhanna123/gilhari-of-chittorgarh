// Procedural textures and materials. Nothing is downloaded: every surface is painted in code.
import * as THREE from 'three';
import p_stone from './photo/stone.jpg';import p_stone_n from './photo/stone_n.jpg';
import p_rubble from './photo/rubble.jpg';import p_rubble_n from './photo/rubble_n.jpg';
import p_plaster from './photo/plaster.jpg';import p_plaster_n from './photo/plaster_n.jpg';
import p_white from './photo/white.jpg';import p_white_n from './photo/white_n.jpg';
import p_pave from './photo/pave.jpg';import p_pave_n from './photo/pave_n.jpg';
import p_bark from './photo/bark.jpg';import p_bark_n from './photo/bark_n.jpg';
import p_grass from './photo/g_grass.jpg';import p_dirt from './photo/g_dirt.jpg';import p_rock from './photo/g_rock.jpg';import p_road from './photo/g_road.jpg';
// Photo textures: Poly Haven, CC0
const LD=new THREE.TextureLoader(),ptx=(u,rep,srgb=true)=>{const x=LD.load(u);if(srgb)x.colorSpace=THREE.SRGBColorSpace;x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rep,rep);x.anisotropy=8;return x};
const photo=(m,d,n,rep,ns=1,tint)=>{m.map=ptx(d,rep);m.normalMap=ptx(n,rep,false);m.normalScale.set(ns,ns);if(tint)m.color.set(tint);return m};
let seed=20261231;
export const R=(a=1,b)=>{seed=(seed*1664525+1013904223)>>>0;const r=seed/4294967296;return b===undefined?r*a:a+r*(b-a)};
export const reseed=s=>{seed=s>>>0};
export const pick=a=>a[R(a.length)|0];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function tx(c,rep=1,srgb=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;return t}
// hash noise
const hsh=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
export function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hsh(xi,yi),hsh(xi+1,yi),u),lerp(hsh(xi,yi+1),hsh(xi+1,yi+1),u),v)}
export function fbm(x,y,o=4){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vnoise(x,y);x*=2.03;y*=2.03;a*=.5}return s}
// tiling fbm for textures
function tnoise(w,h,f,o=4){const a=new Float32Array(w*h);for(let k=0;k<o;k++){const fr=f<<k,amp=.5**(k+1);const g=new Float32Array((fr+1)*(fr+1));for(let i=0;i<fr;i++)for(let j=0;j<fr;j++)g[j*(fr+1)+i]=R();for(let i=0;i<=fr;i++){g[fr*(fr+1)+i]=g[i];g[i*(fr+1)+fr]=g[i*(fr+1)]}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w*fr,Y=y/h*fr,xi=X|0,yi=Y|0,xf=X-xi,yf=Y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);a[y*w+x]+=amp*lerp(lerp(g[yi*(fr+1)+xi],g[yi*(fr+1)+xi+1],u),lerp(g[(yi+1)*(fr+1)+xi],g[(yi+1)*(fr+1)+xi+1],u),v)}}return a}
// height canvas (grey = height) -> normal map canvas
function normalFrom(c,k){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;return cv(w,h,g=>{const o=g.createImageData(w,h);const H=(x,y)=>d[(((y+h)%h)*w+(x+w)%w)*4]/255;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(H(x-1,y)-H(x+1,y))*k,ny=(H(x,y+1)-H(x,y-1))*k,l=Math.hypot(nx,ny,1),i=(y*w+x)*4;o.data[i]=(nx/l*.5+.5)*255;o.data[i+1]=(ny/l*.5+.5)*255;o.data[i+2]=(1/l*.5+.5)*255;o.data[i+3]=255}g.putImageData(o,0,0)})}
// albedo from height: stone colour, darker in the cuts, mottled
function albedoFrom(hc,cols,cav=.55,grain=.16){const w=hc.width,h=hc.height,d=hc.getContext('2d').getImageData(0,0,w,h).data,n1=tnoise(w,h,4,5),n2=tnoise(w,h,32,3);const C=cols.map(c=>new THREE.Color(c));
 return cv(w,h,g=>{const o=g.createImageData(w,h);for(let i=0;i<w*h;i++){const H=d[i*4]/255,t=clamp((n1[i]-.3)*2.2,0,1),a=C[0],b=C[1],sh=(1-cav)+cav*smooth(.05,.6,H),gr=1+(n2[i]-.5)*grain*2+(R()-.5)*.05;let r=lerp(a.r,b.r,t),gg=lerp(a.g,b.g,t),bb=lerp(a.b,b.b,t);
  // linear -> srgb-ish write
  const f=v=>Math.pow(clamp(v*sh*gr,0,1),1/2.2)*255;o.data[i*4]=f(r);o.data[i*4+1]=f(gg);o.data[i*4+2]=f(bb);o.data[i*4+3]=255}g.putImageData(o,0,0)})}
const grey=v=>{v=clamp(v,0,1)*255|0;return`rgb(${v},${v},${v})`};
function blur(c,px){return cv(c.width,c.height,g=>{g.filter=`blur(${px}px)`;for(const dx of[-1,0,1])for(const dy of[-1,0,1])g.drawImage(c,dx*c.width,dy*c.height)})}
// --- height painters
const H={
 ashlar:(g,w,h)=>{g.fillStyle=grey(.1);g.fillRect(0,0,w,h);const rows=8,rh=h/rows;for(let r=0;r<rows;r++){let x=-R(40,90);while(x<w){const bw=R(70,150);g.fillStyle=grey(R(.55,.9));const X=x+2.5,Y=r*rh+2.5;g.fillRect(X,Y,bw-5,rh-5);if(X+bw>w)g.fillRect(X-w,Y,bw-5,rh-5);x+=bw}}},
 rubble:(g,w,h)=>{g.fillStyle=grey(.06);g.fillRect(0,0,w,h);let y=0;while(y<h-20){let rh=R(30,56);if(h-y-rh<30)rh=h-y;let x=-R(70);while(x<w){const bw=R(34,104),X=x+1.5+R(-1,1),Y=y+1.5+R(0,2),W=bw-3,Hh=rh-3-R(0,3),rr=R(4,11);g.fillStyle=grey(R(.5,.96));for(const dx of[0,-w]){g.beginPath();g.roundRect(X+dx,Y,W,Hh,rr);g.fill()}x+=bw}y+=rh}for(let i=0;i<900;i++){g.fillStyle=grey(R(.2,.5));g.globalAlpha=.25;g.beginPath();g.arc(R(w),R(h),R(1,3.5),0,7);g.fill()}g.globalAlpha=1},
 pave:(g,w,h)=>{g.fillStyle=grey(.12);g.fillRect(0,0,w,h);const n=4,s=w/n;for(let r=0;r<n;r++)for(let c=0;c<n;c++){g.fillStyle=grey(R(.6,.9));const o=r%2?s/2:0;g.fillRect(c*s+o+3,r*s+3,s-6,s-6);g.fillRect(c*s+o+3-w,r*s+3,s-6,s-6)}},
 plaster:(g,w,h)=>{g.fillStyle=grey(.7);g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle=grey(R(.45,.62));g.globalAlpha=.5;g.beginPath();g.ellipse(R(w),R(h),R(8,40),R(5,22),R(3),0,7);g.fill()}g.globalAlpha=1;g.strokeStyle=grey(.2);g.lineWidth=1.2;for(let i=0;i<9;i++){let x=R(w),y=R(h);g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=R(-22,22);y+=R(6,26);g.lineTo(x,y)}g.stroke()}},
 // rows of carving, the way the towers and temple walls are banded
 carved:(g,w,h)=>{g.fillStyle=grey(.42);g.fillRect(0,0,w,h);let y=0;const band=(bh,f)=>{g.save();g.translate(0,y);g.beginPath();g.rect(0,0,w,bh);g.clip();f(bh);g.restore();g.fillStyle=grey(.12);g.fillRect(0,y+bh-3,w,3);g.fillStyle=grey(.85);g.fillRect(0,y,w,4);y+=bh};
  const niche=bh=>{const n=8,s=w/n;for(let i=0;i<n;i++){const x=i*s;g.fillStyle=grey(.82);g.fillRect(x,6,7,bh-10);g.fillRect(x+s-7,6,7,bh-10);g.fillStyle=grey(.16);g.beginPath();g.moveTo(x+11,bh-6);g.lineTo(x+11,bh*.34);g.quadraticCurveTo(x+s/2,2,x+s-11,bh*.34);g.lineTo(x+s-11,bh-6);g.fill();
    // a standing figure in each niche
    g.fillStyle=grey(.72);const cx=x+s/2+R(-2,2),lean=R(-4,4);g.beginPath();g.arc(cx+lean,bh*.36,bh*.085,0,7);g.fill();g.beginPath();g.ellipse(cx,bh*.58,bh*.1,bh*.17,0,0,7);g.fill();g.fillRect(cx-bh*.09,bh*.68,bh*.07,bh*.25);g.fillRect(cx+bh*.02,bh*.68,bh*.07,bh*.25);g.lineWidth=bh*.05;g.strokeStyle=grey(.66);g.beginPath();g.moveTo(cx-bh*.08,bh*.5);g.lineTo(cx-bh*.2,bh*.5+R(-12,12));g.moveTo(cx+bh*.08,bh*.5);g.lineTo(cx+bh*.2,bh*.5+R(-12,12));g.stroke()}};
  const petals=bh=>{const n=20,s=w/n;for(let i=0;i<n;i++){g.fillStyle=grey(.8);g.beginPath();g.moveTo(i*s+1,bh);g.quadraticCurveTo(i*s+s/2,-bh*.5,i*s+s-1,bh);g.fill();g.fillStyle=grey(.3);g.beginPath();g.moveTo(i*s+s*.3,bh);g.quadraticCurveTo(i*s+s/2,bh*.1,i*s+s*.7,bh);g.fill()}};
  const diamonds=bh=>{const n=16,s=w/n;for(let i=0;i<n;i++){const cx=i*s+s/2,cy=bh/2;g.fillStyle=grey(.85);g.beginPath();g.moveTo(cx,3);g.lineTo(cx+s*.42,cy);g.lineTo(cx,bh-3);g.lineTo(cx-s*.42,cy);g.fill();g.fillStyle=grey(.25);g.beginPath();g.arc(cx,cy,bh*.14,0,7);g.fill()}};
  const scroll=bh=>{g.strokeStyle=grey(.86);g.lineWidth=bh*.2;g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,bh/2+Math.sin(x/w*Math.PI*20)*bh*.26);g.stroke();for(let i=0;i<20;i++){g.fillStyle=grey(.8);g.beginPath();g.arc((i+.5)*w/20,bh/2+(i%2?-1:1)*bh*.05,bh*.16,0,7);g.fill()}};
  const teeth=bh=>{const n=32,s=w/n;for(let i=0;i<n;i++){g.fillStyle=grey(i%2?.82:.2);g.fillRect(i*s,2,s,bh-4)}};
  band(30,petals);band(132,niche);band(22,teeth);band(42,diamonds);band(30,scroll);band(132,niche);band(22,teeth);band(40,petals);band(h-y,diamonds)},
 bark:(g,w,h)=>{g.fillStyle=grey(.35);g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=R(w),y=R(h),l=R(30,110);g.strokeStyle=grey(R(.1,.9));g.lineWidth=R(2,7);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+R(-8,8),y+l*.3,x+R(-8,8),y+l*.6,x+R(-6,6),y+l);g.stroke()}},
 wood:(g,w,h)=>{g.fillStyle=grey(.5);g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=grey(.1);g.fillRect(i*w/8,0,3,h)}for(let i=0;i<200;i++){g.fillStyle=grey(R(.3,.7));g.fillRect(R(w),R(h),2,R(20,90))}for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=grey(1);g.beginPath();g.arc(c*w/8+w/16,r*h/8+h/16,7,0,7);g.fill()}for(const y of[h*.25,h*.75]){g.fillStyle=grey(.85);g.fillRect(0,y-9,w,18)}},
};
function mk(name,size,cols,o={}){const hc0=cv(size,size,H[name]);const hc=o.blur?blur(hc0,o.blur):hc0;const rep=o.rep||.5;const m=new THREE.MeshStandardMaterial({map:tx(albedoFrom(hc,cols,o.cav??.55,o.grain??.16),rep),normalMap:tx(normalFrom(hc,o.nk||3),rep,false),vertexColors:true,roughness:o.rough??.93,metalness:o.metal||0});m.normalScale.set(o.ns||1,o.ns||1);return m}
// low-frequency weathering so walls never look tiled: dark rain streaks, pale patches
export const weatherTex=tx(cv(256,256,(g,w,h)=>{const a=tnoise(w,h,4,5),b=tnoise(w,h,16,3);const o=g.createImageData(w,h);for(let i=0;i<w*h;i++){o.data[i*4]=a[i]*255;o.data[i*4+1]=b[i]*255;o.data[i*4+2]=R()*255;o.data[i*4+3]=255}g.putImageData(o,0,0)}),1,false);
export function weather(m,amt=1){m.onBeforeCompile=s=>{s.uniforms.uW={value:weatherTex};s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='varying vec3 vWp;uniform sampler2D uW;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float hz=vWp.x*.7+vWp.z*.7;float n=texture2D(uW,vec2(hz*.021,vWp.y*.035)+.3).r;float st=texture2D(uW,vec2(hz*.11,vWp.y*.012)).g;float pt=texture2D(uW,vWp.xz*.013).r;
  float dark=smoothstep(.42,.72,n*.6+st*.5)*${(.5*amt).toFixed(2)};diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.40,.37),dark);diffuseColor.rgb*=.86+.3*pt;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.93,.72),smoothstep(.6,.8,st*n*2.)*${(.5*amt).toFixed(2)});}`)};m.customProgramCacheKey=()=>'w'+amt;return m}
export function materials(){
 const M={
  stone:weather(mk('ashlar',512,['#8f8068','#b9aa8c'],{rep:.33,nk:2.2,blur:.7})),
  rubble:weather(mk('rubble',512,['#6f675a','#a3967d'],{rep:.25,nk:3,blur:1.2,cav:.7}),1.2),
  carved:weather(mk('carved',512,['#94846a','#c2b192'],{rep:.5,nk:3.4,blur:1,cav:.62}),.9),
  plaster:weather(mk('plaster',512,['#a79c88','#d2c8b2'],{rep:.2,nk:1.2,blur:1.5,cav:.3}),1.5),
  white:weather(mk('plaster',512,['#d9d4c6','#f3efe4'],{rep:.2,nk:.8,blur:2,cav:.18,grain:.06}),.7),
  pave:weather(mk('pave',512,['#8d8576','#b3a892'],{rep:.4,nk:2,blur:1,rough:.85}),.6),
  bark:mk('bark',256,['#4a3f33','#75685a'],{rep:1,nk:3,blur:1}),
  wood:mk('wood',256,['#3a2416','#6a4526'],{rep:.5,nk:2,blur:.8,rough:.7}),
  plain:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),
  brass:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.9}),
  iron:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.75}),
  glow:new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xff9a3c,emissiveIntensity:2.2,roughness:.6}),
  cloth:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}),
  dark:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.1}),
 };
 photo(M.stone,p_stone,p_stone_n,.42,1.1);photo(M.rubble,p_rubble,p_rubble_n,.36,1.2);photo(M.plaster,p_plaster,p_plaster_n,.4,.9);photo(M.white,p_white,p_white_n,.3,.5,'#f0dfbd');photo(M.pave,p_pave,p_pave_n,.45,1);photo(M.bark,p_bark,p_bark_n,1,1.2);
 return M}
export function groundTextures(){return{grass:ptx(p_grass,1),dirt:ptx(p_dirt,1),rock:ptx(p_rock,1),road:ptx(p_road,1)};
 const mkg=(cols,f,dots)=>tx(cv(512,512,(g,w,h)=>{const n=tnoise(w,h,8,5),n2=tnoise(w,h,64,2);const A=new THREE.Color(cols[0]),B=new THREE.Color(cols[1]);const o=g.createImageData(w,h);for(let i=0;i<w*h;i++){const t=clamp((n[i]-.3)*2.5,0,1),k=.8+n2[i]*.4;const c=A.clone().lerp(B,t);o.data[i*4]=Math.pow(clamp(c.r*k,0,1),1/2.2)*255;o.data[i*4+1]=Math.pow(clamp(c.g*k,0,1),1/2.2)*255;o.data[i*4+2]=Math.pow(clamp(c.b*k,0,1),1/2.2)*255;o.data[i*4+3]=255}g.putImageData(o,0,0);dots&&dots(g,w,h)}),1);
 const speck=(cols,n,s0,s1,al)=>(g,w,h)=>{for(let i=0;i<n;i++){g.globalAlpha=R(al*.4,al);g.fillStyle=pick(cols);const s=R(s0,s1);g.beginPath();g.ellipse(R(w),R(h),s,s*R(.5,1),R(3),0,7);g.fill()}g.globalAlpha=1};
 return{grass:mkg(['#4d5527','#7d7a3a'],0,(g,w,h)=>{for(let i=0;i<5000;i++){g.strokeStyle=pick(['#8f9440','#59662a','#b0a455','#40501f']);g.globalAlpha=.5;g.lineWidth=1.3;const x=R(w),y=R(h);g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-5,5),y-R(4,11));g.stroke()}g.globalAlpha=1}),
  dirt:mkg(['#7b6648','#a48d68'],0,speck(['#5c4c36','#c2ad88','#8a7a66','#6d6458'],2600,1,4,.7)),
  rock:mkg(['#5d574c','#928874'],0,speck(['#3d3932','#a99f8a','#6a6250'],900,3,16,.45)),
  road:mkg(['#3f3e3d','#565452'],0,speck(['#2b2a29','#777','#666055'],4000,1,2.5,.6))}}
export function leafTex(cols){return tx(cv(256,256,(g,w,h)=>{for(let i=0;i<170;i++){const a=R(6.28),r=Math.sqrt(R())*108;g.save();g.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);g.rotate(R(6.28));g.fillStyle=pick(cols);g.beginPath();g.ellipse(0,0,R(4,8),R(10,18),0,0,7);g.fill();g.strokeStyle='rgba(20,30,5,.3)';g.beginPath();g.moveTo(0,-12);g.lineTo(0,12);g.stroke();g.restore()}}))}
export const FONT='"Baloo 2","Nirmala UI","Segoe UI",sans-serif';
