const {buildSync}=require('esbuild');
const assert=require('node:assert/strict');
const lib={};
const {outputFiles}=buildSync({
  stdin:{contents:"export * from './race.js'; export * from './collision.js'; export {courses} from './course.js';",resolveDir:process.cwd()},
  bundle:true,platform:'node',write:false
});
new Function('module','require',outputFiles[0].text)(lib,require);
const {newGrid,stepAI,results,courses}=lib.exports;
for(const track of courses)for(let level=0;level<3;level++){
  const bots=newGrid(),dt=1/120;
  const player={id:5,finish:35,miss:3};
  let times=[],sides=new Set();
  for(let k=0;k<35*120;k++){
    stepAI(bots,track,level,k*dt,dt,{d:k*track.step*24/(35*120),x:0});
    if(k%120===0)times.push(bots.map(b=>b.d));
    bots.forEach(b=>{if(b.side)sides.add(b.side)});
  }
  assert.equal(sides.size,2);
  assert(times.every((a,k)=>a.every((z,j)=>Number.isFinite(z)&&(!k||z>=times[k-1][j]))));
  const snapshot=JSON.stringify(bots);
  const rows=results(bots,track,level,player);
  assert.equal(snapshot,JSON.stringify(bots));
  assert.equal(new Set(rows.map(r=>r.id)).size,6);
  assert.equal(rows.find(r=>r.id===5).total,44);
  for(let k=35*120;k<70*120;k++)stepAI(bots,track,level,k*dt,dt,null);
  for(const b of bots){
    assert.equal(b.gates,24);
    assert(b.finish>0&&b.finish<70);
    const score=rows.find(r=>r.id===b.id);
    assert(Math.abs(score.total-b.finish-3*b.miss)<1e-6);
  }
  assert(rows.every((r,k)=>!k||r.total>=rows[k-1].total));
  console.log(track.name,level,'OK');
}

const {hullState,collide,service,output}=lib.exports;
const craft=(id,d,v,x=0)=>({...hullState(),id,x,y:24,d,v,forward:v,vx:0,vy:0,finish:null});
const dt=1/120;
let a=craft(0,0,275),b=craft(5,6.6,155),effects=[];
collide([a],b,dt,0,h=>effects.push(h));
assert(a.v<275&&b.v>155&&Math.abs(a.v+b.v-430)<1e-6);
assert(a.hp===b.hp&&a.hp<100&&output(a)<1);
assert(effects.length===1&&effects[0].player);
const damage=a.lastDamage;
for(let k=1;k<=140;k++){
  a.x=b.x=0;a.forward=210;b.forward=180;
  collide([a],b,dt,k*dt);
}
assert.equal(a.contacts,1,'no repeat damage while touching');
b.d=20;collide([a],b,dt,1.3);
b.d=6.6;a.forward=235;b.forward=180;
collide([a],b,dt,1.4);
assert.equal(a.contacts,2);
a=craft(1,0,181);b=craft(2,0,181,8.43);a.vx=6;
collide([a,b],null,dt,2);
assert(a.vx<6&&b.vx>0&&a.lastDamage<damage);
a=craft(0,0,320);b=craft(3,6.45,140);a.hp=4;
collide([a,b],null,dt,0);
assert(a.hp===0&&a.repair>0&&a.v<=78);
service(a,2);assert.equal(a.hp,0);service(a,.41);
assert.equal(a.hp,65);assert.equal(a.repair,0);
a=craft(2,0,330);b=craft(3,6.5,160);b.y=28;
collide([a,b],null,dt,0);assert.equal(a.hp,100);
b.y=24;b.finish=1;collide([a,b],null,dt,1);assert.equal(a.hp,100);
a=craft(0,18,330);b=craft(5,9,120);
collide([a],b,.1,1);assert(a.hp<100,'swept high-speed contact');
console.log('Impulses, glancing hits, separation, repair and high-speed contacts OK');
