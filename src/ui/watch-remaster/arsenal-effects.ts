import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';
import {Parts} from './parts';

const up=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1);
const metal=0x1b2b40,gold=0xffa02c,white=0xf7faff;
export function arsenalEffects(group:T.Group){
  const delta=new T.Vector3(),pos=new T.Vector3(),prev=new T.Vector3();
  const b=new Parts();
  function light(geom:T.BufferGeometry,color:number,opacity=1){
    const m=new T.Mesh(geom,new T.MeshBasicMaterial({color,opacity,side:T.DoubleSide,transparent:true,
      depthWrite:false,blending:T.AdditiveBlending}));
    group.add(m);return m;
  }
  function ring(r:number,c:number){
    const m=light(new T.RingGeometry(r,1,48),c);m.rotation.x=-Math.PI/2;return m;
  }
  function ray(c:number){
    const m=light(new T.CylinderGeometry(1,1,1,6),c);
    return (a:T.Vector3,z:T.Vector3,width:number,opacity:number)=>{
      m.visible=opacity>0;
      if(!m.visible)return;
      delta.subVectors(z,a);
      m.scale.set(width,delta.length(),width);m.position.lerpVectors(a,z,.5);
      m.quaternion.setFromUnitVectors(up,delta.normalize());m.material.opacity=opacity;
    };
  }
  const rail=ray(0xff2833),core=ray(0xffe3ac),flare=light(new T.IcosahedronGeometry(.32,1),0xff5232);
  const lock=ring(.909,0xffb842);
  const mines=Array.from({length:4},()=>{
    const obj=new T.Group();group.add(obj);
    b.tube(0,.16,0,.34,.44,.25,metal);
    for(let i=0;i<3;i++){
      const a=i*2*Math.PI/3;
      b.line([0,.29,0],[.59*Math.cos(a),.07,.59*Math.sin(a)],.135,0x9aaeb8);
    }
    b.build(obj);b.tube(0,.32,0,.24,.31,.09,0x48ffc7);b.build(obj,true);
    return {obj,scan:ring(.966,0x38ffcb)};
  });
  const missiles=Array.from({length:3},()=>{
    const obj=new T.Group();group.add(obj);
    b.tube(0,0,0,.091,.091,.65,white,Math.PI/2);
    b.tube(0,0,.44,0,.102,.25,0xc72320,Math.PI/2);
    b.tube(0,0,-.26,.124,.124,.17,metal,Math.PI/2);
    b.box(0,0,-.22,.41,.043,.27,gold);b.box(0,0,-.22,.043,.41,.27,gold);b.build(obj);
    b.tube(0,0,-.55,.1,0,.45,0xffcb54,Math.PI/2);b.build(obj,true);
    return {obj,trail:ray(0xff8421)};
  });
  const shocks=Array.from({length:7},()=>({shock:ring(.89,0xffffff),fill:ring(.45,0xffffff)}));
  const caches=Array.from({length:2},()=>{
    const obj=new T.Group();group.add(obj);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      b.box(.29*Math.cos(a),0,.29*Math.sin(a),.12,.58,.17,gold,0,0,-a);
    }
    b.build(obj);b.tube(0,0,0,.225,.225,.49,0xfff8b6);b.build(obj,true);
    return {obj,halo:ring(.94,0xffab16),beam:light(new T.CylinderGeometry(.056,.24,2,10),gold,.36)};
  });
  const signal=ring(.94,0x71fff2);
  const jam=ring(.981,0x77ff1e);
  const arcs=Array.from({length:8},()=>light(new T.RingGeometry(.968,1,12,1,0,.76),0xffa321));
  return (g:WestGate)=>{
    const s=g.shift!,h=s.arsenal,t=g.time,p=g.player;
    const line=h.rails[0],fade=line?1-(t-line.time)/.32:0;
    if(line){pos.set(line.from.x,1.63,line.from.z);prev.set(line.to.x,1.12,line.to.z)}
    const signalState=h.railSignal(t);
    lock.visible=!!signalState;
    if(signalState){
      lock.position.set(p.x,.078,p.z);
      lock.scale.setScalar(.93+.9*h.untilShot(t)*(line?.charged?0:1));
      lock.material.color.setHex(signalState==='charged'?0x48fff4:0xffb842);
    }
    rail(pos,prev,line?.charged ? .32 : .17,fade*.62);core(pos,prev,line?.charged ? .115 : .052,fade);
    flare.visible=!!line;flare.position.copy(pos);flare.scale.setScalar(fade*1.7);
    mines.forEach(({obj,scan},i)=>{
      const m=h.mines[i];obj.visible=scan.visible=!!m;if(!m)return;
      obj.position.set(m.x,0,m.z);scan.position.set(m.x,.08,m.z);
      scan.scale.setScalar(2.15);scan.material.opacity=.48+.21*Math.cos(t*6);
    });
    missiles.forEach(({obj,trail},i)=>{
      const r=h.rockets[i];obj.visible=!!r;
      if(!r){trail(pos,prev,0,0);return}
      const u=(t-r.time)/.54;
      const aim=(v:T.Vector3,f:number)=>{
        const k=Math.sin(Math.PI*f);
        v.set(r.from.x+(r.to.x-r.from.x)*f+r.side*2.2*k,1.52+1.44*k-.32*f,
          r.from.z+(r.to.z-r.from.z)*f+k*.65*r.side);
      };
      aim(pos,u);aim(prev,Math.max(0,u-.18));trail(pos,prev,.061,.85);
      obj.position.copy(pos);aim(prev,u+.01);
      obj.quaternion.setFromUnitVectors(forward,prev.sub(pos).normalize());
    });
    shocks.forEach(({shock,fill},i)=>{
      const fx=h.bursts[i];shock.visible=fill.visible=!!fx;if(!fx)return;
      const u=(t-fx.time)/.55;
      for(const o of [shock,fill]){
        o.position.set(fx.x,.16,fx.z);o.scale.setScalar(fx.size*Math.sqrt(u));
        o.material.color.setHex(fx.color);o.material.opacity=(1-u)*(o===shock?.97:.31);
      }
    });
    caches.forEach(({obj,beam,halo},i)=>{
      const c=h.cores[i];obj.visible=halo.visible=beam.visible=!!c;if(!c)return;
      obj.position.set(c.x,.63+.13*Math.sin(t*5),c.z);obj.rotation.y=t*2;
      halo.position.set(c.x,.06,c.z);halo.scale.setScalar(.86+.16*Math.cos(t*5));beam.position.set(c.x,1,c.z);
    });
    signal.visible=s.canCall(g);
    signal.scale.setScalar(1.55);signal.position.set(s.callPoint.x,.105,s.callPoint.z);
    const jammer=g.drones.find(d=>d.special==='jammer'&&!d.frozen);
    jam.visible=!!jammer;
    if(jammer){jam.position.set(jammer.x,.096,jammer.z);jam.scale.setScalar(7);jam.material.opacity=.42+.21*Math.sin(t*4)}
    arcs.forEach((o,i)=>{
      const a=s.blades[i];o.visible=!!a;if(!a)return;
      const angle=Math.atan2(a.z-p.z,a.x-p.x);
      o.rotation.set(-Math.PI/2,0,-angle);o.position.set(p.x,1.035,p.z);
      o.scale.setScalar(Math.hypot(a.x-p.x,a.z-p.z));o.material.opacity=.52;
    });
  };
}
