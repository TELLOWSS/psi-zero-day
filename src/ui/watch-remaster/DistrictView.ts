import * as T from 'three';
import {districts,type Outer} from '../../engine/watch-route';
import type {WestGate} from '../../engine/watch-remaster';
import {Parts} from './parts';

const dark=0x142339,steel=0x627494,white=0xdcebf1;
export function buildDistrict(id:Outer,s:number,body:Parts,lamps:Parts){
  const color=districts[id].color;
  for(let i=-2;i<=2;i++){
    const x=14.3*s,z=i*5.45;
    if(id==='rail'){
      body.box(x,1.75,z,2.3,3.5,5.32,white);
      body.box(x-1.15*s,2.27,z,.09,1.02,5.12,dark);
      for(let k=-2;k<=2;k++)lamps.box(x-1.22*s,2.29,z+k,.02,.62,.71,color);
      body.box(x,3.55,z,1.8,.34,4.8,steel);
      body.box(x-1.17*s,.85,z,.08,.34,5.38,0x4e34d9);
    }else if(id==='solar'){
      body.tube(x,.92,z,.11,.19,2.1,steel);
      for(let j=0;j<3;j++)for(let k=0;k<4;k++){
        body.box(x+(j-1)*.91,2.2+(j-1)*s*.4,z+(k-1.5)*1.24,.95,.13,1.19,0x174485,0,s*.41);
        lamps.box(x+(j-1)*.91,2.28+(j-1)*s*.4,z+(k-1.5)*1.24,.8,.025,.025,color,0,s*.41);
      }
    }else if(id==='wind'){
      body.box(x,0,z,2.7,.6,5.4,steel);
      if(i%2===0){
        body.tube(x,.85,z,.64,.78,1.55,white);
        body.tube(x,4.65,z,.24,.57,7.9,white);
        lamps.tube(x,1.72,z,.61,.61,.2,color);
      }
    }else if(id==='cryo'){
      body.tube(x+1.4*s,2.5,z,1.92,1.92,5,white);
      body.oval(x+1.4*s,5,z,1.92,.93,1.92,white);
      for(let k=0;k<3;k++){
        body.tube(x+1.4*s,1+k*1.7,z,2,2,.24,dark);
        lamps.tube(x+1.4*s,1+k*1.7,z,2.03,2.03,.07,color);
      }
      body.tube(x,1,z,.35,.35,5.55,steel,Math.PI/2);
    }else if(id==='forge'){
      body.box(x,2,z,2.5,4,5.3,dark);
      for(let j=-2;j<=2;j++)lamps.box(x-1.29*s,1.4,z+j,.08,1.62,.3,color);
      body.box(x,4,z,2.66,.31,5.38,steel);
      body.tube(x,6,z,.58,.7,4,steel);
    }else{
      body.box(x,1,z,2.75,2,5.4,steel);
      body.box(x,2,z-2,2,5,.62,dark);
      body.tube(x,2.1,z,.89,.89,4.9,dark,Math.PI/2);
      for(let k=-1;k<=1;k++)lamps.tube(x,2.1,z+k,.92,.92,.13,color,Math.PI/2);
    }
  }
}
export function districtView(scene:T.Scene,id:Outer,arm:T.Group){
  const color=districts[id].color;
  const rotors:T.Group[]=[];
  if(id==='wind')for(const s of [-1,1])for(const z of [-10.9,0,10.9]){
    const hub=new T.Group(),b=new Parts();
    hub.position.set(14.3*s,8.4,z+.72);scene.add(hub);rotors.push(hub);
    b.oval(0,0,0,.47,.47,.65,white);
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;
      b.box(-2*Math.sin(a),2*Math.cos(a),0,.22,4,.16,white,.09,a);
      b.box(-3.95*Math.sin(a),3.95*Math.cos(a),0,.21,.42,.16,0xf8531d,0,a);
    }
    b.build(hub);
  }
  districtTool(id,arm);
  // The same oriented bounds drive collision and floor markings.
  const bands=Array.from({length:2},()=>{
    const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{friendly:{value:0},progress:{value:0},tint:{value:new T.Color(color)}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 v;uniform float progress,friendly;uniform vec3 tint;
      void main(){
        vec2 a=abs(v*2.-1.);
        float stripe=step(.72,fract((v.x+v.y)*10.));
        float rim=step(.952,max(a.x,a.y));
        float line=1.-smoothstep(.018,.042,abs(max(a.x,a.y)-(1.-progress)));
        vec3 shade=mix(tint,vec3(1.,.05,.02),smoothstep(.3,.78,progress));
        gl_FragColor=vec4(mix(shade,vec3(.02,1.,.67),friendly),.14+.12*stripe+.51*rim+.47*line);
        #include <colorspace_fragment>
      }`
    }));
    plane.rotation.x=-Math.PI/2;scene.add(plane);return plane;
  });
  return (g:WestGate,t:number)=>{
    for(const obj of rotors)obj.rotation.z=t*.48;
    const front=g.machinery?.front;
    bands.forEach((plane,i)=>{
      const l=front?.lanes[i];plane.visible=!!l;
      if(!front||!l)return;
      plane.position.set(l.x,.055,l.z);plane.rotation.z=-l.angle;
      plane.scale.set(l.halfX,l.halfZ,1);
      plane.material.uniforms.friendly!.value=g.switched?1:0;
      plane.material.uniforms.progress!.value=1-(front.until-g.time)/front.duration;
    });
  };
}

export function districtTool(id:Outer,arm:T.Group){
  const color=districts[id].color;
  const kit=new Parts(),trim=new Parts();
  for(const s of [-1,1]){
    if(id==='rail')kit.box(s*.57,.28,.64,.24,.44,1.81,white);
    if(id==='solar')kit.box(s*1.22,.23,0,1.61,.15,1.1,0x1d5097,0,.38*s);
    if(id==='wind')kit.box(s*1.3,.7,0,2,.1,.33,white);
    if(id==='cryo')kit.tube(s*.8,.44,0,.28,.36,1.35,white);
    if(id==='forge')kit.tube(s*1.12,0,.65,.44,.44,1.04,dark,Math.PI/2);
    if(id==='dam')kit.box(s*.96,.18,.58,.55,.92,.24,steel,0,.4*s);
    trim.box(s*.66,.66,.45,.37,.093,.22,color);
  }
  kit.build(arm);trim.build(arm,true);
}
