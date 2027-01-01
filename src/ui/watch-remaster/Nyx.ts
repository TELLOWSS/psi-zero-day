import {cutSide} from './RavenImpact';
import * as T from 'three';
import {Parts} from './parts';
import type {WestGate} from '../../engine/watch-remaster';

// A levitating black sun with six folding blade vanes and two counter-rotating seals.
export function nyx(root:T.Group){
  const hull=new T.Group(),rotor=new T.Group(),shell=new Parts(),core=new Parts();
  root.add(hull);hull.add(rotor);
  const iron=0x141323,edge=0x685875,gold=0xd5aa74;
  shell.oval(0,0,0,.8,.89,.66,iron);
  shell.oval(0,0,.49,.63,.63,.266,0x080416);
  for(const r of [.5,.58,.665,.84]){
    shell.rim(0,0,r>.7?0:.66,r,.034,r===.58||r===.84?edge:gold);
  }
  const diadem=new Parts(),light=new Parts(),dial=new T.Group();
  hull.add(dial);
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,x=Math.sin(a),y=Math.cos(a);
    const long=i%4===0;
    diadem.box(x*.619,y*.619,.71,.029,long?.112:.053,.036,long?gold:edge,0,-a);
    if(!long)continue;
    diadem.box(x*.756,y*.756,.436,.203,.123,.24,iron,.29,-a);
    diadem.box(x*.756,y*.756,.569,.17,.079,.026,edge,0,-a);
    light.box(x*.756,y*.756,.59,.082,.018,.01,0xff809a,0,-a);
    shell.line([x*.59,y*.59,-.53],[x*.83,y*.83,0],.079,gold);
  }
  diadem.build(dial);light.build(dial,true);
  const iris=new T.Mesh(new T.CircleGeometry(.503,64),new T.ShaderMaterial({
    uniforms:{beat:{value:0},flare:{value:0},guard:{value:0}},
    vertexShader:`varying vec2 pt;
      void main(){pt=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`varying vec2 pt;uniform float beat,flare,guard;
      void main(){
        float r=length(pt),a=atan(pt.y,pt.x);
        float pupil=length(pt*vec2(3.8,.96));
        float thread=sin(a*59.+r*4.8)*sin(113.*a-r*15.)*.21+.61;
        float halo=.18/(.06+abs(r-.825))+.044/(.025+abs(r-.963));
        float iris=thread*(.83+.26*sin(r*27.-beat*3.))*smoothstep(.59,.72,pupil);
        vec3 tint=mix(vec3(1.,.012,.108),vec3(1.,.43,.06),guard);
        vec3 radiance=tint*(halo*.67+iris*2.)+vec3(.042,.012,.073);
        radiance*=smoothstep(.53,.68,pupil);
        radiance+=tint*.076/(.026+abs(pupil-.61));
        radiance+=vec3(1.,.56,.47)*pow(max(0.,1.-distance(pt,vec2(-.23,.33))),22.)*3.;
        gl_FragColor=vec4(radiance*(1.+flare)+vec3(flare*.16),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }));
  iris.position.z=.769;hull.add(iris);
  for(const s of [-1,1]){
    shell.hose([[s*.33,.54,.5],[s*.63,.83,.42],[s*.69,1.13,.3],[s*.66,1.43,.16]],.048,gold);
    shell.hose([[s*.35,-.56,.53],[s*.57,-.85,.33],[s*.31,-1.24,.45]],.055,edge);
    core.hose([[s*.37,.52,.55],[s*.57,.82,.49],[s*.638,1.07,.36]],.018,0xff305e);
    core.line([s*.43,-.566,.55],[s*.53,-.83,.39],.026,0xff495f);
  }
  core.rim(0,0,.733,.54,.01,0xff4862);
  const plates=shell.build(hull),eye=core.build(hull,true);
  const wing=new Parts(),ember=new Parts();
  wing.oval(0,.855,0,.194,.245,.205,iron);
  wing.rim(0,.861,.143,.109,.022,gold);
  wing.line([0,.83,0],[.033,1.46,.01],.162,edge);
  for(const s of [-1,1])wing.line([s*.119,.88,.06],[s*.142,1.39,.11],.033,gold);
  for(let i=0;i<5;i++)wing.box(.023,1.04+.061*i,.133,.232,.038,.068,iron,0,-.11);
  ember.oval(0,.865,.187,.068,.068,.038,0xff5776);
  // Sharpened layered vanes, with a separate spine and a luminous cutting edge.
  const sickle=new T.Shape();
  sickle.moveTo(-.274,1.27);sickle.quadraticCurveTo(-.28,2.21,1.08,2.46);
  sickle.quadraticCurveTo(.49,2.12,.31,1.45);sickle.lineTo(.347,1.19);
  sickle.lineTo(.057,1.41);sickle.lineTo(-.274,1.27);
  const vane=new T.ExtrudeGeometry(sickle,{depth:.092,bevelEnabled:true,bevelSegments:2,bevelSize:.034,bevelThickness:.04,curveSegments:18});
  const enamel=new T.Mesh(vane,new T.MeshStandardMaterial({color:0x30223d,metalness:.66,roughness:.29}));
  wing.hose([[-.236,1.37,.112],[-.089,1.82,.126],[.358,2.18,.112],[1.05,2.45,.08]],.017,gold);
  wing.hose([[.065,1.38,.146],[.149,1.78,.169],[.44,2.13,.136],[.83,2.33,.12]],.029,edge);
  for(let i=0;i<5;i++)wing.line([-.21+i*.036,1.44+i*.075,.141],[.04+i*.021,1.49+i*.08,.151],.029,edge);
  ember.hose([[.29,1.39,.147],[.379,1.8,.136],[.64,2.19,.124],[1.055,2.45,.083]],.021,0xff476d);
  const template=new T.Group();template.add(enamel);wing.build(template);ember.build(template,true);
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
    const opacity=Math.hypot(d.x-g.player.x,d.z-g.player.z)<.67?.48:1;
    dial.rotation.z=-.31*t;
    iris.material.uniforms.beat!.value=t;
    iris.material.uniforms.flare!.value=charge*.87+(reduced?0:6*d.hit);
    iris.material.uniforms.guard!.value=b.shield?1:0;
    plates.material.opacity=eye.material.opacity=opacity;
    hull.position.set(d.x,1.83+.1*Math.sin(t*3)+.23*charge+(b.airborne&&!reduced?.32:0),d.z);
    hull.rotation.set(-.11+(reduced?0:d.hit*.85),Math.atan2(g.player.x-d.x,g.player.z-d.z),0,'YXZ');
    const elapsed=g.time-b.contact;
    if(!reduced&&b.impact.boss&&elapsed>=0&&elapsed<.24){
      const hit=b.impact,u=elapsed/.24;
      const kick=Math.sin(Math.PI*u)*(1-u)*(hit.blocked?.047:hit.heavy?.32:.145);
      hull.position.x+=Math.sin(hit.heading)*kick;
      hull.position.z+=Math.cos(hit.heading)*kick;
      hull.rotation.z+=cutSide(hit)*kick*.67;
    }
    rotor.rotation.z=t*.58+charge*.46;
    vanes.forEach((v,i)=>{
      v.rotation.x=-.34-.45*charge+.09*Math.sin(t*3+i)-(b.airborne&&!reduced?.48:0);
      v.scale.y=.86+.09*b.phase+(i%2?.12:-.07);
    });
    seal.visible=b.shield;seal.rotation.set(t*.64,-t*.85,.28);
    eye.material.color.setHex(b.shield?0xffba34:d.hit>0?0xffffff:0xffa5fd);
  };
}
