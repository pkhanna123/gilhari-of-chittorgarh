// The monuments. Positions come from OpenStreetMap (halved distances); shapes are modelled by hand
// from photographs and descriptions, so they are likenesses, not surveys.
import * as THREE from 'three';
import {R,pick,clamp,reseed} from './tex.js';
import {inPoly} from './terrain.js';
const EAST=Math.PI/2,WEST=-Math.PI/2,SOUTH=0,NORTH=Math.PI;
// ---------- small things
function idol(B,type,x,y,z){const P=(m,a,b,c,d,e,f,col)=>B.box(m,x+a,x+b,y+c,y+d,z+e,z+f,col,false,{flat:1});
 B.box('stone',x-.8,x+.8,y,y+.35,z-.55,z+.55,'#d8d0c0',true);y+=.35;
 if(type=='linga'){B.cyl('dark',x,y,y+.12,z,.62,.62,'#2a2a2c',false,20,{flat:1});B.cyl('dark',x,y+.12,y+.7,z,.24,.24,'#1c1c1f',false,16,{flat:1});B.ball('dark',x,y+.7,z,.24,'#1c1c1f',1,true,{flat:1});P('dark',.3,1,0,.1,-.12,.12,'#2a2a2c');B.ball('plain',x,y+.96,z+.02,.07,'#e9e2d0')}
 else if(type=='trimurti'){B.box('dark',x-.75,x+.75,y,y+.8,z-.3,z+.25,'#34322f',false,{flat:1});for(const dx of[-.52,0,.52]){B.ball('dark',x+dx,y+1.15,z+(dx?0:.1),dx?.34:.4,'#3a3835',1.15,false,{flat:1});B.cone('dark',x+dx,y+1.5,y+2,z+(dx?0:.1),dx?.24:.28,'#3a3835',8,{flat:1})}}
 else if(type=='jina'){B.ball('plain',x,y+.16,z,.5,'#f2eee6',.42,false,{flat:1});B.cyl('plain',x,y+.2,y+.8,z,.3,.24,'#f2eee6',false,12,{flat:1});B.ball('plain',x,y+1.02,z,.2,'#f2eee6',1.1,false,{flat:1});P('plain',-.42,-.26,.3,.62,-.1,.16,'#f2eee6');P('plain',.26,.42,.3,.62,-.1,.16,'#f2eee6');B.box('carved',x-.7,x+.7,y,y+1.7,z-.5,z-.38,'#fff',false)}
 else{const body=type=='kali'?'#17171a':type=='sun'?'#6b6257':'#26262b';B.cyl('dark',x,y,y+.95,z,.28,.2,body,false,10,{flat:1});B.ball('dark',x,y+1.16,z,.19,body,1.1,false,{flat:1});B.cone('brass',x,y+1.3,y+1.62,z,.17,'#d6b24c',8,{flat:1});P('dark',-.5,-.2,.5,.62,-.06,.06,body);P('dark',.2,.5,.5,.62,-.06,.06,body);B.cyl('cloth',x,y+.02,y+.6,z,.34,.22,type=='kali'?'#b3201e':'#d9a21b',false,10,{flat:1});B.box('carved',x-.75,x+.75,y,y+2,z-.5,z-.38,'#fff',false);if(type=='sun')B.cyl('brass',x,y+1.02,y+1.3,z-.3,.5,.5,'#c9a54a',false,20,{flat:1})}
 const[wx,wz]=B.w(x+.55,z+.35);B.cyl('brass',x+.55,y,y+.1,z+.35,.07,.09,'#c9a54a',false,8,{flat:1});B.ball('glow',x+.55,y+.15,z+.35,.045,'#ffd9a0',1.5,false,{flat:1});B.lamps.push([wx,B.wy(y+.2),wz])}
function bell(B,x,y,z,name){B.cyl('iron',x,y+.35,y+1.1,z,.012,.012,'#555',false,4,{flat:1});B.cyl('brass',x,y,y+.34,z,.2,.09,'#c9a54a',false,14,{flat:1});B.ball('brass',x,y+.34,z,.09,'#c9a54a',1,true,{flat:1});B.ball('brass',x,y-.04,z,.045,'#8a6f2c',1,false,{flat:1});const[wx,wz]=B.w(x,z);B.bells.push({x:wx,y:B.wy(y),z:wz,name,t:0})}
function cannon(B,x,y,z,len=2.6){B.box('wood',x-.35,x+.35,y+.25,y+.5,z-len*.3,z+len*.25,'#fff',true);for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.42,.42,.1,14);g.rotateZ(Math.PI/2);g.translate(x+s*.45,y+.42,z);B.put('wood',g,'#ddd')}const g=new THREE.CylinderGeometry(.13,.2,len,12);g.rotateX(Math.PI/2);g.translate(x,y+.72,z);B.put('iron',g,'#3a3a3c',{flat:1});const r=new THREE.TorusGeometry(.17,.035,6,12);r.translate(x,y+.72,z-len/2+.1);B.put('iron',r,'#333',{flat:1});B.col(x-.2,x+.2,y+.5,y+.92,z-len/2,z+len/2)}
function stele(B,x,y,z,h=1.1){B.box('carved',x-.3,x+.3,y,y+h,z-.09,z+.09,'#d9cfbb',true);B.ball('carved',x,y+h,z,.3,'#d9cfbb',.5,true)}
// ---------- temple: sanctum under a spire, pillared hall in front. Entrance faces local +z.
function temple(B,o={}){const w=o.w||5,H=o.H||11,mw=o.mw||w*1.3,ph=o.ph??1.2,wh=o.wh||3.3,c=o.color||'#fff',t=.5,L=w+mw,zb=-L/2,zm=zb+w,zf=L/2,px=Math.max(w,mw)/2+1.3,hw=w/2,mh=mw/2,y=ph;
 B.box('stone',-px,px,0,ph-.28,zb-1.3,zf+1.6,c);B.box('carved',-px-.14,px+.14,ph-.28,ph,zb-1.44,zf+1.74,c);B.stairs('stone',-1.7,1.7,0,ph,zf+1.6,zf+1.6+Math.round(ph/.19)*.3,3,c);
 B.wallX('carved',-hw,hw,zb,zb+t,y,y+wh,null,c);B.wallZ('carved',zb,zm,-hw,-hw+t,y,y+wh,null,c);B.wallZ('carved',zb,zm,hw-t,hw,y,y+wh,null,c);B.wallX('carved',-hw,hw,zm-t,zm,y,y+wh,[{a0:-.7,a1:.7,y0:y,y1:y+2.3}],c);
 // projecting niches on the three outer faces, each with a small figure
 for(const[nx,nz,ax]of[[0,zb-.2,0],[-hw-.2,(zb+zm)/2,1],[hw+.2,(zb+zm)/2,1]]){const a=ax?.25:.75,b=ax?.75:.25;B.box('carved',nx-a,nx+a,y+.5,y+2.6,nz-b,nz+b,c,false);B.box('stone',nx-a-.12,nx+a+.12,y+2.6,y+2.78,nz-b-.12,nz+b+.12,c,false)}
 B.box('stone',-.95,-.7,y,y+2.5,zm,zm+.12,c,false);B.box('stone',.7,.95,y,y+2.5,zm,zm+.12,c,false);B.box('carved',-1.15,1.15,y+2.3,y+2.75,zm,zm+.16,c,false);
 B.box('stone',-hw-.18,hw+.18,y+wh,y+wh+.3,zb-.18,zm+.18,c);
 let top=y+wh+.3;if(o.broken){for(let i=0;i<3;i++){const k=1-i*.2;B.box('carved',-hw*k,hw*k*R(.6,1),top,top+R(.6,1.3),zb+w/2-hw*k,zb+w/2+hw*k*R(.5,1),c);top+=.9}}else{top=B.shikhara(0,top,(zb+zm)/2,w*1.04,H,c,o.mini!==false);if(!o.noflag)B.flag(0,top-.4,(zb+zm)/2,2.4)}
 idol(B,o.idol||'linga',0,y,zb+t+.75);
 // hall
 const n=mw>7.5?4:3,pp=i=>-mh+.45+i*(mw-.9)/n,zp=j=>zm+.45+j*(mw-.9)/n,ptop=y+wh-.3;
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const edge=i==0||i==n||j==0||j==n;if(!edge&&!(mw>7.5&&(i==1||i==n-1)&&(j==1||j==n-1)))continue;if(j==0&&Math.abs(pp(i))<hw-.2)continue;B.pillar(pp(i),zp(j),y,ptop,.46,c)}
 for(let i=0;i<n;i++){const mid=n%2?i==(n-1)/2:(i==n/2-1||i==n/2);for(const s of[-1,1]){if(!(o.side&&mid))B.box('carved',s*mh-.17+(s>0?-.3:.3)*0,s*mh+.17,y,y+.85,zp(i)+.25,zp(i+1)-.25,c)}if(!mid)B.box('carved',pp(i)+.25,pp(i+1)-.25,y,y+.85,zf-.62,zf-.28,c)}
 B.box('stone',-mh-.1,mh+.1,ptop,y+wh,zm,zf+.1,c);B.box('stone',-mh-.75,mh+.75,y+wh-.12,y+wh,zm-.2,zf+.75,c,false);
 if(o.dome){B.cyl('stone',0,y+wh,y+wh+.5,zm+mh,mh*.82,mh*.8,c,true,16);B.ball('stone',0,y+wh+.5,zm+mh,mh*.8,c,.7,true);B.cyl('brass',0,y+wh+.5+mh*.52,y+wh+1.3+mh*.52,zm+mh,.1,.02,'#d4b25a',false,6)}
 else{const tiers=Math.max(3,Math.round(mh/1.1));for(let i=0;i<tiers;i++){const k=1-i/tiers*.86,yy=y+wh+i*.5;B.box(i%2?'carved':'stone',-mh*k,mh*k,yy,yy+.5,zm+mh-mh*k,zm+mh+mh*k,c)}B.ball('stone',0,y+wh+tiers*.5+.18,zm+mh,mh*.2,c,.6);B.cyl('brass',0,y+wh+tiers*.5+.3,y+wh+tiers*.5+.9,zm+mh,.09,.02,'#d4b25a',false,6)}
 bell(B,0,y+wh-1.45,zm+mh,o.name||'temple');
 // porch
 if(o.porch!==false){B.pillar(-1.15,zf+1.25,y,ptop-.3,.36,c);B.pillar(1.15,zf+1.25,y,ptop-.3,.36,c);B.box('stone',-1.6,1.6,ptop-.3,ptop,zf,zf+1.6,c);B.box('carved',-1.3,1.3,ptop,ptop+.4,zf+.2,zf+1.4,c,false)}
 return{top,y}}
// ---------- palace or haveli from a grid plan. '.' court, digits = roofed floors, a/b/c = roofless ruin of 1/2/3 floors, G = gateway
function palace(B,o){const rows=o.plan,nz=rows.length,nx=Math.max(...rows.map(r=>r.length)),cs=o.cs||6,wh=o.wh||4,t=.45,m=o.mat||'plaster',c=o.color||'#fff',X=i=>(i-nx/2)*cs,Z=j=>(j-nz/2)*cs;
 const ch=(i,j)=>i<0||j<0?' ':(rows[j]?.[i]||' '),lv=(i,j)=>{const k=ch(i,j);return k>='1'&&k<='4'?+k:k=='G'?2:k=='a'?1:k=='b'?2:k=='c'?3:0},roofed=(i,j)=>{const k=ch(i,j);return(k>='1'&&k<='4')||k=='G'},ruin=(i,j)=>'abc'.includes(ch(i,j));
 const seg=(ax,p,q,c0,c1,y0,y1,holes)=>ax=='x'?B.wallX(m,p,q,c0,c1,y0,y1,holes,c):B.wallZ(m,p,q,c0,c1,y0,y1,holes,c);
 function edge(ax,i,j,i2,j2){const la=lv(i,j),lb=lv(i2,j2),top=Math.max(la,lb),ca=ch(i,j),cb=ch(i2,j2);const a0=ax=='x'?X(i):Z(j),a1=a0+cs,cl=ax=='x'?Z(j+1):X(i+1),c0=cl-t/2,c1=cl+t/2,mid=(a0+a1)/2;
  if(!top){if((ca=='.'&&cb==' ')||(ca==' '&&cb=='.')){seg(ax,a0,a1,c0,c1,0,2.4,null);}return}
  for(let l=0;l<top;l++){const y0=l*wh,y1=y0+wh,inA=la>l,inB=lb>l,both=inA&&inB,oc=inA?cb:ca,gate=ca=='G'||cb=='G';let holes=null,jh=false;
   const ragged=(inA&&ruin(i,j)&&l==la-1&&!(inB&&l<lb-1))||(inB&&ruin(i2,j2)&&l==lb-1&&!(inA&&l<la-1))||(both&&ruin(i,j)&&ruin(i2,j2)&&l==top-1);
   if(both)holes=[{a0:mid-.8,a1:mid+.8,y0,y1:y0+2.7,arch:'p'}];
   else if(gate&&l==0&&(oc=='.'||oc==' '))holes=[{a0:mid-1.6,a1:mid+1.6,y0,y1:y0+wh-.25,arch:'p'}];
   else if(l==0&&oc=='.')holes=[{a0:mid-.9,a1:mid+.9,y0,y1:y0+2.9,arch:'c'}];
   else if(l==0)holes=R()<.5?[{a0:mid-.45,a1:mid+.45,y0:y0+1.7,y1:y0+2.7,arch:'r'}]:null;
   else{holes=B.holes(a0+.3,a1-.3,2,1.15,y0+.95,y0+2.75,'c');jh=!ragged&&R()<(o.jh??.3)}
   if(ragged){const ks=[a0,mid-1.3,mid+1.3,a1];for(let k=0;k<3;k++){const yy=k==1&&holes&&holes.length==1?y1-R(0,.5):y0+R(.5,wh);seg(ax,ks[k],ks[k+1],c0,c1,y0,yy,k==1&&holes&&holes.length==1&&yy>holes[0].y1+.2?holes:null)}}
   else{seg(ax,a0,a1,c0,c1,y0,y1,holes);
    if(!both){const dir=ax=='x'?(inA?1:3):(inA?0:2),sg=dir==0||dir==1?1:-1;
     // string course and eave on outside faces
     const e0=sg>0?c1:c0-.12,e1=sg>0?c1+.12:c0;ax=='x'?B.box('stone',a0,a1,y1-.2,y1,e0,e1,c,false):B.box('stone',e0,e1,y1-.2,y1,a0,a1,c,false);
     if(jh){const hx=holes[R()<.5?0:1],hc=(hx.a0+hx.a1)/2;ax=='x'?B.jharokha(hc,y0+.95,sg>0?c1:c0,dir,1.7,c,m=='white'?'white':'stone'):B.jharokha(sg>0?c1:c0,y0+.95,hc,dir,1.7,c,m=='white'?'white':'stone')}
     // parapet on the roof edge of the top storey
     if(l==top-1&&((inA&&roofed(i,j))||(inB&&roofed(i2,j2)))){if(o.merlon){ax=='x'?B.merlons(a0,a1,y1,c0,c1,c,m):B.merlonsZ(a0,a1,y1,c0,c1,c,m)}else ax=='x'?B.box(m,a0,a1,y1,y1+.7,c0,c1,c):B.box(m,c0,c1,y1,y1+.7,a0,a1,c)}}}}}
 for(let j=-1;j<nz;j++)for(let i=-1;i<nx;i++){if(i<nx-1||true)edge('z',i,j,i+1,j);edge('x',i,j,i,j+1)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=ch(i,j);if(k==' ')continue;B.box('pave',X(i),X(i)+cs,-.3,.04,Z(j),Z(j)+cs,c,false);if(roofed(i,j))for(let l=1;l<=lv(i,j);l++)B.box(l==lv(i,j)?'pave':m,X(i)-.01,X(i)+cs+.01,l*wh-.28,l*wh,Z(j)-.01,Z(j)+cs+.01,c);
  if(ruin(i,j)&&R()<.5){const n=2+R(4)|0;for(let q=0;q<n;q++){const s=R(.25,.7),bx=X(i)+R(.8,cs-.8),bz=Z(j)+R(.8,cs-.8);B.box('stone',bx-s,bx+s,0,s*R(.5,1.1),bz-s*.7,bz+s*.7,c)}}}
 for(const[i,j,r]of o.chhatris||[])B.chhatri(X(i)+cs/2,lv(i,j)*wh,Z(j)+cs/2,r||cs*.3,2.3,c,m=='white'?'white':'stone',8);
 for(const[i,j,dir,L]of o.stairs||[]){const x0=X(i),z0=Z(j);if(dir%2==0)B.stairs('stone',x0+.2,x0+cs-.2,0,L*wh,z0+.25,z0+1.6,dir,c);else B.stairs('stone',x0+.25,x0+1.6,0,L*wh,z0+.2,z0+cs-.2,dir,c)}
 return{X,Z,cs,wh,lv}}
function randPlan(nx,nz,d){const r=[];for(let j=0;j<nz;j++){let s='';for(let i=0;i<nx;i++){const v=R();s+=v<d*.55?'a':v<d*.85?'b':v<d?'1':v<d+.2?'.':' '}r.push(s)}return r}
// ---------- fortified gateway; the road runs along local z
function gate(B,o={}){const pw=o.pw||2.3,h=o.h||8.5,d=o.d||6,c=o.color||'#fff',bw=o.bw||4,ah=h*.66,m=o.mat||'rubble';
 for(const s of[-1,1]){B.box(m,s>0?pw:-pw-bw,s>0?pw+bw:-pw,0,h,-d/2,d/2,c);B.cyl(m,s*(pw+bw),-3,h+.9,0,2.9,2.6,c,true,12);for(let k=0;k<8;k++){const a=k/8*6.283;B.box('stone',s*(pw+bw)+Math.cos(a)*2.3-.42,s*(pw+bw)+Math.cos(a)*2.3+.42,h+.9,h+1.7,Math.sin(a)*2.3-.42,Math.sin(a)*2.3+.42,c,false,{flat:1})}B.col(s*(pw+bw)-2.6,s*(pw+bw)+2.6,h+.9,h+1.5,-2.6,2.6);
  const dx0=s>0?pw-.2:-pw+.04,dz1=d/2-.95;B.box('wood',dx0,dx0+.16,0,ah*.86,dz1-pw+.2,dz1,'#fff',true)}
 for(const zz of[[-d/2,-d/2+.9],[d/2-.9,d/2]])B.wallX('stone',-pw,pw,zz[0],zz[1],0,h,[{a0:-pw+.3,a1:pw-.3,y0:0,y1:ah,arch:'p'}],c);
 B.box(m,-pw,pw,ah+.15,h,-d/2+.9,d/2-.9,c);B.box('stone',-pw-bw,pw+bw,h-.25,h,-d/2-.18,d/2+.18,c,false);
 B.merlons(-pw-bw+2,pw+bw-2,h,-d/2,-d/2+.5,c,'stone');B.merlons(-pw-bw+2,pw+bw-2,h,d/2-.5,d/2,c,'stone');
 if(o.chhatri){B.chhatri(0,h,0,1.5,2.4,c,'stone',8)}if(o.small)return;B.box('carved',-pw,pw,ah+.4,ah+1.2,-d/2-.1,-d/2,c,false);B.box('carved',-pw,pw,ah+.4,ah+1.2,d/2,d/2+.1,c,false)}
// ---------- Vijay Stambh: nine storeys, a stair winding round a solid core
function vijay(B){const c='#fff',W=9,hw=W/2,t=.7,PH=3,SH=3.6,rs=.9,y8=PH+8*SH;
 B.box('stone',-7,7,0,PH-.3,-7,7,c);B.box('carved',-7.15,7.15,PH-.3,PH,-7.15,7.15,c);B.stairs('stone',-7-Math.round(PH/.19)*.3,-7,0,PH,-4.3,-1.5,0,c);
 B.box('stone',-1.7,1.7,PH,y8,-1.7,1.7,c);
 const C=[[-2.8,-2.8],[2.8,-2.8],[2.8,2.8],[-2.8,2.8]],D=[[1,0],[0,1],[-1,0],[0,-1]];
 for(let j=0;j<8;j++)for(let k=0;k<4;k++){const yL=PH+j*SH+k*rs,[cx,cz]=C[k],[dx,dz]=D[k];if(j||k)B.box('stone',cx-1.1,cx+1.1,yL-.22,yL,cz-1.1,cz+1.1,c);for(let i=1;i<=4;i++){const px=cx+dx*(1.1+(i-.5)*.85),pz=cz+dz*(1.1+(i-.5)*.85),ax=dx?.425:1.1,az=dz?.425:1.1;B.box('stone',px-ax,px+ax,yL+i*.18-.22,yL+i*.18,pz-az,pz+az,c)}
  if(k==0&&j%2==0){const[wx,wz]=B.w(cx,cz);B.lamps.push([wx,B.wy(yL+1.2),wz])}}
 // outer faces, cut in tiers that follow the stair so every window meets a flight
 const face=(k,y0,y1,holes)=>k==0?B.wallX('carved',-hw,hw,-hw,-hw+t,y0,y1,holes,c):k==2?B.wallX('carved',-hw,hw,hw-t,hw,y0,y1,holes,c):k==1?B.wallZ('carved',-hw,hw,hw-t,hw,y0,y1,holes,c):B.wallZ('carved',-hw,hw,-hw,-hw+t,y0,y1,holes,c);
 for(let k=0;k<4;k++){if(k)face(k,PH,PH+k*rs,k==3?[{a0:-3.5,a1:-2.1,y0:PH,y1:PH+2.2,arch:'p'}]:null);
  for(let j=0;j<8;j++){const y0=PH+j*SH+k*rs,y1=Math.min(y8,y0+SH);if(y1-y0<.05)continue;const wy=y0+.55,ok=wy+1.6<y1,hs=[];if(k==0&&j==0)hs.push({a0:-3.5,a1:-2.1,y0:PH,y1:PH+.001});if(ok)hs.push({a0:-.6,a1:.6,y0:wy,y1:wy+1.5,arch:'c'});face(k,y0,y1,ok?[hs.at(-1)]:null);
   if(ok)B.jharokha(k==1?hw:k==3?-hw:0,wy,k==0?-hw:k==2?hw:0,[3,0,1,2][k],1.9,c,'carved')}}
 // face 3 has no flight below its first tier, so its door is cut in the filler above; face 0 needs a door too so the stair can be entered from the west plinth
 for(let j=1;j<=8;j++){const y=PH+j*SH;for(const[a,b,e,f]of[[-hw-.38,hw+.38,-hw-.38,-hw],[-hw-.38,hw+.38,hw,hw+.38],[-hw-.38,-hw,-hw,hw],[hw,hw+.38,-hw,hw]])B.box('stone',a,b,y-.3,y,e,f,c);for(const[a,b,e,f]of[[-hw-.14,hw+.14,-hw-.14,-hw],[-hw-.14,hw+.14,hw,hw+.14],[-hw-.14,-hw,-hw,hw],[hw,hw+.14,-hw,hw]])B.box('stone',a,b,y-SH/2-.1,y-SH/2,e,f,c,false)}
 for(const sx of[-1,1])for(const sz of[-1,1])B.box('carved',sx*hw-.5,sx*hw+.5,PH,y8,sz*hw-.5,sz*hw+.5,c,false);
 // top: open pavilion, then the dome (rebuilt after a lightning strike in the 19th century)
 B.box('stone',-1.7,hw-.1,y8-.25,y8,-hw+.1,hw-.1,c);B.box('stone',-hw+.1,-1.7,y8-.25,y8,-hw+.1,-1.7,c);
 for(const[px,pz]of[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]])B.pillar(px*(hw-.45),pz*(hw-.45),y8,y8+2.8,.5,c);
 for(const s of[-1,1]){B.box('carved',-hw,hw,y8,y8+.8,s*hw-(s>0?.3:0),s*hw+(s>0?0:.3),c);B.box('carved',s*hw-(s>0?.3:0),s*hw+(s>0?0:.3),y8,y8+.8,-hw,hw,c)}
 B.box('stone',-hw-.6,hw+.6,y8+2.8,y8+3.1,-hw-.6,hw+.6,c);B.cyl('carved',0,y8+3.1,y8+4.3,0,3,2.8,c,true,16);B.ball('stone',0,y8+4.3,0,2.8,c,.75,true);B.col(-1.6,1.6,y8+4.3,y8+5.9,-1.6,1.6);B.ball('brass',0,y8+6.55,0,.3,'#d4b25a');B.cyl('brass',0,y8+6.7,y8+7.6,0,.1,.02,'#d4b25a',false,6);
 return{top:y8}}
// ---------- Kirti Stambh: slimmer Jain tower, solid, with an open pavilion on top
function kirti(B){const c='#fff',H=22,n=6;B.box('stone',-5,5,0,1.3,-5,5,c);B.stairs('stone',-1.4,1.4,0,1.3,5,7.1,3,c);let y=1.3;const sh=(H-1.3-3.4)/n;
 for(let i=0;i<n;i++){const w=6.4-i*.38,hw=w/2;B.box('carved',-hw,hw,y,y+sh,-hw,hw,c);B.box('stone',-hw-.32,hw+.32,y+sh-.26,y+sh,-hw-.32,hw+.32,c);B.box('stone',-hw-.12,hw+.12,y+sh*.5,y+sh*.5+.1,-hw-.12,hw+.12,c,false);
  if(i==1)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const fx=dx*(hw+.06),fz=dz*(hw+.06);B.box('dark',fx-(dx?.05:.55),fx+(dx?.05:.55),y+.3,y+2.5,fz-(dz?.05:.55),fz+(dz?.05:.55),'#2b2622',false,{flat:1});B.box('plain',fx+dx*.12-.17,fx+dx*.12+.17,y+.4,y+1.9,fz+dz*.12-.17,fz+dz*.12+.17,'#efe9dc',false,{flat:1});B.ball('plain',fx+dx*.12,y+2.08,fz+dz*.12,.17,'#efe9dc',1.1,false,{flat:1})}
  if(i==2||i==4)for(let k=0;k<4;k++)B.jharokha(k==0?hw:k==2?-hw:0,y+.7,k==1?hw:k==3?-hw:0,k,1.7,c,'carved');y+=sh}
 for(let k=0;k<12;k++){const a=k/12*6.283;B.post(Math.cos(a)*1.9,Math.sin(a)*1.9,y,y+2.3,.2,c,'carved')}B.box('stone',-2.5,2.5,y+2.3,y+2.5,-2.5,2.5,c);for(let i=0;i<3;i++)B.box('carved',-2+i*.6,2-i*.6,y+2.5+i*.3,y+2.8+i*.3,-2+i*.6,2-i*.6,c);B.ball('stone',0,y+3.5,0,.5,c,.6);B.cyl('brass',0,y+3.7,y+4.3,0,.08,.02,'#d4b25a',false,6);return{top:y}}
// ---------- water pavilion in the lotus pool
function jalMahal(B){const c='#fff';B.box('stone',-5,5,-4,.7,-4,4,c);let y=.7;for(let i=0;i<3;i++){const hw=4.2-i*.9,hz=3.2-i*.7,h=3;B.wallX('white',-hw,hw,-hz,-hz+.35,y,y+h,B.holes(-hw+.3,hw-.3,3-(i>1),1.1,y+(i?.8:0),y+2.4,'c'),c);B.wallX('white',-hw,hw,hz-.35,hz,y,y+h,B.holes(-hw+.3,hw-.3,3-(i>1),1.1,y+(i?.8:0),y+2.4,'c'),c);B.wallZ('white',-hz,hz,-hw,-hw+.35,y,y+h,B.holes(-hz+.3,hz-.3,2,1.1,y+.8,y+2.4,'c'),c);B.wallZ('white',-hz,hz,hw-.35,hw,y,y+h,B.holes(-hz+.3,hz-.3,2,1.1,y+.8,y+2.4,'c'),c);B.box('white',-hw-.5,hw+.5,y+h-.22,y+h,-hz-.5,hz+.5,c);y+=h}
 B.chhatri(0,y,0,1.3,2,c,'white',8);B.stairs('stone',-1,1,-.6,.7,-6.2,-4,1,c)}
// ---------- the sites. x,z from the map; hx,hz = half size of the level pad
export const SITES=[
 {id:'vijay',x:-44,z:-46,hx:11,hz:9,b:B=>vijay(B)},
 {id:'samadhi',x:-78,z:-18,hx:7,hz:10,yaw:WEST,b:B=>temple(B,{w:6.2,H:12,mw:8.6,idol:'trimurti',side:1,name:'Samadhishvara'})},
 {id:'jauhar',x:-60,z:-66,hx:10,hz:8,grass:1,b:B=>{for(let i=0;i<9;i++)stele(B,-7+i*1.7+R(-.2,.2),0,R(-1,1),R(.8,1.3));B.chhatri(-6,0,5,1.3,2.3);B.chhatri(6,0,5,1.3,2.3);B.wallX('stone',-9,9,-7,-6.5,0,2.6,[{a0:-1.4,a1:1.4,y0:0,y1:2.3,arch:'p'}],'#fff')}},
 {id:'kumbhashyam',x:-45,z:-201,hx:8,hz:13,yaw:EAST,b:B=>temple(B,{w:7,H:16,mw:9.5,idol:'vishnu',side:1,ph:1.5,wh:3.6,name:'Kumbha Shyam'})},
 {id:'meera',x:-52,z:-184,hx:5.5,hz:9,yaw:EAST,b:B=>{temple(B,{w:4.4,H:9,mw:5.6,idol:'vishnu',ph:1,wh:3,mini:false,name:'Meera'});B.chhatri(0,0,11.5,1.3,2.2,'#fff','carved',8)}},
 {id:'kumbhapalace',x:-121,z:-257,hx:31,hz:34,m:5,b:B=>palace(B,{cs:6,wh:4.1,jh:.45,plan:['cc2bb.aab ','c..2b.a.b ','2..22aa..G','22.....  .','b2.33...a.','b..33.aa.G','bb....a   ','3b22b.aab ','3..2b...b ','32.2bbaab ','3322b     '],chhatris:[[3,4,1.6],[0,8,1.5]],stairs:[[2,3,0,1],[5,6,1,1]]})},
 {id:'tulja',x:-78,z:-312,hx:5,hz:8,yaw:EAST,b:B=>temple(B,{w:4,H:8,mw:5,idol:'kali',ph:.9,wh:3,mini:false,name:'Tulja Bhavani'})},
 {id:'topekhana',x:-39,z:-313,hx:12,hz:5.5,b:B=>{B.wallX('rubble',-12,12,-5.5,-5,0,2.8,null,'#fff');B.wallZ('rubble',-5.5,5.5,-12,-11.5,0,2.8,null,'#fff');B.wallZ('rubble',-5.5,5.5,11.5,12,0,2.8,null,'#fff');for(let i=0;i<5;i++)cannon(B,-8+i*4,0,-1+R(-.4,.4),2.2+R(.8));B.box('pave',-11.5,11.5,-.3,.04,-5,5.5,'#fff',false)}},
 {id:'shringar',x:-55,z:-292,hx:5,hz:5,yaw:WEST,b:B=>temple(B,{w:4.2,H:5,mw:3.4,idol:'jina',ph:.8,wh:3,mini:false,dome:1,porch:false,noflag:1,name:'Shringar Chauri'})},
 {id:'fateh',x:43,z:-275,hx:24,hz:19,b:B=>{const p=palace(B,{cs:5.6,wh:4.2,mat:'white',color:'#fff',jh:.5,plan:['32222223','2......2','2......2','2......2','2......2','322GG223'],chhatris:[[0,0,2],[7,0,2],[0,5,2],[7,5,2],[3,5,1.3],[4,5,1.3]]});
   // museum pieces in the court
   for(let i=0;i<6;i++){const x=-11+i*4.4,z=i%2?-4:4;B.box('stone',x-.5,x+.5,0,.9,z-.5,z+.5,'#fff');if(i%3==0)idol(B,'jina',x,.9-.35,z);else if(i%3==1){B.cyl('carved',x,.9,2.2,z,.3,.22,'#fff',true,8);B.ball('carved',x,2.35,z,.22,'#fff')}else{B.cyl('brass',x,1.25,1.33,z,.5,.5,'#b8923c',false,20,{flat:1});B.box('iron',x-.04,x+.04,.9,2.1,z+.2,z+.26,'#888',false,{flat:1})}}cannon(B,0,0,9,3)}},
 {id:'satbis',x:24,z:-226,hx:21,hz:13,b:B=>{B.frame(...B.w(-6,0).slice(0,1),B.wy(0),B.w(-6,0)[1],EAST,null,()=>temple(B,{w:5.6,H:12,mw:7,idol:'jina',ph:1.3,name:'Sat Bis Deori'}));for(let i=0;i<9;i++){const x=-19+i*4.6;for(const s of[-1,1])B.frame(...B.w(x,s*11).slice(0,1),B.wy(0),B.w(x,s*11)[1],s>0?NORTH:SOUTH,null,()=>{B.box('stone',-1.5,1.5,0,.5,-1.5,1.6,'#fff');B.wallX('carved',-1.2,1.2,-1.3,-.95,.5,2.7,null,'#fff');B.wallZ('carved',-1.3,1,-1.2,-.9,.5,2.7,null,'#fff');B.wallZ('carved',-1.3,1,.9,1.2,.5,2.7,null,'#fff');B.box('stone',-1.35,1.35,2.7,2.9,-1.4,1.3,'#fff');B.shikhara(0,2.9,-.1,2.2,3.4,'#fff',false);if(i%2==0)idol(B,'jina',0,.5,-.45)})}
   for(let i=0;i<9;i++){const x=6+i*1.7;if(x>19)break}}},
 {id:'kirti',x:196,z:-284,hx:7,hz:8,b:B=>kirti(B)},
 {id:'jain',x:205,z:-268,hx:5,hz:7,yaw:WEST,b:B=>temple(B,{w:4,H:8,mw:4.6,idol:'jina',ph:.9,wh:3,mini:false,name:'Jain temple'})},
 {id:'gaumukh',x:-70,z:14,hx:4,hz:5,b:B=>{B.box('stone',-3,3,0,.35,-4,4,'#fff');B.wallX('carved',-3,3,-4,-3.5,.35,3,null,'#fff');idol(B,'linga',0,.35,-2.6);B.box('carved',-.25,.25,1.5,1.9,-3.5,-3.1,'#d8d0c0',false);bell(B,1.6,1.7,-2,'Gaumukh')}},
 {id:'kalika',x:-87,z:326,hx:8,hz:12,yaw:EAST,b:B=>temple(B,{w:6.4,H:6,mw:8.4,idol:'kali',ph:2.4,wh:3.6,side:1,mini:false,name:'Kalika Mata'})},
 {id:'padmini',x:-33,z:425,hx:15,hz:9,b:B=>{palace(B,{cs:5,wh:3.8,mat:'white',jh:.6,plan:['211112','1....1','2G..G2'],chhatris:[[0,0,1.5],[5,0,1.5]]});}},
 {id:'jalmahal',x:-8,z:458,hx:5,hz:4,m:0,water:1,b:B=>jalMahal(B)},
 {id:'fatta',x:-76,z:227,hx:19,hz:19,b:B=>palace(B,{cs:6,wh:4,plan:['bb.a2 ','b..aa ','...  a','a.ab.a','2..b..','22aa.a'],chhatris:[[0,5,1.6]]})},
 {id:'bhimlat',x:118,z:306,hx:4.5,hz:7,yaw:EAST,b:B=>temple(B,{w:3.6,H:7,mw:4.4,idol:'linga',ph:.8,wh:2.9,mini:false,name:'Bhimlat Shiva'})},
 {id:'surajpol',x:226,z:-101,hx:10,hz:5,yaw:EAST,m:3,b:B=>gate(B,{h:9,chhatri:1})},
 {id:'ratan',x:-88,z:-688,hx:18,hz:18,b:B=>palace(B,{cs:5.6,wh:4,merlon:1,jh:.4,plan:['3bb223','2....2','b....2','2....b','2....2','32GG23'],chhatris:[[0,0,1.8],[5,0,1.8],[0,5,1.8],[5,5,1.8]],stairs:[[1,1,1,2]]})},
 {id:'ratneshwar',x:-60,z:-672,hx:5,hz:8,yaw:EAST,b:B=>temple(B,{w:4,H:8.5,mw:5,idol:'linga',ph:1,wh:3,mini:false,name:'Ratneshwar'})},
 {id:'kukreshwar',x:-64,z:-560,hx:5,hz:8,yaw:WEST,b:B=>temple(B,{w:4.2,H:8,mw:5,idol:'linga',ph:1,wh:3,mini:false,name:'Kukreshwar'})},
 {id:'charbhuja',x:61,z:-465,hx:7,hz:10,yaw:WEST,b:B=>temple(B,{w:5,H:10,mw:6.5,idol:'vishnu',name:'Charbhuja'})},
 {id:'bhamashah',x:-24,z:-406,hx:11,hz:11,b:B=>palace(B,{cs:7,wh:4,plan:['ab2','a.b','bGa'],stairs:[[1,1,0,1]]})},
 {id:'adbhut',x:175,z:53,hx:7,hz:10,yaw:WEST,b:B=>temple(B,{w:5.6,H:6,mw:7,idol:'trimurti',broken:1,ph:1.4,name:'Adbhutnath'})},
 {id:'jatashankar',x:-129,z:-151,hx:5,hz:7,yaw:EAST,b:B=>temple(B,{w:3.8,H:7.5,mw:4.6,idol:'linga',ph:.8,wh:2.9,mini:false,name:'Jata Shankar'})},
 {id:'naag',x:-25,z:668,hx:5,hz:7,yaw:EAST,b:B=>temple(B,{w:3.8,H:7,mw:4.4,idol:'linga',ph:.8,wh:2.9,mini:false,name:'Nag Chandreshwar'})},
 {id:'bampur',x:-62,z:558,hx:13,hz:44,b:B=>palace(B,{cs:6.5,wh:3.8,plan:randPlan(4,13,.62)})},
 {id:'chogania',x:53,z:640,hx:33,hz:84,grass:1,m:3,b:B=>palace(B,{cs:7,wh:3.6,plan:randPlan(9,24,.3)})},
 {id:'rajtila',x:180,z:977,hx:20,hz:26,lift:3,b:B=>{palace(B,{cs:6.5,wh:4,plan:['a.b.a ','.b2b..','a2.3b.','.b..a.','a.bab.','..a...',' a.b a']})}},
 {id:'rangrasiya',x:89,z:808,hx:5,hz:5,b:B=>{B.box('stone',-4,4,0,1,-4,4,'#fff');B.stairs('stone',-1,1,0,1,4,5.6,3,'#fff');B.chhatri(0,1,0,2.6,3.2,'#fff','carved',8)}},
 {id:'naulakha',x:-92,z:-296,hx:6,hz:6,b:B=>{B.cyl('rubble',0,0,8,0,6,5.2,'#fff',true,18);for(let k=0;k<12;k++){const a=k/12*6.283;B.box('stone',Math.cos(a)*4.9-.45,Math.cos(a)*4.9+.45,8,8.9,Math.sin(a)*4.9-.45,Math.sin(a)*4.9+.45,'#fff',false,{flat:1})}}},
];
// gates on the road and through the wall, the wall itself, tank linings
export function buildFort(B,T,map){
 B.lamps=[];B.bells=[];B.tops={};B.gatePos=[];
 const names=['Padan Pol','Bhairon Pol','Hanuman Pol','Ganesh Pol','Jorla Pol','Laxman Pol','Ram Pol'],rp=T.ramp;
 map.rampGates.forEach((gi,k)=>{const i=clamp(gi,1,rp.length-2),a=rp[i-1],b=rp[i+1],p=rp[gi],yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),y=T.getH(p[0],p[1]);B.gatePos.push({n:names[k],x:p[0],z:p[1],y});
  B.frame(p[0],y-.1,p[1],yaw,'gate'+k,()=>gate(B,k==6?{h:9.5,chhatri:1,bw:4.5}:k==0?{h:8.5,bw:4}:{h:7.5,bw:3.2,small:k==4||k==5,d:5}))});
 // the road's side walls
 for(let i=1;i<rp.length;i++){const a=rp[i-1],b=rp[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<2||map.rampGates.includes(i)||map.rampGates.includes(i-1))continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,yaw=Math.atan2(-dz,dx);
  B.frame(mx,0,mz,yaw,'ramp'+(i>>3),()=>{for(const s of[-1,1]){const[wx,wz]=B.w(0,s*4.6),y=T.getH(wx,wz),yr=T.rampY(T.rampAt(mx,mz)[1]);if(T.getD(wx,wz)<1)continue;B.box('rubble',-L/2-.2,L/2+.2,Math.min(y,yr)-2.5,yr+.95,s*4.6-.35,s*4.6+.35,'#fff')}})}
 // main wall
 const W=map.wall,gates=[[rp.at(-1)[0],rp.at(-1)[1]],[226,-101],[54.1,-1002.4]];let acc=60,ci=0;
 for(let i=0;i<W.length;i++){const a=W[i],b=W[(i+1)%W.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.6)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(gates.some(g=>Math.hypot(g[0]-mx,g[1]-mz)<7+L/2&&Math.min(Math.hypot(g[0]-a[0],g[1]-a[1]),Math.hypot(g[0]-b[0],g[1]-b[1]),Math.hypot(g[0]-mx,g[1]-mz))<6.5))continue;
  const yaw=Math.atan2(-dz,dx),nx=dz/L,nz=-dx/L,out=inPoly(mx+nx*2,mz+nz*2,W)?-1:1,ox=mx+nx*out*3.5,oz=mz+nz*out*3.5;const yi=Math.max(T.getH(a[0],a[1]),T.getH(b[0],b[1]),T.getH(mx-nx*out*2,mz-nz*out*2)),yb=Math.min(T.getH(ox,oz),T.getH(a[0]+nx*out*3.5,a[1]+nz*out*3.5),T.getH(b[0]+nx*out*3.5,b[1]+nz*out*3.5))-1.5,yt=yi+4.3;
  // local +z of this frame: world (sin,cos) of yaw
  const lz=[Math.sin(yaw),Math.cos(yaw)],os=(lz[0]*nx+lz[1]*nz)*out>0?1:-1;
  B.frame(mx,0,mz,yaw,'wall'+(ci>>4),()=>{B.box('rubble',-L/2-.5,L/2+.5,yb,yt,-1.25,1.25,'#fff');B.box('stone',-L/2-.5,L/2+.5,yt,yt+.95,os>0?.8:-1.25,os>0?1.25:-.8,'#fff');if(L>1.6)B.merlons(-L/2,L/2,yt+.95,os>0?.8:-1.25,os>0?1.25:-.8,'#fff','stone',1,.9,.55)});ci++;
  acc+=L;if(acc>88){acc=0;const bx=a[0]+nx*out*1.6,bz=a[1]+nz*out*1.6;B.frame(bx,0,bz,0,'wall'+(ci>>4),()=>{B.cyl('rubble',0,yb-4,yt+1.3,0,4.4,3.7,'#fff',true,14);for(let k=0;k<10;k++){const an=k/10*6.283;B.box('stone',Math.cos(an)*3.4-.45,Math.cos(an)*3.4+.45,yt+1.3,yt+2.2,Math.sin(an)*3.4-.45,Math.sin(an)*3.4+.45,'#fff',false,{flat:1})}});B.tops['b'+ci]=[bx,yt+1.3,bz]}}
 B.frame(54.1,T.getH(54.1,-1002.4)-.1,-1002.4,.25,'gateN',()=>gate(B,{h:6.5,bw:2.6,pw:1.6,small:1,d:4}));B.gatePos.push({n:'Lakhota Bari',x:54.1,z:-1002.4});
 // lesser walls from the map
 let wi=0;for(const w of map.walls){if(w.cliff||w.k=='retaining_wall')continue;const big=w.k=='city_wall';for(let i=1;i<w.p.length;i++){const a=w.p[i-1],b=w.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(T.rampAt(mx,mz)[0]<5.5+L/2||SITES.some(s=>Math.abs(mx-s.x)<s.hx+2&&Math.abs(mz-s.z)<s.hz+2)||B.gatePos.some(g=>Math.hypot(g.x-mx,g.z-mz)<8))continue;
   const y0=Math.min(T.getH(a[0],a[1]),T.getH(b[0],b[1]))-1.2,y1=Math.max(T.getH(a[0],a[1]),T.getH(b[0],b[1]))+(big?3.6:2.1);B.frame(mx,0,mz,Math.atan2(-dz,dx),'lw'+(wi>>4),()=>{B.box('rubble',-L/2-.3,L/2+.3,y0,y1,big?-.8:-.35,big?.8:.35,'#fff');if(big&&L>2)B.merlons(-L/2,L/2,y1,-.8,-.35,'#fff','stone',1,.8,.5)});wi++}}
 // stone linings of the kunds
 T.waters.forEach((w,k)=>{if(!w.kund)return;for(let i=0;i<w.p.length;i++){const a=w.p[i],b=w.p[(i+1)%w.p.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.8)continue;B.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(-dz,dx),'kund'+k,()=>{B.box('stone',-L/2-.4,L/2+.4,w.y-4.5,w.rim+.5,-.45,.45,'#fff');B.box('stone',-L/2-.4,L/2+.4,w.y-4.5,w.y+.25,-1.3,1.3,'#fff')})}});
 // the monuments
 for(const s of SITES){reseed(s.x*7919+s.z*104729+77);const pad=T.pads.find(p=>p.site==s.id);s.y=pad.y;B.frame(s.x,pad.y,s.z,s.yaw||0,s.id,()=>{s.info=s.b(B)||{}})}
 B.tops.vijay=[SITES[0].x,SITES[0].y+SITES[0].info.top,SITES[0].z];const ks=SITES.find(s=>s.id=='kirti');B.tops.kirti=[ks.x,ks.y+ks.info.top,ks.z];
}
export const padsFor=T0=>SITES.map(s=>({site:s.id,x:s.x,z:s.z,hx:s.hx,hz:s.hz,yaw:s.yaw||0,m:s.m??6,grass:s.grass,lift:s.lift,water:s.water}));
