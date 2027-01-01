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
    const n=detail?4:12,m=detail?28:44,pts:number[]=[],uv:number[]=[],idx:number[]=[],rgb:number[]=[];
    for(let j=0;j<=m;j++){
      const t=j/m,p=path.getPoint(t),{x:w,y:left,z:right}=tex.getPoint(t),py=ys.getPoint(t).z;
      const dir=path.getTangent(t),side=new T.Vector3(-dir.y,dir.x,0).normalize();
      side.applyAxisAngle(dir,twist+.35*Math.sin(6*t+seed));
      const normal=dir.clone().cross(side).normalize();
      for(let i=0;i<=n;i++){
        const f=i/n,k=f*2-1,h=(1-k*k)*(.29+.04*Math.sin(k*9+seed));
        const v=p.clone().addScaledVector(side,w*k).addScaledVector(normal,w*h);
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
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();strips.push(g);start+=pts.length/3;
  }
  // Asymmetric part. Leave the eye and cheek clear under head rotation.
  for(const s of [-1,1]){
    for(let i=0;i<13;i++){
      const f=i/12,k=Math.sin(4.7*i+s),z=.064-f*.187;
      const side=s*(.111-.04*f*f),a=s>0?.065:.019;
      lock([
        [-.015,.134-.041*f,z,.02,414,494,24],
        [side*.37,.145+.005*k-.026*f,z+.014,.027,445,524,41],
        [side*.78,.114+.008*k,z+.012,.032,496,559,73],
        [side,.048,z,.032,539,595,126],
        [side*1.08,-.021,z-.028,.034,562,627,204],
        [side*1.24,-.116,z-.125,.048,592,675,284],
        [side*1.53+.014*k,-.248,z-.203,.055,622,716,355],
        [side*1.82+s*a+.042*k,-.437,z-.218,.06,684,765,420],
        [side*1.98+s*a+.025*k,-.602+.053*k,z-.249,.046,739,831,530],
        [side*2.29+s*.09+.067*k,-.851+.153*k,z-.31,.0002,740,793,633]
      ],s*(.36-2.66*f),i*2.51);
    }
    // Long arcs of lighter fringe taper over the temples.
    for(let i=0;i<7;i++){
      const f=i/6,k=Math.cos(i*4.6);
      lock([
        [-.018,.105,.081,.009,420,475,35],
        [s*.031-.014,.137-.012*f,.085,.017,471,525,41],
        [s*(.067+.021*f),.102,.093-.031*f,.023,507,572,83],
        [s*(.083+.035*f),.046,.101-.055*f,.015,532,601,146],
        [s*(.096+.047*f),-.019,.089-.08*f,.011,566,623,214],
        [s*(.108+.072*f),-.097,.079-.117*f,.009,603,659,295],
        [s*(.084+.152*f+.024*k),-.25+.086*k,.147-.24*f,.0001,647,678,371]
      ],.48*s,i*3.8);
    }
    for(let i=0;i<19;i++){
      const f=i/19,k=Math.sin(i*8.5);
      lock([[-.018,.12,.081,.001,440,447,20],[s*.044,.151+.009*k,.075-f*.066,.0012,478,485,64],
        [s*(.074+.04*f),.081+.016*k,.088-.069*f,.001,537,541,115],
        [s*(.088+.054*f+.006*k),-.028,.089-.104*f,.001,563,573,201],
        [s*(.103+.091*f+.01*k),-.118,.064-.188*f,.0007,611,626,307],
        [s*(.048+.205*f+.023*k),-.29+.097*k,.183-.423*f,.00005,673,681,381]
      ],.24*s,i,true);
    }
  }
  // Long displaced forelock on the right side of her part.
  for(let i=0;i<12;i++){
    const f=i/11,k=Math.cos(i*4.61);
    lock([[-.013,.123,.085,.006,431,467,30],[.028,.132+.009*k,.098,.012,478,528,52],
      [.062+.009*f,.091,.113-.01*f,.013,513,550,94],[.083+.03*f,.043+.014*k,.11-.015*f,.011,542,579,153],
      [.122+.055*f,-.014+.021*k,.072-.024*f,.008,572,623,211],[.181+.059*f,-.078+.05*k,.023-.045*f,.004,601,644,275],
      [.194+.093*f,-.15+.058*k,-.094,.00006,660,683,377]],.33+k*.45,i+56,i>3);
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
  const geo=mergeGeometries(strips);strips.forEach(g=>g.dispose());
  const full=geo.index!.count;geo.setIndex(Array.from(geo.index!.array).concat(coarse));
  const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xa6afc5,vertexColors:true,side:T.DoubleSide,roughness:.72});
  mat.userData.finished=true;
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 gaze=normalize(vViewPosition);
      float edge=pow(1.-abs(dot(gaze,normal)),3.);
      outgoingLight=mix(outgoingLight,diffuseColor.rgb,.35)+edge*vec3(.045,.071,.097);
      #include <opaque_fragment>`);
  };
  const mesh=new T.Mesh(geo,mat);head.add(mesh);
  return {drape:drapeMesh(mesh,.91),detail:(close:boolean)=>geo.setDrawRange(close?0:full,close?full:coarse.length)};
}
