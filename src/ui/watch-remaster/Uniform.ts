import * as T from 'three';

type Profile=[number,number,number,number];
type Tailoring={joint:T.Bone;parent:T.Bone;next?:T.Bone;rows:Profile[];dye:number;smooth?:boolean};
export function joint(parent:T.Object3D,name:string,x=0,y=0,z=0){
  const bone=new T.Bone();
  bone.name=name;bone.position.set(x,y,z);parent.add(bone);
  return bone;
}

// Sweep tailored cross sections in rest space. Near each cuff share the load
// between both joints. Rigid tools stay on the corresponding bone.
export function bindUniform(root:T.Group,panels:Tailoring[],detailed:boolean){
  root.updateWorldMatrix(true,true);
  const bones:T.Bone[]=[];
  root.traverse(b=>{if(b instanceof T.Bone)bones.push(b)});
  const skeleton=new T.Skeleton(bones);
  const rings=detailed?36:18,splits=detailed?4:2;
  const toRoot=root.matrixWorld.clone().invert();
  const base=new T.MeshStandardMaterial({roughness:.9,vertexColors:true});
  const vertex:number[]=[],uv:number[]=[],color:number[]=[],index:number[]=[],ids:number[]=[],weights:number[]=[];
  const coarse:number[]=[],starts:Record<string,number>={};
  for(const {joint,parent,next,rows,dye,smooth} of panels){
    starts[joint.name]=vertex.length/3;
    const rest=new T.Matrix4().multiplyMatrices(toRoot,joint.matrixWorld);
    const point=new T.Vector3(),paint=new T.Color(dye);
    const first=rows[0]![0],last=rows[rows.length-1]![0];
    const chest=joint.name==='spine';
    const start=chest?first:0,end=next?.position.y??first;
    const count=(rows.length-1)*splits;
    for(let i=0;i<=count;i++){
      const j=Math.min(rows.length-2,Math.floor(i/splits)),u=i/splits-j;
      const a=rows[j]!,b=rows[j+1]!,prev=rows[Math.max(0,j-1)]!,after=rows[Math.min(rows.length-1,j+2)]!;
      const at=(k:1|2|3)=>a[k]+(b[k]-a[k])*u*u*(3-2*u)+.5*u*(1-u)*((1-u)*(b[k]-prev[k])-u*(after[k]-a[k]));
      const y=T.MathUtils.lerp(a[0],b[0],u),w=at(1),depth=at(2),center=at(3);
      const top=chest?1-T.MathUtils.smoothstep(y,.045,.375):
        .5*T.MathUtils.smoothstep(y,-.089,.008);
      const cuff=next ? .5*(1-T.MathUtils.smoothstep(y,end-.008,end+.09)):0;
      const k=Math.min(Math.abs(y-start),Math.abs(y-end)),bunch=Math.exp(-k*14);
      for(let l=0;l<=rings;l++){
        const t=l*Math.PI*2/rings,ax=Math.sin(t),az=Math.cos(t);
        const ridge=Math.sin(93*y+2.9*ax+1.2*Math.sin(3*t+17*y));
        const fold=smooth?1:1+.031*Math.cos(5*t+6*y)+.022*Math.sin(8*t-9*y)+(.024+.068*bunch)*ridge;
        point.set(w*ax*fold,y,center+depth*az*fold).applyMatrix4(rest);
        vertex.push(point.x,point.y,point.z);
        uv.push(l/rings,(y-first)/(last-first));
        const light=.88+ridge*(.08+.09*bunch)+.08*az;
        color.push(paint.r*light,paint.g*light,paint.b*light);
        ids.push(bones.indexOf(joint),bones.indexOf(parent),next?bones.indexOf(next):0,0);
        weights.push(1-top-cuff,top,cuff,0);
        if(i&&l){
          const p=vertex.length/3-1;
          index.push(p-rings-2,p-rings-1,p,p-rings-2,p,p-1);
          if(i%2===0&&l%2===0){
            const above=p-2*(rings+1);
            coarse.push(above-2,above,p,above-2,p,p-2);
          }
        }
      }
    }
  }
  // One draw for the entire garment. The close and field index ranges use
  // identical vertices, bone weights and normals, so changing camera keeps
  // the cuffs in place and never allocates geometry mid-fight.
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertex,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geometry.setIndex(index);geometry.computeVertexNormals();
  const full=index.length,field=coarse.length;
  geometry.setIndex(index.concat(coarse));
  geometry.setDrawRange(0,full);
  const shell=new T.SkinnedMesh(geometry,base);
  shell.name='uniform';shell.userData.workwear=true;shell.userData.panels=starts;
  shell.castShadow=shell.receiveShadow=true;
  shell.frustumCulled=false;
  root.add(shell);shell.bind(skeleton,root.matrixWorld);
  return (close:boolean)=>geometry.setDrawRange(close?0:full,close?full:field);
}
