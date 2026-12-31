import * as T from 'three';
import type {Mission} from '../../engine/watch-route';
import type {WestGate} from '../../engine/watch-remaster';
import {climates,forecast} from './BattleDirection';

function lightning(scene:T.Scene){
  const points:number[]=[];
  let x=0,y=.2;
  for(let i=0;i<24;i++){
    const next=x+.83*Math.sin(8.4*i)+.14;
    points.push(x,y,0,next,y+.61,0);
    if(i%6===3){
      const side=i%4===1?1:-1;
      points.push(x,y,0,x+side*1.2,y-.7,0,x+side*1.2,y-.7,0,x+side*.96,y-1,0,
        x+side*.96,y-1,0,x+side*1.85,y-1.94,0);
    }
    x=next;y+=.61;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const bolt=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,depthWrite:false,
    color:0xd3f3ff,blending:T.AdditiveBlending,fog:false}));
  scene.add(bolt);
  return bolt;
}

export function weather(scene:T.Scene,sun:T.DirectionalLight,id:Mission,compact:boolean,reduced:boolean){
  const style=climates[id],fog=scene.fog as T.FogExp2;
  const ember=style.kind==='ash';
  const base=sun.intensity;
  fog.color.setHex(style.fog);sun.color.setHex(style.key);
  const max=compact?450:1120;
  const coords=new T.BufferAttribute(new Float32Array(max*6),3).setUsage(T.DynamicDrawUsage);
  const geo=new T.BufferGeometry().setAttribute('position',coords);
  const air=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,color:style.motes,
    blending:ember?T.AdditiveBlending:T.NormalBlending,depthWrite:false}));
  air.frustumCulled=false;scene.add(air);
  const bolt=lightning(scene);
  const cold=new T.Color(0xc1e3ff),key=sun.color.clone();
  let drift=0;
  return (g:WestGate,t:number,dt:number,brief:boolean,low:boolean)=>{
    const w=forecast(id,brief?0:g.time,g.hazardActive,g.switched,reduced);
    const a=g.trial,storm=a?.contract==='thunder',white=a?.contract==='whiteout',gale=a?.contract==='gale';
    const rain=storm||!white&&style.kind==='rain',snow=white||!storm&&style.kind==='snow';
    const strength=reduced?0:storm||white?1:gale&&a.gust?.95:w.strength;
    const wind=gale?a.gust*1.7:white?1.45:w.wind;
    const age=g.time-(a?.flashAt??-Infinity);
    const flash=low||reduced?0:storm?age>=0&&age<.6?Math.sin(age*Math.PI/.6)**2:0:w.bolt;
    fog.color.setHex(white?0x69879e:style.fog);
    air.material.color.setHex(white?0xeefaff:storm?0x9acce9:style.motes);
    sun.intensity=base*(1-.23*strength+.56*flash);
    sun.color.copy(key).lerp(cold,flash*.65);
    fog.density=(white?.032:.026)+strength*(rain?.009:.013);
    bolt.visible=flash>0;
    if(bolt.visible){
      const side=w.cycle%2?-1:1;
      bolt.scale.x=side;bolt.position.set(side*8,0,-10);
      bolt.material.opacity=flash;
    }
    air.visible=!reduced;
    const surface={wind:reduced?0:wind,water:rain?.47+.53*strength:snow?.29:.055};
    if(reduced)return surface;
    const count=Math.floor(max*(low?.55:1)*(rain?.64+.36*strength:.26+.36*strength));
    const speed=rain?13:snow?1.8:ember?-2.6:.44;
    drift+=wind*dt*(rain?12:4);
    for(let j=0;j<count;j++){
      const near=brief&&id==='harbor'&&j%2===0;
      const extent=near?8:34,ceiling=near?4:12;
      const y=ceiling-(j*11.241+t*speed*(near?.5:1)%ceiling+ceiling)%ceiling;
      const x=((j*3.5213+drift*(near?.51:1))%extent+extent)%extent-extent/2+(near?g.player.x:0);
      const z=near?g.player.z+(j*1.297%8)-6:(j*2.33341%32)-14;
      const length=rain?(near?.12:.22+.24*strength):ember?-.13:.062;
      const slant=rain?wind*length:wind*.12;
      coords.setXYZ(j*2,x,y,z);
      coords.setXYZ(j*2+1,x-slant,y+length,z);
    }
    geo.setDrawRange(0,count*2);coords.needsUpdate=true;
    air.material.opacity=rain?(brief?.38:.22+.31*strength):snow||ember?.78:.39;
    return surface;
  };
}
