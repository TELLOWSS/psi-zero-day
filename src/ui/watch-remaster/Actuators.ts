import * as T from 'three';
import type {Mission} from '../../engine/watch-route';
import {paint} from './Rig';
import {Parts} from './parts';

const iron=0x293541,edge=0x95a6aa,oil=0x0e1b25,brass=0xba7b3f,ivory=0xe3e0ce;
const half=Math.PI/2;
type Stroke=(time:number,load:number,recoil:number)=>void;

// Two mirrored articulations with their own bearings. All bolts, hoses and
// ribs on each moving assembly share a mesh and turn about its actual pivot.
export function actuators(parent:T.Group,id:Mission){
  const housing=new Parts(),trim=new Parts();
  const finish=paint[id];
  const axes=[-1,1].map(s=>{
    const mount=new T.Group(),part=new Parts();
    parent.add(mount);mount.name=id+(s<0?'-port':'-starboard');
    let move:Stroke;
    function axle(x:number,y:number,z:number,r:number){
      mount.position.set(x,y,z);
      housing.line([s*.31,.06,-.16],[x,y,z-.06],r*.89,iron);
      housing.tube(x,y,z-.065,r*1.2,r*1.28,.148,iron,half);
      part.tube(0,0,0,r,r,.13,edge,half);
      part.tube(0,0,.082,r*.6,r*.72,.064,oil,half);
      part.tube(0,0,.122,r*.28,r*.32,.036,brass,half);
    }
    function blades(count:number,reach:number,width:number,color:number){
      for(let j=0;j<count;j++){
        const a=j*2*Math.PI/count;
        const x=Math.sin(a),y=Math.cos(a);
        part.plate(x*reach*.55,y*reach*.55,-.023,width,reach*.91,.083,color,.21,-a);
        part.box(x*reach*.9,y*reach*.9,.024,width*1.03,.064,.052,finish,.21,-a);
      }
    }
    switch(id){
      case 'harbor':{
        // Cantilever cranes. The luffing jib pivots above the existing winch.
        axle(s*.63,.65,-.09,.136);
        const tip=s*.89;
        part.line([0,0,0],[tip,.26,0],.082,finish);
        part.line([0,.23,0],[tip,.42,0],.068,edge);
        for(let j=0;j<6;j++){
          const a=j/6,b=(j+1)/6;
          part.line([tip*a,.26*a,0],[tip*b,.23+.19*b,0],.031,iron);
          part.line([tip*b,.26*b,0],[tip*a,.23+.19*a,0],.025,finish);
        }
        part.tube(tip,.34,0,.114,.114,.19,oil,half);
        part.tube(tip,.34,.11,.067,.067,.052,brass,half);
        housing.plate(s*.64,.61,-.33,.28,.32,.54,iron);
        move=(_,q,r)=>{mount.rotation.z=s*(.36*q-.24*r)};
        break;
      }
      case 'tunnel':{
        axle(s*.89,.012,.38,.192);
        part.rim(0,0,0,.372,.084,iron);
        blades(7,.382,.091,steelBlue);
        for(let i=0;i<14;i++){
          const a=i*Math.PI/7;
          part.box(.427*Math.sin(a),.427*Math.cos(a),.087,.113,.12,.173,i%2?brass:edge,.23,-a);
        }
        move=(t,q,r)=>{mount.rotation.z=s*(t*.56+q*4);mount.position.z=.38+.24*r};
        break;
      }
      case 'tower':{
        axle(s*.58,.18,-.18,.122);
        part.line([0,0,0],[s*.39,1.02,0],.121,finish);
        part.line([s*.39,1.02,0],[s*.62,.31,0],.064,iron);
        part.line([.59*s,.32,0],[0,0,0],.067,edge);
        part.tube(s*.39,1.02,0,.112,.112,.16,edge,half);
        part.plate(s*.39,1.14,0,.091,.19,.093,brass);
        for(let j=0;j<3;j++)part.box(s*(.15+j*.1),.37+j*.16,.08,.22,.038,.106,iron,0,-s*.36);
        move=(t,q,r)=>{mount.rotation.z=s*(-.31-.27*q+.33*r+.027*Math.sin(t))};
        break;
      }
      case 'plant':{
        axle(s*.69,.06,-.188,.141);
        part.rim(s*.238,.297,0,.465,.103,finish);
        part.rim(s*.238,.297,0,.345,.042,iron);
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          part.tube(s*.238+.464*Math.sin(a),.297+.464*Math.cos(a),.029,.125,.123,.206,iron,half);
          part.tube(s*.238+.464*Math.sin(a),.297+.464*Math.cos(a),.145,.081,.082,.065,edge,half);
        }
        move=(t,q,r)=>{mount.rotation.y=s*(.3+.19*Math.sin(t*.48)+.83*q-.28*r)};
        break;
      }
      case 'demolition':{
        axle(s*.904,.465,.203,.162);
        part.line([0,0,0],[s*.532,-.352,.08],.195,finish);
        part.line([s*.532,-.352,.08],[s*.28,-.849,.23],.221,iron);
        for(let i=0;i<4;i++)part.box(s*(.27+.065*i),-.843,.15+i*.047,.073,.241,.122,edge,.38,-s*.51);
        part.line([s*.07,-.117,.093],[s*.33,-.52,.165],.066,edge);
        move=(_,q,r)=>{mount.rotation.z=s*(.7*q-.36*r)};
        break;
      }
      case 'offshore':{
        axle(s*.978,.01,-.307,.191);
        housing.rim(s*.978,.01,-.3,.576,.088,ivory);
        housing.rim(s*.978,.01,-.256,.49,.032,iron);
        blades(5,.46,.117,edge);
        move=(t,q)=>{mount.rotation.z=s*(t+6*q)};
        break;
      }
      case 'rail':{
        axle(s*.722,-.039,.3,.12);
        part.plate(0,-.044,.185,.366,.42,1.56,iron);
        for(let i=-2;i<=2;i++)part.box(0,.173,.27+i*.233,.405,.083,.086,brass);
        for(const k of [-1,1])part.box(k*.141,.034,.52,.061,.134,1.49,edge);
        part.rim(0,-.035,.984,.136,.038,finish);
        part.tube(0,-.035,.987,.1,.098,.07,oil,half);
        move=(_,q,r)=>{mount.position.z=.3+.187*q-.356*r};
        break;
      }
      case 'solar':{
        axle(s*.471,.338,-.22,.087);
        for(let j=0;j<3;j++){
          const x=s*(.234+.391*j);
          part.plate(x,0,0,.385,.085,.98,edge);
          for(let i=-2;i<=2;i++)part.box(x,.049,i*.182,.344,.032,.157,0x20476e);
          part.box(x,.071,0,.017,.018,.9,brass);
        }
        move=(t,q,r)=>{mount.rotation.z=s*(.49+.085*Math.sin(t*.29)+.55*q-.34*r)};
        break;
      }
      case 'wind':{
        axle(s*.845,.536,.25,.137);
        housing.line([s*.43,.12,.21],[s*.845,.536,.23],.092,edge);
        blades(3,.738,.098,ivory);
        move=(t,q)=>{mount.rotation.z=s*(.78*t+4*q)};
        break;
      }
      case 'cryo':{
        axle(s*.763,-.032,-.127,.16);
        for(let j=0;j<4;j++){
          const x=s*(.16+j*.131),height=1.-j*.145;
          part.plate(x,height*.32,0,.098,height,.43,ivory,0,-s*.27);
          part.box(x,height*.32,.225,.039,height*.88,.056,finish,0,-s*.27);
        }
        move=(_,q,r)=>{mount.rotation.z=s*(-.27-.81*q+.2*r)};
        break;
      }
      case 'forge':{
        axle(s*1.124,.013,1.146,.16);
        part.rim(0,0,0,.359,.065,oil);
        for(let j=0;j<9;j++){
          const a=j*2*Math.PI/9;
          part.plate(.25*Math.sin(a),.25*Math.cos(a),.026,.103,.326,.129,j%3?brass:finish,.08,-a-.28);
        }
        move=(t,q,r)=>{mount.rotation.z=s*(t*.22+q*2);mount.position.z=1.146+.38*r};
        break;
      }
      case 'dam':{
        axle(s*.79,.074,.295,.162);
        part.plate(s*.37,.035,0,.837,1.18,.25,iron);
        for(let j=-2;j<=2;j++){
          part.plate(s*.37,j*.221,.156,.768,.178,.112,edge,.24);
          part.box(s*.37,j*.221,.221,.627,.04,.023,finish,.24);
        }
        move=(_,q,r)=>{mount.rotation.y=s*(-.42-.8*q+.39*r)};
      }
    }
    trim.tube(mount.position.x,mount.position.y,mount.position.z-.151,.042,.042,.044,finish,half);
    const mesh=part.build(mount);move(0,0,0);
    return {mesh,move};
  });
  const mounts=housing.build(parent),led=trim.build(parent,true);
  return (t:number,charge:number,punch:number,opacity:number)=>{
    mounts.material.opacity=led.material.opacity=opacity;
    for(const axis of axes){axis.move(t,charge,punch);axis.mesh.material.opacity=opacity}
  };
}
const steelBlue=0x476275;
