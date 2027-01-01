import * as T from 'three';
import {range} from '../../engine/watch-raven';
import type {WestGate} from '../../engine/watch-remaster';

export function cutSide(hit:{returning:boolean;attack:number}){
  return hit.returning||hit.attack===2||hit.attack===7?-1:1;
}

// World space keeps the impact on the target while the fighter keeps moving.
export function bladeEffects(root:T.Group){
  const glow=()=>new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
  const fan=new T.Group(),half=Math.acos(-.14);
  const arc=new T.Mesh(new T.RingGeometry(.978,1,48,1,-Math.PI/2-half,2*half),glow());
  const sector=new T.Mesh(new T.RingGeometry(.1,1,48,1,-Math.PI/2-half,2*half),glow());
  const arrow=new T.Mesh(new T.PlaneGeometry(.012,.85),arc.material);
  arrow.position.y=-.54;
  fan.add(arc,sector,arrow);fan.rotation.order='YXZ';fan.rotation.x=-Math.PI/2;
  const contact=new T.Group();
  contact.name='bladeContact';contact.rotation.order='YXZ';contact.visible=false;
  const shard=new T.OctahedronGeometry(1);
  const sparks=new T.InstancedMesh(shard,glow(),20);
  sparks.frustumCulled=false;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const core=new T.Mesh(shard,glow()),flare=new T.Mesh(shard,glow());
  const ripple=new T.Mesh(new T.RingGeometry(.969,1,48),glow());
  contact.add(core,flare,ripple,sparks);root.add(contact,fan);
  const piece=new T.Object3D(),up=new T.Vector3(0,1,0);
  const rays=Array.from({length:20},(_,i)=>{
    const a=i*2.4;
    return new T.Vector3(.51+Math.cos(a),Math.sin(a)*.64,-.29+.39*Math.sin(3*a)).normalize();
  });
  const axis=new T.Vector3();
  return (g:WestGate,brief:boolean,reduced:boolean)=>{
    const b=g.blade!,hit=b.impact,progress=(g.time-b.contact)/.255;
    fan.visible=!brief&&b.winding;
    if(fan.visible){
      const force=b.power(g.time);
      fan.position.set(g.player.x,.073,g.player.z);fan.rotation.y=b.intent;
      fan.scale.setScalar(range+.6+.88*force);
      arc.material.color.setHex(force===1?0xffed87:0xff8846);
      sector.material.color.copy(arc.material.color);sector.material.opacity=.045+force*.042;
    }
    contact.visible=!brief&&!reduced&&progress>=0&&progress<1;
    if(!contact.visible)return;
    const {heading,blocked,heavy,perfect,attack}=hit;
    const side=cutSide(hit);
    const reach=hit.boss?.77:.28;
    const strength=blocked?.69:heavy?1.45:perfect?1.19:1;
    const tint=blocked?0x68cdff:perfect||heavy?0xffab43:0xff7891;
    // Move to the near surface. In this frame -Z faces the attacker,
    // and the X axis is the tangent to the current sword path.
    contact.position.set(hit.x-Math.sin(heading)*reach,hit.boss?1.63:1.09,hit.z-Math.cos(heading)*reach);
    const slope=attack===5?-1.26:attack===4?.84:attack===3?0:attack===1||attack===9||attack===10?-.47:.18;
    contact.rotation.set(0,heading,slope,'YXZ');
    const fade=1-progress,flash=Math.max(0,1-progress*2.65);
    const width=(attack===3?.42:.81)*strength*(1+.44*progress);
    core.scale.set(width,.057*flash,.043*flash);
    flare.scale.set(width*1.18,.15*flash,.1*flash);
    flare.material.color.setHex(tint);
    core.material.opacity=flash;flare.material.opacity=.55*flash;
    ripple.visible=blocked||heavy||perfect||attack===3;
    ripple.material.color.setHex(tint);ripple.material.opacity=.62*fade*fade;
    ripple.scale.setScalar((.13+.85*(1-fade**3))*strength);
    sparks.count=blocked?8:heavy?20:perfect?15:10;
    sparks.material.color.setHex(tint);sparks.material.opacity=1-progress*progress;
    for(let i=0;i<sparks.count;i++){
      const len=strength*(.64+i%4*.17);
      axis.copy(rays[i]!);
      axis.x*=side;
      if(blocked||attack===3){
        axis.z=-.42-Math.abs(axis.z);
        axis.x-=side*.45;axis.normalize();
      }
      piece.position.copy(axis).multiplyScalar((.08+progress*(2-progress))*len);
      const drop=.31*progress*progress;
      piece.position.x-=drop*Math.sin(slope);piece.position.y-=drop*Math.cos(slope);
      piece.quaternion.setFromUnitVectors(up,axis);
      piece.scale.set(.023,.214*len*fade,.023);
      piece.updateMatrix();sparks.setMatrixAt(i,piece.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
  };
}
