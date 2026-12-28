import * as T from 'three';

export const courses=[
 {name:'Lunar Veil', step:270,
  x:[0,0,62,152,112,12,-73,-108,-70,5,114,172,90,-32,-132,-148,-62,36,95,71,-10,-134,-164,-89,0],
  y:[24,24,44,74,95,64,48,53,66,74,66,36,16,35,86,92,60,54,49,60,66,103,112,66,28]},
 {name:'Nova Rift', step:245,
  x:[0,-38,-155,-173,-36,94,151,72,-37,-94,-54,73,170,112,-25,-149,-174,-94,32,115,148,34,-108,-84,36],
  y:[24,42,99,151,107,55,49,65,84,66,39,69,144,168,109,48,46,68,82,75,111,163,120,54,20]}
];
export const cyan=0x5cffff, pink=0xff51bc;
export function fork(n){return n>=6&&n<=9?6:n>=16&&n<=19?16:0}
export function radius(side){return side>0?19:side<0?32:27}
export function station(track,n,side=0){
  n=Math.max(0,Math.min(24,n));
  const f=fork(n);
  const w=f?[.54,1,1,.54][n-f]*side:0;
  return {x:track.x[n]+w*(side>0?94:78),y:track.y[n]+w*(side>0?53:33)};
}
function cubic(a,b,c,d,u){
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
}
export function path(track,z,side=0){
  let h=T.MathUtils.clamp(z/track.step,0,24),i=Math.floor(h);
  const [a,b,c,d]=[-1,0,1,2].map(j=>station(track,i+j,side));
  return {x:cubic(a.x,b.x,c.x,d.x,h-i),y:cubic(a.y,b.y,c.y,d.y,h-i)};
}
// Integrate the flight distance along the selected 3D centreline.
export function slope(track,z,side){
  const a=path(track,z-2,side),b=path(track,z+2,side);
  return [(b.x-a.x)/4,(b.y-a.y)/4];
}
export function createCourse(track){
  const root=new T.Group(),sections=[],gates=[];
  const solid=new T.TorusGeometry(1,.029,8,80);
  const rim=new T.TorusGeometry(1.09,.043,6,36,1.05);
  const materials=new Map();
  function color(hex){
    if(!materials.has(hex))materials.set(hex,new T.MeshBasicMaterial({color:hex}));
    return materials.get(hex);
  }
  for(let n=1;n<=24;n++){
    for(let side of fork(n)?[-1,1]:[0]){
      const group=new T.Group(),p=station(track,n,side),r=radius(side);
      group.position.set(p.x,p.y,-n*track.step);group.scale.setScalar(r);
      const ring=new T.Mesh(solid,color(side>0?pink:cyan));
      group.add(ring);
      for(const sign of [-1,1]){
        const edge=new T.Mesh(rim,color(n===24?0xffdc68:side?0xffffff:0xff69c8));
        edge.rotation.z=sign*Math.PI/2-.525;group.add(edge);
      }
      root.add(group);gates.push({n,group,side,ring});
    }
  }
  // Ribbon stations stay in world space. Only the parent scrolls with the ship.
  for(const [from,to,side] of [[0,5,0],[5,10,-1],[5,10,1],[10,15,0],[15,20,-1],[15,20,1],[20,24,0]]){
    const verts=[],uv=[],idx=[];
    for(let k=0;k<=(to-from)*40;k++){
      const n=from+k/40,z=n*track.step,p=path(track,z,side);
      const blend=Math.min(1,n-from,to-n);
      const half=17+(side>0?-6:side<0?4:0)*blend;
      const base=p.y-Math.min(p.y-1,half*.89);
      for(const s of [-1,1]){
        verts.push(p.x+s*half,base,-z);uv.push(s,z);
      }
      if(k){let j=k*2;idx.push(j-2,j-1,j,j,j-1,j+1)}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
    const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
      uniforms:{tone:{value:new T.Color(side>0?pink:cyan)},fade:{value:1}},
      vertexShader:`varying vec2 coord;varying float depth;
      void main(){coord=uv;vec4 p=modelViewMatrix*vec4(position,1.);depth=-p.z;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying vec2 coord;varying float depth;uniform vec3 tone;uniform float fade;
      void main(){
        float x=abs(coord.x),a=1.-x;
        float rails=1.-smoothstep(.028,.075,a);
        float mark=step(.73,fract(coord.y/24.))*smoothstep(.79,.88,x);
        float chevron=(1.-smoothstep(1.,2.,abs(mod(coord.y+12.*x,68.)-34.)))*(1.-smoothstep(.32,.44,x));
        float vis=smoothstep(8.,40.,depth)*(1.-smoothstep(360.,1040.,depth));
        float alpha=.042+.46*exp(-a*9.)+.52*rails+.48*mark+.56*chevron;
        gl_FragColor=vec4(mix(tone,vec3(1.),.36*mark+.13*chevron),min(alpha,1.)*vis*fade);
      }`
    });
    const mesh=new T.Mesh(geo,mat);root.add(mesh);sections.push({mesh,side,from,to});
  }
  return {root,update(z,count,choice){
    root.position.z=z;
    for(const {group,n,side,ring} of gates){
      group.visible=n>count&&n<=count+4&&(!side||!choice||choice===side);
      ring.material=color(n===24?0xffdf75:side>0?pink:side<0||n===count+1?cyan:0xafa1ff);
    }
    for(const {mesh,side,from,to} of sections){
      mesh.visible=to*track.step>z&&from*track.step<z+1100;
      mesh.material.uniforms.fade.value=side&&choice&&side!==choice?.09:1;
    }
  }};
}
