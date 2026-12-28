import {collide,hullState,service,output} from './collision.js';
import {path,slope,station,radius,fork} from './course.js';
import * as T from 'three';

const field=[
 // callsign, livery, lateral grid slot, rolling start, speed, preferred lines
 ['Vega','#ff669e',-12,54,184,1,-1],
 ['Echo','#ffd85b',12,54,180,-1,1],
 ['Nyx','#b591ff',-10,23,176,1,1],
 ['Sol','#70ffa8',11,23,173,-1,-1],
 ['Ion','#67adff',7,-15,170,-1,1]
];
export function newGrid(){
 return field.map(([name,color,x,d,pace,a,b],id)=>({
   ...hullState(),id,name,color,x,d,pace,a,b,y:24+(id%2?2:-1),vx:0,vy:0,v:120,
   gates:0,miss:0,finish:null,energy:100,boost:false,side:0
 }));
}
export function stepAI(bots,track,level,time,dt,player,emit){
 for(const b of bots){
   if(b.finish!==null)continue;
   service(b,dt);
   const n=b.d/track.step;
   // Decide before each fork, then keep the line until the merge.
   if(n>=4.75&&n<10.15||n>=14.75&&n<20.15){
     if(!b.side){
       const preferred=n<12?b.a:b.b;
       const blocked=bots.some(o=>o!==b&&o.side===preferred&&o.d>b.d&&o.d-b.d<21);
       b.side=blocked?-preferred:preferred;
     }
   }else b.side=0;
   const [dx,dy]=slope(track,b.d,b.side);
   const p=path(track,b.d,b.side);
   const pressure=player&&Math.abs(player.d-b.d)<35;
   const window=Math.round((time+b.id*2.35)*1e6)%10700000/1e6;
   b.boost=!b.repair&&b.energy>0&&time>1.3&&Math.abs(dx)<.43&&
     (window<1.17||pressure&&window<1.85||n>22.4);
   if(b.boost)b.energy=Math.max(0,b.energy-28*dt);
   const speed=b.pace+[-17,-4,4][level]+5*Math.sin(time*1.15+b.id*2)
      -Math.abs(dx)*[26,15,7][level]+(b.boost?[64,88,119][level]:0);
   b.v=T.MathUtils.damp(b.v,speed*output(b),2,dt);
   const forward=b.forward=b.v/Math.hypot(1,dx,dy);
   // Correct cross-track error while avoiding nearby ships. No rubber-banding.
   let lane=field[b.id][2]*.74+Math.sin(time*1.9+b.id)*4;
   for(const o of bots){
     if(o!==b&&Math.abs(o.d-b.d)<16&&Math.abs(o.x-b.x)<10)
       lane+=Math.sign(b.x-o.x||b.id-o.id)*6;
   }
   if(pressure&&Math.abs(player.x-b.x)<9)lane+=Math.sign(b.x-player.x||1)*4;
   const lineError=[23,14,5][level]*Math.sin(1.34*time+2.4*b.id);
   const aimX=p.x+lane+lineError,aimY=p.y+Math.cos(1.73*time+b.id)*6;
   const response=[3.9,5.6,8.5][level];
   b.vx=T.MathUtils.damp(b.vx,dx*forward+(aimX-b.x)*2.8,response,dt);
   b.vy=T.MathUtils.damp(b.vy,dy*forward+(aimY-b.y)*2.8,response,dt);
   const ox=b.x,oy=b.y,prev=b.d;
   b.x+=b.vx*dt;b.y=Math.max(2,b.y+b.vy*dt);b.d+=forward*dt;
   const gate=b.gates+1,at=track.step*gate;
   if(b.d<at)continue;
   const u=(at-prev)/(b.d-prev),side=fork(gate)?b.side:0;
   const center=station(track,gate,side);
   if(Math.hypot(ox+(b.x-ox)*u-center.x,oy+(b.y-oy)*u-center.y)>radius(side))b.miss++;
   else if((gate===6||gate===16)&&side===1)b.energy=Math.min(100,b.energy+30);
   b.gates++;
   if(gate===24){b.d=at;b.finish=time+u*dt}
 }
 collide(bots,player,dt,time+dt,emit);
}

export function results(bots,track,level,player){
 // Advance only the remaining competitors on a copy, with the player off course.
 const rest=bots.map(b=>({...b,locks:{...b.locks}}));
 for(let k=0;rest.some(b=>b.finish===null);k++){
   stepAI(rest,track,level,player.finish+k/120,1/120,null);
 }
 return [...rest,player].map(b=>({...b,total:b.finish+3*b.miss}))
   .sort((a,b)=>a.total-b.total||a.finish-b.finish||a.id-b.id);
}

export function makeFleet(scene,ship,lamp){
 const fleet=field.map(([name,color])=>{
   const body=new T.Group();
   // Reuse the player's geometry and give each competitor its own livery.
   for(const m of ship.children){
     if(!m.isMesh)continue;
     const copy=m.clone();copy.material=m.material.clone();
     if([0xe4edff,0xff5d20,0xff336d].includes(m.material.color.getHex()))copy.material.color.set(color);
     body.add(copy);
   }
   const jets=[];
   for(const sign of [-1,1]){
     const glow=new T.Sprite(new T.SpriteMaterial({map:lamp,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
     glow.position.set(sign*1.84,.12,2.77);body.add(glow);
     const jet=new T.Mesh(new T.ConeGeometry(.39,1,10).translate(0,.5,0).rotateX(Math.PI/2),
       new T.MeshBasicMaterial({color,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));
     jet.position.set(sign*1.84,.12,2.52);body.add(jet);jets.push({jet,glow});
   }
   const tag=document.createElement('div');tag.className='pilot';tag.style.color=color;
   tag.textContent=name.toUpperCase();tag.hidden=true;document.body.appendChild(tag);
   scene.add(body);
   return {body,jets,tag};
 });
 const screen=new T.Vector3();
 return (bots,playerD,cam,visible)=>{
   cam.updateMatrixWorld();
   const placed=[];
   for(const b of bots){
     const {body,jets,tag}=fleet[b.id],gap=b.d-playerD;
     tag.hidden=true;
     body.visible=visible&&gap> -4&&gap<690&&b.finish===null;
     if(!body.visible)continue;
     body.position.set(b.x,b.y,-gap);
     body.visible=!b.repair||Math.floor(b.repair*9)%3!==1;
     tag.textContent=b.name.toUpperCase()+(b.repair?' · REP':b.hp<100?' · '+b.hp+'%':'');
     body.rotation.set(Math.atan2(b.vy,b.v),-Math.atan2(b.vx,b.v),T.MathUtils.clamp(-b.vx*.004,-.58,.58),'YXZ');
     for(const {jet,glow} of jets){jet.scale.z=b.boost?7:2.7;glow.scale.setScalar(b.boost?6:3.7)}
     if(gap<6||gap>250)continue;
     screen.copy(body.position);screen.y+=2.2;screen.project(cam);
     const x=(screen.x+1)*innerWidth/2,y=(1-screen.y)*innerHeight/2-20;
     if(screen.z>1||x<35||x>innerWidth-35||y<innerHeight*.19||y>innerHeight*.84||
       placed.some(p=>Math.abs(p.x-x)<61&&Math.abs(p.y-y)<20))continue;
     tag.hidden=false;tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translateX(-50%)';
     placed.push({x,y});
   }
 };
}
