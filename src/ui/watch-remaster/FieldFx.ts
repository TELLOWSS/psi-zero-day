import * as T from 'three';
import {padRadius} from '../../engine/watch-field';
import type {WestGate} from '../../engine/watch-remaster';
import type {Site} from '../../engine/watch-campaign';

const colors={harbor:0x43eaff,tunnel:0x84abff,tower:0xa1faff,plant:0x45ff92,demolition:0xffbc56,offshore:0x38caff};
export function fieldFx(scene:T.Scene,site:Site){
  const root=new T.Group();scene.add(root);
  const color=colors[site];
  function part(geo:T.BufferGeometry,opacity:number,tint=color){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:tint,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;root.add(m);return m;
  }
  const pad=part(new T.RingGeometry(.92,1,6),.95,0x30f3ef);
  const target=part(new T.RingGeometry(.76,1,6),.95,0xfff4a1);
  const bars=[0,1].map(()=>({area:part(new T.PlaneGeometry(1,1),.23),edge:[-1,1].map(()=>part(new T.PlaneGeometry(1,1),.93))}));
  const halo=part(new T.RingGeometry(.97,1,60),.94),disc=part(new T.CircleGeometry(1,60),.17);
  const streaks=Array.from({length:3},()=>part(new T.RingGeometry(.97,1,28,1,0,1.38),.85));
  return (g:WestGate,t:number)=>{
    const op=g.operation,p=op.pad,d=op.shape(g);
    root.visible=!!p||!!d;
    if(!root.visible)return;
    pad.visible=target.visible=!!p;
    if(p){
      pad.position.set(p.x,.06,p.z);pad.rotation.z=t*.65;pad.scale.setScalar(padRadius);
      target.position.set(p.x,.08,p.z);target.scale.setScalar(.52+p.hold+.09*Math.sin(t*4));
    }
    halo.visible=disc.visible=d?.form==='circle';
    for(let i=0;i<2;i++){
      const {area,edge}=bars[i]!,row=i===0;
      area.visible=!!d&&(d.form==='cross'||d.form===(row?'row':'column'));
      for(const line of edge)line.visible=area.visible;
      if(!d||!area.visible)continue;
      area.scale.set(row?25:2*d.width,row?2*d.width:21,1);
      area.position.set(row?0:d.x,.075,row?d.z:0);
      edge.forEach((line,k)=>{
        const side=(k?1:-1)*d.width;
        line.scale.set(row?25:.09,row?.09:21,1);
        line.position.set(row?0:d.x+side,.12,row?d.z+side:0);
      });
    }
    for(const o of [halo,disc,...streaks]){
      o.visible=d?.form==='circle';
      if(!o.visible||!d)continue;
      const i=streaks.indexOf(o);
      o.position.set(d.x,i<0?.08:.24+.36*i,d.z);o.rotation.z=2.09*i+t*2;
      o.scale.setScalar(d.width*(i<0?1:.7+.11*i));
    }
  };
}
