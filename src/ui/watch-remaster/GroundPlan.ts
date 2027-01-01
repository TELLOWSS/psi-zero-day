import type {Mission} from '../../engine/watch-route';
import type {Parts} from './parts';

// Compile only the selected surface. Coordinates are in metres, in the same
// space as the cover pads, footprints, weather ripples and attack warnings.
export const paving:Record<Mission,string>={
  harbor:`
    lane=max(line(x-2.4,.067),line(x-2.71,.027));
    lane=max(lane,line(x,.061)*step(.52,fract(p.y*.43)));
    bay=step(3.1,x)*max(line(z-8.,.035),line(z-3.4,.035));
    bay=max(bay,step(x,.87)*line(mod(p.y+1.-x*.55,4.)-2.,.106));
    drain=line(x-9.5,.18);`,
  tunnel:`
    lane=line(x-2.66,.07);
    bay=line(x-6.8,.18)*step(.46,fract((p.y-x)*.82));
    drain=line(x-3.46,.29);
    base*=1.-.55*line(mod(z,.86)-.43,.032)*step(x,1.86);`,
  tower:`
    vec2 grid=abs(mod(p+2.95,5.9)-2.95);
    float flange=min(grid.x,grid.y);
    base*=1.-.67*line(flange,.16);
    base+=vec3(.14)*line(flange-.17,.018);
    bay=line(abs(grid.x-grid.y),.035)*step(1.85,grid.x);
    lane=line(max(x,z)-6.,.07);`,
  plant:`
    float tank=length(vec2(x-6.,p.y+.5));
    lane=line(tank-3.54,.085);
    bay=line(tank-3.,.14)*step(.6,fract(atan(p.y+.501,x-6.)*3.82));
    base*=1.-.49*line(tank-2.7,.12);
    drain=line(x-1.85,.21);`,
  demolition:`
    vec2 fault=p+vec2(.36*grain,.4*h);
    float crack=abs(sin(fault.x*.78+sin(fault.y*1.74))+cos(fault.y*.81));
    base*=vec3(1.19,1.,.86)*(.62+.56*grain)*(1.-.76*line(crack,.032));
    lane=line(abs(p.x+p.y*.62)-5.,.139)*step(.46,grain);
    bay=line(z-7.,.09)*step(.61,fract(p.x*.67));`,
  offshore:`
    float pad=length(p);
    lane=max(line(pad-6.4,.16),line(pad-6.83,.044));
    bay=max(line(x-1.32,.26)*step(z,2.5),step(x,1.32)*line(z,.27));
    base*=1.-.38*line(fract(p.y*1.4)-.5,.045);`,
  rail:`
    float gauge=abs(x-2.8);
    base*=1.-.72*line(mod(p.y,.82)-.41,.116)*step(gauge,1.32);
    base=mix(base,vec3(.19,.23,.29)*(.61+h),line(gauge-.79,.076));
    lane=line(x-4.8,.084);
    bay=line(x-5.22,.08)*step(.47,fract(z*1.98));`,
  solar:`
    vec2 panel=abs(mod(mat2(.8,.6,-.6,.8)*p,vec2(3.6,1.8))-vec2(1.8,.9));
    base*=1.-.65*line(min(panel.x,panel.y),.023);
    bay=line(panel.y-.12,.026)*step(1.28,panel.x);
    lane=line(abs(p.x-.45*p.y)-3.9,.07);`,
  wind:`
    float hub=length(p);
    float spoke=atan(p.y+.001,p.x+.001);
    base*=1.-.48*line(sin(9.*spoke),.062)*step(2.,hub);
    lane=line(hub-3.,.07);
    bay=line(hub-5.34,.27)*step(.94,cos(spoke*18.));`,
  cryo:`
    vec2 tile=abs(mod(p,3.8)-1.9);
    float frost=smoothstep(.87,1.91,max(tile.x,tile.y)+grain*.63);
    base+=vec3(.08,.16,.23)*frost*grain;
    bay=line(max(tile.x,tile.y)-1.88,.024);
    lane=line(z-5.7,.075)*step(.34,fract(x*.64));`,
  forge:`
    float grate=line(x-4.8,.68);
    base=mix(base,vec3(.028,.016,.012)+vec3(.57,.088,.01)*step(.63,fract(z*4.))*(.42+h),grate);
    lane=line(abs(x-4.8)-.97,.084);
    bay=line(z-6.4,.14)*step(.6,fract(x+z)) * step(x,3.);`,
  dam:`
    float chute=abs(z-3.77);
    base=mix(base,vec3(.021,.033,.052)*(.55+2.7*step(.68,fract(x*3.7))),line(chute,.45));
    lane=line(chute-.7,.073);
    bay=step(6.,x)*line(mod(z-.5*x,2.)-1.,.075);
    drain=line(x-8.6,.24);`
};

// Leave the central extraction path clear. Structures are batched into the
// existing painted and emissive draws, behind the last playable metre.
export function headworks(a:Parts,b:Parts,id:Mission){
  const dark=0x182534,steel=0x566877,rust=0x9e532a;
  for(const s of [-1,1]){
    const x=s*7;
    switch(id){
      case 'tunnel':
        for(let j=0;j<3;j++){
          a.rim(x,2,-14-j*2,4.5,.37,steel);
          b.rim(x,2,-13.85-j*2,4.27,.044,0xffaa58);
        }
        a.tube(x,2,-18.5,4.6,4.6,.55,dark,Math.PI/2);
        break;
      case 'tower':
        for(let i=0;i<3;i++){
          a.box(x,2+i*2,-14,8,.24,3,steel);
          a.line([x-3,2*i,-13],[x+3,2*i+2,-13],.15,rust);
          a.line([x+3,2*i,-13],[x-3,2*i+2,-13],.16,rust);
        }
        break;
      case 'plant':
      case 'cryo':{
        const cold=id==='cryo';
        for(let i=0;i<3;i++){
          const u=x+s*(i-1)*2.6,h=cold?7-i*1.85:3.3+i*1.56;
          a.tube(u,h/2,-14,1,1.17,h,cold?0x9bafb8:steel);
          a.tube(u,h,-14,.52,1,.58,dark);
          b.tube(u,h-.6,-14,1.1,1.1,.082,cold?0x58dfff:0x8aff9f);
        }
        break;
      }
      case 'demolition':
        for(let j=0;j<8;j++){
          a.box(x+s*(j-3.5),.41+.13*j,-13-(j%3)*.51,2.14,1.31,2,0x766254,j*.19,-j*.24);
          a.line([x+s*j*.63,0,-14],[x+s*j*.72,2+j%3,-13],.046,dark);
        }
        break;
      case 'offshore':
        a.tube(x,.7,-14,1.44,1.8,2.1,rust);
        for(let j=0;j<4;j++)a.tube(x,1.6+j*.37,-14,1.72,1.72,.29,dark);
        a.line([x,2.7,-14],[x+s*10,4,-22],.12,steel);
        break;
      case 'rail':
        for(let i=0;i<2;i++)a.box(x+s*i*2.3,3,-14,.24,6,.31,steel);
        a.box(x,5.7,-14,9,.3,.36,steel);
        a.box(x,4.4,-13.8,.8,1.94,.46,dark);
        for(let i=0;i<3;i++)b.tube(x,3.86+i*.55,-13.5,.17,.17,.15,i===2?0xff4529:0x2a3639,Math.PI/2);
        break;
      case 'solar':
        for(let i=0;i<5;i++){
          const u=x+(i-2)*1.82;
          a.box(u,1.3,-14,.18,2.6,.18,steel);
          a.box(u,3,-14,1.76,.16,4.5,0x293d60,-.52);
          for(let j=-2;j<=2;j++)a.box(u,3.13+j*.41,-14+j*.72,1.75,.03,.035,steel,-.52);
        }
        break;
      case 'wind':
        a.tube(x,1.45,-15,1.9,2.5,3,steel);
        a.tube(x,8,-15,.86,1.62,11,0xbac5c9);
        for(let j=0;j<3;j++)a.tube(x,3+j*.48,-15,1.65,1.65,.2,rust);
        break;
      case 'forge':
        a.box(x,1.86,-15,5.6,4.3,4,dark);
        a.rim(x,2.21,-12.8,1.65,.38,rust);
        b.tube(x,2.21,-12.91,1.48,1.48,.18,0xff782c,Math.PI/2);
        for(let j=-2;j<=2;j++)a.box(x+j*.57,2.15,-12.56,.21,3.2,.17,dark);
        break;
      case 'dam':
        for(let j=-1;j<=1;j++){
          a.box(x+j*3,2.21,-14,.68,5.4,3.1,steel);
          for(let i=0;i<6;i++)a.box(x+j*3,1+i*.49,-14,3,.43,.15,dark);
        }
        break;
      case 'harbor':break;
    }
  }
}
