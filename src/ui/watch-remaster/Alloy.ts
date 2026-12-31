import * as T from 'three';

// Small deterministic finish shared by the suit, drones and tracked vehicles.
export function brushedAlloy(){
  const n=256,pixels=new Uint8Array(n*n*4);
  let seed=27;
  const grain=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let y=0;y<n;y++){
    const streak=grain()*12;
    for(let x=0;x<n;x++){
      const edge=Math.min(x,y,n-1-x,n-1-y);
      const seams=Math.abs(y-30-Math.max(0,x-164)*.54);
      const line=edge<3||seams<1.5;
      const shine=edge<6||seams<3;
      const abrasion=(Math.cos(x*.009+y*.072)+Math.cos(x*.088+y*.041))*6;
      const v=Math.max(0,Math.min(255,(line?72:shine?215:166)+streak+grain()*44+abrasion));
      pixels.set([v,v,v,255],(y*n+x)*4);
    }
  }
  const map=new T.DataTexture(pixels,n,n);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}

export function finishModels(roots:T.Object3D[],map:T.Texture){
  const done=new Set<T.Material>();
  for(const root of roots)root.traverse(o=>{
    if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshPhongMaterial))return;
    const m=o.material;
    if(!m.vertexColors||done.has(m))return;
    done.add(m);m.map=map;m.color.setScalar(1.18);
    m.flatShading=false;m.specular.setHex(0x7693ad);m.shininess=59;
  });
}

// Reuse the district panorama for glancing metal highlights. Do not sample
// beyond the atlas tile, or coat fabric, glass and unlit safety lamps.
export function reflectEquipment(roots:T.Object3D[],alloy:T.Texture,sky:T.Texture,lightweight:boolean){
  const rect=new T.Vector4(sky.offset.x,sky.offset.y,sky.repeat.x,sky.repeat.y);
  for(const root of roots)root.traverse(node=>{
    if(!(node instanceof T.Mesh)||node.userData.workwear)return;
    const mat=node.material;
    if(!(mat instanceof T.MeshPhongMaterial)||!mat.vertexColors)return;
    mat.specularMap=alloy;
    mat.shininess=74;
    if(lightweight)return;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.yard={value:sky};
      shader.uniforms.tile={value:rect};
      shader.fragmentShader='uniform sampler2D yard; uniform vec4 tile;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          vec3 sight=normalize(vViewPosition);
          vec3 bounce=transformDirectionByInverseViewMatrix(reflect(-sight,normal),viewMatrix);
          vec2 st=tile.xy+tile.zw*(vec2(.5,.49)+bounce.xy*vec2(.45,.31));
          float fresnel=pow(1.-clamp(dot(normal,sight),0.,1.),3.);
          vec3 sheen=texture2D(yard,st).rgb;
          outgoingLight+=sheen*(.075+.39*fresnel)*specularStrength;
          #include <opaque_fragment>`);
    };
  });
}
