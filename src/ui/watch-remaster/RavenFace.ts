import * as T from 'three';
import type {expression} from './RavenPerformance';

const gauss=(x:number,w:number)=>Math.exp(-((x/w)**2));
const smooth=T.MathUtils.smoothstep;

// More rings across the face than the occiput. Blend shapes are offsets in
// head space so the brow, lid margins, jaw and cheeks follow the bone together.
export function sculpt(head:T.Object3D,texture:T.Texture){
  const n=136,m=108,xyz:number[]=[],uv:number[]=[],index:number[]=[],field:number[]=[];
  const lids:number[]=[],brows:number[]=[],mouth:number[]=[],jaw:number[]=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n-.5,h=2*j/m-1,t=2*Math.PI*u-.588*Math.sin(2*Math.PI*u);
    const c=Math.cos(t),front=Math.max(0,c)**2,r=Math.sqrt(Math.max(0,1-h*h));
    const x=.105*r*Math.sin(t)*(.732+.268*smooth(h,-.98,-.24)),a=Math.abs(x);
    const px=474+x*1060+h*4,py=203-134*h+41*x;
    const dx=px-(x<0?433:520),dy=py-(x<0?197:202)+(x<0?-1:1)*dx*.14;
    const orbit=gauss(dx,27),lip=gauss(x,.027),nose=gauss(x,.014);
    const cheek=gauss(a-.049,.028)*gauss(h+.225,.22);
    const bridge=.012*nose*gauss(h+.165,.31)+.015*gauss(x,.012)*gauss(h+.373,.096);
    const alae=.007*gauss(a-.012,.007)*gauss(h+.391,.061);
    const orbital=orbit*(.006*gauss(dy+21,12)-.008*gauss(dy,16)+.004*gauss(dx,15)*gauss(dy,8));
    const lips=lip*(.009*gauss(py-284,6)+.010*gauss(py-297,7)+.003*gauss(py-291,14));
    const z=.106*r*c+front*(bridge+alae+orbital+lips+.009*cheek+.007*Math.cos(h*4)
      +.033*gauss(h+.84,.26)*smooth(h,-1,-.94));
    const k=xyz.length/3;
    xyz.push(x,.133*h,z);uv.push(px/1024,1-py/1536);
    const lid=front*(1-smooth(Math.abs(dx),17,32))*(1-smooth(Math.abs(dy),10,23));
    lids.push(0,(dy+4)*.00086*lid,.0018*lid);
    const brow=front*gauss(dy+20,13)*gauss(a-.033,.026);
    brows.push(-Math.sign(x)*.003*brow,-.007*brow,.001*brow);
    const corner=front*gauss(py-291,14)*gauss(a-.026,.016);
    mouth.push(.004*Math.sign(x)*corner,.006*corner+.002*cheek*front,.002*corner);
    const lower=front*smooth(py,287,295)*(1-smooth(a,.023,.071));
    jaw.push(0,-.008*lower,-.002*lower);
    if(i&&j&&i%2===0&&j%2===0){
      const prev=k-2*(n+1);
      field.push(prev-2,prev,k,prev-2,k,k-2);
    }
    if(i&&j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  geo.setIndex(index.concat(field));geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[lids,brows,mouth,jaw].map(a=>new T.Float32BufferAttribute(a,3));
  const mat=new T.MeshStandardMaterial({map:texture,roughness:.68});
  mat.userData.finished=true;
  const light={value:0},part={value:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.iris=light;shader.uniforms.lipGap=part;
    shader.fragmentShader='uniform float iris,lipGap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1024.,1536.);
      vec2 d=p-(p.x<475.?vec2(433.,197.):vec2(520.,202.));
      float eye=length(d*vec2(1.,1.33));
      float glint=1.-smoothstep(.32,1.45,length(d+vec2(2.3,2.1)));
      float margin=smoothstep(5.7,8.4,eye)*(1.-smoothstep(8.5,10.5,eye));
      float lid=exp(-pow(abs(d.y+.12*abs(d.x)+5.)*.43,2.))*(1.-smoothstep(14.,25.,abs(d.x)));
      diffuseColor.rgb*=1.-.38*margin-.4*lid;
      totalEmissiveRadiance+=vec3(.77,.85,1.)*glint+vec3(.088,.027,.009)*exp(-.074*eye);
      float line=abs(p.y-290.5+.0016*pow(abs(p.x-471.),2.));
      float gap=(1.-smoothstep(.3,1.5,line))*(1.-smoothstep(10.,28.,abs(p.x-471.)));
      diffuseColor.rgb*=1.-.91*lipGap*gap;
      totalEmissiveRadiance+=diffuseColor.rgb*.63+iris*vec3(.22,.87,1.)*
        (1.7*(1.-smoothstep(4.,10.,eye))+.34*exp(-eye*.071));
    `);
  };
  const face=new T.Mesh(geo,mat);head.add(face);
  return (e:ReturnType<typeof expression>,close=true)=>{
    geo.setDrawRange(close?0:index.length,close?index.length:field.length);
    const w=face.morphTargetInfluences!;
    w[0]=e.eyes;w[1]=e.focus;w[2]=e.smile;w[3]=part.value=e.jaw;light.value=e.light;
  };
}
