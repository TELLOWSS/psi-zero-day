import {actuators} from './Actuators';
import type {Mission} from '../../engine/watch-route';
import {armorWings} from './TacticalGear';
import {fracture} from './AttackMotion';
import * as T from 'three';
import {Parts,ice,amber,red} from './models';
import {sites,operators,type Site} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';

const graphite=0x182639,steel=0x8ba7ba,white=0xf4f3e9;
const paint={harbor:0xe18a37,tunnel:0xffc631,tower:0xab7afe,plant:0x1ee090,demolition:0xed492a,offshore:0x308bff};
const half=Math.PI/2;
export function machine(site:Site,id:Mission=site){
  const group=new T.Group(),arm=new T.Group(),body=new Parts(),tool=new Parts(),light=new Parts();
  const c=paint[site];
  body.plate(0,0,0,.92,.51,.81,graphite);
  body.plate(0,.26,0,.74,.14,.6,c);
  body.box(0,.07,.43,.53,.21,.09,steel);
  // Recessed optics, segmented beacon and cable winches share the hull's two draws.
  body.plate(0,.08,.477,.51,.16,.046,graphite);
  for(let i=-4;i<=4;i++)light.box(i*.049,.08,.505,.043,.073,.018,red);
  body.tube(0,.08,.517,.081,.081,.06,steel,half);
  body.tube(0,.08,.55,.066,.066,.03,0x06111a,half);
  light.tube(0,.08,.569,.044,.044,.014,red,half);
  light.oval(.014,.098,.58,.016,.015,.006,0xffdcc5);
  for(const s of [-1,1]){
    body.plate(s*.341,.176,.297,.259,.31,.427,c,.23,0,-s*.25);
    body.plate(s*.221,.313,-.098,.231,.151,.62,steel,.11);
    body.tube(s*.3,.297,-.294,.095,.109,.317,graphite,.18);
    body.tube(s*.3,.457,-.271,.111,.111,.058,steel,.18);
    light.tube(s*.3,.493,-.265,.076,.076,.022,red,.18);
    body.hose([[s*.27,-.043,.39],[s*.476,-.282,.326],[s*.594,-.272,.084],[s*.499,-.104,-.133]],.035,graphite);
    for(let j=0;j<4;j++)body.box(s*.207,.388-j*.009,-.221+j*.091,.174,.037,.038,graphite);
    // Fastened engine nacelles with louvres, insulated feed and a worn rim.
    body.tube(s*.51,-.14,0,.24,.19,.36,steel);
    body.tube(s*.51,.044,0,.224,.245,.068,graphite);
    body.tube(s*.51,.089,0,.206,.221,.055,c);
    body.tube(s*.51,.12,0,.154,.163,.04,graphite);
    for(let j=-2;j<=2;j++)body.box(s*.51,.148,j*.049,.268-.021*Math.abs(j),.019,.016,steel);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      body.tube(s*.51+.18*Math.cos(a),.12,.18*Math.sin(a),.016,.016,.021,steel);
    }
    body.hose([[s*.47,.14,-.12],[s*.57,.19,-.24],[s*.55,.13,-.37],[s*.27,.14,-.381]],.024,graphite);
    body.tube(s*.51,-.31,0,.2,.23,.12,graphite);
    light.tube(s*.51,-.39,0,.18,.14,.035,c);
    body.box(s*.39,.01,.42,.1,.27,.1,c);
    for(let j=0;j<3;j++)body.box(s*(.13+j*.046),-.047,.419,.023,.076,.028,steel,0,-s*.42);
    if(site==='harbor'){
      body.tube(s*.64,.61,.295,.115,.115,.15,graphite,half);
      body.tube(s*.64,.61,.38,.082,.082,.024,steel,half);
      body.tube(s*.64,.61,.398,.046,.046,.022,graphite,half);
      for(let j=0;j<5;j++)body.box(s*(.74+j*.071),.66,.305,.036,.13,.022,graphite,0,-s*.39);
      tool.tube(s*.64,-.57,.385,.069,.069,.134,steel,half);
      tool.tube(s*.64,-.57,.458,.034,.034,.023,graphite,half);
      body.line([s*.44,.08,0],[s*.78,.68,0],.105,c);
      body.plate(s*.47,.66,0,.94,.12,.2,c);
      body.box(s*.47,.577,0,.96,.048,.218,graphite);
      body.box(s*.47,.731,-.065,.93,.028,.046,steel);
      for(let j=0;j<4;j++){
        const x=s*(.11+.127*j);
        body.plate(x,.732,.021,.105,.028,.103,graphite);
        body.box(x,.75,.021,.077,.011,.082,steel);
        body.box(x,.666,.105,.024,.072,.016,graphite,0,s*.4);
      }
      body.plate(s*.902,.649,0,.116,.19,.248,graphite);
      light.box(s*.902,.743,.023,.067,.022,.113,red);
      body.hose([[s*.31,.378,-.04],[s*.64,.54,-.139],[s*.64,.667,-.128],[s*.57,.727,-.054]],.017,graphite);
      tool.box(s*.64,-.58,.406,.12,.149,.028,graphite);
      for(let j=0;j<3;j++)tool.box(s*.64,-.63+.05*j,.427,.106,.019,.014,steel,0,-s*.36);
      body.line([s*.76,.59,0],[s*.45,.3,0],.035,steel);
      tool.line([s*.64,.61,.29],[s*.64,-.48,.29],.028,steel);
      tool.box(s*.64,-.58,.29,.16,.28,.19,c);
      tool.box(s*.56,-.73,.29,.29,.09,.18,c);
    }else if(site==='tunnel'){
      body.box(s*.64,.14,-.05,.43,.45,.95,c);
      for(let n=0;n<6;n++)body.box(s*.87,.15,.34-n*.145,.08,.34,.067,graphite);
      light.box(s*.68,.23,.46,.25,.06,.07,white);
    }else if(site==='tower'){
      body.box(s*.53,.33,0,.36,.28,.33,c);
      tool.box(s*.59,.52,0,1.2,.09,.13,c);
      tool.box(s*1.05,.53,0,.16,.11,.21,white);
      body.line([s*.54,.02,.4],[0,-.53,.38],.045,steel);
    }else if(site==='plant'){
      body.tube(s*.58,.26,0,.25,.25,.86,c);
      body.oval(s*.58,.7,0,.245,.14,.245,steel);
      for(let i=0;i<3;i++)body.tube(s*.58,.58-.31*i,0,.266,.266,.065,graphite);
      tool.tube(s*.52,.11,.59,.14,.16,.53,steel,half);
      light.tube(s*.52,.11,.87,.1,.1,.04,c,half);
    }else if(site==='demolition'){
      body.line([s*.27,.25,0],[s*.93,.53,.19],.23,c);
      body.line([s*.93,.53,.19],[s*.92,-.16,.48],.18,steel);
      tool.box(s*.92,-.22,.5,.4,.64,.4,graphite);
      tool.tube(s*.92,-.62,.5,.17,.035,.4,c);
      light.box(s*.92,-.34,.71,.36,.06,.04,amber);
    }else{
      body.box(s*.67,.02,-.18,.37,.53,1.56,c,-.15);
      body.oval(s*.67,.14,.55,.18,.26,.37,white);
      body.box(s*.66,.41,-.71,.08,.89,.41,steel,-.39);
      tool.box(s*.44,.67,0,.67,.24,.05,white);
      light.box(s*.67,.27,.51,.29,.06,.47,ice);
    }
  }
  if(site==='tunnel'){
    tool.tube(0,0,.6,.53,.48,.24,steel,half);
    tool.tube(0,0,.77,.13,.45,.31,c,half);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      tool.box(.46*Math.sin(a),.46*Math.cos(a),.72,.115,.19,.21,graphite,0,-a);
    }
  }
  if(site==='tower'){
    body.line([0,-.52,.38],[0,-.8,.38],.1,amber);
    body.box(.1,-.83,.38,.31,.1,.11,amber);
    body.box(.25,-.77,.38,.08,.17,.1,amber);
  }
  if(site==='offshore')body.tube(0,.52,0,.04,.08,.54,steel);
  body.build(group);light.build(group,true);const toolMesh=tool.build(arm);group.add(arm);
  const articulate=actuators(group,id);
  const transform=armorWings(group,site,c);
  group.traverse(o=>{if(o instanceof T.Mesh)o.material.transparent=true});
  return {group,arm,toolMesh,transform,articulate};
}
export function equipment(scene:T.Scene){
  const chip=new T.Group(),plate=new Parts(),cargo=new T.Group();
  plate.box(0,0,0,.55,.63,.55,graphite);
  for(const s of [-1,1])plate.box(.27*s,0,0,.1,.74,.74,amber);
  for(const side of [-1,1]){
    plate.tube(side*.18,.19,.286,.045,.045,.06,steel,half);
    plate.tube(side*.18,-.19,.286,.045,.045,.06,steel,half);
  }
  plate.build(chip);plate.box(0,0,.29,.28,.42,.05,amber);plate.box(0,.34,0,.46,.1,.51,amber);plate.build(chip,true);
  plate.box(0,.51,0,4.9,.94,1.95,0xa74922);
  for(let i=-8;i<=8;i++)plate.box(i*.28,.54,0,.08,1.01,2,0xd77729);
  for(const s of [-1,1])plate.box(s*2.4,.55,0,.13,1.15,2.03,steel);
  plate.build(cargo);scene.add(cargo,chip);
  function wash(geo:T.BufferGeometry,color:number){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}));
    m.rotation.x=-half;scene.add(m);return m;
  }
  const zone=wash(new T.PlaneGeometry(),red),halo=wash(new T.RingGeometry(.77,.95,32),amber);
  const scan=wash(new T.RingGeometry(.93,1,48),ice),locator=wash(new T.RingGeometry(.9,1.12,6),0xe1aaff);
  const drones=[-1,1].map(()=>{
    const wing=new T.Group();
    plate.box(0,0,0,.43,.22,.56,graphite);
    for(const s of [-1,1])plate.box(s*.26,0,0,.25,.1,.35,steel,0,s*.4);
    plate.build(wing);plate.box(0,0,.32,.33,.15,.12,ice);plate.build(wing,true);scene.add(wing);return wing;
  });
  return (g:WestGate,t:number,closeup=false,reduced=false)=>{
    const a=g.zone,p=g.player,b=g.partTarget;
    zone.visible=!!a;cargo.visible=a?.site==='harbor';
    if(a){
      zone.position.set(a.x,.068,a.z);zone.scale.set(a.w,a.h,1);
      zone.material.color.setHex(a.age<1?amber:paint[a.site]);
      zone.material.opacity=a.age<1?.22:.42;
      if(cargo.visible)cargo.position.set(a.x,a.age<1?2*(1-a.age):0,a.z);
    }
    const debris=reduced?undefined:fracture(g);
    halo.visible=!!b&&!closeup;
    chip.visible=halo.visible||!!debris&&!closeup;
    chip.rotation.set(0,0,0);chip.scale.setScalar(1);
    if(debris){
      const u=debris.age;
      chip.position.set(debris.x,debris.y,debris.z);
      chip.rotation.set(Math.min(.79,u)*5.98,u*6,g.partSide*u*4);
      chip.scale.setScalar(1-T.MathUtils.smoothstep(u,.74,1));
    }
    if(b){chip.position.set(b.x,2.1,b.z+.4);chip.rotation.y=t;halo.position.set(b.x,.065,b.z)}
    locator.visible=g.trace;locator.position.set(g.beacon.x,.08,g.beacon.z);locator.rotation.z=t*.82;
    scan.visible=g.skillTime>0;
    scan.position.set(p.x,.086,p.z);scan.scale.setScalar(1.5+(t*2%1)*(g.operator==='yoon_sungho'?6:2));
    scan.material.color.setHex(paint[sites[operators.indexOf(g.operator)]!]);
    const tier=g.research;
    drones.forEach((drone,i)=>{
      drone.visible=!closeup&&(tier>i||g.operator==='lee_jaehoon'&&g.skillTime>0);
      const angle=t*2+i*Math.PI;
      drone.position.set(p.x+1.4*Math.cos(angle),1.45,p.z+Math.sin(angle));
      drone.rotation.y=-angle;
    });
  };
}
