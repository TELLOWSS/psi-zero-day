import * as T from 'three';
import type {expression} from './RavenPerformance';

const gauss=(x:number,w:number)=>Math.exp(-((x/w)**2));
const smooth=T.MathUtils.smoothstep;

// More rings across the face than the occiput. Blend shapes are offsets in
// head space so the brow, lid margins, jaw and cheeks follow the bone together.
export function sculpt(head:T.Object3D,texture:T.Texture){
  // Horizontal sections from the menton to the crown. Depth is asymmetric:
  // the chin projects in front of the neck, the occiput sits behind the ear.
  const sections=[
    [-.135,.002,.082,.079],[-.131,.018,.088,.057],[-.12,.035,.092,.016],
    [-.102,.056,.089,-.038],[-.079,.073,.088,-.077],[-.056,.081,.092,-.105],
    [-.023,.093,.096,-.123],[.005,.095,.096,-.132],[.037,.099,.102,-.132],
    [.074,.094,.096,-.118],[.111,.079,.071,-.092],[.138,.051,.034,-.059],[.149,.001,-.012,-.013]
  ];
  const contour=(z:number)=>new T.CatmullRomCurve3(sections.map(s=>new T.Vector3(s[0],s[1],s[z])));
  const frontCurve=contour(2),rearCurve=contour(3);
  const n=144,m=112,xyz:number[]=[],uv:number[]=[],index:number[]=[],field:number[]=[];
  const lids:number[]=[],brows:number[]=[],mouth:number[]=[],jaw:number[]=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n-.5,t=2*Math.PI*u-.622*Math.sin(2*Math.PI*u);
    const row=frontCurve.getPoint(j/m),rear=rearCurve.getPoint(j/m).z;
    const c=Math.cos(t),front=smooth(c,.05,.73),y=row.x;
    const x=row.y*Math.sin(t),a=Math.abs(x);
    const py=202-1010*y+44*x;
    const ex=a-.041,dy=py-199-48*x+Math.sign(x)*ex*151;
    const cheek=.006*gauss(a-.052,.025)*gauss(y+.026,.022);
    const orbit=gauss(ex,.022),ridge=.007*gauss(dy+18,9)-.008*gauss(dy,12)+.004*gauss(ex,.012)*gauss(dy,7);
    const bridge=gauss(x,.014)*(.012*gauss(y+.024,.04)+.012*gauss(y+.05,.015));
    const alae=.011*gauss(a-.012,.007)*gauss(y+.056,.006)-.003*gauss(a-.009,.004)*gauss(y+.06,.0025);
    const lips=gauss(x,.025)*(.010*gauss(py-284,6)+.011*gauss(py-296,7)-.002*gauss(py-290,2));
    const plane=(row.z+rear)*.5+(row.z-rear)*.5*c;
    const z=plane+front*(bridge+alae+orbit*ridge+cheek+lips+.008*gauss(y+.087,.036));
    // Register brows, pupils, cupid's bow and chin independently in the
    // original 1024x1536 portrait. Keep the far cheek clear of the hair.
    const mid=476-6*smooth(py,244,292)-6*smooth(py,300,336);
    const px=mid+x*(1056-122*smooth(a,.054,.092))-(x>0?9:1)*smooth(a,.046,.079);
    const dx=px-(x<0?433:520);
    const k=xyz.length/3;
    xyz.push(x,y,z);const cut=smooth(py,255,338)*smooth(a,.03,.061);
    uv.push((px-9*cut*Math.sign(x))/1024,1-(py-cut*11)/1536);
    const lid=front*(1-smooth(Math.abs(dx),17,32))*(1-smooth(Math.abs(dy),10,23));
    lids.push(0,(dy+4)*.00086*lid,.0018*lid);
    const brow=front*gauss(dy+20,13)*gauss(a-.033,.026);
    brows.push(-Math.sign(x)*.003*brow,-.007*brow,.001*brow);
    const corner=front*gauss(py-291,14)*gauss(a-.026,.016);
    mouth.push(.004*Math.sign(x)*corner,.002*corner+.12*cheek*front,.002*corner);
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
  const mat=new T.MeshStandardMaterial({map:texture,roughness:.89});
  mat.userData.finished=true;
  const light={value:0},part={value:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.iris=light;shader.uniforms.lipGap=part;
    shader.vertexShader='varying vec3 skull;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskull=position;');
    shader.fragmentShader='varying vec3 skull;uniform float iris,lipGap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1024.,1536.);
      vec2 d=p-(p.x<475.?vec2(433.,197.):vec2(520.,202.));
      float keep=smoothstep(.015,.064,skull.z)*(1.-smoothstep(.078,.095,abs(skull.x)));
      float cheek=smoothstep(229.,274.,p.y)*smoothstep(.024,.053,abs(skull.x));
      float border=smoothstep(296.,323.,p.y)*smoothstep(.008,.028,abs(skull.x));
      keep*=1.-max(cheek,border);
      vec3 skin=vec3(.197,.098,.081)*(1.-.48*smoothstep(.07,.118,skull.y));
      diffuseColor.rgb=mix(skin,diffuseColor.rgb,keep);
      float eye=length(d*vec2(1.,1.33));
      float glint=1.-smoothstep(.32,1.45,length(d+vec2(2.3,2.1)));
      float margin=smoothstep(5.7,8.4,eye)*(1.-smoothstep(8.5,10.5,eye));
      float lid=exp(-pow(abs(d.y+.12*abs(d.x)+5.)*.43,2.))*(1.-smoothstep(14.,25.,abs(d.x)));
      diffuseColor.rgb*=1.-.33*margin-.42*lid;
      totalEmissiveRadiance+=keep*(vec3(.54,.61,.65)*glint+vec3(.069,.015,.009)*exp(-.124*eye));
      float line=abs(p.y-290.5+.0016*pow(abs(p.x-471.),2.));
      float gap=(1.-smoothstep(.3,1.5,line))*(1.-smoothstep(10.,28.,abs(p.x-471.)));
      diffuseColor.rgb*=1.-.91*lipGap*gap;
      totalEmissiveRadiance+=diffuseColor.rgb*.81+iris*keep*vec3(.22,.87,1.)*
        (1.7*(1.-smoothstep(4.,10.,eye))+.34*exp(-eye*.071));
    `).replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight, diffuseColor.rgb*1.145+totalEmissiveRadiance-diffuseColor.rgb*.81,.64*keep);
      #include <opaque_fragment>
    `);
  };
  const face=new T.Mesh(geo,mat);face.name='raven-head';head.add(face);
  return (e:ReturnType<typeof expression>,close=true)=>{
    geo.setDrawRange(close?0:index.length,close?index.length:field.length);
    const w=face.morphTargetInfluences!;
    w[0]=e.eyes;w[1]=e.focus;w[2]=e.smile;w[3]=part.value=e.jaw;light.value=e.light;
  };
}
