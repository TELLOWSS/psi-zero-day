import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import type {expression} from './RavenPerformance';
import {Drape} from './RavenMotion';
import modelUrl from './Seol.glb?url';

// Only called after Raven entry. Each field owns a fresh skeleton, morph
// targets and materials, avoiding pose or wardrobe state shared across runs.
export async function loadSeol(){
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl);
  const textures=new Set<T.Texture>(),geometries=new Set<T.BufferGeometry>();
  const materials=new Set<T.Material>(),skeletons=new Set<T.Skeleton>();
  scene.traverse(o=>{
    if(!(o instanceof T.SkinnedMesh))return;
    const m=o.material as T.MeshStandardMaterial;
    m.userData.finished=true;
    o.frustumCulled=false;o.castShadow=o.receiveShadow=true;
    if(m.map){
      m.map.anisotropy=4;textures.add(m.map);
      m.emissiveMap=m.map;m.emissive.set(0xffffff);
      m.emissiveIntensity=o.name==='Visage'?.64:.38;
    }
    geometries.add(o.geometry);materials.add(m);skeletons.add(o.skeleton);
  });
  let disposed=false;
  function dispose(){
    if(disposed)return;disposed=true;
    for(const set of [materials,geometries,skeletons,textures])set.forEach(item=>item.dispose());
    for(const texture of textures)(texture.image as ImageBitmap | undefined)?.close?.();
  }
  for(const id of ['pelvis','Visage','Moonfall','Katana','Zanwol','wristR','wristL']){
    if(!scene.getObjectByName(id)){dispose();throw Error('Incomplete Seol rig: '+id)}
  }
  return {scene,dispose};
}

export function seolRig(actor:T.Group){
  const bone=(name:string)=>actor.getObjectByName(name) as T.Bone;
  const mesh=(name:string)=>actor.getObjectByName(name) as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const limbs=[-1,1].map(s=>{
    const id=s<0?'R':'L',joint=(key:string)=>bone(key+id);
    return {s,thigh:joint('thigh'),shin:joint('shin'),ankle:joint('ankle'),clavicle:joint('clavicle'),arm:joint('arm'),elbow:joint('elbow'),hand:joint('wrist')};
  });
  const silk=new Drape(49),locks=new Drape(79),face=mesh('Visage');
  const waves=['SilverRoot','SilverMid','SilverEnd','SilkMid','SilkEnd'].map(bone);
  const edge=mesh('Zanwol').material,trim=mesh('Crimson').material;
  const shades=[0xe30022,0xff2658,0x77eaff,0xffb84a];
  // Apply form colours only to red piping in the garment atlas.
  const colour={value:new T.Color()},strength={value:0},gaze={value:0};
  mesh('Vesper_Corset').material.onBeforeCompile=shader=>{
    shader.uniforms.formColour=colour;shader.uniforms.formStrength=strength;
    shader.fragmentShader='uniform vec3 formColour; uniform float formStrength;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       vec3 c=diffuseColor.rgb;
       float seam=smoothstep(.022,.105,c.r-3.7*max(c.g,c.b))*formStrength;
       diffuseColor.rgb=mix(c,c.r*formColour,seam);
       totalEmissiveRadiance=mix(totalEmissiveRadiance,c.r*formColour*.72,seam);`);
  };
  face.material.onBeforeCompile=shader=>{
    shader.uniforms.irisLight=gaze;
    shader.fragmentShader='uniform float irisLight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       vec2 px=vMapUv*vec2(1536.,1024.);
       float d=length(vec2(abs(px.x-389.)-103.,(px.y-474.)*1.55));
       totalEmissiveRadiance+=vec3(.15,1.15,1.45)*(1.-smoothstep(7.,20.,d))*irisLight;`);
  };
  return {hips:bone('pelvis'),lumbar:bone('lumbar'),ribs:bone('ribs'),body:bone('spine'),neck:bone('neck'),head:bone('head'),
    limbs,blade:bone('Katana'),coat:bone('SilkRoot'),silk,locks,
    dress(close:boolean){face.castShadow=close},
    expression(e:ReturnType<typeof expression>){
      const w=face.morphTargetInfluences!;
      w[0]=e.eyes;w[1]=e.focus;w[2]=e.smile;w[3]=e.jaw;
      gaze.value=e.light*(1-e.eyes);
      face.material.emissiveIntensity=.64+.08*e.light;
    },
    material(tier:number,awake:number,power:number){
      trim.color.setHex(awake?0x8feeff:shades[tier]!);
      colour.value.copy(trim.color);strength.value=tier?1:awake;
      trim.emissive.copy(trim.color).multiplyScalar(.16+awake*.95+power);
      edge.emissive.setRGB(.38+power,.38+awake*.52,.38+awake*.85);
    },
    cloth(){
      waves[0]!.rotation.set(.14*locks.lift,0,.12*locks.side);
      waves[1]!.rotation.set(.26*locks.lift,.08*locks.side,.39*locks.side);
      waves[2]!.rotation.set(.19*locks.tail,0,.36*locks.tip);
      waves[3]!.rotation.set(.28*silk.lift,.09*silk.side,.21*silk.side);
      waves[4]!.rotation.set(.25*silk.tail,.14*silk.tip,.32*silk.tip);
    }};
}
