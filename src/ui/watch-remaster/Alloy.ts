import * as T from 'three';

// The colour texture is neutralised to retain each crew and district palette.
// ARM is linear data: red occlusion, green roughness, blue metalness.
export async function loadSurfaces(loader:T.TextureLoader){
  const jobs=['steel','weave'].flatMap(kind=>['color','normal','arm'].map(async channel=>{
    const tex=await loader.loadAsync('/watch-remaster/pbr/'+kind+'-'+channel+'.webp');
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.colorSpace=channel==='color'?T.SRGBColorSpace:T.NoColorSpace;
    tex.anisotropy=2;
    return tex;
  }));
  const loaded=await Promise.allSettled(jobs);
  const maps=loaded.flatMap(r=>r.status==='fulfilled'?[r.value]:[]);
  if(maps.length===jobs.length)return maps;
  // A cache miss must not cancel a sortie or leave partially loaded maps.
  maps.forEach(tex=>tex.dispose());return [];
}

export function surfacePass(maps:T.Texture[],sky?:T.Texture,lightweight=false){
  const rect=sky&&new T.Vector4(sky.offset.x,sky.offset.y,sky.repeat.x,sky.repeat.y);
  return (root:T.Object3D)=>{
    const replacements=new Map<T.Material,T.MeshStandardMaterial>();
    root.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      const old=o.material;
      if(!(old instanceof T.MeshPhongMaterial||old instanceof T.MeshStandardMaterial)||!old.vertexColors||old.userData.finished)return;
      const saved=replacements.get(old);
      if(saved){o.material=saved;return}
      const cloth=!!o.userData.workwear,k=cloth?3:0;
      const detail=maps.length===6&&!lightweight;
      const mat=new T.MeshStandardMaterial({
        vertexColors:true,map:maps[k]??null,
        normalMap:detail?maps[k+1]!:null,normalScale:new T.Vector2(cloth?.68:1.1,cloth?.68:1.1),
        roughnessMap:detail?maps[k+2]!:null,roughness:detail?(cloth?1.12:1.51):(cloth?.85:.48),
        aoMap:detail?maps[k+2]!:null,aoMapIntensity:.76,
        metalness:cloth?0:.31,side:old.side,transparent:old.transparent,opacity:old.opacity
      });
      mat.userData.finished=true;
      mat.color.copy(old.color).multiplyScalar(maps.length?(cloth?1.55:1.81):1.13);
      if(!cloth&&sky&&!lightweight){
        // Reflections sample only the active tile, including six regional skies.
        mat.onBeforeCompile=shader=>{
          shader.uniforms.yard={value:sky};shader.uniforms.tile={value:rect};
          shader.fragmentShader='uniform sampler2D yard; uniform vec4 tile;\n'+shader.fragmentShader.replace(
            '#include <opaque_fragment>',`
            vec3 sight=normalize(vViewPosition);
            vec3 bounce=transformDirectionByInverseViewMatrix(reflect(-sight,normal),viewMatrix);
            vec2 st=tile.xy+tile.zw*(vec2(.5,.49)+bounce.xy*vec2(.45,.31));
            float edge=pow(1.-clamp(dot(normal,sight),0.,1.),3.);
            vec3 sheen=texture2D(yard,st,1.+material.roughness*3.).rgb;
            outgoingLight+=sheen*(.078+.49*edge)*(1.-.59*material.roughness);
            outgoingLight+=vec3(.051,.094,.12)*edge;
            #include <opaque_fragment>`);
        };
      }
      replacements.set(old,mat);
      o.material=mat;
    });
    replacements.forEach((_,old)=>old.dispose());
  };
}
