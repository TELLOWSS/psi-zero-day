import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Batch painted parts by articulation, not by paint colour.
export class Parts {
  private workwear=false;
  private parts:T.BufferGeometry[]=[];
  private add(g:T.BufferGeometry,x:number,y:number,z:number,color:number,tilt=0,roll=0,turn=0){
    g.rotateX(tilt).rotateZ(roll).rotateY(turn).translate(x,y,z);
    const c=new T.Color(color),rgb=new Float32Array(g.getAttribute('position').count*3);
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    this.parts.push(g);
  }
  // Elliptical cloth sections from hem to collar, indexed like the hard parts.
  fabric(rows:readonly [number,number,number,number][],color:number){
    this.workwear=true;
    const vertices:number[]=[],uv:number[]=[],index:number[]=[],steps=28;
    rows.forEach(([y,w,d,center],i)=>{
      for(let k=0;k<=steps;k++){
        const a=2*Math.PI*k/steps;
        const fold=1+.034*Math.sin(a*6+i*.83)+.023*Math.cos(a*3-i)+.014*Math.cos(12*a+i*1.1);
        vertices.push(Math.sin(a)*w*fold,y,center+Math.cos(a)*d*fold);
        uv.push(k/steps,i/(rows.length-1));
        if(i&&k){
          const p=i*(steps+1)+k;
          index.push(p-steps-2,p-steps-1,p,p-steps-2,p,p-1);
        }
      }
    });
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(index);geometry.computeVertexNormals();
    this.add(geometry,0,0,0,color);
  }
  // RoundedBoxGeometry is non-indexed. Keep all batches compatible with indexed primitives.
  plate(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tilt=0,roll=0,turn=0){
    const shell=new RoundedBoxGeometry(w,h,d,1,Math.min(w,h,d)*.26);
    shell.setIndex(Array.from({length:shell.getAttribute('position').count},(_,i)=>i));
    this.add(shell,x,y,z,c,tilt,roll,turn);
  }
  hose(points:number[][],size:number,c:number){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3().fromArray(p)));
    this.add(new T.TubeGeometry(curve,12,size,6),0,0,0,c);
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tilt=0,roll=0,turn=0){
    this.add(new T.BoxGeometry(w,h,d),x,y,z,c,tilt,roll,turn);
  }
  tube(x:number,y:number,z:number,top:number,bottom:number,h:number,c:number,tilt=0,roll=0){
    this.add(new T.CylinderGeometry(top,bottom,h,12),x,y,z,c,tilt,roll);
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,c:number){
    const detail=Math.max(w,h,d)>.16?32:16;
    this.add(new T.SphereGeometry(1,detail,detail/2+2).scale(w,h,d),x,y,z,c);
  }
  line(a:number[],b:number[],width:number,color:number){
    const start=new T.Vector3().fromArray(a), end=new T.Vector3().fromArray(b);
    const vec=end.clone().sub(start),p=end.lerp(start,.5);
    const shape=new T.BoxGeometry(width,width,vec.length());
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),vec.normalize()));
    this.add(shape,p.x,p.y,p.z,color);
  }
  build(parent:T.Object3D,unlit=false){
    const g=mergeGeometries(this.parts);
    this.parts.forEach(p=>p.dispose());this.parts=[];
    const mesh=new T.Mesh(g,unlit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x425361,flatShading:true}));
    mesh.userData.workwear=this.workwear;this.workwear=false;
    mesh.castShadow=mesh.receiveShadow=!unlit;
    parent.add(mesh);
    return mesh;
  }
}
export const ice=0x55ffff, amber=0xffae32,red=0xff3422;
