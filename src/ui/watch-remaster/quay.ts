import {BootContact} from './BootContact';
import {northBerth} from './HarborDepth';
import {buildDistrict} from './DistrictView';
import type {Outer} from '../../engine/watch-route';
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {Parts,ice,amber} from './models';
import type {Site} from '../../engine/watch-campaign';

export function quay(scene:T.Scene,harbor:T.Texture,slabs:T.Texture,compact:boolean,site:Site,outer?:Outer){
  const contacts=[new BootContact(),new BootContact()];
  const deck=new Reflector(new T.PlaneGeometry(86,78),{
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
        uniform float clock,flash,sector,westGate,water,soften;
        uniform vec3 tint;
        uniform vec4 leftBoot,rightBoot,leftRing,rightRing;
        float sole(vec2 p,vec4 boot){
          vec2 v=(p-boot.xy)/max(boot.w,.1);
          return boot.z*(1.-smoothstep(.001,.051,dot(v,v)));
        }
        float splash(vec2 p,vec4 ring){
          if(ring.w==0.||ring.z>.44)return 0.;
          float d=length(p-ring.xy)-.078-.87*ring.z;
          return ring.w*(1.-smoothstep(.0,.44,ring.z))*(1.-smoothstep(.006,.031,abs(d)));
        }
        uniform vec2 player;
        float line(float d,float w){return 1.-smoothstep(w,w+.024,abs(d));}
        void main(){
          vec2 p=world.xz;
          vec3 tex=texture2D(rough,p/13.).rgb;
          float h=tex.r;
          float wet=smoothstep(.40,.56,texture2D(rough,p/31.+.25).g+.13-h*.27);
          wet*=water;
          vec2 uv=proj.xy/proj.w;
          vec2 cell=floor(p*1.35);
          float seed=fract(sin(dot(cell,vec2(35.63,18.79)))*432.1);
          float age=fract(clock*1.2+seed*21.);
          float dist=length(fract(p*1.35)-.32-seed*.36);
          float ripple=step(.45,water)*(1.-age)*line(dist-age*.28,.005)*wet;
          float wave=sin(p.y*62.+clock*4.+sin(27.*p.x))*0.0011+ripple*.009;
          uv+=vec2(dFdx(h)*.06+wave,(h-.5)*.092+wave*2.)*(1.15-.55*wet);
          vec3 ref=texture2D(tDiffuse,uv).rgb;
          // Directional roughness softens distant silhouettes on brushed slabs.
          if(soften>.5){
            vec2 blur=vec2(.0009,.002+.004*(1.-wet));
            ref=.54*ref+.23*(texture2D(tDiffuse,uv-blur).rgb+texture2D(tDiffuse,uv+blur).rgb);
          }
          vec3 base=tex*tex*vec3(.19,.315,.39);
          float grain=texture2D(rough,p/3.7+.12).g;
          float wear=smoothstep(.21,.52,grain*.55+h*.45);
          // Slab joints, scuffed edges and the rubber left by twin tires.
          vec2 joint=abs(fract((p+vec2(.65,.84))/vec2(4.2,5.2))-.5)*vec2(4.2,5.2);
          float seam=min(joint.x,joint.y);
          float tracks=abs(abs(p.x+.22*sin(p.y*.38))-1.47);
          base*=.87+.27*grain;
          base*=1.-.38*(1.-smoothstep(.075,.23,tracks))*(.35+.65*wear);
          base*=1.-.69*line(seam,.015);
          base+=vec3(.037,.048,.055)*line(seam-.048,.008)*wear;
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
          base=mix(base,vec3(.46,.25,.066),max(hatch,lane)*smoothstep(.27,.52,h)*wear);
          base=mix(base,vec3(.51,.60,.59),bay*h*wear);
          vec3 view=normalize(cameraPosition-world);
          float facing=pow(1.-abs(view.y),2.);
          vec3 col=mix(base,ref,clamp(.043+wet*.36+facing*(.23+.43*water),.0,.84));
          col+=ripple*vec3(.09,.21,.26);
          col*=1.-.55*smoothstep(9.,13.,x);
          col+=vec3(.68,.19,.025)*exp(-abs(p.x-11.9)*.96)*(.48+.36*cos(p.y*1.26));
          float r=length(p-player);
          col+=vec3(.04,.38,.48)*(.32+flash)*exp(-r*.95);
          // Light scales with moisture and grazes the uneven concrete.
          vec2 falloff=(p-vec2(2.,-4.))*vec2(.101,.084);
          col*=.79+.45*exp(-dot(falloff,falloff));
          col+=vec3(.29,.195,.095)*pow(max(0.,dot(reflect(-view,vec3(0.,1.,0.)),normalize(vec3(.45,.81,-.6)))),9.)*wet*(.28+grain);
          col+=vec3(.045,.27,.44)*pow(1.-abs(view.y),3.);
          col*=tint;
          // Alternating pools of sodium and cold work light along the two gantries.
          // Fade the specular streaks at steep tactical angles.
          if(westGate>0.){
            float row=abs(mod(p.y+5.35,10.7)-5.35);
            float pool=exp(-.105*(x-10.)*(x-10.)-.25*row*row);
            float streak=exp(-.53*abs(x-7.+(h-.48)*3.))*pow(facing,.45);
            vec3 workLight=mix(vec3(.03,.52,.93),vec3(1.,.39,.06),step(0.,p.x));
            col*=vec3(.71,.77,.83);
            // Wide falloff from the elevated north lights across the wet loading lanes.
            vec2 delta=vec2(x-5.45,p.y+8.35);
            col+=vec3(.34,.167,.042)*exp(-dot(delta*vec2(.32,.135),delta))*(.33+wet);
            col+=workLight*(.18*pool+.43*streak)*(.28+.72*wet);
          }else if(sector==1.) {
            float tracks=line(x-1.2,.055)+line(x-1.5,.04);
            col*=.53+.2*step(.7,fract(z*1.45));
            col+=tracks*vec3(.29,.31,.35);
          }else if(sector==2.) {
            col*=.86+.28*step(.9,fract(p.x*.18));
          }else if(sector==3.){
            col+=vec3(.07,.31,.17)*line(x-3.3,.048)*step(.38,fract(z*.93));
          }else if(sector==4.){
            col=mix(col,base*vec3(2.1,.83,.64),.45);
          }else if(sector==5.){
            col+=vec3(.07,.12,.15)*step(.78,fract((p.x+p.y)*5.))*step(.85,fract((p.x-p.y)*5.));
          }
          // Continue the environment below the edges revealed by oblique and overhead views.
          float edge=max(x-13.,z-10.9);
          float grille=step(.86,fract(p.x*1.45))+step(.95,fract(p.y*1.4));
          vec3 apron=vec3(.009,.024,.044)+.055*tex+.012*grille;
          if(sector==0.||sector==5.)
            apron=vec3(.008,.036,.058)+.093*ref+.04*pow(max(0.,cos(p.x*2.+p.y*10.+clock*2.+h*11.)),5.);
          col=mix(col,apron,smoothstep(.4,2.,edge));
          col*=1.-.6*smoothstep(3.,15.,edge);
          if(r<1.4){
            col*=1.-.81*max(sole(p,leftBoot),sole(p,rightBoot));
            float wake=splash(p,leftRing)+splash(p,rightRing);
            col+=vec3(.16,.36,.49)*wake*wet;
          }
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    }
  });
  deck.rotation.x=-Math.PI/2;
  slabs.wrapS=slabs.wrapT=T.RepeatWrapping;slabs.anisotropy=4;
  const uniforms=(deck.material as T.ShaderMaterial).uniforms;
  uniforms.rough!.value=slabs;
  uniforms.water={value:0};uniforms.soften={value:0};
  const palettes={
    harbor:[0,1,1,1],tunnel:[1,1.5,.82,.48],tower:[2,1.72,.75,1.3],
    plant:[3,.4,1.13,.64],demolition:[4,2.1,.68,.31],offshore:[5,.57,1.04,1.36]
  } as const;
  const [sector,r,g,b]=palettes[site];
  const zero=new T.Vector4(0,0,0,0);
  uniforms.leftBoot={value:contacts?.[0]?.print??zero};
  uniforms.rightBoot={value:contacts?.[1]?.print??zero};
  uniforms.leftRing={value:contacts?.[0]?.ripple??zero};
  uniforms.rightRing={value:contacts?.[1]?.ripple??zero};
  uniforms.westGate={value:site==='harbor'&&!outer?1:0};
  uniforms.sector={value:sector};uniforms.tint={value:new T.Vector3(r,g,b)};
  if(outer){
    const hues={rail:[1.14,.82,1.9],solar:[1.8,1.26,.74],wind:[1.6,1.5,1.62],cryo:[.85,1.8,1.9],forge:[2.2,.62,.36],dam:[.44,1.01,1.81]};
    uniforms.tint!.value.fromArray(hues[outer]);
  }
  scene.add(deck);
  harbor.colorSpace=T.SRGBColorSpace;
  // Centre the panorama between the briefing and tactical camera headings.
  // The open arc extends past both edges of a wide phone in diagonal view.
  const horizon=new T.CylinderGeometry(51,51,102,64,1,true,-2.44,4.16);
  horizon.scale(1,1,-1);
  const skyline=new T.Mesh(horizon,new T.MeshBasicMaterial({map:harbor,fog:false}));
  skyline.position.y=outer?15:site==='harbor'?26:site==='tower'?9:1;
  scene.add(skyline);
  const structure=new Parts(),lit=new Parts();
  const steel=0x364553,dark=0x172436,rail=0xb78543,paint=0x893e23;
  const lamps:{x:number;y:number;z:number;color:number}[]=[];
  const lamp=(x:number,y:number,z:number,color:number)=>{
    lamps.push({x,y,z,color});lit.box(x,y,z,.49,.125,.19,color);
  };
  for(const s of [-1,1]){
    // The north extraction frame is shared. The surrounding work structures change with the site.
    if(outer)buildDistrict(outer,s,structure,lit);
    else if(site==='harbor'){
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
      for(const sign of [-1,1]){
        structure.box(x,8.5+sign*.37,z,1.78,.083,1.24,steel);
        structure.box(x+sign*.73,8.49,z,.081,.76,1.18,dark);
        for(let k=-2;k<=2;k++)structure.box(x+k*.27,8.5,z+sign*.575,.073,.59,.038,steel);
        structure.line([x+sign*.56,6.6,z],[x+sign*.56,8.21,z-1.79],.16,steel);
      }
    }
    for(let j=0;j<3;j++){
      structure.box(s*13.3,8.2+j*.42,0,.3,.24,25,paint);
      const z=-8.4+j*8.35;
      for(let level=0;level<2;level++){
        const x=s*15.7,y=1.36+level*2.78;
        const color=[0xbd4722,0x24677a,0x296298,0xcf8722][(level+j+(s>0?1:0))%4]!;
        structure.box(x,y,z,2.66,2.68,8.07,color);
        for(let k=-3;k<=3;k++)structure.box(x+k*.34,y+1.34,z,.154,.068,7.99,color);
        for(const end of [-1,1]){
          structure.box(x,y,z+end*4.042,2.59,2.56,.09,dark);
          for(const sign of [-1,1]){
            structure.box(x+sign*.638,y,z+end*4.1,1.218,2.46,.063,color);
            for(let j=0;j<4;j++)structure.box(x+sign*.638,y-.84+.54*j,z+end*4.15,1.11,.09,.07,steel);
            structure.box(x+sign*.31,y,z+end*4.2,.055,2.45,.05,0x819097);
          }
        }
        for(let i=0;i<21;i++)structure.box(x-s*1.35,y,z-3.77+i*.37,.125,2.44,.133,color);
        for(const sign of [-1,1]){
          structure.box(x,y+sign*1.315,z,2.9,.125,8.2,steel);
          structure.box(x+sign*.75,y,z+4.06,.078,2.55,.087,steel);
        }
      }
    }
    }else for(let j=-2;j<=2;j++){
      const z=j*5.5,x=s*13.65;
      if(site==='tunnel'){
        structure.box(x,4,z,1,10,5.5,steel);
        for(let i=0;i<4;i++)structure.tube(x-s*.65,.8+i*.39,z,.14,.14,5.5,dark,Math.PI/2);
        structure.box(x-s*.5,4,z,.57,10,.38,dark);
        lit.box(x-s*.87,2.6,z,.09,.18,3.5,amber);lamp(x-s*.94,2.6,z,amber);
      }else if(site==='plant'){
        structure.tube(x+s*1.6,6,z,2,2,12,steel);
        for(let i=0;i<5;i++)structure.tube(x+s*1.6,1+i*2.3,z,2.1,2.1,.26,i%2?rail:dark);
        structure.tube(x,2,z,.28,.28,5.5,rail,Math.PI/2);
        lamp(x-s*.6,1.48,z,0x22ffaf);
      }else if(site==='demolition'){
        for(let i=0;i<9;i++)structure.box(x+s*.91*(i%3),.28+.38*Math.floor(i/3),z+i%2,.82,.62,1.33,0x725446,i*.12,i*.16);
        structure.box(x,2.2,z-2,.62,4.4,.64,steel);
        for(let k=0;k<3;k++)structure.tube(x+k*.18-.16,5,z-2,.036,.036,2.33,dark);
        lamp(x,3.93,z-1.62,amber);
      }else if(site==='tower'){
        structure.box(x,6,z,.45,14,.63,dark);
        structure.line([x,0,z],[x,5,z+5.5],.18,steel);
        for(let k=0;k<3;k++)structure.box(x,.5+k*.43,z,.08,.07,5.5,rail);
        lamp(x,4,z+.34,0xff6379);
      }else{
        structure.tube(x,1.33,z,.61,.66,2.66,paint);
        structure.tube(x,2.36,z,.66,.66,.36,0xeeeeee);
        structure.tube(x,1.1,z,.068,.068,5.5,rail,Math.PI/2);
        lamp(x,2.75,z,ice);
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
  if(!outer&&(site==='harbor'||site==='tunnel')){
  structure.box(0,9,-11.82,28,.98,.88,paint);
  for(let i=-13;i<=13;i++){
    structure.line([i,8.51,-11.36],[i+.94,9.45,-11.36],.105,rail);
    if(i%4===0)lamp(i,8.36,-11.5,0xffefcb);
  }
  for(const y of [0,.51,1.33]){
    const path=(j:number)=>[j,7.97-Math.sin((j+13)*Math.PI/26)*(2+y),-11.4-y];
    for(let j=-13;j<13;j++)structure.line(path(j),path(j+1),.036,dark);
  }
  }
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
    const z=i*3.2;
    structure.tube(12.7*s,.58,z,.123,.15,1.16,dark);
    structure.tube(12.7*s,.91,z,.134,.143,.23,rail);
    lit.tube(12.7*s,1.16,z,.126,.13,.055,s>0?amber:ice);
    if(i<3)structure.line([12.7*s,.77,z],[12.7*s,.77,z+3.2],.042,steel);
  }
  if(site==='harbor'&&!outer)northBerth(structure,lit,lamp);
  const eyeLine=new T.Vector3();
  for(const batch of [structure.build(scene),lit.build(scene,true)]){
    const painted=batch.material instanceof T.MeshPhongMaterial;
    batch.material.customProgramCacheKey=()=>painted?'yard-steel':'yard-lamps';
    batch.material.onBeforeCompile=shader=>{
      shader.uniforms.eyeLine={value:eyeLine};
      if(painted){
        shader.uniforms.oxide={value:slabs};
        shader.fragmentShader='uniform sampler2D oxide;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 n=abs(normalize(cross(dFdx(worldPos),dFdy(worldPos))));
          vec2 panel=n.y>.62?worldPos.xz:(n.x>.62?worldPos.zy:worldPos.xy);
          float dust=texture2D(oxide,panel*.32).r;
          float rust=texture2D(oxide,panel*vec2(.79,.107)).g;
          float film=clamp(.23+.94*dust+.39*rust,.38,1.12);
          diffuseColor.rgb*=mix(vec3(.67,.51,.46),vec3(.94,.96,1.),smoothstep(.24,.56,rust))*film;
          diffuseColor.rgb*=.51+.49*smoothstep(.0,1.7,worldPos.y);
        `);
      }
      shader.vertexShader='varying vec3 worldPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n worldPos=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='uniform vec3 eyeLine; varying vec3 worldPos;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        vec3 sight=cameraPosition-eyeLine;
        vec3 offset=worldPos-eyeLine;
        float depth=dot(offset,sight)/max(.01,dot(sight,sight));
        if(depth>0. && depth<1. && length(offset-depth*sight)<1.85) discard;`);
    };
  }
  return {deck,lamps,contacts,update(t:number,x:number,z:number,pulse:number,water:number,soften:boolean){
    uniforms.water!.value=water;uniforms.soften!.value=soften?1:0;
    eyeLine.set(x,1.,z);
    uniforms.clock!.value=t;uniforms.player!.value.set(x,z);uniforms.flash!.value=pulse;
  }};
}
