const {buildSync}=require('esbuild');
const assert=require('node:assert/strict');
const lib={};
const {outputFiles}=buildSync({
  stdin:{contents:"export * from './race.js'; export {courses} from './course.js';",resolveDir:process.cwd()},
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
