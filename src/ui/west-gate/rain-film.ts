import * as T from 'three';

// A second, mirrored frustum sees the moving rigs and work lights below the
// slab. The linear render target is sampled before the display transfer.
export function rainFilm(scene:T.Scene,deck:T.Mesh<T.PlaneGeometry,T.MeshPhongMaterial>,surround:T.Mesh){
  const mirror=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(1,1);
  const uniforms={wetMirror:{value:target.texture},wetSize:{value:new T.Vector2()},wetMix:{value:0},wetClock:{value:0}};
  deck.material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader=`
      uniform sampler2D wetMirror;
      uniform vec2 wetSize;
      uniform float wetMix;
      uniform float wetClock;
      float hashWest(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float filmNoise(vec2 p){
        vec2 grid=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        return mix(mix(hashWest(grid),hashWest(grid+vec2(1.,0.)),u.x),
          mix(hashWest(grid+vec2(0.,1.)),hashWest(grid+1.),u.x),u.y);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(wetMix>.0){
        vec2 q=gl_FragCoord.xy/wetSize;
        vec2 p=vMapUv*vec2(19.,16.);
        float grain=filmNoise(p*vec2(11.,34.)+vec2(0.,wetClock*.82));
        float patches=filmNoise(p*.48)*.62+filmNoise(p*1.9)*.25+grain*.13;
        float film=smoothstep(.34,.67,patches);
        vec2 uv=vec2(q.x,1.-q.y)+vec2(.002,.009)*(grain-.5);
        vec2 smear=vec2(.0007,.0035)*(1.8-film);
        vec4 stamp=texture2D(wetMirror,uv)*.50+
          .25*(texture2D(wetMirror,uv-smear)+texture2D(wetMirror,uv+smear));
        float weight=wetMix*(.16+.55*film);
        outgoingLight=outgoingLight*(1.-stamp.a*weight)+stamp.rgb*weight;
        outgoingLight+=vec3(.014,.028,.044)*film*film*(.45+grain)*wetMix;
      }
      #include <opaque_fragment>
    `);
  };
  return {
    update(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,enabled:boolean,t:number){
      uniforms.wetMix.value=enabled?.75:0;
      if(!enabled)return;
      const size=renderer.getDrawingBufferSize(uniforms.wetSize.value);
      target.setSize(Math.max(1,Math.floor(size.x*.45)),Math.max(1,Math.floor(size.y*.45)));
      uniforms.wetClock.value=t;
      mirror.copy(camera);mirror.position.y*=-1;mirror.rotation.x*=-1;mirror.updateMatrixWorld();
      deck.visible=surround.visible=false;
      const auto=renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate=false;
      try{
        renderer.setRenderTarget(target);renderer.render(scene,mirror);
      }finally{
        renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=auto;
        deck.visible=surround.visible=true;
      }
    },
    dispose(){target.dispose()}
  };
}