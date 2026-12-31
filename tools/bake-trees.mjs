globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){},style:{}})};
globalThis.self=globalThis;
import fs from 'fs';
const {Tree,TreePreset}=await import('@dgreenheck/ez-tree');
console.log(Object.keys(TreePreset||{}).join(' '));
const out={};
const q=(a,s)=>Buffer.from(new Int16Array(Array.from(a,v=>Math.max(-32767,Math.min(32767,Math.round(v*s))))).buffer).toString('base64');

function gen(preset,seed,levels,target,sizeMul){let cnt=null,t;for(let it=0;it<7;it++){t=new Tree();t.loadPreset(preset);const o=t.options;o.seed=seed;o.branch.levels=Math.min(o.branch.levels,levels);o.branch.sections={0:8,1:5,2:3,3:2};o.branch.segments={0:7,1:5,2:4,3:3};if(cnt==null)cnt=o.leaves.count;o.leaves.count=Math.max(1,Math.round(cnt));o.leaves.size*=sizeMul;t.generate();const qd=t.leavesMesh.geometry.index.count/6;if(Math.abs(qd-target)/target<.18||o.leaves.count==1&&qd>target)break;cnt=Math.max(1,cnt*target/qd)}return t}
function bake(name,preset,seed){const t=gen(preset,seed,2,640,3.1),lo=gen(preset,seed,1,72,6.5);
 const b=t.branchesMesh.geometry,l=t.leavesMesh.geometry,ll=lo.leavesMesh.geometry;b.computeBoundingBox();l.computeBoundingBox();const H=Math.max(b.boundingBox.max.y,l.boundingBox.max.y),k=1/H;
 const R=Math.max(l.boundingBox.max.x,-l.boundingBox.min.x,l.boundingBox.max.z,-l.boundingBox.min.z)*k;
 const pack=g=>({p:q(g.attributes.position.array,k*8000),n:q(g.attributes.normal.array,127),u:q(g.attributes.uv.array,2000),i:Buffer.from(new Uint16Array(g.index.array).buffer).toString('base64')});
 out[name]={b:pack(b),l:pack(l),lo:pack(ll),leaf:t.options.leaves.type,r:+R.toFixed(3),tt:+(t.options.branch.length[0]*k).toFixed(3),tr:+(t.options.branch.radius[0]*k).toFixed(4),lmin:+(l.boundingBox.min.y*k).toFixed(3)};
 console.log(name,t.options.leaves.type,'H',H.toFixed(1),'br tri',b.index.count/3,'leaf quads',l.index.count/6,'lo quads',ll.index.count/6,'R',R.toFixed(2),'tt',out[name].tt,'tr',out[name].tr)}
bake('neem1','Ash Medium',11);bake('neem2','Ash Medium',27);bake('big1','Oak Medium',5);bake('sm1','Ash Small',3);bake('sm2','Oak Small',8);bake('bush1','Bush 1',2);bake('bush2','Bush 2',6);
fs.writeFileSync(process.argv[2],JSON.stringify(out));console.log(fs.statSync(process.argv[2]).size)
