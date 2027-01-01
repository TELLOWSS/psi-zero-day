import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Batch painted parts by articulation, not by paint colour.
export class Parts {
  private parts:T.BufferGeometry[]=[];
  private add(g:T.BufferGeometry,x:number,y:number,z:number,color:number,tilt=0,roll=0,turn=0){
    g.rotateX(tilt).rotateZ(roll).rotateY(turn).translate(x,y,z);
    const c=new T.Color(color),rgb=new Float32Array(g.getAttribute('position').count*3);
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    this.parts.push(g);
  }
  // RoundedBoxGeometry is non-indexed. Keep all batches compatible with indexed primitives.
  plate(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tilt=0,roll=0,turn=0){
    const shell=new RoundedBoxGeometry(w,h,d,1,Math.min(w,h,d)*.26);
    shell.setIndex(Array.from({length:shell.getAttribute('position').count},(_,i)=>i));
    this.add(shell,x,y,z,c,tilt,roll,turn);
  }
  rim(x:number,y:number,z:number,radius:number,width:number,color:number){
    this.add(new T.TorusGeometry(radius,width,8,40),x,y,z,color);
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
    mesh.castShadow=mesh.receiveShadow=!unlit;
    parent.add(mesh);
    return mesh;
  }
}
export const ice=0x55ffff, amber=0xffae32,red=0xff3422;
