import {mobile,touch,clearTouch,syncControls} from './mobile.js';
import * as T from 'three';
const el=id=>document.getElementById(id), scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.2,2500),r=new T.WebGLRenderer({antialias:true});
document.body.appendChild(r.domElement);
let quality=mobile?2:0;function resize(){r.setPixelRatio([.8,1,.6][quality]);const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
onresize=resize;resize();
const sky=new T.TextureLoader().load('SKYDATA');sky.colorSpace=T.SRGBColorSpace;scene.background=sky;
scene.fog=new T.FogExp2(0x926acd,.00165);
const sea=new T.Mesh(new T.PlaneGeometry(4500,2800,320,280).rotateX(-Math.PI/2),new T.ShaderMaterial({
uniforms:{offset:{value:0},time:{value:0}},
vertexShader:`uniform float offset,time; varying vec2 uvw; varying float dist;
void main(){vec3 p=position;p.z-=1100.;uvw=vec2(p.x,p.z-offset);dist=length(p-cameraPosition);p.y+=.36*sin(uvw.x*.38+uvw.y*.17+time)+.32*sin(uvw.y*.6+time);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`varying vec2 uvw;varying float dist;uniform float time;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec2 p=uvw*vec2(.084,.036);float w=n(p*.25+time*.12);p+=w*2.7+n(p*1.9)*.58;float f=.54*n(p)+.26*n(p*2.7)+.14*n(p*6.)+.06*n(p*14.);
float edge=exp(-abs(f-.58)*36.);vec3 c=mix(vec3(.03,.024,.18),vec3(.17,.21,.56),f*f*1.65)+vec3(.15,.43,.65)*edge+vec3(.72,.15,.39)*smoothstep(.59,.8,f);
c+=vec3(.18,.37,.57)*pow(w,4.);
float glint=n(uvw*vec2(.35,.76)+w*3.4+f*3.);
c+=vec3(.29,.49,.63)*smoothstep(.72,1.,glint)*(.2+f);
c+=vec3(.22,.32,.49)*exp(-abs((uvw.x-cameraPosition.x)/max(dist,1.)-.28)*7.)*(glint+.2);
gl_FragColor=vec4(mix(c,vec3(.64,.49,.87),smoothstep(110.,1100.,dist)),1.);}`}));
scene.add(sea);
const ship=new T.Group();scene.add(ship);
function part(parent,g,color,x,y,z,lit=false){let m=new T.Mesh(g,lit?new T.MeshStandardMaterial({color,metalness:.45,roughness:.31,flatShading:true}):new T.MeshBasicMaterial({color}));parent.add(m);m.position.set(x,y,z);return m}
scene.add(new T.HemisphereLight(0xffe6ff,0xa246ff,2.4));let sun=new T.DirectionalLight(0xc7edff,3);sun.position.set(6,7,3);scene.add(sun);
import {courses,createCourse,path,station,radius,fork,slope} from './course.js';
const routes=courses.map(createCourse);
routes.forEach(r=>scene.add(r.root));
let selected=0,track=courses[0],choice=0,history=[],yaw=0,pitch=0;
function selectTrack(j){
 if(mode!==0&&mode!==3)return;
 selected=j;track=courses[j];mode=0;reset();
 document.querySelectorAll('.route').forEach((b,k)=>b.setAttribute('aria-pressed',j===k));
 chooseMode(race);
}
document.querySelectorAll('.route').forEach((b,j)=>b.onclick=()=>{selectTrack(j);b.blur()});
function advance(dt,boost){
 const startTime=t;
 service(hull,dt);boost=boost&&!hull.repair&&e>0;
 const sx=axis('KeyD','KeyA')||axis('ArrowRight','ArrowLeft')||touch.x;
 const sy=axis('KeyW','KeyS')||axis('ArrowUp','ArrowDown')||touch.y;
 const [dx,dy]=scenic?[0,0]:slope(track,d,choice);
 const center=scenic?{x:0,y:24}:path(track,d,choice);
 v+=((boost?330:185)*output(hull)-v)*(1-Math.exp(-2*dt));
 const forward=v/Math.hypot(1,dx,dy);
 const old=d,ox=x,oy=y;
 // Follow part of the track gradient. Players choose their line and altitude.
 const assist=selected===0 ? .55 : .47;
 const pull=scenic?0:.91;
 const horizontal=sx*109+(scenic?0:dx*forward*assist+clamp((center.x-x)*pull,-95,95));
 const vertical=sy*78+(scenic?0:dy*forward*assist+clamp((center.y-y)*pull,-69,69));
 vx=T.MathUtils.damp(vx,horizontal,8,dt);vy=T.MathUtils.damp(vy,vertical,8,dt);
 x=clamp(x+vx*dt,-360,360);y=clamp(y+vy*dt,2,218);
 e=clamp(e+dt*(boost?-28:y<6?23:0),0,100);
 d+=forward*dt;t+=dt;
 if(scenic)return;
 const n=i+1,at=n*track.step;
 if(competing()){
   const dtRace=n===24&&d>=at?dt*(at-old)/(d-old):dt;
   Object.assign(hull,{id:5,x,y,vx,vy,v,d,forward,finish:null});
   stepAI(bots,track,level,startTime,dtRace,hull,fx.burst);
   ({x,y,vx,vy,v}=hull);
   y=clamp(y,2,218);
 }
 if(d<at)return;
 const u=(at-old)/(d-old),px=ox+(x-ox)*u,py=oy+(y-oy)*u;
 const dist=s=>{let p=station(track,n,s);return Math.hypot(px-p.x,py-p.y)};
 const entry=n===6||n===16;
 if(entry){
   choice=dist(-1)<=dist(1)?-1:1;
   history.push(choice>0?'Hoch':'Tief');
 }
 const branch=fork(n)?choice:0;
 const ok=dist(branch)<=radius(branch);
 let message=ok?'TOR PASSIERT':'VERPASST  +3 s';
 if(ok){
   hits++;
   if(entry&&choice>0){e=Math.min(100,e+30);message='HÖHENROUTE · BOOST GELADEN'}
   if(entry&&choice<0)message='TIEFROUTE';
 }
 if(n===10||n===20)choice=0;
 i=n;
 el('msg').textContent=message;flash=t+.55;
 if(n===24){
   t-=dt*(1-u);d=at;mode=3;el('progress').style.width='100%';el('panel').hidden=false;
   el('panel').querySelector('h1').textContent=(t+3*(24-hits)).toFixed(2)+' s';
   el('start').textContent='NOCHMAL　 ↵';
   el('msg').textContent='';
   el('summary').textContent=hits+' / 24 Tore · '+history.join(' → ')+' · +'+(24-hits)*3+' s';
   if(competing())showFinish();
 }
}
function navigation(){
 routes.forEach((g,j)=>g.root.visible=!scenic&&mode!==0&&selected===j);
 if(mode!==0&&!scenic)routes[selected].update(d,i,choice);
 el('name').textContent='0.6.1  /  '+track.name.toUpperCase();
 el('routes').hidden=mode!==0;
 el('summary').hidden=mode!==3;
 el('nav').hidden=mode!==1||scenic;
 if(mode!==1||scenic)return;
 const next=i+1;
 let label;
 if(next===6||next===16){
   label='<span>↙ TIEF</span>　 /　 <strong>HOCH ↗</strong>';
 }else{
   const p=station(track,next,choice);
   const guide=(Math.abs(p.x-x)>15?(p.x<x?'← ':'→ '):'')+(Math.abs(p.y-y)>13?(p.y<y?'↓ ':'↑ '):'');
   label=(next===5||next===15?'VOR GABELUNG':next===24?'ZIEL':choice>0?'<strong>HOCH</strong>':choice<0?'<span>TIEF</span>':'TOR '+String(next).padStart(2,'0'))+'　'+guide;
 }
 const navText=label+'　'+Math.ceil(next*track.step-d)+' m';
 if(el('nav').dataset.text!==navText){el('nav').innerHTML=navText;el('nav').dataset.text=navText}
 el('progress').style.width=(d/(track.step*24)*100)+'%';
}
import volume from './vol.bin';
const field=new T.Data3DTexture(volume,128,128,128);
field.format=T.RGFormat;field.minFilter=field.magFilter=T.LinearFilter;
field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping;field.needsUpdate=true;
const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
const quad=new T.PlaneGeometry(2,2), screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const vertexShader=`varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const screenSize={value:new T.Vector2()};const U={route:{value:new T.Vector3()},screenSize,field:{value:field},eye:{value:new T.Vector3()},frustum:{value:new T.Matrix4()},clock:{value:0},steps:{value:36}};
const cloud=new T.Mesh(quad,new T.ShaderMaterial({vertexShader,uniforms:U,fragmentShader:`
precision highp sampler3D;
uniform sampler3D field;uniform vec2 screenSize;
uniform vec3 route;uniform vec3 eye;
uniform mat4 frustum;
uniform float clock;
uniform int steps;
varying vec2 tex;
void main(){
 vec3 rd=normalize((frustum*vec4(tex*2.-1.,1.,1.)).xyz);
 vec4 acc=vec4(0.);
 float jitter=fract(43758.54*sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))));
 float end=rd.y<-.001?min(540.,eye.y/-rd.y):540.;
 for(int j=0;j<52;j++){
  if(j>=steps||acc.a>.975)break;
  float u=(float(j)+.23+.53*jitter)/float(steps);
  float s=4.+(end-4.)*u*(.24+.76*u);
  float ds=(end-4.)*(.24+1.52*u)/float(steps);
  vec3 p=eye+rd*s;
  if(p.y>218.)break;
  float path=route.x+route.z*s;
  float h=p.y;
  float side=abs(p.x-path*.79+14.*sin(p.z*.016));
  float arch=length(vec2(side,(h-route.y)*.74));
  float wall=smoothstep(38.,124.,arch)*(1.-smoothstep(134.,226.,arch));
  float strand=exp(-pow(abs((h-23.)*.043),2.))*smoothstep(.73,.97,cos((p.z+171.)*.0098));
  float floorMist=1.-smoothstep(1.,18.,h);
  vec3 q=p*.00285+vec3(clock*.003,0.,clock*.005);
  vec2 a=texture(field,q).rg;
  vec2 b=texture(field,q*3.59+vec3(.22,.0,-clock*.012)).rg;
  float shape=wall*.68+.51*floorMist+.69*strand;
  float den=shape+(a.x-.5)*1.28-.46*(1.-b.x)-.36;
  if(den<-.08)continue;
  vec2 detail=texture(field,q*10.8).rg;
  den-=.19*(1.-detail.x);
  float rho=smoothstep(-.075,.46,den)*smoothstep(0.,6.,h);
  float light=clamp(.42+(a.x-a.y)*2.3+(b.x-b.y)*1.05+(detail.x-detail.y)*.45-.67*den,0.,1.);
  vec3 col=mix(vec3(.045,.024,.138),vec3(.29,.215,.64),light);
  col+=vec3(1.02,.29,.41)*pow(light,3.)+vec3(.18,.28,.35)*pow(light,8.);
  col+=vec3(.03,.16,.28)*floorMist;
  col=mix(col,vec3(.61,.43,.88),.62*smoothstep(170.,590.,s));
  float op=1.-exp(-rho*ds*(.022+.048*wall)*smoothstep(4.,24.,s));
  acc+=(1.-acc.a)*vec4(col,1.)*op;
 }
 gl_FragColor=acc*(.28+.72*smoothstep(.04,.25,length((tex-vec2(.64,.76))*vec2(1.6,1.))))*(1.-smoothstep(390.,540.,end)*.04);
}`}));
const overlay=new T.Mesh(quad,new T.ShaderMaterial({vertexShader,uniforms:{fogMap:{value:rt.texture}},fragmentShader:`varying vec2 tex;uniform sampler2D fogMap;void main(){gl_FragColor=texture2D(fogMap,tex);}`,transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false}));
const back=new T.Scene();back.add(sea);back.background=sky;scene.background=null;
const streaks=new T.BufferGeometry(),pts=[],cols=[];let seed=72;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let j=0;j<810;j++){
 let a=rand()*6.283,l=6+rand()*65,z=rand()*175;
 let color=new T.Color([0x64edff,0xff75b9,0xc9aaff,0xffba79][j%4]);
 for(let k=0;k<2;k++){pts.push(Math.cos(a)*l,Math.sin(a)*l,z);cols.push(color.r,color.g,color.b,k)}
}
streaks.setAttribute('position',new T.Float32BufferAttribute(pts,3));streaks.setAttribute('tint',new T.Float32BufferAttribute(cols,4));
const lines=new T.LineSegments(streaks,new T.ShaderMaterial({uniforms:{at:{value:0},rush:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec4 tint;varying vec4 col;uniform float at,rush;void main(){
 float z=mod(position.z-at,175.);
 col=vec4(tint.rgb,(.22+.62*rush)*(1.-smoothstep(32.,163.,z))*(1.-tint.w)*smoothstep(4.,12.,z));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,-z-tint.w*(2.+rush*12.),1.);}`,
 fragmentShader:`varying vec4 col;void main(){gl_FragColor=col;}`}));
lines.frustumCulled=false;scene.add(lines);
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;
const ctx=glowCanvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
['#ffffff','#76fcffee','#2a8bff77','#6633ff22','#3600ff00'].forEach((s,j)=>grad.addColorStop([0,.09,.23,.54,1][j],s));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const lamp=new T.CanvasTexture(glowCanvas);
import {makeKestrel} from './kestrel.js';
import {hullState,service,output} from './collision.js';
import {impactFX} from './impact.js';
const fx=impactFX(scene,lamp);
let hull=hullState();
const engine=makeKestrel(ship,lamp);
import {newGrid,stepAI,results,makeFleet} from './race.js';
const displayFleet=makeFleet(scene,ship,lamp);
let race=true,level=1,bots=newGrid(),countdown=0;
const competing=()=>race&&!scenic;
function chooseMode(isRace){
 race=isRace;
 el('race').setAttribute('aria-pressed',race);
 el('solo').setAttribute('aria-pressed',!race);
 el('level').hidden=!race;
 el('start').textContent=race?'RENNEN STARTEN　 ↵':'ZEITFLUG STARTEN　 ↵';
}
el('race').onclick=()=>chooseMode(true);
el('solo').onclick=()=>chooseMode(false);
el('level').onchange=ev=>{level=Number(ev.target.value);ev.target.blur()};
const driver={name:'Du',id:5,color:'#86fff5'};
function showFinish(){
 const rows=results(bots,track,level,{...driver,finish:t,miss:24-hits});
 const place=rows.findIndex(o=>o.id===5)+1;
 el('panel').querySelector('h1').textContent=place===1?'SIEG!':'PLATZ '+place+' / 6';
 el('summary').textContent=track.name+' · '+hits+' Tore · '+history.join(' → ');
 el('table').innerHTML='<div><div>Rang</div><div>Pilot</div><div>Flug</div><div>Strafe</div><div>Gesamt</div></div>'+
 rows.map((o,j)=>'<div class="'+(o.id===5?'own':'')+'"><div>'+(j+1)+'</div><div style="color:'+o.color+'">'+o.name+'</div><div>'+o.finish.toFixed(2)+'</div><div>+'+o.miss*3+'</div><div>'+o.total.toFixed(2)+' s</div></div>').join('');
}
function raceDisplay(){
 const active=competing()&&mode===1;
 el('places').hidden=!active;
 el('integrity').hidden=!active;
 const age=t-hull.lastHit,critical=hull.hp<=30;
 const intensity=active?Math.min(1,hull.lastDamage/42)*Math.exp(-5*age):0;
 el('edge').style.opacity=active?Math.min(.83,intensity+(critical ? .16 : 0)):0;
 el('injury').hidden=!active||(!hull.repair&&age>1.16);
 el('damage').style.color=critical?'#ff604c':hull.hp<70?'#ffbe63':'#88f8ff';
 el('armor').style.width=hull.hp+'%';
 el('damage').textContent='HÜLLE　'+hull.hp+' %';
 el('injury').textContent=hull.repair?'NOTREPARATUR　'+hull.repair.toFixed(1)+' s':'AUFPRALL　−'+hull.lastDamage+' %';
 el('armor').style.background=el('damage').style.color;
 el('settings').hidden=mode!==0;
 el('instructions').hidden=mode===3;
 el('table').hidden=mode!==3||!race;
 el('home').hidden=mode===0;
 el('count').hidden=!active||(!countdown&&t>.65);
 if(!active)return;
 el('count').textContent=countdown?Math.ceil(countdown):'LOS!';
 const rows=[...bots,{...driver,d}].sort((a,b)=>b.d-a.d||(a.finish??Infinity)-(b.finish??Infinity)||a.id-b.id);
 const place=rows.findIndex(b=>b.id===5)+1;
 el('pos').textContent=place;
 const text=rows.map((b,j)=>'<div class="'+(b.id===5?'own':'')+'"><div>'+(j+1)+'</div><div style="color:'+b.color+'">'+b.name+'</div><div>'+(b.id===5?'◆':b.finish!==null?'Ziel':(b.d>d?'+':'−')+Math.round(Math.abs(b.d-d))+' m')+'</div></div>').join('');
 if(el('board').dataset.html!==text){el('board').innerHTML=text;el('board').dataset.html=text}
}
function mainMenu(){
 scenic=false;ship.visible=true;keys={};mode=0;
 document.querySelectorAll('header,footer,#msg').forEach(n=>n.style.display='');
 el('panel').hidden=false;selectTrack(selected);
}
el('home').onclick=mainMenu;

const edgeLight=new T.DirectionalLight(0xff60cd,3.8);
edgeLight.position.set(-5,3,-4);scene.add(edgeLight);
const rim=new T.DirectionalLight(0x54dfff,2.4);
rim.position.set(1,-2,4);scene.add(rim);

let view=0,turn=0,lift=0,thrust=0,lens=0,close=0;
function resetRig(){turn=lift=thrust=lens=0;close=view}
function follow(dt,boost,now){
  const chase=mode===1,menu=mode===0;
  const smooth=(a,b,k)=>T.MathUtils.damp(a,b,k,chase?dt:0);
  const here=path(track,d,choice),ahead=path(track,d+166,choice);
  yaw=smooth(yaw,scenic?0:clamp((ahead.x-here.x)/166,-.75,.75),5);
  pitch=smooth(pitch,scenic?0:clamp((ahead.y-here.y)/166,-.45,.45),4);
  turn=smooth(turn,clamp(vx/128,-1,1),6);lift=smooth(lift,clamp(vy/82,-1,1),6);
  thrust=smooth(thrust,boost?1:0,boost?10:5);
  lens=smooth(lens,(v-120)/210,5);
  close=smooth(close,view,6);
  const phase=menu?now*.001:t;
  engine(phase,menu||hull.repair ? .04 : lens,hull.repair?0:thrust,turn);
  ship.position.set(x,y+(menu?.14*Math.sin(phase*1.6):0),0);
  ship.rotation.set(lift*.19+pitch*.28,-turn*.21-yaw*.53,-turn*.57,'YXZ');
  if(menu){
    ship.rotation.y=-.83+.2*Math.sin(phase*.42);
    ship.rotation.z=.08;
    cam.position.set(0,y+4.4,12.5);
    cam.lookAt(-3.2,y+.05,0);
    cam.fov=43;ship.scale.setScalar(Math.min(1,cam.aspect/1.58));
  }else{
    ship.scale.setScalar(1);
    const portrait=mobile?Math.max(0,1-cam.aspect):0;
    const height=5.6-close*1.48+portrait*3;
    const reach=15.8-close*3.1+1.1*lens+portrait*14;
    const pan=yaw*.66+turn*.12,tilt=pitch*.52+lift*.07;
    cam.position.set(x-pan*reach,y+height-tilt*reach+thrust*.034*Math.sin(phase*35),reach);
    cam.lookAt(x+pan*23,y+3.1+tilt*23,-23);
    cam.rotateZ(-turn*.079);
    cam.fov=56+13*lens+4*thrust+close*3+portrait*38;
    if(scenic){
      cam.position.y=2+y*.45;
      cam.lookAt(x+turn*4,cam.position.y+1.6+lift*3,-40);
      cam.rotateZ(-turn*.08);
    }
  }
  cam.updateProjectionMatrix();
}
function draw(){
 const rush=clamp((v-120)/210,0,1);
 const width=Math.min([592,840,416][quality]*Math.min(1,cam.aspect),innerWidth);rt.setSize(width,Math.ceil(width/cam.aspect));
 U.steps.value=[36,48,26][quality];
 cam.updateMatrixWorld();U.frustum.value.copy(cam.matrixWorld).setPosition(0,0,0).multiply(cam.projectionMatrixInverse);
 U.eye.value.copy(cam.position);U.eye.value.z-=d;U.clock.value=t;const world=scenic?{x:0,y:30}:path(track,d);
 const distant=scenic?world:path(track,d+360);
 U.route.value.set(world.x,world.y,(distant.x-world.x)/360);
 lines.visible=mode!==0;lines.position.set(x,y,0);lines.material.uniforms.at.value=d;lines.material.uniforms.rush.value=rush;
 r.autoClear=false;r.setRenderTarget(rt);r.clear();r.render(cloud,screenCam);r.setRenderTarget(null);r.clear();r.render(back,cam);r.render(overlay,screenCam);r.clearDepth();r.render(scene,cam);
}

const puffMap=new T.TextureLoader().load('PUFFDATA');
const cloudParts=new T.Group();back.add(cloudParts);
const layers=[];
for(let j=0;j<68;j++){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{screenSize,map:{value:puffMap},layer:{value:Math.floor(rand()*4)},opacity:{value:1}},
 vertexShader:`varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 tex;uniform vec2 screenSize;uniform sampler2D map;uniform float layer,opacity;
 void main(){vec4 c=texture2D(map,vec2(tex.x,(tex.y+layer)*.25));vec2 st=gl_FragCoord.xy/screenSize; c.a*=opacity*smoothstep(.067,.27,length((st-vec2(.64,.76))*vec2(1.45,1.)))*smoothstep(.028,.22,length((st-vec2(.53,.625))*vec2(1.45,1.)));gl_FragColor=c;}`});
 const puff=new T.Mesh(quad,m);cloudParts.add(puff);
 let a=rand()*1.48-.29,sign=j%2?1:-1;
 puff.rotation.z=sign*(1.55-a);puff.scale.setScalar(67+rand()*60);
 layers.push({puff,sign,a,z:rand()*940,rad:158+rand()*100});
}
function billows(){r.getDrawingBufferSize(screenSize.value);
 for(const {puff,sign,a,z,rad} of layers){
 const dist=(z-d%940+940)%940;
 puff.position.set((scenic?48*Math.sin((d+dist-300)*.00313):path(track,d+dist).x)+sign*rad*Math.cos(a),(scenic?30:path(track,d+dist).y)+rad*.8*Math.sin(a),-dist);
 puff.material.uniforms.opacity.value=.97*T.MathUtils.smoothstep(dist,48,180)*(1-T.MathUtils.smoothstep(dist,690,935));
 }
}
let scenic=false;
addEventListener('keydown',ev=>{if(ev.code==='KeyF'&&!ev.repeat)toggleFree()});
function toggleFree(){
 scenic=!scenic;ship.visible=!scenic;
 document.querySelectorAll('header,footer,#msg').forEach(n=>n.style.display=scenic?'none':'');
 reset();play()
}
el('free').onclick=toggleFree;
el('stop').onclick=pause;
el('camera').onclick=()=>{view=1-view};
el('detail').onclick=()=>{quality=(quality+1)%3;resize()};
el('restart').onclick=()=>{reset();play()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTouch();pause()}});
addEventListener('pagehide',()=>{clearTouch();pause()});

let mode=0,keys={},x,y,vx,vy,v,d,t,e,i,hits,flash=0;
function reset(){clearTouch();hull=hullState();fx.clear();bots=newGrid();countdown=competing()?3:0;resetRig();choice=yaw=pitch=0;history=[];el('progress').style.width='0';x=vx=vy=d=t=i=hits=0;y=24;v=120;e=100;el('msg').textContent='';flash=0}
reset();
function play(){document.activeElement?.blur();if(competing())fx.enableSound();if(mode!==2)reset();mode=1;el('panel').hidden=true}
function pause(){if(mode!==1)return;mode=2;clearTouch();keys={};el('panel').hidden=false;el('start').textContent='WEITER　 ↵'}
el('start').onclick=()=>{el('start').blur();play()};
onkeydown=a=>{keys[a.code]=1;if(a.repeat)return;
if(a.code==='Escape'){mainMenu();return}
if(a.target.tagName==='SELECT')return;
if(a.code==='KeyM'&&mode===0)chooseMode(!race);
if(a.code==='Digit1'||a.code==='Digit2')selectTrack(a.code==='Digit1'?0:1);if(a.code==='Space')a.preventDefault();if(a.code==='Enter'&&mode!==1){a.preventDefault();play()}if(a.code==='KeyR'&&scenic){scenic=false;ship.visible=true;document.querySelectorAll("header,footer,#msg").forEach(n=>n.style.display="")}if(a.code==='KeyR'){reset();play()}if(a.code==='KeyP')mode===2?play():pause();if(a.code==='KeyC'&&!scenic)view=1-view;if(a.code==='KeyQ'){quality=(quality+1)%3;resize()}};
onkeyup=a=>keys[a.code]=0;onblur=()=>{keys={};pause()};
let last=performance.now(),frames=0,stamp=last;
const axis=(a,b)=>(keys[a]||0)-(keys[b]||0),clamp=T.MathUtils.clamp;
function tick(now){
let dt=Math.min(.08,(now-last)/1000);last=now;
if(mode===1&&countdown>0){
 const used=Math.min(dt,countdown);countdown-=used;dt-=used;
}
let boost=mode===1&&!countdown&&!hull.repair&&(keys.Space||touch.boost)&&e>0;
if(mode===1){
for(let remaining=dt;remaining>0&&mode===1;remaining-=1/120)advance(Math.min(remaining,1/120),boost);
if(mode===1&&t>flash)el('msg').textContent='';
}
if(mode!==3)el('panel').querySelector('h1').textContent=track.name.toUpperCase();
navigation();raceDisplay();syncControls(mode,scenic,quality);
follow(dt,boost&&!hull.repair,now);
if(competing()&&mode!==0&&mode!==3){
 const recoil=Math.min(1,hull.lastDamage/40)*Math.exp(-8*(t-hull.lastHit));
 cam.rotateZ(.047*recoil*Math.sin(t*56));
 cam.position.y+=.36*recoil*Math.cos(t*78);
}
fx.render(t,d,competing()&&(mode===1||mode===2));
displayFleet(bots,d,cam,competing()&&(mode===1||mode===2));
sky.repeat.x=Math.min(1,cam.aspect*9/16);sky.offset.x=(1-sky.repeat.x)*.5;sky.repeat.y=Math.min(1,16/9/cam.aspect);sky.offset.y=(1-sky.repeat.y)*.5+(scenic?-.032:.05-pitch*.23-lift*.03)*sky.repeat.y;
sea.material.uniforms.offset.value=d;sea.material.uniforms.time.value=t;
el('speed').textContent=mode&&!countdown?Math.round(v*3.6):0;el('energy').style.width=e+'%';el('alt').textContent=Math.round(y)+' M  /  BOOST '+Math.round(e)+'%';
el('hud').textContent=hits+' / 24 TORE　 '+t.toFixed(2)+' s　 +'+(i-hits)*3+' s';
frames++;if(now-stamp>500){el('fps').textContent=Math.round(frames*1000/(now-stamp))+' FPS　·　'+Math.round(r.getPixelRatio()*100)+' %';frames=0;stamp=now}
billows();draw();requestAnimationFrame(tick)}
requestAnimationFrame(tick)

