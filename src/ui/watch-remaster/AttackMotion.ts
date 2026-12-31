import type {WestGate} from '../../engine/watch-remaster';
import type {Mission} from '../../engine/watch-route';
import type {Group} from 'three';

// Read the same countdown as the danger circles, including extended telegraphs.
export function attackBeat(g:WestGate){
  const wave=g.strikes.find(s=>s.source==='boss');
  const progress=wave?Math.max(0,1-wave.delay/wave.duration):0;
  const charge=progress*progress*(3-2*progress);
  // Boss strikes carry their emitter. Site and mortar impacts do not.
  const impact=g.effects.find(e=>e.kind==='strike'&&e.from&&g.time-e.time<.32);
  const age=impact?g.time-impact.time:1;
  const punch=impact?Math.sin(Math.PI*age/.32)*(1-age/.4):0;
  return {charge,punch};
}

// Local Y is up, +Z faces the target. Reset every axis on recovery and retry.
export function driveTool(arm:Group,id:Mission,t:number,charge:number,punch:number,broken:boolean){
  const wind=charge*(broken?.6:1),stroke=wind-punch*1.8;
  arm.position.set(0,0,0);arm.rotation.set(0,0,0);arm.scale.set(1,1,1);
  switch(id){
    case 'harbor': // Winch the hooks up without uncoupling their upper anchors.
      arm.scale.y=1-.33*stroke;arm.position.y=.61*(1-arm.scale.y);break;
    case 'tunnel':
      arm.rotation.z=t+wind*6.28;arm.position.z=-.14*wind+.4*punch;break;
    case 'tower':
      arm.rotation.y=t+wind*Math.PI;arm.rotation.x=.27*stroke;break;
    case 'plant':
      arm.position.z=.29*wind-.15*punch;arm.rotation.x=-.21*wind;break;
    case 'demolition':
      arm.position.y=.38*wind-.48*punch;arm.rotation.z=.12*stroke;break;
    case 'offshore':
      arm.rotation.y=t+wind*3.14;arm.position.y=.25*stroke;break;
    case 'rail':
      arm.position.z=.53*stroke;arm.rotation.x=-.1*wind;break;
    case 'solar':
      arm.rotation.x=.51*wind-.26*punch;arm.rotation.z=.13*stroke;break;
    case 'wind':
      arm.rotation.y=t*1.3+wind*8;arm.position.y=.21*wind;break;
    case 'cryo':
      arm.scale.x=1+.29*stroke;arm.position.z=.13*punch;break;
    case 'forge':
      arm.rotation.z=-.38*wind;arm.position.z=-.23*wind+.58*punch;break;
    case 'dam':
      arm.rotation.y=.87*stroke;arm.rotation.x=-.18*wind;break;
  }
}

export function fracture(g:WestGate){
  const hit=g.effects.find(e=>e.kind==='break');
  if(!hit||!g.broken)return;
  const age=g.time-hit.time;
  // Long shifts emit at the commander, relay runs emit at the component.
  const origin=hit.x+(g.shift?2.45*g.partSide:0);
  return {x:origin+g.partSide*age*1.85,y:Math.max(.33,2.1+age*(2.1-7*age)),
    z:hit.z+.4+age*.91,age};
}
