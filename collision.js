// Distances in metres. d increases along the course; rendered Z points backwards.
const dims=[8.45,2.7,7.15];
export function hullState(){
  return {hp:100,repair:0,contacts:0,lastHit:-10,lastDamage:0,locks:{},repairs:0};
}
export function service(ship,dt){
  if(ship.repair>0){
    ship.repair=Math.max(0,ship.repair-dt);
    if(!ship.repair)ship.hp=65;
  }
}
export function output(ship){
  return ship.repair>0 ? .38 : 1-(100-ship.hp)*.00125;
}
function damage(ship,points,time){
  ship.contacts++;ship.lastHit=time;ship.lastDamage=points;
  ship.hp=Math.max(0,ship.hp-points);
  if(!ship.hp){
    ship.repairs++;ship.repair=2.4;ship.boost=false;
    ship.v=Math.min(ship.v,78);
  }
}

// Sweep the relative motion of two ellipsoidal hulls in normalised space.
function impact(a,b,dt,time,emit){
  if(a.repair||b.repair||a.finish!=null||b.finish!=null)return;
  const lock=a.locks[b.id];
  if(lock!==undefined&&time>=lock&&Math.hypot((a.x-b.x)/dims[0],(a.y-b.y)/dims[1],(a.d-b.d)/dims[2])>1.09){
    delete a.locks[b.id];delete b.locks[a.id];
  }
  if(Math.abs(a.d-b.d)>dims[2]+Math.abs(a.forward-b.forward)*dt)return;
  const velocity=[b.vx-a.vx,b.vy-a.vy,b.forward-a.forward];
  const end=[b.x-a.x,b.y-a.y,b.d-a.d];
  let A=0,B=0,C=-1;
  for(let k=0;k<3;k++){
    const step=velocity[k]*dt/dims[k],p=end[k]/dims[k]-step;
    A+=step*step;B+=p*step;C+=p*p;
  }
  const disc=B*B-A*C;
  if(C>0&&(A<1e-14||disc<0||B>=0))return;
  const u=C<=0?0:(-B-Math.sqrt(disc))/A;
  if(u>1)return;
  const n=end.map((p,k)=>(p-velocity[k]*dt*(1-u))/(dims[k]*dims[k]));
  let length=Math.hypot(...n);
  if(length<1e-7){n[0]=1;length=1}
  for(let k=0;k<3;k++)n[k]/=length;
  const closing=-velocity.reduce((sum,v,k)=>sum+v*n[k],0);
  // Move both bodies apart crosswise without teleporting across a gate.
  const inside=1-Math.hypot(...end.map((p,k)=>p/dims[k]));
  if(inside>0){
    const shift=Math.min(1.5,inside*3);
    const sx=Math.hypot(n[0],n[1])<.15?(a.id<b.id?1:-1):n[0];
    a.x-=sx*shift;b.x+=sx*shift;
    a.y=Math.max(2,a.y-n[1]*shift);b.y=Math.max(2,b.y+n[1]*shift);
  }
  if(closing<=0)return;
  const impulse=Math.min(156,.74*closing);
  for(const [ship,sign] of [[a,-1],[b,1]]){
    ship.vx+=sign*impulse*n[0];ship.vy+=sign*impulse*n[1];
    ship.v=Math.min(350,Math.max(45,ship.v+sign*impulse*n[2]));
    ship.forward=Math.max(0,ship.forward+sign*impulse*n[2]);
  }
  if(closing<2||a.locks[b.id]!==undefined)return;
  a.locks[b.id]=b.locks[a.id]=time+.48;
  const points=Math.min(64,Math.round(3+.37*closing));
  damage(a,points,time);damage(b,points,time);
  emit?.({x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:(a.d+b.d)/2,
    speed:(a.forward+b.forward)/2,time,points,normal:n,
    player:a.id===5||b.id===5,broken:!!(a.repair||b.repair)});
}
export function collide(bots,player,dt,time,emit){
  for(let i=0;i<bots.length;i++){
    const a=bots[i];
    for(let j=i+1;j<bots.length;j++)impact(a,bots[j],dt,time,emit);
    if(player?.id===5)impact(a,player,dt,time,emit);
  }
}
