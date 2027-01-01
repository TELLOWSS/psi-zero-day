import * as T from 'three';

// The reflector uses a custom unlit surface. Catch real cast shadows just
// above it, below all tactical markings. The reflected camera sees the back.
export function yardLight(gl:T.WebGLRenderer,scene:T.Scene,sun:T.DirectionalLight,compact:boolean){
  gl.shadowMap.enabled=true;
  gl.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;
  const light=sun.shadow;
  const res=compact?768:1536;
  light.mapSize.set(res,res);
  Object.assign(light.camera,{left:-19,right:19,top:17,bottom:-17,near:.5,far:65});
  light.camera.updateProjectionMatrix();
  light.radius=compact?1.35:2.4;
  light.normalBias=.024;
  light.bias=-.00032;
  const material=new T.ShadowMaterial({color:0x040e19,opacity:.61,depthWrite:false});
  const catcher=new T.Mesh(new T.PlaneGeometry(30,26),material);
  catcher.rotation.x=-Math.PI/2;catcher.position.y=.006;
  catcher.receiveShadow=true;
  catcher.renderOrder=-2;
  scene.add(catcher,sun.target);
  // Fixed orthographic coverage keeps texels stationary under camera motion.
  sun.position.set(14,23,-17);
  return {
    setEnabled(enabled:boolean){
      sun.castShadow=enabled;
      catcher.visible=enabled;
    },
    dispose(){light.dispose()}
  };
}
