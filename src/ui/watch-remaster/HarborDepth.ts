import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {type Parts,amber} from './parts';

type Lamp=(x:number,y:number,z:number,color:number)=>void;
const frame=0x203448,rail=0xd3933a,steel=0x405665,light=0xffde99;

// All fixed scenery is outside the playable rectangle and joins the quay's two batches.
export function northBerth(b:Parts,lit:Parts,lamp:Lamp){
  for(const side of [-1,1]){
    const x=side*6.7,z=-14;
    // Portal crane legs and the raised service walk.
    for(const end of [-1,1]){
      const foot=x+end*1.52;
      b.box(foot,.44,z,.65,.88,1.46,frame);
      b.line([foot,0,z],[x+end*.84,8.5,z],.29,steel);
      b.line([foot,0,z-.9],[x+end*.84,8.5,z-.9],.23,rail);
      b.box(foot,.81,z+.03,.62,.19,1.57,rail);
      for(let j=0;j<6;j++)b.line([foot-end*.105*j,j*1.35,z-(j%2)*.9],
        [foot-end*.105*(j+1),(j+1)*1.35,z-((j+1)%2)*.9],.085,frame);
    }
    b.box(x,4.42,z,5.1,.24,1.88,frame);
    for(let j=-3;j<=3;j++)b.box(x+.8*j,4.94,z+.92,.044,1,.044,rail);
    for(const h of [4.96,5.44])b.box(x,h,z+.92,5,.045,.045,rail);
    // Small glazed control room with staggered lit windows.
    b.box(x,5.53,z-.35,2.55,2.05,1.13,steel);
    b.box(x,6.57,z-.3,2.88,.15,1.65,frame);
    for(let j=-2;j<=2;j++){
      b.box(x+j*.46,5.92,z+.23,.438,.85,.077,frame);
      lit.box(x+j*.46,5.92,z+.28,.366,.68,.028,j===side?0x385060:0xcd9158);
    }
    b.box(x,4.19,z+.88,1.55,.39,.36,frame);
    for(let j=-2;j<=2;j++)lit.box(x+j*.267,4.14,z+1.075,.216,.231,.035,light,.21);
    lamp(x,4.11,z+1.1,amber);
    // More distant stacks create parallax without any additional textures.
    for(let j=0;j<5;j++){
      const cx=side*(3.8+5.9*j);
      for(let h=0;h<1+(j+(side>0?1:0))%3;h++){
        const y=1.13+2.27*h,cz=-20-j%2*3;
        const paint=[0x315365,0x873f2d,0x2d414b][(h+j)%3]!;
        b.box(cx,y,cz,5.8,2.23,2.35,paint);
        for(let rib=0;rib<14;rib++)b.box(cx-2.68+.411*rib,y,cz+1.19,.092,2.1,.08,paint);
        b.box(cx,y+1.04,cz+1.21,5.76,.07,.07,steel);
        b.box(cx+2.39,y+.6,cz+1.25,.39,.46,.061,0xb5b8a9);
      }
    }
  }
  // Raised guideway and a parked trolley. Keep the gate opening clear.
  b.box(0,6.85,-14,16,.22,1.4,frame);
  b.box(0,7.72,-14,16,.16,1.4,steel);
  for(let j=-8;j<8;j++)b.line([j,6.91+Math.abs(j%2)*.76,-13.38],[j+1,7.67-Math.abs(j%2)*.76,-13.38],.093,rail);
  b.box(-2.9,6.49,-14,1.78,.59,1.44,rail);
  for(const s of [-1,1])b.line([-2.9+s*.44,6.41,-14],[-2.9+s*.18,3.52,-14],.038,steel);
  b.box(-2.9,3.38,-14,.78,.32,.57,rail);
  for(const j of [-1,0,1])b.box(-2.9+j*.25,3.38,-13.7,.098,.315,.03,frame,0,.42);
  b.hose([[-2.9,3.26,-14],[-2.9,3.09,-14],[-3.05,2.91,-14],[-2.91,2.77,-14],[-2.76,2.88,-14]],.054,steel);
}

// Tapered shafts with a soft silhouette, perspective and depth occlusion.
// Both lights share one mesh. No screen-space blur or additional scene pass.
export function berthMist(scene:T.Scene){
  const cones=[-1,1].map(side=>{
    const geo=new T.CylinderGeometry(.48,2.58,6.35,24,1,true);
    geo.translate(0,-3.175,0);
    geo.rotateX(-.83);
    geo.rotateY(-side*.34);
    geo.translate(side*6.7,4.14,-12.9);
    return geo;
  });
  const geometry=mergeGeometries(cones);
  cones.forEach(g=>g.dispose());
  const clock={value:0};
  const material=new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock},
    vertexShader:`
      varying vec3 eye,n;
      varying vec3 world;
      varying float depth;
      void main(){
        world=position;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz;n=normalMatrix*normal;depth=1.-uv.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 eye,n,world;
      varying float depth;
      uniform float clock;
      void main(){
        float edge=smoothstep(.02,.89,-dot(normalize(n),normalize(eye)));
        float wind=world.x*2.1+world.y*4.3+clock*.73;
        float haze=.83+.11*sin(wind)+.06*sin(2.8*wind+world.z*4.-clock);
        float falloff=pow(1.-clamp(depth,0.,1.),1.65);
        gl_FragColor=vec4(vec3(1.,.54,.16),edge*haze*falloff*.34);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  scene.add(mesh);
  return (t:number,visible:boolean)=>{clock.value=t;mesh.visible=visible};
}
