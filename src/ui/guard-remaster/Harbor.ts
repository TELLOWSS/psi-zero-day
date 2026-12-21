import * as T from 'three';
import {Parts} from '../watch-remaster/parts';
import {home,type Breakwater,type Vec} from '../../engine/guard-breakwater';

export const ink=0x101c2d,iron=0x34475b,steel=0x7d93a5,white=0xdde7e6,gold=0xffa21b,aqua=0x4ffffc,hot=0xff3822;
export const paint={rail:gold,arc:0x35e2fa,frost:0x79ffa3,mortar:0xfa7655};
export const skies=[0x14748d,0x2b607b,0x599dad,0x804336,0x386685,0x4a436a];

export function harbor(scene:T.Scene,g:Breakwater){
  const style=g.stage;
  const water=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShaderMaterial({
    uniforms:{chasing:{value:0},t:{value:0},sea:{value:new T.Color(skies[style]!)}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float t;uniform float chasing;uniform vec3 sea;
    float hash(vec2 q){return fract(sin(dot(q,vec2(41.7,87.3)))*17604.41);}
    float noise(vec2 q){vec2 f=fract(q),i=floor(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){
      vec2 uv=p*vec2(1.45,6.);
      float w=noise(uv+vec2(t*.55,t))+noise(uv*2.85-t*.85)*.48+noise(uv*.47+t*.34)*.55;
      float s=noise(p*.4+w*.15);
      float rim=exp(-abs(p.y)*.84)*(.7+.6*sin(p.x*.65))+.2;
      vec3 col=sea*(.07+s*.17+w*w*.19)+vec3(.003,.015,.035);
      col+=vec3(.07,.42,.46)*smoothstep(1.16,1.85,w)*rim;
      float line=abs(p.x-10.7+w*.8);
      col+=vec3(.9,.44,.06)*exp(-line*1.65)*smoothstep(.95,1.7,w);
      col+=vec3(.33,.55,.6)*smoothstep(1.66,1.88,w);
      float haze=chasing*smoothstep(14.,42.,length(p-vec2(cameraPosition.x,-cameraPosition.z)));
      gl_FragColor=vec4(mix(col,sea,haze),1.);
      #include <colorspace_fragment>
    }`
  }));
  water.rotation.x=-Math.PI/2;water.position.y=-.72;scene.add(water);
  const solid=new Parts(),led=new Parts();
  const accent=[gold,0xff6126,white,0xeb4c19,0x43badf,0xfd9132][style]!;
  function base(p:Vec,w:number,d:number){
    const {x,z}=p;
    solid.box(x,-.4,z,w,1.03,d,ink);
    solid.box(x,-.06,z,w+.04,.13,d+.04,steel);
    solid.box(x,.04,z,w,.17,d,iron);
    for(const side of [-1,1])for(const k of [-1,1]){
      solid.tube(x+side*w*.4,-.37,z+k*d*.39,.21,.29,.8,accent);
      led.box(x+side*w*.34,.14,z+k*d*.44,.34,.04,.073,0x8adfff);
    }
  }
  const runners:T.Mesh[]=[];
  const dots=new T.Group();scene.add(dots);
  for(const [lane,path] of g.map.paths.entries()){
    const color=lane?0x62d9ff:0xffae35;
    const arrows=new Parts();
    for(let i=1;i<path.length;i++){
      const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
      function pos(d:number,side:number){return {x:a.x+(d*dx-side*dz)/n,z:a.z+(d*dz+side*dx)/n}}
      const mid=pos(n/2,0);
      solid.box(mid.x,-.25,mid.z,n+.37,.6,1.74,ink,0,0,yaw);
      for(let j=0;j<Math.round(n/.72);j++){
        const span=n/Math.round(n/.72),p=pos(span*(j+.5),0);
        solid.box(p.x,.065,p.z,span-.015,.07,1.52,j%3?0x46566a:0x374a5f,0,0,yaw);
        for(const side of [-1,1]){
          const l=pos(span*(j+.5),side*.59);
          solid.box(l.x,.109,l.z,span*.8,.02,.035,steel,0,0,yaw);
        }
      }
      for(const side of [-1,1]){
        const edge=pos(n/2,side*.812);
        solid.box(edge.x,.05,edge.z,n,.21,.107,steel,0,0,yaw);
        led.box(edge.x,.164,edge.z,n,.027,.049,color,0,0,yaw);
        for(let j=.47;j<n;j+=1.6){
          const l=pos(j,side*.215);
          arrows.box(l.x,.132,l.z,.5,.019,.071,color,0,0,yaw+side*.64);
        }
      }
      solid.tube(a.x,-.46,a.z,.83,.63,1,iron);
    }
    runners.push(arrows.build(dots,true));
    const start=path[0]!;
    base(start,2.4,2.65);
    for(const s of [-1,1]){
      solid.box(start.x,.82,start.z+s,1.48,1.56,.55,ink);
      solid.box(start.x,1.52,start.z+s,.91,.17,.6,0xcc4b22);
      led.box(start.x+.75,1,start.z+s,.06,1,.16,hot);
      led.box(start.x,1.65,start.z+s,.66,.068,.14,hot);
    }
  }
  for(const p of g.pads){
    base(p,2.43,2.45);
    const {x,z}=p;
    solid.tube(x,.14,z,1.125,1.19,.2,ink);
    solid.tube(x,.25,z,1,1.07,.077,steel);
    solid.tube(x,.31,z,.92,.94,.102,0x19293b);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      solid.box(x+1.056*Math.sin(a),.267,z+1.056*Math.cos(a),.19,.045,.11,i%2?ink:gold,0,0,a);
    }
    solid.box(x,-.21,z+(z>0?-1:1)*1.32,1.27,.42,.72,ink);
  }
  base(home,3.52,3.16);
  function tower(x:number,z:number,size:number){
    solid.tube(x,.28,z,size,size*1.14,.33,ink);
    solid.tube(x,.8,z,size*.87,size,.82,white);
    solid.tube(x,1.21,z,size,size,.2,ink);
    led.tube(x,1.34,z,size*.85,size*.85,.12,aqua);
    solid.tube(x,1.56,z,size*.66,size*.93,.34,accent);
  }
  tower(11,0,1.25);
  for(const s of [-1,1]){
    solid.tube(11.55,.98,s*1.16,.11,.18,1.85,iron);
    led.oval(11.55,1.93,s*1.16,.11,.12,.11,aqua);
  }
  const rotor=new T.Group();scene.add(rotor);
  const beacon=new Parts();
  for(let i=0;i<3;i++){
    const a=i*2.094;
    beacon.box(Math.sin(a)*.5,.08,Math.cos(a)*.5,.39,.22,.58,aqua,0,0,a);
  }
  beacon.tube(0,.25,0,.16,.23,.65,0xffffff);beacon.build(rotor,true);
  rotor.position.set(11,1.78,0);

  // Peripheral work platforms frame the two combat lanes.
  const fans:T.Group[]=[];
  function crane(x:number,z:number,s:number){
    for(const a of [-1,1])for(const b of [-1,1]){
      solid.line([x+a*.8,.1,z+b*.68],[x+a*.38,3,z+b*.37],.19,accent);
      solid.line([x+a*.6,1,z+b*.56],[x-a*.43,2.64,z+b*.39],.092,iron);
    }
    solid.tube(x,3,z,.88,.88,.36,ink);
    solid.box(x,3.48,z,1.5,.76,1.32,accent);
    solid.box(x,3.59,z+.67,1.08,.33,.07,ink);
    solid.box(x,3.8,z+s*.7,.48,.52,.6,white);
    solid.line([x,3.9,z],[x,5.82,z],.17,accent);
    solid.line([x,5.81,z],[x+s*5,4.1,z],.05,steel);
    solid.line([x,5.81,z],[x-s*1.6,4.1,z],.05,steel);
    led.oval(x,5.95,z,.1,.13,.1,hot);
    for(const b of [-1,1]){
      solid.box(x+s*1.64,4+b*.21,z,6.64,.12,.31,accent);
      for(let j=0;j<9;j++)solid.line([x+s*(j*.72-1.56),4+b*.21,z],[x+s*(j*.72-1.2),4-b*.21,z],.074,accent);
    }
    solid.line([x+s*4.74,4,z],[x+s*4.74,1.7,z],.036,ink);
    solid.box(x+s*4.74,1.55,z,.35,.39,.26,gold);
  }
  for(let j=0;j<10;j++){
    const x=-18+j*4.1,z=-10.2-(j%3)*.59;
    base({x,z},4.03,3.74);
    if(j===2||j===7){crane(x,z,j===2?1:-1);continue}
    if((style===4||style===2)&&j%3===1){
      solid.tube(x,2.1,z,.13,.26,4.2,white);
      const fan=new T.Group(),blades=new Parts();
      for(let i=0;i<3;i++){
        const a=i*2.094;
        blades.box(Math.cos(a)*1.14,Math.sin(a)*1.14,0,2.3,.16,.084,white,0,a);
      }
      blades.oval(0,0,.12,.23,.23,.2,accent);blades.build(fan);
      fan.position.set(x,4.2,z+.24);scene.add(fan);fans.push(fan);
    }else if((j+style)%2===0){
      for(const s of [-1,1]){
        solid.tube(x+s*.85,1,z,.72,.72,2.15,steel);
        for(const y of [.4,1.72,2.17])solid.tube(x+s*.85,y,z,.76,.76,.12,accent);
        led.oval(x+s*.85,2.35,z,.1,.088,.1,hot);
      }
    }else for(let k=0;k<3;k++){
      solid.box(x,.55+k*.88,z,3,.82,1.68,[0x225a78,0x944e36,accent][k]!);
      for(let i=-6;i<=6;i++)solid.box(x+i*.21,.57+k*.88,z+.85,.075,.72,.045,ink);
    }
  }
  for(const side of [-1,1]){
    const x=side*15.45;
    for(const z of [-6,-1,4,9]){
      base({x,z},3.12,4.95);
      for(let j=0;j<3;j++){
        solid.box(x+j*.41, .55,z,.3,.41,4.9,j?iron:accent);
        for(const s of [-1,1])solid.box(x+j*.41,.57,z+s,.38,.52,.18,steel);
      }
      led.box(x-side, .17,z,.08,.08,3.93,gold);
    }
  }
  for(let j=0;j<6;j++){
    const x=-13+j*5.2,z=10.55;
    base({x,z},4.95,2.9);
    for(let k=-2;k<=2;k++){
      solid.box(x+k, .67,z-.99,.074,1,.074,gold);
      solid.box(x+k,1.17,z-.99,1,.071,.074,gold);
      if(!k)led.box(x,1.28,z-.99,.46,.12,.125,white);
    }
    solid.box(x,.51,z+.61,4.07,.86,.82,iron);
  }
  // Offshore silhouettes and pin lights behind the operating area.
  for(let j=0;j<42;j++){
    const h=1+Math.sin(j*33)*1.4+(j%4),x=(j%21-10)*2.8,z=j<21?-26: -34;
    solid.box(x,h*.5-1,z,2.56,Math.max(1,h+1),2,ink);
    for(let k=0;k<4;k++)if(k%3!==j%3&&h>1.5)
      led.box(x+k*.5-.8,h*.58,z+1.06,.28,.13,.1,k%2?gold:aqua);
    if(j%6===0){
      solid.tube(x,2.4,z,.18,.38,6.3,iron);
      led.oval(x,5.6,z,.12,.11,.12,hot);
    }
  }
  solid.build(scene);led.build(scene,true);
  return (t:number,track:boolean)=>{
    water.material.uniforms.chasing!.value=Number(track);
    water.material.uniforms.t!.value=t;
    rotor.rotation.y=t*1.7;
    fans.forEach(o=>o.rotation.z=t*.62);
    for(const m of runners){
      const material=m.material as T.MeshBasicMaterial;
      material.color.setScalar(.59+.39*Math.sin(t*3.8));
    }
  };
}
