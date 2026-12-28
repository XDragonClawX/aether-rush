import * as T from 'three';
const el=id=>document.getElementById(id), scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.2,2500),r=new T.WebGLRenderer({antialias:true});
document.body.appendChild(r.domElement);
let quality=0;function resize(){r.setPixelRatio([.8,1,.6][quality]);r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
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
let gates=Array.from({length:16},(_,i)=>{let g=new T.Group;scene.add(g);let a=part(g,new T.TorusGeometry(21,.68,8,96),0x88ffff,0,0,0);
for(let s of [-1,1])part(g,new T.TorusGeometry(23,1.1,8,48,1.18),0xff71de,0,0,0).rotation.z=s*1.57-.59;
g.position.set(68*Math.sin(i*.94),24+14*Math.sin(i*1.7),0);return g});
import volume from './vol.bin';
const field=new T.Data3DTexture(volume,128,128,128);
field.format=T.RGFormat;field.minFilter=field.magFilter=T.LinearFilter;
field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping;field.needsUpdate=true;
const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
const quad=new T.PlaneGeometry(2,2), screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const vertexShader=`varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const screenSize={value:new T.Vector2()};const U={screenSize,field:{value:field},eye:{value:new T.Vector3()},frustum:{value:new T.Matrix4()},clock:{value:0},steps:{value:36}};
const cloud=new T.Mesh(quad,new T.ShaderMaterial({vertexShader,uniforms:U,fragmentShader:`
precision highp sampler3D;
uniform sampler3D field;uniform vec2 screenSize;
uniform vec3 eye;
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
  float path=68.*sin((-p.z-300.)*.00313333);
  float h=p.y;
  float side=abs(p.x-path*.79+14.*sin(p.z*.016));
  float arch=length(vec2(side,(h-40.)*.74));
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
const engine=makeKestrel(ship,lamp);
const edgeLight=new T.DirectionalLight(0xff60cd,3.8);
edgeLight.position.set(-5,3,-4);scene.add(edgeLight);
const rim=new T.DirectionalLight(0x54dfff,2.4);
rim.position.set(1,-2,4);scene.add(rim);

let view=0,turn=0,lift=0,thrust=0,lens=0,close=0;
function resetRig(){turn=lift=thrust=lens=0;close=view}
function follow(dt,boost,now){
  const chase=mode===1,menu=mode===0;
  const smooth=(a,b,k)=>T.MathUtils.damp(a,b,k,chase?dt:0);
  turn=smooth(turn,vx/94,6);lift=smooth(lift,vy/54,6);
  thrust=smooth(thrust,boost?1:0,boost?10:5);
  lens=smooth(lens,(v-120)/210,5);
  close=smooth(close,view,6);
  const phase=menu?now*.001:t;
  engine(phase,menu?.04:lens,thrust,turn);
  ship.position.set(x,y+(menu?.14*Math.sin(phase*1.6):0),0);
  ship.rotation.set(lift*.22,-turn*.22,-turn*.57,'YXZ');
  if(menu){
    ship.rotation.y=-.83+.2*Math.sin(phase*.42);
    ship.rotation.z=.08;
    cam.position.set(0,y+4.4,12.5);
    cam.lookAt(-3.2,y+.05,0);
    cam.fov=43;ship.scale.setScalar(Math.min(1,cam.aspect/1.58));
  }else{
    ship.scale.setScalar(1);
    const height=5.6-close*1.48;
    cam.position.set(x-turn*2.85,y+height-lift*.58+thrust*.034*Math.sin(phase*35),15.8-close*3.1+1.1*lens);
    cam.lookAt(x+turn*3,y+3.1+lift*2.7,-23);
    cam.rotateZ(-turn*.079);
    cam.fov=56+13*lens+4*thrust+close*3;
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
 const width=Math.min([592,840,416][quality],innerWidth);rt.setSize(width,Math.ceil(width/cam.aspect));
 U.steps.value=[36,48,26][quality];
 cam.updateMatrixWorld();U.frustum.value.copy(cam.matrixWorld).setPosition(0,0,0).multiply(cam.projectionMatrixInverse);
 U.eye.value.copy(cam.position);U.eye.value.z-=d;U.clock.value=t;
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
 puff.position.set(48*Math.sin((d+dist-300)*.00313)+sign*rad*Math.cos(a),30+rad*.8*Math.sin(a),-dist);
 puff.material.uniforms.opacity.value=.97*T.MathUtils.smoothstep(dist,48,180)*(1-T.MathUtils.smoothstep(dist,690,935));
 }
}
let scenic=false;
addEventListener('keydown',ev=>{
 if(ev.code!=='KeyF'||ev.repeat)return;
 scenic=!scenic;ship.visible=!scenic;
 document.querySelectorAll('header,footer,#msg').forEach(n=>n.style.display=scenic?'none':'');
 reset();play()
});

let mode=0,keys={},x,y,vx,vy,v,d,t,e,i,hits,flash=0;
function reset(){resetRig();x=vx=vy=d=t=i=hits=0;y=24;v=120;e=100;el('msg').textContent='';flash=0}
reset();
function play(){if(mode!==2)reset();mode=1;el('panel').hidden=true}
function pause(){if(mode!==1)return;mode=2;keys={};el('panel').hidden=false;el('start').textContent='WEITER　 ↵'}
el('start').onclick=play;
onkeydown=a=>{keys[a.code]=1;if(a.repeat)return;if(a.code==='Space')a.preventDefault();if(a.code==='Enter'&&mode!==1)play();if(a.code==='KeyR'&&scenic){scenic=false;ship.visible=true;document.querySelectorAll("header,footer,#msg").forEach(n=>n.style.display="")}if(a.code==='KeyR'){reset();play()}if(a.code==='KeyP')mode===2?play():pause();if(a.code==='KeyC'&&!scenic)view=1-view;if(a.code==='KeyQ'){quality=(quality+1)%3;resize()}};
onkeyup=a=>keys[a.code]=0;onblur=()=>{keys={};pause()};
let last=performance.now(),frames=0,stamp=last;
const axis=(a,b)=>(keys[a]||0)-(keys[b]||0),clamp=T.MathUtils.clamp;
function tick(now){
let dt=Math.min(.08,(now-last)/1000);last=now;
let boost=mode===1&&keys.Space&&e>0;
if(mode===1){
t+=dt;vx+=((axis('KeyD','KeyA')||axis('ArrowRight','ArrowLeft'))*94-vx)*(1-Math.exp(-7*dt));
vy+=((axis('KeyW','KeyS')||axis('ArrowUp','ArrowDown'))*54-vy)*(1-Math.exp(-7*dt));
x=clamp(x+vx*dt,-140,140);y=clamp(y+vy*dt,2,95);e=clamp(e+dt*(boost?-28:y<6?23:0),0,100);
v+=((boost?330:185)-v)*(1-Math.exp(-2*dt));d+=v*dt;
if(!scenic&&d>=(i+1)*300){
let p=gates[i].position,ok=Math.hypot(x-p.x,y-p.y)<=21;if(ok)hits++;i++;
el('msg').textContent=ok?'TREFFER':'VERPASST  +3 s';flash=t+.68;
if(i===16){mode=3;el('panel').hidden=false;el('panel').querySelector('h1').textContent=(t+3*(16-hits)).toFixed(2)+' s';el('start').textContent='NOCHMAL　 ↵';el('msg').textContent=hits+' / 16 TORE'}
}
if(t>flash)el('msg').textContent='';
}
if(mode!==3)el('panel').querySelector('h1').textContent='LUNAR VEIL';
gates.forEach((g,j)=>{g.visible=mode!==0&&!scenic&&j>=i&&j<i+3;g.position.z=d-(j+1)*300;g.children[0].material.color.setHex(i===j?0x86ffff:0xc9a4ff)});
follow(dt,boost,now);
sky.repeat.x=Math.min(1,cam.aspect*9/16);sky.offset.x=(1-sky.repeat.x)*.5;sky.repeat.y=Math.min(1,16/9/cam.aspect);sky.offset.y=(1-sky.repeat.y)*.5+(scenic?-.032:.026)*sky.repeat.y;
sea.material.uniforms.offset.value=d;sea.material.uniforms.time.value=t;
el('speed').textContent=mode?Math.round(v*3.6):0;el('energy').style.width=e+'%';el('alt').textContent=Math.round(y)+' M  /  BOOST '+Math.round(e)+'%';
el('hud').textContent=hits+' / 16 TORE　 '+t.toFixed(2)+' s　 +'+(i-hits)*3+' s';
frames++;if(now-stamp>500){el('fps').textContent=Math.round(frames*1000/(now-stamp))+' FPS　·　'+Math.round(r.getPixelRatio()*100)+' %';frames=0;stamp=now}
billows();draw();requestAnimationFrame(tick)}
requestAnimationFrame(tick)

