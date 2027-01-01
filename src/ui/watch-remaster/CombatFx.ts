import {awakened} from '../../engine/watch-career';
import {sealRadius} from '../../engine/watch-trials';
import {secureRadius} from '../../engine/watch-tactics';
import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';
import {wreckTime,type Ending} from './EndingShot';
import {EvolutionCue} from './BattleDirection';

// Instance color carries age, heat and a stable noise offset. The billboards
// face the current camera, including when the wet deck draws its reflection.
const plumeVertex=`
varying vec2 coord;
varying vec3 life;
void main(){
  coord=uv*2.-1.;
  life=instanceColor;
  vec4 center=modelViewMatrix*instanceMatrix[3];
  center.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
  gl_Position=projectionMatrix*center;
}`;
const plumeFragment=`
varying vec2 coord;
varying vec3 life;
float soot(vec2 p){
  vec2 q=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  vec4 n=sin(dot(q,vec2(41.,289.))+vec4(0.,41.,289.,330.));
  n=fract(n*4375.34);
  return mix(mix(n.x,n.y,u.x),mix(n.z,n.w,u.x),u.y);
}
void main(){
  vec2 q=coord*2.6+vec2(life.z,-life.x*2.);
  float cloud=.68*soot(q)+.32*soot(q*2.5);
  float density=1.-smoothstep(.14,.96,length(coord)+.48*(cloud-.5));
  float heat=life.y*(1.-smoothstep(.06,.55,life.x))*(.63+.5*cloud);
  vec3 dust=mix(vec3(.065,.054,.052),vec3(.57,.47,.34),cloud);
  vec3 fire=mix(vec3(1.,.105,.018),vec3(1.,.87,.43),density*heat);
  gl_FragColor=vec4(mix(dust,fire,min(1.,heat*1.5)),density*(.48+.42*heat)*(1.-life.x));
  #include <colorspace_fragment>
}`;

const skills={
  player:0x84eeff,kang_taesik:0xffd461,yoon_sungho:0xff8d34,
  lim_junho:0x52ffc2,lee_jaehoon:0xffa770,safety_monitor:0x9cfaff
};

export function combatFx(scene:T.Object3D,reduced:boolean){
  const pose=new T.Object3D(),tint=new T.Color(),evolution=new EvolutionCue();
  function pool(geometry:T.BufferGeometry,material:T.Material,limit:number){
    const mesh=new T.InstancedMesh(geometry,material,limit);
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0,tint);mesh.instanceColor!.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
  }
  const emissive=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  const rings=pool(new T.RingGeometry(.969,1,72).rotateX(-Math.PI/2),emissive,16);
  const shards=pool(new T.OctahedronGeometry(1),emissive,64);
  const smoke=pool(new T.PlaneGeometry(),new T.ShaderMaterial({vertexShader:plumeVertex,fragmentShader:plumeFragment,
    depthWrite:false,transparent:true}),72);
  const pools=[smoke,rings,shards];
  function put(mesh:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,d:number,angle=0,tilt=0){
    if(mesh.count>=mesh.instanceMatrix.count)return;
    pose.position.set(x,y,z);pose.rotation.set(tilt,angle,0,'YXZ');pose.scale.set(w,h,d);
    pose.updateMatrix();mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,tint);
  }
  function blast(x:number,z:number,u:number,size:number,wind:number,low:boolean,landing=false){
    const r=(.16+1.68*(1-(1-u)**3))*size;
    tint.setHex(landing?0xff7f32:0xffb351).multiplyScalar((1-u)**2);
    put(rings,x,.069,z,r,1,r);
    if(reduced)return;
    const n=low?4:9;
    for(let i=0;i<n;i++){
      const a=i*2.4+x,spread=r*(.36+.38*(i%3)/2);
      const scale=(.75+u*1.22)*size;
      tint.setRGB(u,landing?0:1-i%3*.26,i*3.23+x);
      put(smoke,x+Math.sin(a)*spread+wind*u,.28+size*u*(.3+i%4*.34),z+Math.cos(a)*spread,scale,scale,1);
    }
  }
  return (g:WestGate,wind:number,low:boolean,reveal?:number,cut?:Ending)=>{
    for(const m of pools)m.count=0;
    const p=g.player,b=g.boss,op=g.operator,t=g.time;
    if(cut?.kind==='finish'){
      const {x,z}=cut.origin,age=wreckTime(cut.progress);
      blast(x,z,Math.min(age,1),2.65,wind,low);
      if(age>.16)blast(x+.63,z-.4,Math.min(1,(age-.16)*1.22),1.65,wind,low);
    }else if(reveal!==undefined&&b){
      if(reveal>.32&&reveal<.96)blast(b.x,b.z,(reveal-.32)/.64,2,wind,low,true);
    }else{
      const a=g.tactics,seal=g.trial?.seal;
      if(seal){
        tint.setHex(0xffcb59);
        put(rings,seal.x,.09,seal.z,sealRadius,1,sealRadius);
        for(let i=0;i<6;i++){
          const angle=i*Math.PI/3+(reduced?0:t);
          put(shards,seal.x+Math.cos(angle)*sealRadius,.36,seal.z+Math.sin(angle)*sealRadius,.065,.62,.065);
        }
      }
      if(a.state==='active'&&a.order==='secure'){
        const {x,z}=a.point;
        tint.setHex(0x20ffe2);
        put(rings,x,.09,z,secureRadius,1,secureRadius);
        const fill=secureRadius*(.16+.81*a.progress(g));
        put(rings,x,.1,z,fill,1,fill);
        for(let i=0;i<8;i++){
          const angle=i*Math.PI/4;
          put(shards,x+Math.sin(angle)*secureRadius,.34,z+Math.cos(angle)*secureRadius,.07,.32,.07);
        }
      }
      if(a.squad){
        const {left,right,axis,center}=a.squad;
        tint.setHex(0xff6b33);
        for(const d of [left,right]){
          const side=d===left?1:-1;
          put(rings,d.x,.11,d.z,.89,1,.89);
          for(let i=1;i<=6;i++){
            const u=i/7;
            put(shards,d.x+(center.x+side*axis.x*2.4-d.x)*u,.21,d.z+(center.z+side*axis.z*2.4-d.z)*u,.079,.065,.079);
          }
        }
      }
      if(!reduced){
        let impact;
        for(let i=g.effects.length-1;i>=0;i--){
          const e=g.effects[i]!;
          if(t-e.time>=.42)break;
          if(e.kind==='perfect'||e.kind==='return'||(e.kind==='burst'&&a.combo>=2)){impact=e;break}
        }
        if(impact){
          const u=(t-impact.time)/.42;
          const n=impact.kind==='burst'?Math.min(4,a.combo):g.counter.chain;
          tint.setHex(impact.kind==='perfect'?0x67feff:0xffc04a).multiplyScalar((1-u)*1.35);
          const r=(1.05+.46*n)*(1-(1-u)**3);
          put(rings,impact.x,.18,impact.z,r,1,r);
          for(let i=0;i<(low?6:9+3*n);i++){
            const angle=i*2.4;
            put(shards,impact.x+Math.sin(angle)*r,.3+u*(.5+i%3*.38),impact.z+Math.cos(angle)*r,
              .034,.034,.28*(1-u),angle,-.33);
          }
        }
      }
      const upgrade=evolution.sample(g);
      if(upgrade){
        const u=upgrade.progress,r=.28+1.85*(1-u)**2;
        tint.setHex(upgrade.color).multiplyScalar(Math.sin(Math.PI*u));
        put(rings,p.x,.13,p.z,r,1,r);
        if(!reduced)for(let i=0;i<24;i++){
          const a=i*Math.PI/4+u*6;
          put(shards,p.x+Math.sin(a)*r,.12+u*1.55+i*.026,p.z+Math.cos(a)*r,.055,.15,.055,a,.45);
        }
      }
      if(g.skillTime>0){
        const power=Math.min(1,g.skillTime*3),phase=reduced?0:t;
        tint.setHex(skills[op]).multiplyScalar(power*.75);
        const guard=op==='kang_taesik',scan=op==='safety_monitor',dash=op==='lim_junho';
        const slam=op==='yoon_sungho',rapid=op==='lee_jaehoon';
        const r=slam?7:scan?2.1:1.28;
        put(rings,p.x,.12,p.z,r,1,r);
        if(awakened(g.pilot)){
          const outer=slam?10:r+.52+.11*Math.cos(phase*4);
          put(rings,p.x,.29,p.z,outer,1,outer);
        }
        if(!reduced)for(let i=0;i<24;i++){
          const a=i*Math.PI/12+phase*(rapid?5:scan?2:.65);
          const y=guard?1+Math.sin(a*3+phase*3)*.41:rapid?1.6:scan?.22:.48;
          const radius=dash?.86:r;
          put(shards,p.x+Math.sin(a)*radius,y,p.z+Math.cos(a)*radius,
            .045,guard?.55:slam?.38:.15,dash?.43:.055,a,rapid?1.57:dash?.21:0);
        }
      }
      let spent=0;
      const finish=g.effects.find(e=>e.kind==='finish');
      if(finish)blast(finish.x,finish.z,t-finish.time,2.75,wind,low);
      for(let i=g.effects.length-1;i>=0&&spent<(low?3:7);i--){
        const e=g.effects[i]!;
        if(e.kind!=='burst'&&e.kind!=='airstrike'&&e.kind!=='strike'&&e.kind!=='break')continue;
        if(finish&&e.x===finish.x&&e.z===finish.z&&e.time===finish.time)continue;
        blast(e.x,e.z,t-e.time,e.kind==='burst'?.79:e.kind==='airstrike'?1.72:1.27,wind,low);
        spent++;
      }
    }
    for(const m of pools){
      m.visible=m.count>0;
      if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor!.needsUpdate=true}
    }
  };
}
