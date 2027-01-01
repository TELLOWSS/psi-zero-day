import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {Parts} from './parts';

// Four nested steel lames. The medial edge cuts away below the cap so that
// the arm can come across the chest without bringing the entire shell with it.
export function mantle(arm:T.Bone,texture:T.Texture,trim:Parts){
  const plates:T.BufferGeometry[]=[];
  const n=64,m=16;
  for(let j=0;j<4;j++){
    const pos:number[]=[],uv:number[]=[],indices:number[]=[];
    const lip:number[][]=[];
    for(let v=0;v<=m;v++)for(let i=0;i<=n;i++){
      const q=v/m,t=Math.PI*2*(i/n-.5);
      const s=Math.sin(t),c=Math.cos(t),side=Math.max(0,s);
      const theta=j===0?.008+(1-q)*(1.58-.61*side+.121*Math.cos(t*4+1)):1.56-q*.72;
      const r=(.094-.007*j)*Math.sin(theta)*(1+.024*Math.cos(5*t));
      const x=r*s-.014-.006*j,y=.008-j*.043+(.085-j*.005)*Math.cos(theta)+.028*side;
      const z=r*c;
      const u=(.836*x+.549*z)/.098;
      const px=j===0?169+49*u:143+34*u;
      const py=j===0?293-56*q-8*u:280+30*j-21*q-9*u;
      pos.push(x,y,z);uv.push(px/640,1-py/960);
      if(!v){
        lip.push([x,y,z]);
        if(i===16||i===27||i===35)trim.oval(x+.002*s,y+.009,z+.002*c,.0036,.0036,.0036,0x766b70);
      }
      const k=pos.length/3-1;
      if(v&&i)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
    const plate=new T.BufferGeometry();
    plate.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    plate.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    plate.setIndex(indices);plate.computeVertexNormals();plates.push(plate);
    trim.hose(lip,.0037,0x28222a);
    trim.hose(lip.map(([x,y,z])=>[x!,y!+.002,z!]),.0019,0xa6979c);
  }
  const mesh=new T.Mesh(mergeGeometries(plates),new T.MeshStandardMaterial({
    map:texture,metalness:.24,roughness:.66,side:T.DoubleSide,emissiveMap:texture,emissive:0xaaa9b3
  }));
  for(const p of plates)p.dispose();
  mesh.name='raven-mantle';arm.add(mesh);
  trim.oval(-.021,.022,0,.074,.063,.078,0x211921);
}
