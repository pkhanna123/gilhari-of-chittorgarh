// Feature check. Load after t.js. Returns lines of "good"/"BAD".
(async()=>{const g=__g,P=g.P,out=[],ok=(n,c,x='')=>out.push((c?'good ':'BAD  ')+n+(x?' · '+x:''));const errs=[];addEventListener('error',e=>errs.push(e.message));
 const run=(sec,keys={})=>{g.K=keys;const n=Math.round(sec*30);for(let i=0;i<n;i++)g.sim(1/30)};
 g.mode='play';
 // 1 walking: run up the last bit of road through Ram Pol
 const rp=g.T.ramp,a=rp[rp.length-6];tp(a[0],a[1],P.yaw);const b=rp[rp.length-1];P.yaw=Math.atan2(-(b[0]-P.x),-(b[1]-P.z));const d0=Math.hypot(b[0]-P.x,b[1]-P.z);run(3,{KeyW:1,ShiftLeft:1});ok('sprint moves',Math.hypot(b[0]-P.x,b[1]-P.z)<d0-8,'moved '+(d0-Math.hypot(b[0]-P.x,b[1]-P.z)).toFixed(1)+' m in 3 s');
 // 2 climbing: face the Victory Tower and climb its face to the top
 const v=g.B.tops.vijay;tp(v[0]+12,v[2],Math.PI/2);const y0=P.y;for(let i=0;i<30*26&&P.y<v[1]-2;i++){g.K={KeyW:1};g.sim(1/30)}ok('climbs the Victory Tower',P.y>v[1]-3,'height gained '+(P.y-y0).toFixed(1)+' of '+(v[1]-y0).toFixed(1));
 // 3 every person stands on open ground and can be reached
 for(const p of g.people){const inside=g.B.solidAt(p.x+.6,p.y+.3,p.z)&&g.B.solidAt(p.x-.6,p.y+.3,p.z)&&g.B.solidAt(p.x,p.y+.3,p.z+.6)&&g.B.solidAt(p.x,p.y+.3,p.z-.6);ok('person placed: '+p.d.n,!inside&&p.y>-80,'y '+p.y.toFixed(1))}
 // 4 every task builds, has checkpoints and a sane time
 for(const p of g.people){let k;try{g.startTask(p);k=g.task}catch(e){ok('task '+p.d.task.id,false,e.message);continue}const bad=k.pts.filter(q=>!isFinite(q.x+q.y+q.z));ok('task '+k.def.title,k.pts.length>0&&!bad.length&&k.time>=15&&k.time<900,k.pts.length+' points, '+k.time+' s');
  // touch each point directly to prove completion works
  for(const q of(k.ordered?k.pts:[...k.pts.filter(q=>!q.back),...k.pts.filter(q=>q.back)])){P.x=q.x;P.z=q.z;P.y=q.y;P.vx=P.vy=P.vz=0;g.K={};g.mode='play';g.simTask(1/30)}ok('  completes',!g.task&&!!g.S.tasks[k.def.id]);if(g.task)g.endTask(false,'x')}
 // 4b signal fires: every chosen bastion can be climbed from inside the fort
 {const jp=g.people.find(p=>p.d.id=='jaimal');g.startTask(jp);const k=g.task;for(const q of k.pts){const dx=40-q.x,l=Math.abs(dx);tp(q.x+dx/l*10,q.z,Math.atan2(-(-dx),0)+Math.PI);P.yaw=Math.atan2(dx,0);let t=0;for(;t<30*25&&!q.hit;t++){g.K={KeyW:1};g.sim(1/30)}ok('  bastion climbable',!!q.hit,(t/30).toFixed(1)+' s, y '+P.y.toFixed(1)+' of '+q.y.toFixed(1))}if(g.task)g.endTask(false,'x')}
 // 5 time of day
 for(const k of['dawn','noon','night','gold']){g.setTime(k);run(4);ok('time '+k,isFinite(g.E.night))}
 // 6 swimming
 const w=g.T.waters.reduce((a,b)=>(b.bb[1]-b.bb[0])*(b.bb[3]-b.bb[2])>(a.bb[1]-a.bb[0])*(a.bb[3]-a.bb[2])?b:a);let cx=0,cz=0;w.p.forEach(q=>{cx+=q[0];cz+=q[1]});cx/=w.p.length;cz/=w.p.length;tp(cx,cz,0,0,w.y+1);run(2);ok('swims',P.swim,'y '+P.y.toFixed(2)+' water '+w.y.toFixed(2));
 // 7 nuts
 const n=g.nuts.find(n=>!g.S.nuts.includes(n.i));const c0=g.S.nuts.length;tp(n.x,n.z,0,0,n.y);run(.3);ok('collects peanut',g.S.nuts.length>c0);
 ok('no script errors',!errs.length,errs.join('; '));g.K={};return out.join('\n')})()
