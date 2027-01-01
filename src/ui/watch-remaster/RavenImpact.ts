import * as T from 'three';
import {range} from '../../engine/watch-raven';
import type {WestGate} from '../../engine/watch-remaster';

// World space keeps the impact on the target while the fighter keeps moving.
export function bladeEffects(root:T.Group){
  const glow=()=>new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
  const fan=new T.Group(),half=Math.acos(-.14);
  const arc=new T.Mesh(new T.RingGeometry(.978,1,48,1,-Math.PI/2-half,2*half),glow());
  const sector=new T.Mesh(new T.RingGeometry(.1,1,48,1,-Math.PI/2-half,2*half),glow());
  const arrow=new T.Mesh(new T.PlaneGeometry(.012,.85),arc.material);
  arrow.position.y=-.54;
  fan.add(arc,sector,arrow);fan.rotation.order='YXZ';fan.rotation.x=-Math.PI/2;
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),glow(),20);
  sparks.frustumCulled=false;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const piece=new T.Object3D(),up=new T.Vector3(0,1,0);
  const rays=Array.from({length:20},(_,i)=>new T.Vector3(Math.sin(i*2.4),.32+Math.cos(i*7.24)*.69,Math.cos(i*2.4)).normalize());
  root.add(sparks,fan);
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
    sparks.visible=!brief&&!reduced&&progress<1;
    if(!sparks.visible)return;
    sparks.count=hit.heavy?20:hit.perfect?15:9;
    sparks.position.set(hit.x,1.16,hit.z);
    sparks.material.color.setHex(hit.blocked?0x85dfff:hit.perfect||hit.heavy?0xffc45f:0xffeded);
    sparks.material.opacity=1-progress*progress;
    for(let i=0;i<sparks.count;i++){
      const axis=rays[i]!,len=(hit.heavy?1.48:1)*(.69+i%4*.16);
      piece.position.copy(axis).multiplyScalar((.15+progress*(2-progress))*len);
      piece.position.y-=.31*progress*progress;
      piece.quaternion.setFromUnitVectors(up,axis);
      piece.scale.set(.026,.26*len*(1-progress),.026);
      piece.updateMatrix();sparks.setMatrixAt(i,piece.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
  };
}
