import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {Parts,ice,amber} from './models';

export function quay(scene:T.Scene,harbor:T.Texture,slabs:T.Texture,compact:boolean){
  const deck=new Reflector(new T.PlaneGeometry(35,28),{
    textureWidth:compact?320:640,textureHeight:compact?256:384,multisample:0,
    shader:{
      uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},rough:{value:null},clock:{value:0},player:{value:new T.Vector2()},flash:{value:0}},
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 proj;
        varying vec3 world;
        void main(){
          proj=textureMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec4 proj;
        varying vec3 world;
        uniform sampler2D tDiffuse,rough;
        uniform float clock,flash;
        uniform vec2 player;
        float line(float d,float w){return 1.-smoothstep(w,w+.024,abs(d));}
        void main(){
          vec2 p=world.xz;
          vec3 tex=texture2D(rough,p/13.).rgb;
          float h=tex.r;
          float wet=smoothstep(.40,.56,texture2D(rough,p/31.+.25).g+.13-h*.27);
          vec2 uv=proj.xy/proj.w;
          vec2 cell=floor(p*1.35);
          float seed=fract(sin(dot(cell,vec2(35.63,18.79)))*432.1);
          float age=fract(clock*1.2+seed*21.);
          float dist=length(fract(p*1.35)-.32-seed*.36);
          float ripple=(1.-age)*line(dist-age*.28,.005)*wet;
          float wave=sin(p.y*62.+clock*4.+sin(27.*p.x))*0.0011+ripple*.009;
          uv+=vec2(dFdx(h)*.06+wave,(h-.5)*.092+wave*2.)*(1.15-.55*wet);
          vec3 ref=texture2D(tDiffuse,uv).rgb;
          vec3 base=tex*tex*vec3(.22,.39,.52);
          float x=abs(p.x),z=abs(p.y);
          float lane=max(line(x-2.4,.067),line(x-2.71,.027));
          lane=max(lane,line(x,.061)*step(.52,fract(p.y*.43)));
          lane=max(lane,max(line(x-12.4,.12),line(z-10.4,.12)));
          float hatch=max(step(11.7,x),step(9.7,z))*step(.44,fract((x+z)*1.33));
          float bay=step(3.1,x)*max(line(z-8.,.035),line(z-3.4,.035));
          // Worn guidance chevrons and slotted storm drains.
          float arrow=step(x,.87)*line(mod(p.y+1.-x*.55,4.)-2.,.106);
          bay=max(bay,arrow);
          float drain=line(x-9.5,.18);
          base=mix(base,vec3(.004,.017,.028)*(1.+4.*step(.65,fract(p.y*9.))),drain);
          base=mix(base,vec3(.56,.29,.042),max(hatch,lane)*smoothstep(.30,.56,h));
          base=mix(base,vec3(.55,.70,.70),bay*h);
          vec3 view=normalize(cameraPosition-world);
          float facing=pow(1.-abs(view.y),2.);
          vec3 col=mix(base,ref,clamp(.067+wet*.245+facing*.57,.0,.84));
          col+=ripple*vec3(.09,.21,.26);
          col*=1.-.55*smoothstep(9.,13.,x);
          col+=vec3(.68,.19,.025)*exp(-abs(p.x-11.9)*.96)*(.48+.36*cos(p.y*1.26));
          float r=length(p-player);
          col+=vec3(.04,.38,.48)*(.38+flash)*exp(-r*.95);
          col+=vec3(.045,.27,.44)*pow(1.-abs(view.y),3.);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    }
  });
  deck.rotation.x=-Math.PI/2;
  slabs.wrapS=slabs.wrapT=T.RepeatWrapping;slabs.anisotropy=4;
  const uniforms=(deck.material as T.ShaderMaterial).uniforms;
  uniforms.rough!.value=slabs;
  scene.add(deck);
  harbor.colorSpace=T.SRGBColorSpace;
  const skyline=new T.Mesh(new T.PlaneGeometry(148,83),new T.MeshBasicMaterial({map:harbor,fog:false}));
  skyline.position.set(0,23,-50);scene.add(skyline);
  const structure=new Parts(),lit=new Parts();
  const steel=0x395064,dark=0x172436,rail=0xe48d23,paint=0xa93910;
  const lamps:{x:number;y:number;z:number;color:number}[]=[];
  const lamp=(x:number,y:number,z:number,color:number)=>{
    lamps.push({x,y,z,color});lit.box(x,y,z,.49,.125,.19,color);
  };
  for(const s of [-1,1]){
    // Two gantries, lattice bracing, vertical service pipes and suspended cables.
    for(const z of [-11.8,1,11.8]){
      const x=s*13.3;
      for(const a of [-1,1]){
        structure.box(x+.56*a,4.4,z,.26,8.8,.66,paint);
        structure.box(x+.56*a,4.4,z+.34,.37,8.8,.088,rail);
        structure.tube(x+.33*a,4.4,z-.48,.078,.078,8.8,steel);
      }
      for(let i=0;i<7;i++){
        const sign=i%2?-1:1;
        structure.line([x-.56*sign,i*1.22,z],[x+.56*sign,(i+1)*1.22,z],.122,steel);
      }
      structure.box(x,.64,z,1.65,1.28,1.62,steel);
      for(let j=0;j<5;j++)structure.box(x-.6+j*.30,.665,z+.82,.15,.7,.03,rail,0,-.32);
      structure.box(x-.47*s,4.8,z,1.26,.38,.45,dark);
      lamp(x-.91*s,4.72,z+.22,s>0?amber:ice);
      structure.box(x,8.5,z,1.7,.8,1.11,paint);
    }
    for(let j=0;j<3;j++){
      structure.box(s*13.3,8.2+j*.42,0,.3,.24,25,paint);
      const z=-8.4+j*8.35;
      for(let level=0;level<2;level++){
        const x=s*15.7,y=1.36+level*2.78;
        const color=[0xbd4722,0x24677a,0x296298,0xcf8722][(level+j+(s>0?1:0))%4]!;
        structure.box(x,y,z,2.66,2.68,8.07,color);
        for(let i=0;i<21;i++)structure.box(x-s*1.35,y,z-3.77+i*.37,.125,2.44,.133,color);
        for(const sign of [-1,1]){
          structure.box(x,y+sign*1.315,z,2.9,.125,8.2,steel);
          structure.box(x+sign*.75,y,z+4.06,.078,2.55,.087,steel);
        }
      }
    }
    for(let i=0;i<19;i++){
      const x=s*(1.8+i*.62);
      structure.box(x,.26,-11.7,.6,.51,.66,i%2?dark:rail);
      if(i%3===1)structure.box(x,.79,-11.7,.084,1.15,.084,rail);
    }
    for(const y of [.83,1.32])structure.box(s*7.4,y,-11.7,11.6,.066,.067,rail);
    structure.box(s*1.56,1.51,-11.64,.34,3.02,.34,dark);
    lit.box(s*1.56,1.8,-11.46,.107,2.28,.07,ice);
    lamp(s*1.56,3,-11.6,ice);
    for(let i=-4;i<=4;i++){
      const z=i*2.48;
      structure.box(12.96*s,.19,z,.58,.38,2.38,i%2?dark:rail);
      if(i%2)lamp(12.67*s,.41,z,s<0?ice:amber);
    }
  }
  structure.box(0,9,-11.82,28,.98,.88,paint);
  for(let i=-13;i<=13;i++){
    structure.line([i,8.51,-11.36],[i+.94,9.45,-11.36],.105,rail);
    if(i%4===0)lamp(i,8.36,-11.5,0xffefcb);
  }
  for(const y of [0,.51,1.33]){
    const path=(j:number)=>[j,7.97-Math.sin((j+13)*Math.PI/26)*(2+y),-11.4-y];
    for(let j=-13;j<13;j++)structure.line(path(j),path(j+1),.036,dark);
  }
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
    const z=i*3.2;
    structure.tube(12.7*s,.58,z,.123,.15,1.16,dark);
    structure.tube(12.7*s,.91,z,.134,.143,.23,rail);
    lit.tube(12.7*s,1.16,z,.126,.13,.055,s>0?amber:ice);
    if(i<3)structure.line([12.7*s,.77,z],[12.7*s,.77,z+3.2],.042,steel);
  }
  structure.build(scene);lit.build(scene,true);
  return {deck,lamps,update(t:number,x:number,z:number,pulse:number){
    uniforms.clock!.value=t;uniforms.player!.value.set(x,z);uniforms.flash!.value=pulse;
  }};
}
