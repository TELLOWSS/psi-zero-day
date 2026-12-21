import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export async function loadArt(){
  const loader=new T.TextureLoader();
  const [basin,metal,sky]=await Promise.all(['harbor','metal','skyline'].map(async name=>{
    const tex=await loader.loadAsync('/guard-remaster/'+name+'.webp');
    tex.colorSpace=T.SRGBColorSpace;
    return tex;
  }));
  const armor=metal!.clone();
  armor.colorSpace=T.NoColorSpace;
  armor.repeat.set(.489,.497);armor.offset.set(.005,.006);
  armor.anisotropy=metal!.anisotropy=4;
  return {basin:basin!,metal:metal!,sky:sky!,armor,dispose(){
    for(const item of [basin,metal,sky,armor])item?.dispose();
  }};
}
export type Art=Awaited<ReturnType<typeof loadArt>>;

// One batch per moving assembly. Keep a gutter between atlas regions for mipmaps.
export class Deck {
  private panels:T.BufferGeometry[]=[];
  tile(kind:'pier'|'socket'|'core',x:number,y:number,z:number,w:number,d:number,yaw=0){
    const g=kind==='core'?new T.CircleGeometry(w*.5,40):new T.PlaneGeometry(w,d);
    const uv=g.getAttribute('uv');
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(kind==='socket'?.004:.506)+uv.getX(i)*.49,
        kind==='core'?.006+uv.getY(i)*.498:.516+uv.getY(i)*.479);
    }
    this.panels.push(g.rotateX(-Math.PI/2).rotateY(yaw).translate(x,y,z));
  }
  build(parent:T.Object3D,map:T.Texture){
    const material=new T.MeshPhongMaterial({map,color:0xffffff,emissiveMap:map,emissive:0x909090,shininess:65,specular:0x475b69});
    const mesh=new T.Mesh(mergeGeometries(this.panels),material);
    this.panels.forEach(g=>g.dispose());this.panels=[];
    parent.add(mesh);
  }
}
