import * as T from 'three';
import {Parts} from './parts';
import type {WestGate} from '../../engine/watch-remaster';

// A levitating black sun with six folding blade vanes and two counter-rotating seals.
export function nyx(root:T.Group){
  const hull=new T.Group(),rotor=new T.Group(),shell=new Parts(),core=new Parts();
  root.add(hull);hull.add(rotor);
  const iron=0x241d38,edge=0x9e93ba,gold=0xe6be76;
  shell.oval(0,0,0,.76,.92,.65,iron);
  shell.oval(0,0,.49,.53,.53,.31,0x070718);
  for(const r of [.41,.55,.83])shell.rim(0,0,r>.7?0:.68,r,.045,gold);
  for(const s of [-1,1]){
    shell.line([s*.25,.43,.5],[s*.84,1.3,.1],.13,edge);
    shell.plate(s*.59,-.55,.4,.24,.86,.24,edge,-.23,-s*.41);
    core.line([s*.24,.13,.78],[s*.55,.22,.62],.04,0xff495f);
  }
  core.oval(0,0,.78,.135,.33,.16,0xff627b);
  core.rim(0,0,.8,.36,.022,0xff4862);
  const plates=shell.build(hull),eye=core.build(hull,true);
  const wing=new Parts(),ember=new Parts();
  wing.plate(0,.89,0,.34,.53,.4,iron);
  wing.plate(.1,1.36,0,.27,.75,.25,edge,.06,-.26);
  wing.plate(.38,1.8,0,.17,.77,.17,iron,.1,-.53);
  wing.line([.57,2.11,0],[.99,2.31,-.16],.074,gold);
  ember.hose([[-.15,1.05,.18],[-.05,1.52,.16],[.26,1.91,.11],[.79,2.26,-.05]],.029,0xff4a6c);
  const template=new T.Group();wing.build(template);ember.build(template,true);
  const vanes=Array.from({length:6},(_,i)=>{
    const pivot=new T.Group();pivot.rotation.z=i*Math.PI/3;rotor.add(pivot);
    const blade=i===0?template:template.clone();pivot.add(blade);return blade;
  });
  const seal=new T.Mesh(new T.IcosahedronGeometry(1.37,1),new T.MeshBasicMaterial({
    color:0xffbf57,wireframe:true,transparent:true,opacity:.49,depthWrite:false}));
  hull.add(seal);
  plates.material.transparent=eye.material.transparent=true;
  return (g:WestGate,reduced:boolean)=>{
    const d=g.boss,b=g.blade!;
    hull.visible=!!d;
    if(!d)return;
    const t=reduced?0:g.time;
    const charge=T.MathUtils.clamp((g.alertUntil-g.time)/1.2,0,1);
    const opacity=d.z>g.player.z&&Math.abs(d.x-g.player.x)<1.4?.42:1;
    plates.material.opacity=eye.material.opacity=opacity;
    hull.position.set(d.x,2.1+.1*Math.sin(t*3)+.23*charge+(b.airborne&&!reduced?.32:0),d.z);
    hull.rotation.set(-.28+(reduced?0:d.hit*.55),Math.atan2(g.player.x-d.x,g.player.z-d.z),0,'YXZ');
    rotor.rotation.z=t*.58+charge*.46;
    vanes.forEach((v,i)=>{
      v.rotation.x=-.34-.45*charge+.09*Math.sin(t*3+i)-(b.airborne&&!reduced?.48:0);
      v.scale.y=.86+.09*b.phase+(i%2?.12:-.07);
    });
    seal.visible=b.shield;seal.rotation.set(t*.64,-t*.85,.28);
    eye.material.color.setHex(b.shield?0xffba34:d.hit>0?0xffffff:0xffa5fd);
  };
}
