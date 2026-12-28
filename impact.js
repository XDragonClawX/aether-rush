import * as T from 'three';

// Pool impact geometry. All motion is a function of race time, including pause.
export function impactFX(scene,lamp){
  const pool=[],count=136;
  const shard=new T.OctahedronGeometry(1,0);
  const matrix=new T.Object3D();
  const metal=new T.MeshStandardMaterial({color:0x8995c7,metalness:.65,roughness:.36,emissive:0x8d2616});
  const ring=new T.RingGeometry(.949,1,80);
  const add={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
  for(let j=0;j<7;j++){
    const root=new T.Group();scene.add(root);root.visible=false;
    const glow=new T.Sprite(new T.SpriteMaterial({...add,map:lamp,color:0xffad6a}));
    const wave=new T.Mesh(ring,new T.MeshBasicMaterial({...add,side:T.DoubleSide}));
    const parts=new T.InstancedMesh(shard,metal,18);
    parts.frustumCulled=false;
    const geo=new T.BufferGeometry();
    const points=new T.BufferAttribute(new Float32Array(count*6),3);
    const colors=new T.BufferAttribute(new Float32Array(count*6),3);
    const seeds=[];
    for(let i=0;i<count;i++){
      const dir=new T.Vector3().randomDirection();
      dir.z*=.65;dir.multiplyScalar(8+Math.random()*40);
      seeds.push(dir);
      const c=i%4?new T.Color(1,.28+Math.random()*.6,.06):new T.Color(.29,.83,1);
      colors.setXYZ(i*2,c.r,c.g,c.b);colors.setXYZ(i*2+1,.04,.008,.01);
    }
    geo.setAttribute('position',points);geo.setAttribute('color',colors);
    const sparks=new T.LineSegments(geo,new T.LineBasicMaterial({...add,vertexColors:true}));
    sparks.frustumCulled=false;root.add(wave,glow,sparks,parts);
    pool.push({root,glow,wave,sparks,points,seeds,parts});
  }
  const light=new T.PointLight(0xff7540,0,20);scene.add(light);
  let cursor=0,ctx,noise;
  function enableSound(){
    if(!window.AudioContext)return;
    if(!ctx){
      ctx=new AudioContext();noise=ctx.createBuffer(1,ctx.sampleRate*.48,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function sound(strength){
    if(ctx?.state!=='running')return;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime;
    source.buffer=noise;filter.type='lowpass';
    filter.frequency.setValueAtTime(4200,now);filter.frequency.exponentialRampToValueAtTime(85,now+.24);
    gain.gain.setValueAtTime(.32*strength,now);gain.gain.exponentialRampToValueAtTime(.001,now+.43);
    source.connect(filter).connect(gain).connect(ctx.destination);source.start();
  }
  function burst(hit){
    const fx=pool[cursor++%pool.length];
    fx.hit=hit;fx.wave.material.color.setHex(hit.broken?0xff5322:0x79deff);
    fx.wave.rotation.set(hit.normal[1]*.58,hit.normal[0]*.63,0);
    if(hit.player)sound(Math.min(1,.25+hit.points/54));
  }
  function render(time,d,enabled){
    light.intensity=0;
    for(const fx of pool){
      const {root,glow,wave,parts,points,seeds,sparks,hit}=fx;
      root.visible=false;
      if(!enabled||!hit)continue;
      const age=time-hit.time;
      if(age<0||age>.89)continue;
      const power=hit.broken?1.55:.36+hit.points/66;
      const z=hit.player?d-hit.d-(d-hit.d)*.91+age*7:d-hit.d-hit.speed*age*.91;
      root.position.set(hit.x,hit.y,z);root.visible=true;
      const fade=Math.max(0,1-age/.75);
      wave.scale.setScalar((.85+age*34)*power);
      wave.material.opacity=.93*Math.max(0,1-age/.47)**2;
      glow.scale.set(18*power,10*power,1);
      glow.material.opacity=Math.exp(-10*age)*1.6;
      if(hit.player){light.position.copy(root.position);light.intensity=power*280*Math.exp(-10*age)}
      const distance=power*(1-Math.exp(-2.1*age))*.49;
      sparks.material.opacity=fade;
      for(let i=0;i<count;i++){
        const s=seeds[i],l=distance*(1-.18*(1+i%3)*fade),fall=age*age*10;
        points.setXYZ(2*i,s.x*distance,s.y*distance-fall,s.z*distance);
        points.setXYZ(2*i+1,s.x*l,s.y*l-fall,s.z*l);
        if(i<18){
          matrix.position.set(s.x*distance*.58,s.y*distance*.58-fall,s.z*distance*.58);
          matrix.rotation.set(i+age*17,i*2+age*9,age*11);
          matrix.scale.set(.07,.17,.41).multiplyScalar(power*fade);
          matrix.updateMatrix();parts.setMatrixAt(i,matrix.matrix);
        }
      }
      parts.instanceMatrix.needsUpdate=true;points.needsUpdate=true;
    }
  }
  return {enableSound,burst,render,clear(){for(const fx of pool)fx.hit=null}};
}
