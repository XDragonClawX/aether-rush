import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Kestrel 03. Metres, nose along -Z. Stations: z, x, y, half-width, half-height.
export function makeKestrel(root, glow) {
  const batches = new Map(), drives = [];
  const paint = (color,metalness=.46,roughness=.28) =>
    new T.MeshStandardMaterial({color,metalness,roughness});
  const pearl=paint(0xe4edff,.28), carbon=paint(0x171731), steel=paint(0x586487),
    glass=paint(0x122961,.58,.12), foil=paint(0xff5d20,.26),
    ice=new T.MeshBasicMaterial({color:0x79ffff}), red=new T.MeshBasicMaterial({color:0xff336d});
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ref=reflect(-normalize(vViewPosition),normal);
      float band=exp(-abs(ref.y+.17)*8.)+.42*exp(-abs(ref.y-.32)*24.);
      outgoingLight+=vec3(.19,.62,1.)*band+.31*vec3(.47,.14,.95)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      #include <opaque_fragment>
    `);
  };
  function put(g,m){
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function shell(m,stations,side=1,power=.62,count=16){
    let pos=[],faces=[];
    const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
    stations.forEach(([z,x,y,w,h],j)=>{
      for(let k=0;k<count;k++){
        const a=2*Math.PI*k/count;
        pos.push(x*side+w*curve(Math.cos(a)),y+h*curve(Math.sin(a)),z);
        const i=j*count+k,b=j*count+(k+1)%count;
        if(j)faces.push(i-count,b-count,i,i,b-count,b);
      }
    });
    let last=(stations.length-1)*count;
    for(let k=1;k<count-1;k++)faces.push(0,k+1,k,last,last+k,last+k+1);
    let g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(faces);g.computeVertexNormals();put(g,m);
  }
  shell(carbon,[[-5,0,0,.08,.07],[-2,0,0,.68,.39],[-.4,0,0,1.05,.48],[1.6,0,.04,.86,.46],[2.5,0,.02,.55,.26]]);
  shell(pearl,[[-5.06,0,.04,.072,.064],[-2.8,0,.13,.51,.28],[-1.2,0,.17,.81,.37],[.85,0,.24,.77,.31],[1.52,0,.26,.45,.16]]);
  shell(glass,[[-3.1,0,.33,.13,.06],[-1.65,0,.53,.49,.35],[-.72,0,.6,.54,.42],[.27,0,.58,.44,.32],[.8,0,.49,.29,.12]],1,1,24);
  shell(steel,[[.15,0,.59,.48,.35],[.31,0,.56,.47,.35],[1.9,0,.34,.28,.21],[2.5,0,.24,.15,.07]]);
  shell(foil,[[.22,0,.92,.055,.03],[1.85,0,.56,.08,.024],[2.51,0,.32,.045,.02]]);
  for(let s of [-1,1]){
    const panel=(m,sections,p)=>shell(m,sections,s,p);
    // Laminated swept delta, raised outer tips and navigation lights.
    panel(carbon,[[-2.4,.51,0,.025,.05],[-.36,1.15,-.04,.71,.21],[1,2.1,-.12,1.57,.14],[1.58,2.67,-.1,1.83,.098],[2.28,4.59,.34,.16,.063],[2.6,4.86,.51,.02,.02]]);
    panel(pearl,[[-.9,1.8,.045,.08,.08],[.5,2.58,.045,.48,.09],[1.54,3.54,.01,.9,.085],[2.21,4.54,.36,.15,.055],[2.56,4.85,.54,.02,.02]]);
    panel(foil,[[.1,2.33,.142,.06,.021],[1.55,3.85,.11,.14,.026],[2.26,4.59,.41,.035,.02]]);
    panel(red,[[1.54,4.34,.04,.09,.04],[2.28,4.68,.37,.056,.046],[2.59,4.86,.53,.015,.02]]);
    panel(steel,[[-1.36,.8,.02,.22,.21],[.18,1.16,.06,.65,.31],[1.74,1.14,0,.65,.25],[2.15,1.2,.03,.35,.16]]);
    panel(carbon,[[-2.51,1.72,.1,.13,.12],[-.7,1.81,.1,.52,.45],[1.12,1.84,.12,.7,.62],[2.32,1.84,.12,.61,.57]]);
    panel(pearl,[[-2.75,1.73,.11,.035,.04],[-.64,1.8,.27,.54,.36],[1.17,1.84,.32,.71,.46],[1.95,1.84,.34,.65,.35],[2.24,1.84,.3,.49,.24]]);
    panel(steel,[[-1.12,1.79,.58,.045,.025],[1.39,1.84,.77,.25,.034],[1.92,1.84,.69,.19,.03]]);
    for(let j=0;j<5;j++)put(new T.BoxGeometry(.29,.035,.061).rotateX(.1).translate(s*1.84,.81-j*.019,1.31+j*.135),carbon);
    panel(ice,[[-1.1,1.37,.37,.02,.015],[.92,1.19,.47,.044,.032],[2,1.26,.39,.035,.035]]);
    // Split canted vertical stabilisers.
    panel(carbon,[[.05,2.26,.39,.085,.12],[1.38,2.53,.81,.114,.61],[2.03,2.72,1.12,.08,.64],[2.63,2.98,1.78,.033,.12]],.83);
    panel(pearl,[[.44,2.31,.71,.079,.084],[1.5,2.59,1.25,.1,.31],[2.58,2.97,1.84,.05,.108]],.79);
    panel(red,[[1.87,2.7,.64,.06,.06],[2.36,2.9,1.36,.04,.127],[2.64,2.99,1.78,.04,.09]]);
    const nozzle=(geo,mat,z)=>put(geo.translate(s*1.84,.12,z),mat);
    for(const [z,r,m] of [[2.24,.606,steel],[2.39,.548,carbon],[2.48,.468,steel],[2.5,.393,ice]]){
      nozzle(new T.TorusGeometry(r,.046,8,32),m,z);
    }
    nozzle(new T.CylinderGeometry(.54,.62,.38,24).rotateX(Math.PI/2),carbon,2.27);
    nozzle(new T.CircleGeometry(.39,32),ice,2.49);
    for(let j=0;j<12;j++){
      let a=j*Math.PI/6;
      nozzle(new T.BoxGeometry(.155,.055,.24).translate(0,.558,0).rotateZ(a),steel,2.32);
    }
    drives.push(plasma(root,s,glow));
  }
  for(const [mat,parts] of batches){
    const g=mergeGeometries(parts);
    g.computeBoundingSphere();
    if(!Number.isFinite(g.boundingSphere.radius))throw Error('Invalid Kestrel geometry');
    root.add(new T.Mesh(g,mat));
  }
  for(const j of [-1,0,1])putTail(j);
  function putTail(j){
    const strip=new T.Mesh(new T.BoxGeometry(.68-.09*Math.abs(j),.046,.042),j===0?ice:red);
    strip.position.set(0,.03+j*.11,2.52);root.add(strip);
  }
  return (time,power,boost,turn)=>drives.forEach(f=>f(time,power,boost,turn));
}

function plasma(root,side,glow){
  const mount=new T.Group();mount.position.set(side*1.84,.12,2.515);root.add(mount);
  const vars={time:{value:0},power:{value:0},boost:{value:0},bend:{value:0}};
  const tube=new T.CylinderGeometry(1,1,1,24,44,true).translate(0,.5,0).rotateX(Math.PI/2);
  const material=new T.ShaderMaterial({uniforms:vars,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;uniform float power,boost,time,bend;
    void main(){
      v=uv;float t=position.z;
      float shock=sin(t*32.-time*9.)*.083;
      float radius=(.39+shock*t+.025*sin(uv.x*31.416+time*11.)*t)*pow(max(0.,1.-t),.64);
      vec3 p=vec3(position.xy*radius,t*(1.34+power*2.85+boost*2.14));
      p.x-=bend*t*t*.75;p.y+=.047*sin(12.*t-time*14.)*t;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying vec2 v;uniform float boost,time;
    void main(){
      float t=v.y;
      float ripples=pow(.5+.5*cos(t*32.-time*9.),3.);
      vec3 cold=mix(vec3(.09,.8,1.),vec3(.11,.12,.98),t);
      vec3 hot=mix(vec3(.8,.59,1.),vec3(.93,.05,.52),t);
      vec3 c=mix(cold,hot,boost)+vec3(1.)*exp(-t*6.);
      gl_FragColor=vec4(c,(1.-smoothstep(.15,1.,t))*(.67+.38*ripples));
    }`});
  mount.add(new T.Mesh(tube,material));
  // A soft camera-facing wake around the narrower shock cells.
  const wake=new T.Mesh(new T.PlaneGeometry(2,1,1,40),new T.ShaderMaterial({
    uniforms:vars,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`varying vec2 v;uniform float time,power,boost,bend;
    void main(){
      v=uv;float t=uv.y;float z=t*(1.9+power*4.3+boost*2.35);
      vec3 axis=mat3(modelViewMatrix)*vec3(0.,0.,1.);
      vec3 p=vec3(-bend*t*t*.87,.027*t*sin(11.*t-time*11.),z);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      vec2 dir=axis.xy*mv.z-mv.xy*axis.z;
      mv.xy+=normalize(vec2(-dir.y,dir.x)+vec2(.0001))*position.x*(.72+.35*t);
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`varying vec2 v;uniform float time,power,boost;
    void main(){
      float t=v.y,r=abs(v.x*2.-1.+.035*sin(42.*t-time*19.));
      float shape=exp(-r*r*5.)*.47+exp(-r*r*75.)*.62;
      vec3 base=mix(vec3(.016,.54,1.),vec3(.69,.09,.96),boost);
      float flow=.85+.15*sin(t*34.-time*19.);
      gl_FragColor=vec4(base,flow*shape*(.55+.53*power)*(1.-smoothstep(.15,1.,t)));
    }`
  }));
  wake.frustumCulled=false;mount.add(wake);
  const lamps=[0,1].map(()=>{let h=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));mount.add(h);return h});
  return (t,p,b,turn)=>{
    vars.time.value=t;vars.power.value=p;vars.boost.value=b;vars.bend.value=turn;
    const size=1.95+p*.78+b*1.28+.12*Math.sin(t*35+side);
    lamps[0].scale.setScalar(size);lamps[0].position.z=.09;
    lamps[1].scale.set(size*2.1,.29+b*.12,1);lamps[1].position.z=.21;
    for(const h of lamps)h.material.color.setRGB(1,1-b*.56,1);
  }
}
