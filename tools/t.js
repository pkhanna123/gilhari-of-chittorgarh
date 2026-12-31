// test helpers: freeze the clock, place the camera or the squirrel, save pictures
window.__hold=1;{const g=__g;
window.view=(x,y,z,tx,ty,tz)=>{g.sim(0);g.camera.position.set(x,y,z);g.camera.lookAt(tx,ty,tz);g.E.update(0,g.t,g.camera.position);g.render()};
window.tp=(x,z,yaw,pitch=.1,y)=>{const P=g.P;P.x=x;P.z=z;P.y=y??g.floorAt(x,z);P.yaw=yaw;P.pitch=pitch;P.vx=P.vz=P.vy=0;for(let i=0;i<6;i++)g.sim(1/30);g.render();return +P.y.toFixed(2)};
window.site=(id,d=6,pitch=.2,side=0)=>{const s=g.sites.find(s=>s.id==id),c=Math.cos((s.yaw||0)+side),sn=Math.sin((s.yaw||0)+side),r=s.hz+d;return tp(s.x+r*sn,s.z+r*c,Math.atan2(sn,c),pitch)};
window.shot=n=>{g.render();return new Promise(r=>g.renderer.domElement.toBlob(b=>fetch('/shot/'+n,{method:'POST',body:b}).then(()=>r(n)),'image/jpeg',.85))};
window.ms=(n=20)=>{const gl=g.renderer.getContext(),px=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){g.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return +((performance.now()-t)/n).toFixed(1)};}
'helpers'
