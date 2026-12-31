// Living things: trees, grass, the squirrel, langurs, peacocks, birds and the people of the fort's past.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {R,pick,clamp,lerp,damp,cv,tx,leafTex,angd} from './tex.js';
import {X0,X1,Z0,Z1,G} from './terrain.js';
const col=(g,c,k=1)=>{if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,a=new Float32Array(n*3),C=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=C.r*k;a[i*3+1]=C.g*k;a[i*3+2]=C.b*k}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const sph=(r,sx,sy,sz,x,y,z,c,seg=10)=>{const g=new THREE.SphereGeometry(r,seg,Math.max(6,seg-2));g.scale(sx,sy,sz);g.translate(x,y,z);return col(g,c)};
const cyl=(r0,r1,h,x,y,z,c,seg=8,rx=0,rz=0)=>{const g=new THREE.CylinderGeometry(r1,r0,h,seg);g.translate(0,h/2,0);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return col(g,c)};
const merge=(l,m)=>{const g=mergeGeometries(l.map(x=>{for(const k in x.attributes)if(!['position','normal','uv','color'].includes(k))x.deleteAttribute(k);return x}),false);const mesh=new THREE.Mesh(g,m);mesh.castShadow=true;return mesh};
const VM=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,...o});
// ---------------- trees
export function makeTrees(scene,T,B,Q,sites){
 const wind={value:0};const sway=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 ip=instanceMatrix*vec4(position,1.);float k=clamp(position.y*.12,0.,1.);transformed.x+=sin(uT*1.3+ip.x*.4+ip.z*.3)*.09*k+sin(uT*3.1+ip.y*2.)*.02*k;transformed.z+=cos(uT*1.1+ip.z*.4)*.07*k;}')};return m};
 const kinds=[{cols:['#2f4a1c','#3d5a22','#4a6a2a','#27401a'],h:[6,10],r:[2.6,4.2],tr:.24,n:.55},{cols:['#5a6a2e','#6d7a3a','#48582a','#7d8440'],h:[3.5,6],r:[1.8,2.8],tr:.15,n:.33},{cols:['#3a5a2a','#55702f','#6a7f35'],h:[1.2,2.2],r:[.9,1.5],tr:.06,n:.12}];
 const total=Q.trees,dm=new THREE.Object3D(),spots=[];
 const bark=B.mats.bark;
 kinds.forEach((k,ki)=>{const n=Math.round(total*k.n/(.55+.33+.12));
  // canopy: leaf cards with round normals, so the crown shades like one soft mass
  const cards=[],N=ki==2?9:16;for(let i=0;i<N;i++){const g=new THREE.PlaneGeometry(1.5,1.5),a=R(6.283),e=R(-.5,1.1),rr=R(.25,.72);g.rotateX(R(-1,1));g.rotateY(R(6.283));g.translate(Math.cos(a)*Math.cos(e)*rr,Math.sin(e)*rr*.75+.1,Math.sin(a)*Math.cos(e)*rr);const p=g.attributes.position,nn=g.attributes.normal;for(let v=0;v<p.count;v++){const x=p.getX(v),y=p.getY(v)+.25,z=p.getZ(v),l=Math.hypot(x,y,z)||1;nn.setXYZ(v,x/l,y/l,z/l)}cards.push(g)}
  const cg=mergeGeometries(cards),lm=sway(new THREE.MeshStandardMaterial({map:leafTex(k.cols),alphaTest:.42,side:THREE.DoubleSide,roughness:.9}));
  const tg=new THREE.CylinderGeometry(.55,1,1,7);tg.translate(0,.5,0);const tm=new THREE.InstancedMesh(tg,bark,n),cm=new THREE.InstancedMesh(cg,lm,n);tm.castShadow=cm.castShadow=true;cm.receiveShadow=true;const c=new THREE.Color();let q=0;
  for(let tries=0;tries<n*40&&q<n;tries++){const x=R(-230,260),z=R(-1010,1590);if(T.getD(x,z)>-7)continue;const mk=T.maskAt(x,z);if(mk[2]>30||mk[0]>30)continue;if(sites.some(s=>Math.abs(x-s.x)<s.hx+3&&Math.abs(z-s.z)<s.hz+3))continue;if(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<(ki==2?1.5:4)))continue;
   const y=T.getH(x,z),h=R(...k.h),r=R(...k.r),tr=k.tr*R(.8,1.4),th=h*(ki==2?.3:.55);dm.position.set(x,y-.2,z);dm.rotation.set(R(-.06,.06),R(6.283),R(-.06,.06));dm.scale.set(tr,th+.2,tr);dm.updateMatrix();tm.setMatrixAt(q,dm.matrix);
   dm.position.set(x,y+th+r*.25,z);dm.rotation.set(0,R(6.283),0);dm.scale.set(r*1.45,r*1.15,r*1.45);dm.updateMatrix();cm.setMatrixAt(q,dm.matrix);cm.setColorAt(q,c.setScalar(R(.75,1.1)));
   if(ki<2){B.frame(x,0,z,0,null,()=>{B.col(-tr*.7,tr*.7,y-.2,y+th,-tr*.7,tr*.7);B.col(-.6,.6,y+th+r*.2,y+th+r*.2+.12,-.6,.6)})}spots.push([x,z,y+th+r*.2+.12,ki]);q++}
  tm.count=cm.count=q;tm.instanceMatrix.needsUpdate=cm.instanceMatrix.needsUpdate=true;tm.frustumCulled=cm.frustumCulled=false;scene.add(tm,cm)});
 return{wind,spots}}
// ---------------- grass: blades that wrap around the camera, read the ground height and stay off roads and stone
export function makeGrass(scene,T,Q){const N=Q.grass;if(!N)return{update(){}};const TILE=Q.grassTile,pos=[],off=[],rnd=[],idx=[];
 for(let i=0;i<N;i++){const ox=R(TILE),oz=R(TILE),a=R(6.283),w=R(.003,.0075),b=i*5;const cx=Math.cos(a)*w,cz=Math.sin(a)*w;
  pos.push(-cx,0,-cz, cx,0,cz, -cx*.75,.5,-cz*.75, cx*.75,.5,cz*.75, 0,1,0);for(let k=0;k<5;k++){off.push(ox,oz);rnd.push(R(),R(),R())}idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aOff',new THREE.Float32BufferAttribute(off,2));g.setAttribute('aRnd',new THREE.Float32BufferAttribute(rnd,3));g.setIndex(idx);
 const U={uT:{value:0},uCam:{value:new THREE.Vector3()},tH:{value:T.hT},tM:{value:T.maskT},uO:{value:new THREE.Vector4(X0,Z0,X1-X0,Z1-Z0)},uN:{value:new THREE.Vector2(T.nx,T.nz)},uTile:{value:TILE},uPush:{value:new THREE.Vector3()}};
 const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=`attribute vec2 aOff;attribute vec3 aRnd;uniform float uT,uTile;uniform vec3 uCam,uPush;uniform sampler2D tH,tM;uniform vec4 uO;uniform vec2 uN;varying vec3 vGc;
  float hAt(vec2 p){vec2 f=(p-uO.xy)/${G.toFixed(1)};vec2 i=floor(f),u=f-i;vec2 d=1./uN;vec2 b=(i+.5)*d;float a=texture2D(tH,b).r,c=texture2D(tH,b+vec2(d.x,0.)).r,e=texture2D(tH,b+vec2(0.,d.y)).r,g=texture2D(tH,b+d).r;return mix(mix(a,c,u.x),mix(e,g,u.x),u.y);}\n`+s.vertexShader
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
  .replace('#include <begin_vertex>',`vec2 base=aOff+floor((uCam.xz-aOff)/uTile+.5)*uTile;float dist=length(base-uCam.xz);vec4 mk=texture2D(tM,(base-uO.xy)/uO.zw);
   float keep=(1.-smoothstep(.12,.35,max(mk.b,mk.r)))*(1.-smoothstep(uTile*.36,uTile*.5,dist))*step(aRnd.z*.55,1.-mk.g);float n=texture2D(tM,base*.0031).a;
   keep*=smoothstep(.3,1.,dist);float kk=step(.45,keep);float hgt=mix(.05,.2,aRnd.x*aRnd.x)*keep*kk*(.7+.6*fract(aRnd.y*7.3));float y=position.y*hgt;float bend=position.y*position.y;
   vec2 w=vec2(sin(uT*1.7+base.x*.6+aRnd.y*6.),cos(uT*1.3+base.y*.5+aRnd.x*5.))*.05+ (aRnd.xy-.5)*.12;vec2 away=base-uPush.xz;float pd=length(away);w+=normalize(away+.0001)*.1*(1.-smoothstep(.0,.4,pd));
   float wd=mix(.45,1.5,smoothstep(.5,7.,dist));vec3 transformed=vec3(base.x+(position.x*wd+w.x*bend)*kk,hAt(base)+y-(1.-kk),base.y+(position.z*wd+w.y*bend)*kk);
   vec3 dry=mix(vec3(.40,.36,.16),vec3(.52,.45,.22),aRnd.y),gr=mix(vec3(.13,.22,.06),vec3(.26,.34,.10),aRnd.x);vGc=mix(gr,dry,smoothstep(.35,.9,aRnd.z+position.y*.35-.2))*(.42+.68*position.y);`);
  s.vertexShader=s.vertexShader.replace('void main() {','void main() {');
  s.fragmentShader='varying vec3 vGc;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vGc;')};
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;scene.add(mesh);
 return{update(t,cam,p){U.uT.value=t;U.uCam.value.copy(cam);U.uPush.value.set(p.x,p.y,p.z)}}}
// ---------------- the squirrel (Indian palm squirrel: three pale stripes down a grey-brown back)
export function makeSquirrel(){
 const fur=tx(cv(256,256,(g,w,h)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){g.strokeStyle=pick(['#9a9a9a','#ffffff','#bdbdbd','#f2f2f2','#858585']);g.globalAlpha=.5;const x=R(w),y=R(h);g.beginPath();g.moveTo(x,y);g.lineTo(x+R(-1.5,1.5),y+R(4,10));g.stroke()}}),2);
 const paint=(g,stripes)=>{const p=g.attributes.position,a=new Float32Array(p.count*3),c=new THREE.Color(),base=new THREE.Color('#75654f'),dark=new THREE.Color('#2a231d'),pale=new THREE.Color('#eadfc3'),cream=new THREE.Color('#f1eadb');for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);c.copy(base);if(stripes&&y>.02){const e=.035,b=(lo,hi)=>Math.min(1,Math.max(0,(x-lo)/e))*Math.min(1,Math.max(0,(hi-x)/e));c.lerp(dark,Math.min(1,Math.max(0,(.62-x)/.06)));c.lerp(pale,Math.max(b(-1,.1),b(.3,.47)))}else if(!stripes&&y>.1)c.lerp(dark,.35*Math.min(1,(y-.1)*3));c.lerp(cream,Math.min(1,Math.max(0,(-.02-y)/.3)));if(!stripes&&z<-.55)c.lerp(cream,.6);a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const fm=new THREE.MeshStandardMaterial({map:fur,roughness:.95,vertexColors:true}),vm=VM({roughness:.9}),eye=new THREE.MeshStandardMaterial({color:0x050505,roughness:.08,metalness:.2});
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);g.rotation.order='YXZ';
 const part=(geo,mat,parent=body)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=true;parent.add(m);return m};
 const bg=new THREE.SphereGeometry(1,44,30);bg.rotateX(Math.PI/2);paint(bg,1);const torso=part(bg,fm);torso.scale.set(.05,.052,.092);torso.position.set(0,.075,.01);
 const head=new THREE.Group();head.position.set(0,.105,-.085);body.add(head);const hg=new THREE.SphereGeometry(1,24,18);hg.rotateX(Math.PI/2);paint(hg,0);const hm=part(hg,fm,head);hm.scale.set(.036,.036,.048);
 part(sph(.016,1,.9,1.3,0,-.006,-.04,'#e6dcc8'),vm,head);part(sph(.006,1,1,1,0,-.002,-.062,'#3a2a26'),vm,head);
 for(const s of[-1,1]){const e=part(new THREE.SphereGeometry(.0085,10,8),eye,head);e.position.set(s*.027,.009,-.02);part(sph(.014,.35,1,.8,s*.024,.036,.012,'#7a6a58'),vm,head);part(sph(.008,.3,1,.8,s*.024,.036,.01,'#d9a9a0'),vm,head)}
 {const p=[];for(const s of[-1,1])for(let i=0;i<4;i++){p.push(s*.012,-.006+i*.003,-.052,s*(.05+i*.004),-.012+i*.009,-.058+i*.006)}const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));head.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0xeeeeee,transparent:true,opacity:.7})))}
 const legs=[];for(const[x,z,front]of[[-.03,-.055,1],[.03,-.055,1],[-.04,.05,0],[.04,.05,0]]){const l=new THREE.Group();l.position.set(x,.06,z);body.add(l);if(front){part(cyl(.011,.013,.05,0,-.05,0,'#7a6d58',6),vm,l);part(sph(.013,1,.6,1.5,0,-.054,-.008,'#cfc3ad'),vm,l)}else{part(sph(.028,.8,1.1,1.2,0,-.012,0,'#6f6350'),vm,l);part(cyl(.01,.012,.04,0,-.052,0,'#7a6d58',6),vm,l);part(sph(.013,1,.5,2.3,0,-.054,-.016,'#cfc3ad'),vm,l)}legs.push(l)}
 // tail: a chain of soft tufts that streams behind when running and curls up when sitting
 const tail=[],tfur=tx(cv(128,128,(c,w,h)=>{c.fillStyle='#4f463a';c.fillRect(0,0,w,h);for(let i=0;i<4000;i++){c.strokeStyle=pick(['#cfc6b2','#2a2520','#7a6d58','#e9e2d2','#3f372d','#5a5042']);c.globalAlpha=.6;const x=R(w),y=R(h);c.beginPath();c.moveTo(x,y);c.lineTo(x+R(-3,3),y+R(5,12));c.stroke()}}),1),tm=new THREE.MeshStandardMaterial({map:tfur,roughness:1});
 for(let i=0;i<16;i++){const k=i/15,r=.015+.021*Math.sin(Math.min(1,k*1.2)*Math.PI*.8);const m=part(new THREE.SphereGeometry(1,10,8),tm,g);m.scale.set(r*1.15,r*.8,r*1.5);tail.push(m)}
 let ph=0,sit=0,flick=0;const S={group:g,head,
  update(dt,o){const sp=o.speed,run=clamp(sp/9,0,1);ph+=dt*(4+sp*1.9)*(sp>.3||o.climb?1:0);sit=damp(sit,sp<.2&&o.ground&&!o.climb?1:0,5,dt);flick=Math.max(0,flick-dt*3);if(R()<dt*.5)flick=1;
   const gal=Math.sin(ph),air=o.ground||o.climb?0:1;body.position.y=Math.abs(gal)*.022*run;body.rotation.x=gal*.16*run-sit*.55+(air?-.25:0);
   legs[0].rotation.x=legs[1].rotation.x=Math.sin(ph)*1.0*(run+.25*(sp>.3||o.climb?1:0))+sit*.9-air*.9;legs[2].rotation.x=legs[3].rotation.x=Math.sin(ph+2.6)*1.1*(run+.25*(sp>.3||o.climb?1:0))-sit*.5+air*.9;
   head.rotation.x=sit*.45+(o.lookP||0)*.5;head.rotation.y=(o.lookY||0)*.7+Math.sin(o.t*.7)*.25*sit;
   // tail curve in the body's own frame
   let px=0,py=.085-sit*.03,pz=.095,ang=lerp(lerp(1.15,.12,run),1.5,sit)+air*.3;for(let i=0;i<16;i++){const k=i/15;const a=ang+k*lerp(lerp(1.5,-.15,run),2.5,sit)+Math.sin(o.t*5-i*.4)*.1*run+flick*Math.sin(o.t*22)*.12*k;const seg=.0145;pz+=Math.cos(a)*seg;py+=Math.sin(a)*seg;px=Math.sin(o.t*4.2-i*.6)*.012*k*(run+.3);const m=tail[i];
    // into the group frame (the body pitches, the tail root follows it)
    const c=Math.cos(body.rotation.x),s=Math.sin(body.rotation.x),yy=py-.075,zz=pz;m.position.set(px,body.position.y+.075+yy+zz*s*.5,zz);m.rotation.x=-a}}};
 return S}
// front paws seen in first person
export function makePaws(camera){const vm=VM({roughness:.9}),g=new THREE.Group(),P=[];for(const s of[-1,1]){const p=new THREE.Group();p.add(new THREE.Mesh(sph(.012,1,.7,2.4,0,0,0,'#8a7d68'),vm));p.add(new THREE.Mesh(sph(.011,1.1,.55,1.3,0,-.002,-.026,'#d9cdb6'),vm));for(let i=-1;i<=1;i++)p.add(new THREE.Mesh(cyl(.0022,.0006,.012,i*.006,-.004,-.038,'#2a2420',4,-1.5),vm));p.position.set(s*.034,-.05,-.1);g.add(p);P.push(p)}camera.add(g);
 let ph=0;return{g,update(dt,sp,climb,show){g.visible=show;ph+=dt*(4+sp*1.9);const a=clamp(sp/7,0,1)+(climb?.6:0);P.forEach((p,i)=>{const s=Math.sin(ph+i*(climb?Math.PI:.5));p.position.y=-.052-.028*(1-a)+s*.014*a+(climb?.03:0);p.position.z=-.1+Math.cos(ph+i*(climb?Math.PI:.5))*.02*a;p.rotation.x=(climb?.9:0)+s*.3*a})}}}
// ---------------- other animals
export function makeAnimals(scene,T,B,Q,sites){
 const vm=VM({roughness:.95}),A={langurs:[],peacocks:[],birds:null};
 // langurs: grey, black face, long tail, sitting on walls and roofs
 const lg=()=>{const l=[sph(.19,1,1.15,.9,0,.3,0,'#9a958a'),sph(.15,1,1,1,0,.56,.02,'#a8a398'),sph(.1,1,1,1,0,.74,-.04,'#b9b4a8'),sph(.075,.8,.95,.6,0,.73,-.1,'#15130f'),sph(.085,1.2,.5,1.2,-.14,.12,-.12,'#8a857a'),sph(.085,1.2,.5,1.2,.14,.12,-.12,'#8a857a'),cyl(.035,.03,.36,-.15,.2,-.02,'#8f8a7e',6,-.5),cyl(.035,.03,.36,.15,.2,-.02,'#8f8a7e',6,-.5)];for(let i=0;i<10;i++){const k=i/9;l.push(sph(.03,1,1,1.6,Math.sin(k*2)*.1,.12-k*.1+Math.sin(k*3)*.03,.16+k*.5,'#8a857a',6))}return merge(l,vm)};
 const lgeo=lg();const places=[];for(const s of sites){if(['kumbhapalace','fatta','ratan','bampur','bhamashah','rajtila'].includes(s.id))for(let i=0;i<3;i++)places.push([s.x+R(-s.hx,s.hx)*.8,s.z+R(-s.hz,s.hz)*.8])}
 for(let i=0;i<Math.min(Q.langurs,places.length);i++){const[x,z]=places[i],y=Math.max(T.getH(x,z),B.ground(x,z,1e3,0));const m=new THREE.Mesh(lgeo.geometry,vm);m.castShadow=true;m.position.set(x,y,z);m.rotation.y=R(6.283);scene.add(m);A.langurs.push({m,ph:R(6)})}
 // peacocks
 const pk=()=>{const l=[sph(.16,.8,.85,1.5,0,.42,0,'#123f8a'),cyl(.045,.035,.34,0,.5,-.16,'#0f4aa0',8,-.35),sph(.055,1,1,1.2,0,.84,-.3,'#123f8a'),cyl(.012,.002,.07,0,.83,-.37,'#b9b090',5,-1.57),cyl(.012,.012,.36,-.05,.02,.02,'#8a7d68',5),cyl(.012,.012,.36,.05,.02,.02,'#8a7d68',5)];for(let i=0;i<5;i++)l.push(cyl(.004,.004,.08,(i-2)*.012,.89,-.29,'#1f5fb0',4));for(let i=0;i<9;i++){const a=(i-4)*.09;l.push(sph(.5,.11,.035,1,Math.sin(a)*.5,.36-Math.abs(a)*.1,.62,i%2?'#1f6a4a':'#2a7a3a',6));l.push(sph(.05,1,.3,1,Math.sin(a)*.95,.28-Math.abs(a)*.1,1.04,'#2a4ab0',6))}return merge(l,VM({roughness:.6,metalness:.25}))};
 const pg=pk();for(let i=0;i<Q.peacocks;i++){let x,z,k=0;do{x=R(-120,200);z=R(-700,700);k++}while(k<60&&(T.getD(x,z)>-20||T.maskAt(x,z)[2]>40));const m=new THREE.Mesh(pg.geometry,pg.material);m.castShadow=true;scene.add(m);A.peacocks.push({m,x,z,hx:x,hz:z,h:R(6.283),t:R(5),wait:0})}
 // birds: parakeets and pigeons in loose flocks
 const bn=Q.birds,bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.12, -.3,0,.06, 0,0,.1, 0,0,-.12, 0,0,.1, .3,0,.06],3));bg.computeVertexNormals();const bm=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),bn);bm.frustumCulled=false;scene.add(bm);const bc=new THREE.Color(),fl=[];
 for(let f=0;f<6;f++)fl.push({cx:R(-100,180),cz:R(-600,600),r:R(40,120),h:R(18,45),sp:R(.08,.16)*(R()<.5?-1:1),green:f%2});for(let i=0;i<bn;i++)bm.setColorAt(i,bc.set(fl[i%6].green?'#3f8a3a':'#55524e'));A.birds={bm,fl};const d=new THREE.Object3D();
 A.update=(dt,t,p)=>{for(const l of A.langurs){l.m.rotation.y+=Math.sin(t*.4+l.ph)*dt*.2;l.m.scale.y=1+Math.sin(t*1.5+l.ph)*.015}
  for(const k of A.peacocks){k.wait-=dt;if(k.wait<=0){k.h+=R(-1.2,1.2);k.wait=R(2,6);if(Math.hypot(k.x-k.hx,k.z-k.hz)>18)k.h=Math.atan2(-(k.hx-k.x),-(k.hz-k.z))}const sp=k.wait>1.5?.45:0;const fx=-Math.sin(k.h),fz=-Math.cos(k.h);const dx=k.x-p.x,dz=k.z-p.z;k.x+=fx*sp*dt;k.z+=fz*sp*dt;if(T.maskAt(k.x,k.z)[2]>120||T.getD(k.x,k.z)>-8){k.x-=fx*sp*dt*2;k.z-=fz*sp*dt*2;k.h+=2}k.m.position.set(k.x,T.getH(k.x,k.z),k.z);k.m.rotation.y=k.h;k.m.position.y+=Math.abs(Math.sin(t*5+k.t))*.012*(sp?1:0)}
  for(let i=0;i<bn;i++){const f=fl[i%6],a=t*f.sp+i*.37,r=f.r*(1+.25*Math.sin(i*1.7+t*.1));d.position.set(f.cx+Math.cos(a)*r,f.h+Math.sin(i*2.3+t*.6)*5,f.cz+Math.sin(a)*r);d.rotation.set(0,-a+(f.sp>0?Math.PI:0),Math.sin(t*9+i)*.2);const fp=Math.sin(t*(f.green?14:10)+i*1.3);d.scale.set(1,1+0*fp,1);d.rotation.z=fp*.5;d.updateMatrix();bm.setMatrixAt(i,d.matrix)}bm.instanceMatrix.needsUpdate=true};
 return A}
// ---------------- people. Built from simple solids in period dress; one merged body and a head that turns to look.
export function makePerson(o){const L=[],Hd=[],h=o.h||1.72,k=h/1.72,skin=o.skin||'#b07a52',top=o.top||'#8a1c1c',bot=o.bot||'#efe6d2',gold='#d6ae45',f=o.f;
 const S=(...a)=>L.push(sph(...a)),Cy=(...a)=>L.push(cyl(...a));
 for(const s of[-1,1]){S(.06,.9,.5,1.9,s*.09,.035,-.04,o.shoe||'#7a2a1c');}
 if(f){Cy(.44,.13,.98,0,.03,0,bot,14);Cy(.445,.44,.06,0,.03,0,gold,14);Cy(.14,.17,.34,0,1.0,0,top,10);S(.12,1,.8,.85,0,1.3,-.03,top)}
 else{for(const s of[-1,1])Cy(.085,.1,.55,s*.09,.05,0,bot,8);Cy(.36,.2,.52,0,.52,0,top,14);Cy(.365,.36,.04,0,.52,0,gold,14);Cy(.2,.24,.46,0,1.0,0,top,10);const sash=new THREE.TorusGeometry(.215,.035,6,16);sash.rotateX(Math.PI/2);sash.translate(0,1.03,0);L.push(col(sash,o.sash||gold))}
 S(.25,1,.45,.62,0,1.43,0,top);Cy(.05,.045,.09,0,1.47,0,skin,8);
 // arms: one hangs, one is raised a little in welcome or holds something
 const arm=(s,a,b)=>{const u=new THREE.CylinderGeometry(.05,.055,.32,7);u.translate(0,-.16,0);u.rotateZ(s*a);u.rotateX(b);u.translate(s*.26,1.43,0);L.push(col(u,top));const ex=s*.26+s*Math.sin(a)*.32,ey=1.43-Math.cos(a)*Math.cos(b)*.32,ez=-Math.sin(b)*-.32*-1;const l=new THREE.CylinderGeometry(.042,.05,.3,7);l.translate(0,-.15,0);l.rotateZ(s*a*.5);l.rotateX(b*1.9);l.translate(ex,ey,ez);L.push(col(l,f?skin:top));const hx=ex+s*Math.sin(a*.5)*.3,hy=ey-Math.cos(a*.5)*Math.cos(b*1.9)*.3,hz=ez-Math.sin(b*1.9)*.3;S(.045,1,1.1,1,hx,hy,hz,skin,8);if(f)for(let i=0;i<3;i++){const t=new THREE.TorusGeometry(.047,.008,5,10);t.rotateX(Math.PI/2);t.translate(hx,hy+.07+i*.02,hz);L.push(col(t,gold))}return[hx,hy,hz]};
 arm(-1,.22,0);const hp=arm(1,.3,o.prop?.75:.25);
 {const n=new THREE.TorusGeometry(.12,.014,5,16);n.rotateX(1.25);n.translate(0,1.4,-.05);L.push(col(n,gold));if(o.royal){const n2=new THREE.TorusGeometry(.17,.012,5,16);n2.rotateX(1.2);n2.translate(0,1.34,-.07);L.push(col(n2,'#e9e2d0'))}}
 if(o.prop=='sword'||o.royal&&!f){const b=new THREE.BoxGeometry(.03,.75,.012);b.rotateX(.5);b.translate(-.25,.72,.12);L.push(col(b,'#5a2a1a'));S(.035,1,1,1,-.25,1.06,-.06,gold,6)}
 if(o.prop=='spear'){Cy(.014,.014,2.1,hp[0],0,hp[2],'#6a4a2a',5);L.push(col(new THREE.ConeGeometry(.035,.2,6).translate(hp[0],2.2,hp[2]),'#aab'))}
 if(o.prop=='chisel'){Cy(.012,.012,.16,hp[0],hp[1],hp[2],'#778',5,-1.2);}
 if(o.prop=='thali'){Cy(.13,.14,.02,hp[0],hp[1]+.03,hp[2]-.05,gold,14);S(.02,1,1,1,hp[0],hp[1]+.07,hp[2]-.05,'#ffb040',6)}
 if(o.prop=='basket'){Cy(.14,.2,.18,hp[0],hp[1]-.02,hp[2]-.05,'#a8823a',10);for(let i=0;i<5;i++)S(.045,1,1,1,hp[0]+R(-.1,.1),hp[1]+.17,hp[2]-.05+R(-.1,.1),pick(['#d9a21b','#c2401e','#8a9a2a']),6)}
 if(o.prop=='veena'){const b=new THREE.CylinderGeometry(.018,.018,.8,6);b.rotateZ(1.1);b.translate(.05,1.05,-.2);L.push(col(b,'#6a3a1a'));S(.11,1,1,.8,-.3,.88,-.2,'#8a4a1e',8)}
 if(o.prop=='ektara'){Cy(.012,.012,.75,hp[0],hp[1]-.3,hp[2],'#6a4a2a',5);S(.08,1,1,1,hp[0],hp[1]-.32,hp[2],'#c9a060',8)}
 // head
 const H=(...a)=>Hd.push(sph(...a));H(.108,.92,1.08,1,0,.02,0,skin,14);H(.022,.8,1,1.2,0,.0,-.108,skin,6);for(const s of[-1,1]){H(.014,1.3,.8,.5,s*.04,.035,-.094,'#1a1410',6);H(.03,.5,1,.7,s*.1,.02,0,skin,6)}Hd.push(col(new THREE.BoxGeometry(.05,.008,.01).translate(0,-.045,-.098),'#6a2a22'));
 if(f){H(.125,1,1,1.02,0,.045,.03,o.veil||top,12);const v=new THREE.CylinderGeometry(.13,.3,.75,12,1,true,1.2,3.9);v.translate(0,-.36,.06);Hd.push(col(v,o.veil||top));H(.014,1,1,1,0,.085,-.1,gold,6);H(.012,1,1,1,0,.06,-.105,'#b3201e',6);for(const s of[-1,1])H(.016,1,1.6,1,s*.1,-.03,-.01,gold,6);if(o.royal){const t=new THREE.TorusGeometry(.095,.014,5,16);t.rotateX(Math.PI/2);t.translate(0,.1,.0);Hd.push(col(t,gold))}}
 else{if(o.beard!==0){H(.085,.95,.8,.7,0,-.07,-.05,o.beard||'#1c1612',10);Hd.push(col(new THREE.BoxGeometry(.11,.016,.02).translate(0,-.028,-.1),o.beard||'#1c1612'))}
  if(o.bare){H(.11,.95,.6,1,0,.075,.02,'#1a1410',10)}else{const tc=o.turban||'#c9641c';for(let i=0;i<4;i++){const t=new THREE.TorusGeometry(.105-i*.008,.035,6,14);t.rotateX(Math.PI/2+(i%2?.12:-.1));t.translate(0,.075+i*.028,.01);Hd.push(col(t,tc,1-i*.05))}H(.085,1,.7,1,0,.14,.01,tc,10);if(o.royal){H(.018,1,1.4,1,0,.11,-.125,gold,6);Hd.push(col(new THREE.ConeGeometry(.012,.1,5).translate(0,.2,-.11),'#fff'))}}}
 const mat=VM({roughness:.8}),g=new THREE.Group(),body=merge(L,mat),head=merge(Hd,mat);head.position.y=1.585;g.add(body,head);g.scale.setScalar(k);
 // a mark above the head: gold when a task waits, green when done
 const mk=new THREE.Mesh(new THREE.OctahedronGeometry(.13),new THREE.MeshStandardMaterial({color:0xffc83a,emissive:0xffa000,emissiveIntensity:1.6,roughness:.3}));mk.position.y=2.25;g.add(mk);
 return{g,head,mk,body}}
