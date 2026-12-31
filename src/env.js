// Sky, sun, haze, clouds, water, the plain and far hills. Time of day changes all of them together.
import * as THREE from 'three';
import {Sky} from 'three/examples/jsm/objects/Sky.js';
import {R,clamp,lerp,cv,tx,weatherTex,fbm} from './tex.js';
import {X0,X1,Z0,Z1,PLAIN} from './terrain.js';
export const TIMES={dawn:7.05,noon:12.3,gold:16.85,night:19.35};
export function makeEnv(scene,renderer,T,Q){
 const E={hour:TIMES.gold,target:TIMES.gold,sunDir:new THREE.Vector3(),night:0};
 const sky=new Sky();sky.scale.setScalar(12000);sky.material.fog=false;scene.add(sky);const U=sky.material.uniforms;
 const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=Q.shadow>0;if(Q.shadow){sun.shadow.mapSize.set(Q.shadow,Q.shadow);const c=sun.shadow.camera;c.left=c.bottom=-Q.shadowR;c.right=c.top=Q.shadowR;c.near=1;c.far=420;sun.shadow.bias=-.0005;sun.shadow.normalBias=.05}scene.add(sun,sun.target);
 const hemi=new THREE.HemisphereLight(0xbfd4ff,0x8a7a5a,.5);scene.add(hemi);
 const lamp=new THREE.PointLight(0xffa550,0,14,1.6);scene.add(lamp);E.lamp=lamp;
 scene.fog=new THREE.FogExp2(0xd9c2a0,.0007);
 // stars
 {const n=1400,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R(6.283),e=Math.asin(R(.02,1)),r=8000;p[i*3]=Math.cos(a)*Math.cos(e)*r;p[i*3+1]=Math.sin(e)*r;p[i*3+2]=Math.sin(a)*Math.cos(e)*r}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));E.stars=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));E.stars.frustumCulled=false;scene.add(E.stars)}
 // clouds: a high dome painted with drifting noise
 const cu={uW:{value:weatherTex},uT:{value:0},uC:{value:new THREE.Color(1,1,1)},uA:{value:.8}};
 const clouds=new THREE.Mesh(new THREE.SphereGeometry(9000,32,12,0,6.2832,0,1.45),new THREE.ShaderMaterial({uniforms:cu,transparent:true,depthWrite:false,side:THREE.BackSide,fog:false,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D uW;uniform float uT,uA;uniform vec3 uC;varying vec3 vP;void main(){vec3 d=normalize(vP);vec2 p=d.xz/(d.y+.18)*.22+vec2(uT*.004,uT*.0015);float n=texture2D(uW,p).r*.6+texture2D(uW,p*2.7+.3).r*.3+texture2D(uW,p*7.).g*.12;float a=smoothstep(.5,.78,n)*smoothstep(.02,.22,d.y)*uA;float sh=smoothstep(.5,.95,n);gl_FragColor=vec4(uC*mix(1.,.72,sh),a);}`}));
 clouds.renderOrder=-1;clouds.frustumCulled=false;scene.add(clouds);
 // far ground and hills
 {const g=new THREE.RingGeometry(300,11000,48,1);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x5a5a33,roughness:1}));m.position.set((X0+X1)/2,PLAIN-.6,(Z0+Z1)/2);scene.add(m);
  const seg=160,hg=new THREE.BufferGeometry(),hp=[],hi=[];for(let ring=0;ring<2;ring++)for(let i=0;i<=seg;i++){const a=i/seg*6.2832,r=5200+ring*2300,hh=(fbm(Math.cos(a)*3+ring*9,Math.sin(a)*3+ring*5,4)-.32)*(520+ring*380);const b=hp.length/3;hp.push(Math.cos(a)*r,PLAIN-5,Math.sin(a)*r,Math.cos(a)*(r+500),PLAIN+Math.max(8,hh),Math.sin(a)*(r+500));if(i<seg)hi.push(b,b+1,b+2,b+1,b+3,b+2)}
  hg.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));hg.setIndex(hi);hg.computeVertexNormals();const hm=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({color:0x4e5a45,roughness:1,side:THREE.DoubleSide}));hm.frustumCulled=false;scene.add(hm)}
 // the town on the plain below the west side
 {const n=Q.town,g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);const im=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.9}),n),d=new THREE.Object3D(),c=new THREE.Color();let k=0;for(let i=0;i<n*4&&k<n;i++){const x=R(X0+10,-230),z=R(-700,900),y=T.getH(x,z);if(y>PLAIN+6||Math.abs(fbm(x/60,z/60,2)-.5)<.05)continue;d.position.set(x,y-.3,z);d.scale.set(R(5,11),R(3,9),R(5,11));d.rotation.y=R(.3);d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,c.set(R()<.6?'#d9d2c2':R()<.5?'#c9b9a0':'#a9b6c2').multiplyScalar(R(.8,1)));k++}im.count=k;im.frustumCulled=false;scene.add(im)}
 // water
 const rip=tx(cv(256,256,(g,w,h)=>{const o=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=x/w*6.2832,b=y/h*6.2832,nx=Math.sin(a*3+Math.sin(b*2)*1.2)*.5+Math.sin(a*7+b*5)*.3,ny=Math.sin(b*4+Math.sin(a*3))*.5+Math.sin(b*9-a*4)*.3,i=(y*w+x)*4;o.data[i]=128+nx*70;o.data[i+1]=128+ny*70;o.data[i+2]=255;o.data[i+3]=255}g.putImageData(o,0,0)}),.2,false);
 const wm=new THREE.MeshStandardMaterial({color:0x35443a,roughness:.07,metalness:.62,normalMap:rip,transparent:true,opacity:.93});wm.normalScale.set(.35,.35);E.waterMat=wm;
 for(const w of T.waters){const s=new THREE.Shape();w.p.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],-p[1]));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,wm);m.position.y=w.y;m.receiveShadow=true;scene.add(m)}
 const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene(),esky=new Sky();esky.scale.setScalar(1000);es.add(esky);let envRT=null,envHour=-99;
 const C=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
 function apply(h){const day=clamp((h-6)/12.6,0,1),elDeg=lerp(-9,66,Math.sin(day*Math.PI))+(h>18.6?-(h-18.6)*9:0),az=lerp(78,282,day)*Math.PI/180,el=elDeg*Math.PI/180;
  const night=clamp((1.5-elDeg)/8,0,1);E.night=night;const low=clamp(1-elDeg/28,0,1);
  E.sunDir.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));U.sunPosition.value.copy(E.sunDir);esky.material.uniforms.sunPosition.value.copy(E.sunDir);
  for(const u of[U,esky.material.uniforms]){u.turbidity.value=lerp(3.2,7.5,low);u.rayleigh.value=lerp(1.1,2.6,low);u.mieCoefficient.value=.006;u.mieDirectionalG.value=.82}
  // at night the moon takes over as the key light
  const moon=new THREE.Vector3(-.45,.72,.35).normalize(),ld=night>.6?moon:E.sunDir.clone().setY(Math.max(E.sunDir.y,.06)).normalize();E.lightDir=ld;
  sun.color.copy(C('#ffb070','#fff4e4',clamp(elDeg/30,0,1))).lerp(new THREE.Color('#9fb6e6'),night);sun.intensity=lerp(lerp(2.2,3.4,clamp(elDeg/35,0,1)),1.1,night);
  hemi.color.copy(C('#c9d6ee','#6f86c2',night));hemi.groundColor.copy(C('#8a7a5a','#39405a',night));hemi.intensity=lerp(.75,1.7,night);
  scene.fog.color.copy(C(C('#cfd6da','#e6bd90',low),'#141c2e',night));scene.fog.density=lerp(.00055,.0010,low)*(Q.fog||1);
  renderer.toneMappingExposure=lerp(1.05,1.5,night);E.stars.material.opacity=night*.9;cu.uC.value.copy(C(C('#ffffff','#ffd0a0',low),'#3a4666',night));cu.uA.value=lerp(.75,.5,night);
  scene.environmentIntensity=lerp(.17,.5,night)}
 E.setTime=(h,instant)=>{E.target=h;if(instant){E.hour=h;apply(h);bake()}};
 function bake(){if(envRT)envRT.dispose();envRT=pm.fromScene(es,0,1,2000);scene.environment=envRT.texture;envHour=E.hour}
 E.update=(dt,t,cam)=>{if(Math.abs(E.target-E.hour)>.01){let d=E.target-E.hour;if(d<0)d+=24;E.hour=(E.hour+Math.min(d,dt*2.6))%24;apply(E.hour);if(Math.abs(E.target-E.hour)<=.01||Math.abs(E.hour-envHour)>1.2)bake()}
  cu.uT.value=t;rip.offset.set(t*.012,t*.007);clouds.position.set(cam.x,0,cam.z);sky.position.copy(cam);E.stars.position.set(cam.x,0,cam.z);
  if(Q.shadow){const s=Q.shadowR/Q.shadow*2,px=Math.round(cam.x/s)*s,pz=Math.round(cam.z/s)*s;sun.target.position.set(px,cam.y-2,pz);sun.position.set(px,cam.y-2,pz).addScaledVector(E.lightDir,200)}else{sun.target.position.copy(cam);sun.position.copy(cam).addScaledVector(E.lightDir,200)}};
 apply(E.hour);bake();return E}
