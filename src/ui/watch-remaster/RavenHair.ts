import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {drapeMesh} from './RavenMotion';

type Row=[number,number,number,number,number,number,number];
// Swept hair cards. Each row specifies centre, half width and a horizontal
// interval of the silver locks in the unlocked character atlas.
export function silverHair(head:T.Object3D,map:T.Texture){
  const strips:T.BufferGeometry[]=[],coarse:number[]=[];
  let start=0;
  function lock(rows:Row[],twist:number,seed:number,detail=false){
    const curve=(at:number)=>new T.CatmullRomCurve3(rows.map(row=>new T.Vector3(row[at],row[at+1],row[at+2])));
    const path=curve(0),tex=curve(3),ys=curve(4);
    const n=detail?4:12,m=detail?28:44,fibre:number[]=[],pts:number[]=[],uv:number[]=[],idx:number[]=[],rgb:number[]=[];
    for(let j=0;j<=m;j++){
      const t=j/m,p=path.getPoint(t),{x:w,y:left,z:right}=tex.getPoint(t),py=ys.getPoint(t).z;
      const dir=path.getTangent(t),side=new T.Vector3(-dir.y,dir.x,0).normalize();
      side.applyAxisAngle(dir,twist+.35*Math.sin(6*t+seed));
      const normal=dir.clone().cross(side).normalize();
      for(let i=0;i<=n;i++){
        const f=i/n,k=f*2-1,h=(1-k*k)*(.29+.04*Math.sin(k*9+seed));
        const v=p.clone().addScaledVector(side,w*k).addScaledVector(normal,w*h);
        // Use one smooth envelope for all the crown roots. Preserve the
        // asymmetrical part while keeping the card corners below the crown.
        if(v.y>.082){
          const envelope=.165-.45*(v.z+.018)**2-3.1*v.x*v.x;
          v.y-=.88*Math.max(0,v.y-envelope);
        }
        // Sweep the lower locks over the unarmoured side even in still
        // mode. Drape supplies the inertial response on top of the cut.
        const sweep=T.MathUtils.smoothstep(-v.y,.024,.53);
        // Keep the waist-length fall when the crown is fitted to the skull.
        // Roots are fixed, only the free lengths extend below the nape.
        v.y+=.165*Math.min(0,v.y+.095);
        v.z-=.036*sweep;
        v.x+=sweep*(.117+.046*Math.sin(seed*.71+6*t));
        v.y+=.036*sweep*Math.cos(5*t+seed*.36);
        fibre.push(f,t,seed);
        pts.push(v.x,v.y,v.z);uv.push((left+(right-left)*f)/1024,1-py/1536);
        const tone=(.84+.14*Math.cos(seed))*(.81+.19*(1-k*k))*(1-.38*t*t);
        rgb.push(tone,tone,tone*1.09);
        const index=j*(n+1)+i;
        if(i&&j)idx.push(index-n-2,index-n-1,index,index-n-2,index,index-1);
        if(!detail&&i&&j&&i%2===0&&j%2===0){
          const b=start+index,a=b-2*(n+1);
          coarse.push(a-2,a,b,a-2,b,b-2);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('fibre',new T.Float32BufferAttribute(fibre,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();strips.push(g);start+=pts.length/3;
  }
  // Curved scalp fills the roots at grazing angles. Locks on the near
  // temple tuck behind the ear, leaving room for the metal pin.
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const f=i/14,k=Math.sin(4.7*i+s),z=.081-f*.214;
      const side=s*(.106-.03*f*f),a=s>0?.114:.044;
      const sweep=s<0?.047:0;
      lock([
        [-.013,.133-.03*f,z,.013,414,494,24],
        [side*.39,.149+.005*k-.017*f,z+.011,.023,445,524,41],
        [side*.78,.118+.006*k-.015*f,z+.005,.032,496,559,73],
        [side,.06,z-.012-sweep*.39,.032,539,595,126],
        [side*1.08,-.012,z-.051-sweep,.036,562,627,204],
        [side*1.19+.013*k,-.127,z-.141-sweep,.046,592,675,284],
        [side*1.34+a+.023*k,-.246,z-.225,.052,622,716,355],
        [side*1.69+s*a*1.21+.049*k,-.397,z-.232,.057,684,765,420],
        [side*1.72+s*a+.044*k,-.58+.06*k,z-.254,.043,739,831,530],
        [side*1.39+s*a+.046*k,-.799+.172*k,z-.321,.0001,740,793,633]
      ],s*(.13-2.38*f),i*2.51);
    }
    for(let i=0;i<8;i++){
      const f=i/7,k=Math.cos(i*4.6),tuck=s<0?.086:0;
      lock([
        [-.018,.114,.081,.008,420,475,35],
        [s*.031-.014,.136-.004*f,.089,.013,471,525,41],
        [s*(.066+.018*f),.101,.091-.013*f,.017,507,572,83],
        [s*(.083+.034*f),.054,.094-.037*f-tuck*.24,.013,532,601,146],
        [s*(.099+.043*f),-.017,.079-.069*f-tuck,.012,566,623,214],
        [s*(.098+.087*f),-.107,.07-.125*f-tuck,.009,603,659,295],
        [s*(.091+.16*f+.023*k),-.24+.081*k,.133-.24*f-tuck*2,.0001,647,678,371]
      ],.49*s,i*3.8);
    }
    // Short face-framing strands follow the cheek past the exposed ear.
    for(let i=0;i<7;i++){
      const k=i/6,l=s<0?.005:.016;
      lock([[-.024,.131,.071,.006,422,458,24],
        [s*.049,.12,.09,.011,480,519,58],
        [s*.087,.052,.071-k*.017,.009,528,567,135],
        [s*(.09+l),-.012,.042-.017*k,.006,564,598,207],
        [s*(.083+.012*k),-.071,.038+.016*k,.0045,585,626,251],
        [s*(.065+.016*k),-.128,.067,.003,608,648,306],
        [s*(.083+.029*k),-.204+.042*k,.085-.024*k,.00005,642,673,367]
      ],s*(.38+k),182+i);
    }
    // Loose temple strands cross the main sweep, with independent tips.
    for(let i=0;i<23;i++){
      const f=i/23,k=Math.sin(i*8.5),x=s*(.086+.006*k);
      lock([[-.018,.118,.081,.001,440,447,20],[s*.043,.146+.005*k,.08-f*.033,.0012,478,485,64],
        [s*(.064+.037*f),.086+.012*k,.103-.056*f,.001,537,541,115],
        [x+s*.018*f,.012,.087-.073*f,.001,563,573,201],
        [x+s*.016*f,-.065,.066-.052*f,.0007,611,626,307],
        [s*(.062+.035*f+.011*k),-.132,.089-.058*f,.00065,635,652,339],
        [s*(.122+.068*k),-.272+.076*k,.118-.181*f,.00004,673,681,381]
      ],.21*s,i,true);
    }
  }
  // A staggered second layer follows the rounded occiput all the way to
  // the nape. Its staggered roots hide the join under the parting.
  for(let i=0;i<16;i++){
    const f=i/15-.5,x=.2*f,k=Math.sin(i*7.37);
    lock([[x*.37,.161+.004*k,.01,.019,427,495,24],
      [x*.72,.144-.082*f*f,-.09,.02,452,529,40],
      [x,.079-.064*f*f,-.163+.139*f*f,.024,519,557,86],
      [x*1.2,-.018,-.2+.174*f*f,.027,562,625,176],
      [x*1.23,-.137,-.224+.16*f*f,.04,615,689,277],
      [x*1.83+.04*k,-.327,-.279,.031,642,711,377],
      [x*2.32+.051*k,-.562+.065*k,-.362,.0002,707,764,536]],1.46+.17*k,i*4.51);
  }
  // Low wisps break up the silhouette around the cheeks and forehead.
  for(let i=0;i<6;i++){
    const f=i/5;
    lock([[-.013,.123,.087,.002,451,458,31],[.024,.118,.107,.003,480,494,50],
      [.037+.013*f,.066,.127,.001,513,523,96],[.024+.016*f,.022,.123,.0007,539,547,138],
      [-.012+.026*f,-.019,.129,.00006,561,570,176]],.13,i+78,true);
  }
  // Long displaced forelock on the right side of her part.
  for(let i=0;i<12;i++){
    const f=i/11,k=Math.cos(i*4.61);
    lock([[-.013,.123,.085,.006,431,467,30],[.028,.128+.004*k,.098,.012,478,528,52],
      [.062+.009*f,.091,.113-.01*f,.013,513,550,94],[.083+.03*f,.043+.014*k,.11-.015*f,.011,542,579,153],
      [.122+.065*f,-.009+.021*k,.072-.024*f,.008,572,623,211],[.17+.095*f,-.07+.048*k,.023-.045*f,.004,601,644,275],
      [.201+.093*f,-.162+.079*k,-.094,.00006,660,683,377]],.33+k*.45,i+56,i>3);
  }
  for(let i=0;i<15;i++){
    const x=i/14-.5,k=Math.cos(i*4.5);
    lock([[x*.13,.134,-.042,.045,456,527,40],[x*.195,.083,-.139,.041,524,578,101],
      [x*.23,-.014,-.185,.038,554,617,196],[x*.253,-.162,-.232,.051,594,676,290],
      [x*.37+.023*k,-.402,-.279,.069,665,747,394],[x*.48+.022*k,-.613,-.324,.048,740,809,536],
      [x*.55+.117*k,-.903+.147*k,-.365,.0003,746,786,637]],x*1.2,i*2.2);
  }
  // Fine flyaways follow the long rear locks but peel away at different lengths.
  for(let i=0;i<32;i++){
    const x=i/31-.5,k=Math.sin(i*2.41),s=i%2===0?1:-1;
    lock([[x*.14,.119,-.087,.002,481,489,52],[x*.21,.062,-.173,.003,526,541,110],
      [x*.28,-.057,-.216,.005,574,590,215],[x*.34+.021*k,-.218,-.253,.006,613,634,310],
      [x*.51+.043*k,-.47,-.334,.004,681,709,421],[x*.58+.038*k,-.719+.049*s,-.38,.002,733,751,556],
      [x*.58+.107*k,-.902+.153*k,-.409,.0001,745,762,628]],x*.91,i,true);
  }
  // Fans of wind-blown guard hairs over the outer layers.
  for(let i=0;i<45;i++){
    const f=i/44,k=Math.sin(i*19.27),w=i%5?.00062:.00114;
    lock([[.023,.124,.074,w,441,458,32],[.071,.119+.01*k,.067,w,481,490,60],
      [.127,.027+.022*k,.029-.055*f,w,537,544,116],
      [.198+.031*k,-.098,-.042-.12*f,w,569,577,231],
      [.294+.053*k,-.21+.073*k,-.135-.082*f,w,660,671,316],
      [.364+.047*k,-.36+.109*k,-.192-.16*f,.8*w,684,701,415],
      [.326+.096*k,-.588+.199*k,-.204-.28*f,.00002,741,753,560]],.39*k,i+131,true);
  }
  const geo=mergeGeometries(strips);strips.forEach(g=>g.dispose());
  const full=geo.index!.count;geo.setIndex(Array.from(geo.index!.array).concat(coarse));
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.57});
  mat.userData.finished=true;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 fibre;varying vec3 strand;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstrand=fibre;');
    shader.fragmentShader='varying vec3 strand;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 gaze=normalize(vViewPosition);
      float edge=pow(1.-abs(dot(gaze,normal)),3.);
      float f=strand.x,t=strand.y,id=strand.z;
      float band=sin(13.*t+id*.21);
      float grain=f*92.+id+.95*sin(6.*t+id);
      float lines=(sin(grain)*.18+sin(grain*2.32)*.14+cos(grain*.41)*.165);
      float value=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
      vec3 silver=vec3(.908,.928,1.091)*(.021+min(.43,value)*.68);
      float polish=pow(.5+.5*sin(21.*t+.22*id+.51*f),6.);
      float shade=(.68+.39*sin(3.14159*f))*(.88+.2*band)*(1.-.36*t*t);
      float lineFade=1.-smoothstep(1.,6.,fwidth(grain));
      vec3 lustre=vec3(.86,.93,1.)*(.046*polish+.06*edge);
      outgoingLight=(silver*shade+lustre)*(1.+lines*lineFade)+outgoingLight*.32;
      #include <opaque_fragment>`);
  };
  const scalp=new T.SphereGeometry(1,48,36);
  const p=scalp.getAttribute('position'),uv=scalp.getAttribute('uv');
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i),a=u*2*Math.PI;
    const b=(1-v)*(2.03-1.36*Math.max(0,Math.sin(a))**2);
    p.setXYZ(i,-.111*Math.sin(b)*Math.cos(a),.011+.153*Math.cos(b),-.027+.149*Math.sin(b)*Math.sin(a));
    uv.setXY(i,(411+131*u)/1024,1-(18+78*(1-v))/1536);
  }
  scalp.computeVertexNormals();
  head.add(new T.Mesh(scalp,new T.MeshStandardMaterial({map,color:0x9d9aad,emissive:0x302c36,roughness:.78,side:T.DoubleSide})));
  const mesh=new T.Mesh(geo,mat);mesh.name='raven-hair';head.add(mesh);
  return {drape:drapeMesh(mesh,1.04),detail:(close:boolean)=>geo.setDrawRange(close?0:full,close?full:coarse.length)};
}
