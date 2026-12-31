// Gilhari of Chittorgarh. Created and made by Parikshit Khanna.
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {N8AOPass} from 'n8ao';
import map from './map.json';
import {materials,R,pick,clamp,lerp,damp,angd,reseed} from './tex.js';
import {makeBuilder} from './geo.js';
import {makeTerrain,inPoly,X0,X1,Z0,Z1,PLAIN} from './terrain.js';
import {SITES,buildFort,padsFor} from './monuments.js';
import {makeEnv,TIMES} from './env.js';
import {makeTrees,makeGrass,makeSquirrel,makePaws,makeAnimals,makePerson} from './life.js';
import {PLACES,GATES,PEOPLE,TIERS,RANKS,INTRO} from './content.js';
import {WIKI} from './wiki.js';
const pic=id=>WIKI[id]?`<img src="${WIKI[id].src}" alt=""><small>Photo: ${WIKI[id].by}, ${WIKI[id].lic}, Wikimedia Commons</small>`:'';
import {initAudio,sfx,say,hush,A,setVol,setMusic} from './audio.js';
const $=s=>document.querySelector(s),qs=new URLSearchParams(location.search),SAVE='gilhari-chittor-v1';
const QS={low:{pr:.75,aa:false,shadow:1024,shadowR:38,grass:26000,grassTile:10,trees:360,treeNear:45,town:250,langurs:6,peacocks:3,birds:24},
 med:{pr:1,aa:true,post:1,shadow:2048,shadowR:58,grass:70000,grassTile:13,trees:900,town:500,langurs:12,peacocks:6,birds:48},
 high:{pr:Math.min(devicePixelRatio||1,1.5),aa:true,shadow:4096,shadowR:72,grass:140000,grassTile:16,trees:1400,treeNear:140,town:800,langurs:16,peacocks:8,birds:72,post:2}};
let S={disc:[],nuts:[],tasks:{},met:[],time:'gold',view:0};try{Object.assign(S,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(S))}catch{}};
const qn=QS[qs.get('q')]?qs.get('q'):QS[S.q]?S.q:'med',Q=QS[qn],TOUCH=qs.has('touch')||(matchMedia('(pointer:coarse)').matches&&!qs.has('desk'));
$('#intro').textContent=INTRO;document.querySelectorAll('#qrow button').forEach(b=>{b.classList.toggle('on',b.dataset.q==qn);b.onclick=()=>{S.q=b.dataset.q;save();location.search='?q='+b.dataset.q+(qs.has('touch')?'&touch':'')}});
const canvas=$('#c'),renderer=new THREE.WebGLRenderer({canvas,antialias:Q.aa,powerPreference:'high-performance'});
renderer.setPixelRatio(Q.pr);renderer.toneMapping=THREE.AgXToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=!!Q.shadow;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1,.05,14000);camera.rotation.order='YXZ';scene.add(camera);
let composer=null;const resize=()=>{const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();composer&&composer.setSize(w,h)};addEventListener('resize',resize);resize();
const G={mode:'title',t:0,K:{},S,Q,scene,camera,renderer,THREE};window.__g=G;
const P={x:0,y:0,z:0,vx:0,vz:0,vy:0,yaw:0,pitch:-.05,ground:true,climb:0,cn:null,swim:false,speed:0,run:false,stun:0};G.P=P;
const RAD=.16,HGT=.26,STEP=.34,GRAV=13;
let T,B,E,grass,trees,animals,sq,paws,people=[],nuts=[],nutMesh,beams=[],fires=[],hawk;
const tick=()=>new Promise(r=>setTimeout(r,16)),prog=(p,t)=>{$('#lbar').style.width=p+'%';$('#ltxt').textContent=t};
const floorAt=(x,z)=>{const h=T.getH(x,z);return Math.max(h,B.ground(x,z,h+.7,0))};const roofAt=(x,z)=>Math.max(T.getH(x,z),B.ground(x,z,1e4,0));G.floorAt=floorAt;
const waterAt=(x,z)=>{for(const w of T.waters){const b=w.bb;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])continue;if(inPoly(x,z,w.p))return w}return null};
async function init(){
 prog(6,'Mixing stone, lime and brass…');await tick();const mats=materials();
 prog(16,'Raising the hill from the real map…');await tick();B=makeBuilder();B.mats=mats;T=makeTerrain(map,padsFor());scene.add(T.mesh);G.T=T;G.B=B;
 prog(38,'Building gates, towers, temples and palaces…');await tick();buildFort(B,T,map);
 prog(62,'Planting neem and babool…');await tick();reseed(4242);trees=makeTrees(scene,T,B,Q,SITES);G.trees=trees;
 prog(70,'Setting every stone…');await tick();B.finish(scene,mats);
 // temple flags
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.9,-.16,0,0,-.42,0],3));g.computeVertexNormals();const fm=new THREE.MeshStandardMaterial({color:0xe8701a,side:THREE.DoubleSide,roughness:.8});G.flags=B.flags.map(f=>{const m=new THREE.Mesh(g,fm);m.position.set(f[0],f[2],f[1]);scene.add(m);return m})}
 prog(78,'Lighting the sky…');await tick();E=makeEnv(scene,renderer,T,Q);G.E=E;await E.ready;E.setTime(TIMES[S.time]||TIMES.gold,true);
 prog(86,'Growing grass, waking the animals…');await tick();grass=makeGrass(scene,T,Q);animals=makeAnimals(scene,T,B,Q,SITES);sq=makeSquirrel();scene.add(sq.group);paws=makePaws(camera);
 prog(93,'Calling the people of the fort…');await tick();setupPeople();setupNuts();setupMarkers();drawBigMap();
 if(Q.post){try{const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:4});composer=new EffectComposer(renderer,rt);
  if(Q.post>1){const ao=new N8AOPass(scene,camera,innerWidth,innerHeight);ao.configuration.aoRadius=1.4;ao.configuration.distanceFalloff=1.2;ao.configuration.intensity=2.4;ao.configuration.halfRes=true;ao.configuration.gammaCorrection=false;composer.addPass(ao)}else composer.addPass(new RenderPass(scene,camera));
  composer.addPass(new OutputPass());
  G.grade=new ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uN:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uN;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));
    c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.32);vec3 warm=vec3(1.035,1.,.955),cool=vec3(.93,.98,1.08);c*=mix(mix(cool,warm,smoothstep(.15,.7,l)),vec3(.92,.98,1.1),uN*.6);
    vec2 d=vUv-.5;c*=1.-dot(d,d)*.42;float g=fract(sin(dot(vUv*vec2(1920.,1080.)+uT,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.018;gl_FragColor=vec4(c,1.);}`});composer.addPass(G.grade);resize()}catch(e){console.warn('no finish pass',e);composer=null}}
 // start just below Ram Pol, looking up at the last gate
 spawn();G.ready=true;prog(100,'Ready');$('#go').disabled=false;$('#load').style.opacity=.5;if(qs.has('auto'))start()}
function spawn(){const rp=T.ramp,i=map.rampGates[6]-5,a=rp[i],b=rp[i+1];P.x=a[0];P.z=a[1];P.y=floorAt(a[0],a[1]);P.yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));P.pitch=.12;P.vx=P.vz=P.vy=0;if(sq)sq.group.rotation.y=P.yaw}
// ---------------------------------------------------------------- people and tasks
function sitePos(at){if(at[0][0]=='@'){const g=B.gatePos[at[0]=='@rampol'?6:0];return[g.x+at[1],g.z+at[2]]}const s=SITES.find(s=>s.id==at[0]),c=Math.cos(s.yaw||0),sn=Math.sin(s.yaw||0);return[s.x+at[1]*c+at[2]*sn,s.z-at[1]*sn+at[2]*c]}
function setupPeople(){for(const d of PEOPLE){reseed(d.id.length*977+d.n.length);const[x,z]=sitePos(d.at),y=floorAt(x,z),m=makePerson(d.look);m.g.position.set(x,y,z);scene.add(m.g);const k=(d.look.h||1.72)/1.72;B.frame(x,0,z,0,null,()=>B.col(-.2,.2,y,y+1.68*k,-.18,.18,{person:1}));people.push({d,m,x,y,z,h:0,ph:R(6)})}G.people=people}
const done=id=>!!S.tasks[id];
function buildTask(p){const t=p.d.task,pts=[],at=(x,z,o={})=>({x,z,y:o.y??floorAt(x,z),r:o.r||1.6,dy:o.dy||2.4,...o});const st=id=>SITES.find(s=>s.id==id);let ordered=false;
 reseed(t.id.length*131+7);
 if(t.id=='chisel'){const s=st('vijay');for(const[dx,dz]of[[9.5,8.6],[-9,-8.4],[8.8,-8.8],[0,9.6]])pts.push(at(s.x+dx,s.z+dz,{r:1.2}))}
 if(t.id=='crown'){const v=B.tops.vijay;pts.push(at(v[0],v[2],{y:v[1],r:4.2,dy:1.6}))}
 if(t.id=='kirtitop'){const v=B.tops.kirti;pts.push(at(v[0],v[2],{y:v[1],r:2.6,dy:1.6}))}
 if(t.id=='aarti')for(const n of['Samadhishvara','Gaumukh','Kumbha Shyam','Meera']){const b=B.bells.find(b=>b.name==n);pts.push(at(b.x,b.z,{y:b.y-.35,r:.95,dy:.95,bell:b}))}
 if(t.id=='flowers'){const s=st('kumbhashyam');for(let i=0;i<6;i++){let x,z,k=0;do{x=s.x+R(-26,24);z=s.z+R(-14,34);k++}while(k<50&&(B.solidAt(x,T.getH(x,z)+.3,z)||SITES.some(q=>Math.abs(x-q.x)<q.hx&&Math.abs(z-q.z)<q.hz)));pts.push(at(x,z,{r:1.2}))}}
 if(t.id=='lotus'){const w=T.waters.find(w=>inPoly(-8,458,w.p))||T.waters[0];let n=0;for(let k=0;k<400&&n<5;k++){const x=R(w.bb[0],w.bb[1]),z=R(w.bb[2],Math.min(w.bb[3],w.bb[2]+70));if(!inPoly(x,z,w.p)||pts.some(q=>Math.hypot(q.x-x,q.z-z)<9))continue;pts.push(at(x,z,{y:w.y,r:1.5,dy:1.2}));n++}}
 if(t.id=='museum'){const s=st('fateh');for(let i=0;i<6;i++)pts.push(at(s.x-11+i*4.4,s.z+(i%2?-4:4),{r:1.5,dy:3}))}
 if(t.id=='water')for(const n of['Gomukh Kund','Hathi Kund','Ghee Ki Baori']){const w=T.waters.find(w=>w.n==n);let cx=0,cz=0;for(const q of w.p){cx+=q[0];cz+=q[1]}cx/=w.p.length;cz/=w.p.length;pts.push(at(cx,cz,{y:w.y,r:Math.max(4,Math.min(w.bb[1]-w.bb[0],w.bb[3]-w.bb[2])*.4),dy:.9}))}
 if(t.id=='beacons'){const g=B.gatePos[6],bs=Object.entries(B.tops).filter(e=>e[0][0]=='b').map(e=>e[1]).filter(b=>Math.hypot(b[0]-g.x,b[2]-g.z)<430).sort((a,b)=>Math.hypot(a[0]-g.x,a[2]-g.z)-Math.hypot(b[0]-g.x,b[2]-g.z));const pk=[];for(const b of bs){if(pk.every(q=>Math.hypot(q[0]-b[0],q[2]-b[2])>55))pk.push(b);if(pk.length==6)break}for(const b of pk)pts.push(at(b[0],b[2],{y:b[1],r:3.4,dy:1.8,fire:1}))}
 if(t.id=='message'){const g=B.gatePos[6];pts.push(at(g.x+9,g.z+11,{r:5}))}
 if(t.id=='sevengates'){ordered=true;for(const g of B.gatePos.slice(0,7))pts.push(at(g.x,g.z,{r:2.6,dy:5,name:g.n}))}
 if(t.id=='basket'){ordered=true;const s=st('kumbhapalace');pts.push(at(s.x+36,s.z-21,{r:5}));for(const g of B.gatePos.slice(0,7).reverse())pts.push(at(g.x,g.z,{r:2.6,dy:5,name:g.n}))}
 if(t.id=='longrun'){ordered=true;for(const id of['vijay','kumbhapalace','ratan']){const s=st(id);pts.push(at(s.x+s.hx+6,s.z,{r:9,dy:8,name:PLACES[id].n}))}const g=B.gatePos[7];pts.push(at(g.x,g.z,{r:4,dy:6,name:g.n}))}
 if(t.back||t.kind=='water')pts.push(at(p.x,p.z,{r:2.6,back:1,name:p.d.n}));
 // fair time: a fast squirrel's run along the legs, plus the climbing, times the tier's margin
 let L=0,cx=p.x,cz=p.z,cy=p.y;const left=pts.filter(q=>!q.back),ord=[];while(left.length){let bi=0;if(!ordered){let bd=1e9;left.forEach((q,i)=>{const d=Math.hypot(q.x-cx,q.z-cz);if(d<bd){bd=d;bi=i}})}const q=left.splice(bi,1)[0];L+=Math.hypot(q.x-cx,q.z-cz)/9.4+(['top','beacons','bells'].includes(t.kind)?Math.max(0,q.y-cy)/2.6:0)+1.2;cx=q.x;cz=q.z;cy=q.y;ord.push(q)}if(pts.at(-1)?.back)L+=Math.hypot(p.x-cx,p.z-cz)/9.4+1.2;
 return{def:t,person:p,pts,ordered,i:0,n:0,time:Math.round((L*TIERS[t.tier].k+6)/5)*5,left:0,hawkT:14}}
function startTask(p){const k=buildTask(p);k.left=k.time;G.task=k;G.mode='play';sfx(p.d.task.tier>=2?'conch':'start');toast(k.def.title+' · '+fmtT(k.time));$('#task').hidden=false;$('#tkT').textContent=k.def.title;lock();refreshMarkers()}
function endTask(win,why){const k=G.task;if(!k)return;G.task=null;$('#task').hidden=true;$('#warn').hidden=true;refreshMarkers();if(win){const used=k.time-k.left,o=S.tasks[k.def.id];S.tasks[k.def.id]={best:o?Math.min(o.best,used):used};save();sfx('win');toast('Done in '+fmtT(used)+'!');card(k.def.title+' · complete',k.person.d.n,k.def.win+'<br><i>Royal seals: '+Object.keys(S.tasks).length+' of '+PEOPLE.length+'. Rank: '+rank()+'</i>',14)}else{sfx('fail');toast(why||'Time is up. Speak to '+k.person.d.n+' to try again.')}hud(true)}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
const rank=()=>{const n=Object.keys(S.tasks).length;return RANKS.filter(r=>n>=r[0]).at(-1)[1]};
function setupMarkers(){const g=new THREE.CylinderGeometry(.22,.22,60,8,1,true);g.translate(0,30,0);for(let i=0;i<8;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffc83a,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));const ic=new THREE.Mesh(new THREE.OctahedronGeometry(.16),new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xff9a00,emissiveIntensity:1.5}));m.add(ic);m.visible=false;scene.add(m);beams.push({m,ic})}
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.35,-.9,0,.15,0,0,.12,0,0,-.35,0,0,.12,.9,0,.15],3));hg.computeVertexNormals();hawk={m:new THREE.Mesh(hg,new THREE.MeshBasicMaterial({color:0x2a2018,side:THREE.DoubleSide})),ring:new THREE.Mesh(new THREE.RingGeometry(1.9,2.2,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.8,depthTest:false})),t:-1};hawk.m.visible=hawk.ring.visible=false;scene.add(hawk.m,hawk.ring)}
function refreshMarkers(){const k=G.task;let list=[];if(k)list=k.ordered?k.pts.slice(k.i,k.i+2):k.pts.filter(q=>!q.hit&&(!q.back||k.pts.every(o=>o.hit||o.back)));beams.forEach((b,i)=>{const q=list[i];b.m.visible=!!q;if(q){b.m.position.set(q.x,q.y,q.z);b.m.material.opacity=k.ordered&&i?.12:.34;b.ic.position.y=.5}})}
function updateTask(dt){const k=G.task;if(!k)return;k.left-=dt;const hit=q=>{const d=Math.hypot(q.x-P.x,q.z-P.z);return d<q.r&&Math.abs(P.y-q.y)<q.dy};let ch=false;
 if(k.ordered){const q=k.pts[k.i];if(q&&hit(q)){q.hit=1;k.i++;ch=true;if(q.name)toast(q.name)}}else for(const q of k.pts){if(q.hit||!hit(q))continue;if(q.back&&!k.pts.every(o=>o.hit||o.back))continue;q.hit=1;ch=true;if(q.bell){q.bell.t=1;sfx('bell',560+R(160))}if(q.fire)lightFire(q);if(k.def.kind=='water')sfx('splash')}
 if(ch){sfx('cp');refreshMarkers();if(k.pts.every(q=>q.hit))return endTask(true)}
 if(k.left<=0)return endTask(false);
 const n=k.pts.filter(q=>q.hit).length;$('#tkC').textContent=n+' of '+k.pts.length+' · '+TIERS[k.def.tier].n;$('#tkBar').style.width=clamp(k.left/k.time*100,0,100)+'%';$('#tkTime').textContent=fmtT(k.left);$('#tkTime').style.color=k.left<10?'#ff6a5a':'';
 // hawks hunt during the hardest tasks
 if(k.def.tier>=2){k.hawkT-=dt;if(k.hawkT<=0&&hawk.t<0){k.hawkT=k.def.tier==3?R(11,16):R(17,25);hawk.t=0;hawk.x=P.x+P.vx*.9;hawk.z=P.z+P.vz*.9;hawk.y=floorAt(hawk.x,hawk.z);sfx('hawk');$('#warn').hidden=false}}}
function updateHawk(dt){if(hawk.t<0)return;hawk.t+=dt;const u=hawk.t/1.9;hawk.ring.visible=u<1;hawk.ring.position.set(hawk.x,Math.max(hawk.y,roofAt(hawk.x,hawk.z))+.06,hawk.z);hawk.ring.scale.setScalar(1.4-.4*Math.min(u,1));hawk.m.visible=true;const a=u<1?1-u:u-1;hawk.m.position.set(hawk.x+a*16,hawk.ring.position.y+.3+a*a*26,hawk.z-a*9);hawk.m.rotation.set(u<1?.9:-.5,-1,Math.sin(hawk.t*14)*.3);
 if(u>=1&&!hawk.struck){hawk.struck=1;$('#warn').hidden=true;const cover=B.ceil(P.x,P.z,P.y+.3)<P.y+14||P.swim;if(Math.hypot(P.x-hawk.x,P.z-hawk.z)<2.3&&!cover&&G.task){G.task.left-=6;P.stun=.9;P.vy=4;sfx('hit');toast('A hawk! You lose 6 seconds')}}
 if(u>2){hawk.t=-1;hawk.struck=0;hawk.m.visible=false}}
function lightFire(q){const m=new THREE.Mesh(new THREE.ConeGeometry(.5,1.5,7),new THREE.MeshBasicMaterial({color:0xffa020,transparent:true,opacity:.9,fog:false}));m.position.set(q.x,q.y+.75,q.z);scene.add(m);fires.push(m)}
// ---------------------------------------------------------------- peanuts
function setupNuts(){reseed(99);const add=(x,y,z)=>{if(B.solidAt(x,y+.12,z)||B.solidAt(x+.2,y+.12,z)||B.solidAt(x-.2,y+.12,z)||B.solidAt(x,y+.12,z+.2)||B.solidAt(x,y+.12,z-.2))return;if(nuts.every(n=>Math.hypot(n.x-x,n.z-z)>3))nuts.push({x,y:y+.07,z,i:nuts.length})};
 for(const s of SITES){let by=-1e9,bx,bz;for(let k=0;k<7;k++){const x=s.x+R(-s.hx,s.hx)*.8,z=s.z+R(-s.hz,s.hz)*.8,y=roofAt(x,z);if(y>by){by=y;bx=x;bz=z}}add(bx,by,bz);const x=s.x+R(-s.hx,s.hx),z=s.z+R(-s.hz,s.hz);add(x,floorAt(x,z),z)}
 trees.spots.forEach((t,i)=>{if(t[3]<2&&i%9==0)add(t[0],t[2],t[1])});Object.entries(B.tops).forEach(([k,b],i)=>{if(k[0]=='b'&&i%4==0)add(b[0]+1,roofAt(b[0]+1,b[2]),b[2])});B.gatePos.forEach(g=>add(g.x,roofAt(g.x,g.z),g.z));
 const g1=new THREE.SphereGeometry(.03,8,6),g2=g1.clone();g1.translate(0,0,-.022);g2.translate(0,0,.022);g1.scale(1,1,1.2);const g=new THREE.BufferGeometry();const pa=[...g1.toNonIndexed().attributes.position.array,...g2.toNonIndexed().attributes.position.array];g.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));g.computeVertexNormals();
 nutMesh=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xd9a860,roughness:.7,emissive:0x8a5a10,emissiveIntensity:.5}),nuts.length);nutMesh.frustumCulled=false;scene.add(nutMesh);G.nuts=nuts}
const nd=new THREE.Object3D();function updateNuts(t){for(const n of nuts){const got=S.nuts.includes(n.i);if(!got&&Math.hypot(n.x-P.x,n.z-P.z)<.55&&Math.abs(n.y-P.y)<.8){S.nuts.push(n.i);save();sfx('nut');toast('Peanut! '+S.nuts.length+' of '+nuts.length);hud(true)}nd.position.set(n.x,got?-999:n.y+.04+Math.sin(t*2+n.i)*.025,n.z);nd.rotation.set(.4,t*1.5+n.i,0);nd.scale.setScalar(1.5);nd.updateMatrix();nutMesh.setMatrixAt(n.i,nd.matrix)}nutMesh.instanceMatrix.needsUpdate=true}
// ---------------------------------------------------------------- moving
let joy={x:0,y:0},stepT=0,camD=1.1,bob=0,chk=0,near=null,lastPlace='';
function move(dt){const K=G.K,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-joy.y,s=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,run=K.ShiftLeft||K.ShiftRight||P.run;
 let mx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s,mz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
 P.stun=Math.max(0,P.stun-dt);P.noClimb=Math.max(0,(P.noClimb||0)-dt);const top=(P.swim?2.6:run?10.5:5.6)*(P.stun?.25:1),acc=P.ground||P.swim?13:3.2;P.vx=damp(P.vx,mx*top,acc,dt);P.vz=damp(P.vz,mz*top,acc,dt);
 if((K.Space||G.jump)&&!G.jumped){if(P.ground||P.swim){P.vy=P.swim?3.6:5.3;P.ground=false;G.jumped=1;sfx('jump')}else if(P.climb>0&&P.cn){P.vx+=P.cn.nx*5.5;P.vz+=P.cn.nz*5.5;P.vy=4.6;P.climb=0;G.jumped=1;sfx('jump')}}if(!K.Space&&!G.jump)G.jumped=0;
 const n=Math.max(1,Math.ceil(Math.hypot(P.vx,P.vz,P.vy)*dt/.085)),h=dt/n;
 for(let i=0;i<n;i++){if(P.over>0&&P.cn){P.over-=h;const d=P.vx*P.cn.nx+P.vz*P.cn.nz;if(d<0){P.vx-=d*P.cn.nx;P.vz-=d*P.cn.nz}}P.x+=P.vx*h;P.z+=P.vz*h;const hit=B.push(P,RAD,HGT,STEP);
  if(hit&&ml>.2&&-(mx*hit.nx+mz*hit.nz)>.3&&!hit.c.noclimb&&!(P.noClimb>0)){P.climb=.16;P.cn=hit}
  if(P.climb>0){P.climb-=h;P.vy=3.4*(P.stun?.3:1)}else P.vy=Math.max(-15,P.vy-GRAV*h);
  P.y+=P.vy*h;const cy=B.ceil(P.x,P.z,P.y+HGT*.5);if(P.y+HGT>cy){P.y=cy-HGT;if(P.vy>0)P.vy=0;if(P.climb>0&&P.cn){let ok=0;for(let d=.2;d<1.25;d+=.15){const x2=P.x+P.cn.nx*d,z2=P.z+P.cn.nz*d;if(!B.solidAt(x2,P.y+.12,z2)&&B.ceil(x2,z2,P.y+HGT*.5)>P.y+HGT+.4){P.x=x2;P.z=z2;P.climb=.4;P.over=.4;ok=1;break}}if(!ok)for(let dy=.2;dy<1.35;dy+=.1){const y2=P.y+HGT+dy;if(!B.solidAt(P.x,y2,P.z)&&!B.solidAt(P.x,y2+HGT,P.z)){P.y=y2;P.climb=.2;ok=1;break}}if(!ok){P.climb=0;P.noClimb=.8}}}
  const gy=Math.max(T.getH(P.x,P.z),B.ground(P.x,P.z,P.y,STEP));const w=P.y<gy+1.2||P.swim?waterAt(P.x,P.z):null;
  if(w&&P.y<w.y-.07&&gy<w.y-.12){if(!P.swim){P.swim=true;sfx('splash')}P.y=damp(P.y,w.y-.07,10,h);P.vy=Math.max(P.vy,0)*.5;P.ground=false}else{if(P.swim)P.swim=false;
   if(P.y<=gy){if(P.vy<-5)sfx('land');P.y=gy;P.vy=Math.max(0,P.vy);P.ground=true}else P.ground=P.y-gy<.03}}
 P.x=clamp(P.x,X0+30,X1-30);P.z=clamp(P.z,Z0+30,Z1-30);P.speed=Math.hypot(P.vx,P.vz);
 if((P.ground||P.climb>0)&&(P.speed>1||P.climb>0)){stepT-=dt*(P.climb>0?5:P.speed);if(stepT<0){stepT=.75;const m=T.maskAt(P.x,P.z);sfx('step',m[1]>80||m[0]>80?1:0,.6)}}}
function cam(dt){const tp=S.view==1;bob+=dt*(4+P.speed*1.9);const b=(P.ground?Math.abs(Math.sin(bob))*.016*clamp(P.speed/9,0,1):0);
 const ex=P.x,ey=P.y+.17+b,ez=P.z;camera.rotation.set(P.pitch,P.yaw,tp?0:Math.sin(bob)*.012*clamp(P.speed/9,0,1));
 if(tp){const cp=Math.cos(P.pitch),dx=Math.sin(P.yaw)*cp,dy=-Math.sin(P.pitch),dz=Math.cos(P.yaw)*cp;let d=1.15;for(let i=1;i<=8;i++){const t=i/8*1.15,x=ex+dx*t,y=ey+.12+dy*t,z=ez+dz*t;if(B.solidAt(x,Math.max(y,T.getH(x,z)+.1),z)){d=Math.max(.12,t-.16);break}}camD=d<camD?d:damp(camD,d,6,dt);const cx=ex+dx*camD,cz=ez+dz*camD;camera.position.set(cx,Math.max(ey+.12+dy*camD,T.getH(cx,cz)+.12),cz)}
 else camera.position.set(ex-Math.sin(P.yaw)*.07,ey,ez-Math.cos(P.yaw)*.07);
 sq.group.visible=tp;sq.group.position.set(P.x,P.y,P.z);const cl=P.climb>0&&P.cn;sq.group.rotation.y=cl?Math.atan2(P.cn.nx,P.cn.nz):P.speed>.4?Math.atan2(-P.vx,-P.vz):sq.group.rotation.y;sq.group.rotation.x=damp(sq.group.rotation.x,cl?1.45:0,12,dt);
 if(cl){sq.group.position.x+=P.cn.nx*-.06;sq.group.position.z+=P.cn.nz*-.06;sq.group.position.y+=.08}
 sq.update(dt,{speed:P.swim?P.speed*2:P.speed,ground:P.ground||P.swim,climb:cl,t:G.t});paws.update(dt,P.speed,cl,!tp&&(P.speed>.5||cl))}
// ---------------------------------------------------------------- hud, cards, panels
let toastT=0,cardT=0;const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('on');toastT=2.8};
function card(title,sub,html,sec=11){const e=$('#card');e.innerHTML=`<b>${title}</b><i>${sub}</i><p>${html}</p>`;e.hidden=false;cardT=sec}
function hud(force){$('#sP').textContent='Places '+S.disc.length+'/'+(Object.keys(PLACES).length+8);$('#sN').textContent='Peanuts '+S.nuts.length+'/'+nuts.length;$('#sS').textContent='Seals '+Object.keys(S.tasks).length+'/'+PEOPLE.length;$('#rank').textContent=rank()}
function discover(){let best=null,bd=1e9;for(const s of SITES){const pl=PLACES[s.id];if(!pl)continue;const d=Math.hypot(s.x-P.x,s.z-P.z);if(d<pl.r+Math.max(s.hx,s.hz)*.5&&d<bd){bd=d;best={id:s.id,n:pl.n,hi:pl.hi,era:pl.era,t:pl.t}}}
 if(!best)for(const g of B.gatePos){if(Math.hypot(g.x-P.x,g.z-P.z)<9){const[hi,t]=GATES[g.n].split(' · ');best={id:'g:'+g.n,n:g.n,hi,era:'gate',t}}}
 const nm=best?best.n:P.y<-20?'The gate road':'Chittorgarh Fort';if(nm!=lastPlace){lastPlace=nm;$('#place').textContent=nm;$('#sub').textContent=best?best.hi+' · '+best.era:'चित्तौड़गढ़ · Rajasthan'}
 if(best&&!S.disc.includes(best.id)){S.disc.push(best.id);save();sfx('discover');card(best.n,best.hi+' · '+best.era,pic(best.id)+best.t,WIKI[best.id]?16:11);say(best.n+'. '+best.t);toast('Discovered: '+best.n);hud(true)}
 // who is near
 near=null;let nd2=3.4;for(const p of people){const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<nd2&&Math.abs(P.y-p.y)<3){nd2=d;near=p}}const pr=$('#prompt');if(near&&G.mode=='play'&&!G.task){pr.innerHTML=(TOUCH?'Tap Do':'Press <b>E</b>')+' · speak with '+near.d.n;pr.classList.add('on')}else if(G.task&&G.mode=='play'&&TOUCH==false&&G.task.left>G.task.time-6){pr.innerHTML='Follow the golden beams · <b>X</b> gives up';pr.classList.add('on')}else pr.classList.remove('on')}
function talk(p){if(!p)return;G.mode='dialog';unlock();{const d=Math.max(.6,Math.hypot(P.x-p.x,P.z-p.z));P.yaw=Math.atan2(P.x-p.x,P.z-p.z);P.pitch=clamp(Math.atan2(p.y+1.25-P.y,d),-.3,1.1);P.vx=P.vz=0}const d=p.d,t=d.task,tr=TIERS[t.tier],k=buildTask(p),o=S.tasks[t.id];if(!S.met.includes(d.id)){S.met.push(d.id);save()}
 $('#dlg').innerHTML=`<h3>${d.n}<span>${d.hi}</span></h3><em>${d.era}</em><p>"${d.say}"</p><div class="tk"><span class="tier" style="background:${tr.c}">${tr.n}</span><b>${t.title}</b> · ${fmtT(k.time)}${o?' · your best '+fmtT(o.best)+' ✓':''}<p>${t.ask}</p></div><div class="btns"><button class="go" id="dGo">${o?'Do it again':'I will do it'}<kbd>Enter</kbd></button><button id="dNo">Not now<kbd>Esc</kbd></button></div>`;$('#dlg').hidden=false;say(d.say+' '+t.ask);
 $('#dGo').onclick=()=>{closeDlg();startTask(p)};$('#dNo').onclick=()=>{closeDlg();lock()}}
function closeDlg(){$('#dlg').hidden=true;hush();G.mode='play'}
function closeP(){$('#panel').hidden=true;G.mode='play'}G.closeP=closeP;
function panel(title,html){G.mode='panel';unlock();const e=$('#panel');e.innerHTML=`<button class="x">Close<kbd>Esc</kbd></button><h2>${title}</h2>`+html;e.hidden=false;e.querySelector('.x').onclick=()=>{closeP();lock()};return e}
let bigMap;const MS=.5,mapXY=(x,z)=>[(x-X0-250)*MS,(z-Z0-200)*MS];
function drawBigMap(){const w=(X1-X0-480)*MS,h=(Z1-Z0-420)*MS;bigMap=document.createElement('canvas');bigMap.width=w;bigMap.height=h;const g=bigMap.getContext('2d');g.fillStyle='#2a2216';g.fillRect(0,0,w,h);const path=(p,close)=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...mapXY(q[0],q[1])));close&&g.closePath()};
 path(map.outline,1);g.fillStyle='#5a5136';g.fill();path(map.wall,1);g.fillStyle='#7d7350';g.fill();g.strokeStyle='#e7c873';g.lineWidth=1.6;g.stroke();
 for(const wt of T.waters){path(wt.p,1);g.fillStyle='#3f7ea8';g.fill()}g.lineCap='round';for(const r of map.roads){path(r.p);g.strokeStyle=r.k=='r'?'#3a3428':'#a8946a';g.lineWidth=r.k=='r'?1.8:.8;g.stroke()}path(T.ramp);g.strokeStyle='#d9c08a';g.lineWidth=2.2;g.stroke();
 for(const s of SITES){const[x,y]=mapXY(s.x,s.z);g.save();g.translate(x,y);g.rotate(-(s.yaw||0));g.fillStyle='#c9a06a';g.fillRect(-s.hx*MS,-s.hz*MS,s.hx*2*MS,s.hz*2*MS);g.restore()}for(const gt of B.gatePos){const[x,y]=mapXY(gt.x,gt.z);g.fillStyle='#e7c873';g.fillRect(x-2.5,y-2.5,5,5)}}
function miniMap(){const c=$('#mini'),g=c.getContext('2d'),R0=95,[px,py]=mapXY(P.x,P.z);g.clearRect(0,0,180,180);g.save();g.beginPath();g.arc(90,90,90,0,7);g.clip();g.drawImage(bigMap,px-R0*MS,py-R0*MS,R0*2*MS,R0*2*MS,0,0,180,180);const sc=90/R0,dot=(x,z,c2,r=4)=>{const dx=(x-P.x)*sc,dz=(z-P.z)*sc,l=Math.hypot(dx,dz),k=l>84?84/l:1;g.fillStyle=c2;g.beginPath();g.arc(90+dx*k,90+dz*k,r,0,7);g.fill()};
 for(const p of people)dot(p.x,p.z,done(p.d.task.id)?'#7fd67f':'#ffd166',3.5);if(G.task)for(const q of(G.task.ordered?G.task.pts.slice(G.task.i,G.task.i+1):G.task.pts.filter(q=>!q.hit)))dot(q.x,q.z,'#ff5a4a',5);
 g.translate(90,90);g.rotate(-P.yaw);g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3);g.lineTo(-6,7);g.closePath();g.fill();g.stroke();g.restore();
 const a=((-P.yaw*180/Math.PI)%360+360)%360;$('#compass').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(a/45)%8]+' · '+{dawn:'Morning',noon:'Noon',gold:'Evening',night:'Night'}[S.time]}
function showMap(){const e=panel('Map of the fort','<p style="font-size:13px;color:#cdbb92;margin-bottom:6px">North is to the right. Real layout from OpenStreetMap, at half distance. Click a place you have discovered to go there.</p><canvas id="bm"></canvas>'),c=e.querySelector('#bm'),W=bigMap.height,H=bigMap.width;c.width=W;c.height=H;const g=c.getContext('2d');
 const tr=(x,z)=>{const[u,v]=mapXY(x,z);return[W-v,u]};g.save();g.translate(W,0);g.rotate(Math.PI/2);g.drawImage(bigMap,0,0);g.restore();g.font='600 13px sans-serif';g.textAlign='center';
 for(const s of SITES){const pl=PLACES[s.id];if(!pl)continue;const[x,y]=tr(s.x,s.z),k=S.disc.includes(s.id);g.fillStyle=k?'#f3d489':'#8a7d60';g.beginPath();g.arc(x,y,k?5:3,0,7);g.fill();if(k&&pl.r>=20){g.fillStyle='#000a';g.fillText(pl.n,x+1,y-8);g.fillStyle='#fff3cf';g.fillText(pl.n,x,y-9)}}
 for(const p of people){const[x,y]=tr(p.x,p.z);g.fillStyle=done(p.d.task.id)?'#7fd67f':'#ffd166';g.fillRect(x-3,y-3,6,6)}const[x,y]=tr(P.x,P.z);g.fillStyle='#ff5a4a';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.strokeStyle='#fff';g.stroke();
 c.onclick=ev=>{const r=c.getBoundingClientRect(),cx=(ev.clientX-r.left)/r.width*W,cy=(ev.clientY-r.top)/r.height*H;let b=null,bd=26;for(const s of SITES){if(!S.disc.includes(s.id))continue;const[x2,y2]=tr(s.x,s.z),d=Math.hypot(x2-cx,y2-cy);if(d<bd){bd=d;b=s}}if(b){if(G.task)return toast('Finish or give up the task first');closeP();travel(b)}}}
function travel(s){$('#fade').classList.add('on');setTimeout(()=>{const c=Math.cos(s.yaw||0),sn=Math.sin(s.yaw||0),d=s.hz+4;P.x=s.x+d*sn;P.z=s.z+d*c;P.y=floorAt(P.x,P.z)+.1;P.vx=P.vz=P.vy=0;P.yaw=Math.atan2(P.x-s.x,P.z-s.z);P.pitch=.15;sq.group.rotation.y=P.yaw;$('#fade').classList.remove('on');lock()},420)}G.travel=travel;
function showJournal(){const rows=SITES.filter(s=>PLACES[s.id]).map(s=>{const p=PLACES[s.id],k=S.disc.includes(s.id);return`<div class="row${k?'':' off'}"><b>${k?p.n:'Not yet found'}<small>${k?p.hi+' · '+p.era:''}</small></b><span>${k?pic(s.id)+p.t:'Somewhere in the fort.'}</span></div>`}).join('');const gates=B.gatePos.map(g=>{const k=S.disc.includes('g:'+g.n);return`<div class="row${k?'':' off'}"><b>${g.n}</b><span>${k?GATES[g.n]:'A gate you have not passed yet.'}</span></div>`}).join('');
 panel('Journal · '+S.disc.length+' places found',`<div class="row"><b>Chittorgarh Fort<small>चित्तौड़गढ़ दुर्ग</small></b><span>${pic('fort')}A hill fort on a plateau about 180 m above the plain of the Berach and Gambhiri rivers. Capital of Mewar for about eight centuries. It was besieged three times: by Alauddin Khalji in 1303, Bahadur Shah of Gujarat in 1535 and Akbar in 1567 to 1568. UNESCO World Heritage since 2013.</span></div>`+rows+gates)}
function showTasks(){panel('Tasks · '+Object.keys(S.tasks).length+' of '+PEOPLE.length+' seals · '+rank(),PEOPLE.map(d=>{const t=d.task,o=S.tasks[t.id],met=S.met.includes(d.id),tr=TIERS[t.tier],s=SITES.find(s=>s.id==d.at[0]);return`<div class="row"><b>${t.title}<small style="color:${tr.c}">${tr.n}${o?' · best '+fmtT(o.best)+' ✓':''}</small></b><span>${d.n} (${d.era}). ${met?t.ask:'Find '+(d.n.startsWith('The')?'':'')+d.n+' near '+(s?PLACES[s.id].n:d.at[0]=='@rampol'?'Ram Pol':'Padan Pol, at the foot of the gate road')+'.'}</span></div>`}).join(''))}
function showMenu(){const e=panel('Menu',`<div class="opt"><span>Picture</span>${['low','med','high'].map(q=>`<button data-q="${q}" class="${q==qn?'on':''}">${{low:'Fast',med:'Balanced',high:'Best'}[q]}</button>`).join('')}</div>
 <div class="opt"><span>Time of day</span>${Object.keys(TIMES).map(k=>`<button data-t="${k}" class="${k==S.time?'on':''}">${{dawn:'Morning',noon:'Noon',gold:'Evening',night:'Night'}[k]}</button>`).join('')}</div>
 <div class="opt"><span>Sound</span><button id="oM" class="${A.music?'on':''}">Music</button><button id="oV" class="${A.voice?'on':''}">Spoken guide</button><input id="oVol" type="range" min="0" max="1" step=".05" value="${A.vol}"></div>
 <div class="opt"><button id="oR">Back to Ram Pol</button><button id="oX">Erase my progress</button></div>
 <p style="font-size:13px;line-height:1.5;color:#cdbb92"><b style="color:#f3d489">Keys</b> W A S D move · mouse look · Shift sprint · Space jump (from a wall: leap off) · run into a wall to climb · E talk · V view · T time · M map · J journal · K tasks · Q chirp · X give up a task.<br><br><b style="color:#f3d489">Credits</b> Created and made by Parikshit Khanna. Map layout © OpenStreetMap contributors (ODbL), used at half distance. Built with three.js (MIT), n8ao (ISC) and the Baloo 2 font (OFL). Stone, plaster, bark and ground textures are from Poly Haven (CC0). Photographs on the history cards are from Wikimedia Commons, each credited on its card (CC BY or CC BY-SA). Models and sounds are generated in code. Buildings are likenesses, not surveys; the characters' requests are fiction set around real history. Not an official guide.</p>`);
 e.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{S.q=b.dataset.q;save();location.search='?q='+b.dataset.q});e.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{setTime(b.dataset.t);showMenu()});
 e.querySelector('#oM').onclick=()=>{setMusic(!A.music);showMenu()};e.querySelector('#oV').onclick=()=>{A.voice=!A.voice;if(!A.voice)hush();showMenu()};e.querySelector('#oVol').oninput=ev=>setVol(+ev.target.value);e.querySelector('#oR').onclick=()=>{if(G.task)endTask(false,'Task given up');spawn();closeP();lock()};e.querySelector('#oX').onclick=()=>{localStorage.removeItem(SAVE);location.reload()}}
function setTime(k){S.time=k;save();E.setTime(TIMES[k]);A.nightQuiet=k=='night';toast({dawn:'Morning',noon:'Noon',gold:'Evening',night:'Night'}[k])}G.setTime=setTime;
// ---------------------------------------------------------------- input
const lock=()=>{if(!TOUCH&&G.mode=='play'&&!document.pointerLockElement)canvas.requestPointerLock?.()?.catch?.(()=>{})},unlock=()=>document.exitPointerLock?.();
let drag=null;canvas.addEventListener('mousedown',e=>{if(G.mode!='play')return;initAudio();if(!document.pointerLockElement){lock();drag=[e.clientX,e.clientY]}});addEventListener('mouseup',()=>drag=null);
addEventListener('mousemove',e=>{if(G.mode!='play')return;let dx=0,dy=0;if(document.pointerLockElement==canvas){dx=e.movementX;dy=e.movementY}else if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];drag=[e.clientX,e.clientY]}P.yaw-=dx*.0023;P.pitch=clamp(P.pitch-dy*.0023,-1.45,1.45)});
const act=a=>{sfx('click');if(a=='view'){G.setView(S.view?0:1);toast(S.view?'Third person view':'First person: squirrel\'s eyes')}if(a=='time'){const ks=Object.keys(TIMES);setTime(ks[(ks.indexOf(S.time)+1)%ks.length])}if(a=='map')showMap();if(a=='journal')showJournal();if(a=='tasks')showTasks();if(a=='menu')showMenu()};
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{if(G.mode=='panel')closeP();if(G.mode=='play')act(b.dataset.a)});
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;G.K[e.code]=1;if(e.repeat)return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();
 if(G.mode=='dialog'){if(e.code=='Enter'||e.code=='KeyE')$('#dGo').click();if(e.code=='Escape')$('#dNo').click();return}
 if(G.mode=='panel'){if(['Escape','KeyM','KeyJ','KeyK','KeyP'].includes(e.code)){closeP();lock()}return}
 if(G.mode!='play')return;const m={KeyV:'view',KeyT:'time',KeyM:'map',KeyJ:'journal',KeyK:'tasks',KeyP:'menu'}[e.code];if(m)act(m);
 if(e.code=='KeyE'&&near&&!G.task)talk(near);if(e.code=='KeyQ')sfx('chirp');if(e.code=='KeyX'&&G.task)endTask(false,'Task given up')});
addEventListener('keyup',e=>{G.K[e.code]=0});addEventListener('blur',()=>{G.K={}});
if(TOUCH){$('#touch').hidden=false;const j=$('#joy'),nb=j.firstElementChild;let jid=null,lid=null,lp=null;const jm=t=>{const r=j.getBoundingClientRect(),x=(t.clientX-r.left-r.width/2)/(r.width/2),y=(t.clientY-r.top-r.height/2)/(r.height/2),l=Math.max(1,Math.hypot(x,y));joy.x=x/l;joy.y=y/l;nb.style.transform=`translate(${joy.x*36}px,${joy.y*36}px)`};
 addEventListener('touchstart',e=>{initAudio();for(const t of e.changedTouches){if(t.target.closest('#joy')){jid=t.identifier;jm(t)}else if(t.target==canvas&&lid===null){lid=t.identifier;lp=[t.clientX,t.clientY]}}},{passive:false});
 addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===jid)jm(t);if(t.identifier===lid&&G.mode=='play'){P.yaw-=(t.clientX-lp[0])*.006;P.pitch=clamp(P.pitch-(t.clientY-lp[1])*.006,-1.45,1.45);lp=[t.clientX,t.clientY]}}e.target==canvas&&e.preventDefault()},{passive:false});
 const te=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;joy.x=joy.y=0;nb.style.transform=''}if(t.identifier===lid)lid=null}};addEventListener('touchend',te);addEventListener('touchcancel',te);
 const hold=(id,f)=>{const b=$(id);b.addEventListener('touchstart',e=>{e.preventDefault();f(1)},{passive:false});b.addEventListener('touchend',()=>f(0))};hold('#tJump',v=>G.jump=v);hold('#tDo',v=>{if(v&&near&&!G.task&&G.mode=='play')talk(near)});$('#tRun').addEventListener('touchstart',e=>{e.preventDefault();P.run=!P.run;e.currentTarget.classList.toggle('on',P.run)},{passive:false})}
document.querySelectorAll('#vrow button').forEach(b=>{b.classList.toggle('on',+b.dataset.v==S.view);b.onclick=()=>{S.view=+b.dataset.v;save();document.querySelectorAll('#vrow button').forEach(x=>x.classList.toggle('on',x==b))}});
function start(){initAudio();G.setView(S.view);$('#title').style.display='none';$('#hud').hidden=false;G.mode='play';hud(true);lock();if(!S.disc.length)card('Chittorgarh Fort','चित्तौड़गढ़ दुर्ग · Rajasthan',pic('fort')+'You stand on the old gate road, just below Ram Pol, the seventh gate. Go through it. Gold marks show people who need a squirrel\'s help.',12)}
$('#go').onclick=start;G.start=start;G.talk=talk;G.startTask=startTask;G.endTask=endTask;
// ---------------------------------------------------------------- loop
let hudT=0,fa=0,ft=16,prN=Q.pr;
function sim(dt){G.t+=dt;if(G.mode=='play')move(dt);cam(dt);E.update(dt,G.t,camera.position);trees.wind.value=G.t;trees.update(camera.position);grass.update(G.t,camera.position,P);animals.update(dt,G.t,P);updateNuts(G.t);updateHawk(dt);if(G.mode=='play')updateTask(dt);
 for(const p of people){const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<40){const want=Math.atan2(P.x-p.x,P.z-p.z)+Math.PI;if(d<9)p.m.g.rotation.y+=angd(p.m.g.rotation.y,want)*Math.min(1,dt*3);p.m.body.rotation.z=Math.sin(G.t*.9+p.ph)*.012;p.m.head.rotation.x=d<6?clamp((p.y+1.6-P.y-.2)/Math.max(d,.5)*.5,-.2,.75):0;p.m.head.rotation.y=Math.sin(G.t*.5+p.ph)*.12}p.m.mk.rotation.y=G.t*2;p.m.mk.position.y=2.25+Math.sin(G.t*2+p.ph)*.06;p.m.mk.material.color.set(done(p.d.task.id)?0x7fd67f:0xffc83a);p.m.mk.material.emissive.set(done(p.d.task.id)?0x208a20:0xffa000);p.m.mk.visible=!G.task||G.task.person==p}
 for(const b of beams)if(b.m.visible){b.ic.rotation.y=G.t*3;b.ic.position.y=.55+Math.sin(G.t*4)*.08}for(const f of fires){f.scale.set(1+Math.sin(G.t*13+f.position.x)*.15,1+Math.sin(G.t*17)*.2,1)}
 G.flags.forEach((f,i)=>{f.rotation.y=.6+Math.sin(G.t*1.6+i)*.5;f.scale.y=1+Math.sin(G.t*7+i)*.08});for(const b of B.bells)if(b.t>0)b.t-=dt;
 // the nearest temple lamp becomes a real light at dusk and indoors
 chk-=dt;if(chk<0){chk=.3;discover();let bl=null,bd=14;for(const l of B.lamps){const d=Math.hypot(l[0]-P.x,l[2]-P.z,l[1]-P.y);if(d<bd){bd=d;bl=l}}if(bl){E.lamp.position.set(bl[0],bl[1]+.25,bl[2]);E.lamp.intensity=lerp(5,16,E.night)*(1+Math.sin(G.t*11)*.06)}else E.lamp.intensity=0}
 toastT-=dt;if(toastT<0)$('#toast').classList.remove('on');if(cardT>0){cardT-=dt;if(cardT<=0)$('#card').hidden=true}hudT-=dt;if(hudT<0){hudT=.12;miniMap()}}
G.sim=sim;G.setView=v=>{S.view=v;save();camera.fov=v?66:80;camera.updateProjectionMatrix()};G.simTask=updateTask;G.sites=SITES;G.render=()=>{if(composer){if(G.grade){G.grade.uniforms.uT.value=G.t%10;G.grade.uniforms.uN.value=E.night}composer.render()}else renderer.render(scene,camera)};
let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(!G.ready)return;if(!window.__hold)sim(dt);G.render();
 // if the machine struggles, draw fewer pixels rather than stutter
 ft=lerp(ft,dt*1000,.05);fa+=dt;if(fa>3&&G.mode=='play'){fa=0;if(ft>30&&prN>.5){prN=Math.max(.5,prN-.12);renderer.setPixelRatio(prN);resize()}}}
requestAnimationFrame(frame);init().catch(e=>{console.error(e);prog(0,'Could not start: '+e.message)});
