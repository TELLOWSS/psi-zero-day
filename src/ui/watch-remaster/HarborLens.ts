import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import type {GraphicsMode} from '../survivors-graphics-settings';

// Move the lens off-axis to leave the near half of the frame to the mission controls.
// The optical centre returns to the player before control passes to the tactical rig.
export function harborShot(time:number,aspect:number,still:boolean){
  const narrow=aspect<=.8?1:0;
  const motion=still?0:Math.sin(time*.34);
  const dolly=still?0:1-Math.exp(-time*.64);
  const distance=3.19-.46*dolly+.12*motion+.45*narrow;
  const yaw=-.22+motion*.14+.16*dolly;
  return {
    x:Math.sin(yaw)*distance,z:Math.cos(yaw)*distance,
    y:1.48+.054*motion,focus:distance,aim:1.36-.61*narrow,
    offset:.218*(1-narrow)+.016*narrow,
    fov:37+18*narrow+8*(1-narrow)*(1-T.MathUtils.smoothstep(aspect,.8,1.35))
  };
}

export function harborBudget(compact:boolean,quality:GraphicsMode){
  return quality==='smooth'?720000:compact?1020000:quality==='vivid'?2100000:1480000;
}

// A single scene draw. The quarter-size plate carries both the defocused image
// and the light for the horizontal flare. Never send game HUD or combat through it.
export function createHarborLens(gl:T.WebGLRenderer,compact:boolean){
  const frame=new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),
    samples:compact?0:Math.min(2,gl.capabilities.maxSamples)
  });
  const plate=new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace});
  const pixel=new T.Vector2();
  const uniforms={
    picture:{value:frame.texture},zMap:{value:frame.depthTexture},soft:{value:plate.texture},
    px:{value:pixel},clipRange:{value:new T.Vector2()},focus:{value:3}
  };
  const vertexShader=`
    varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
  `;
  const down=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,fragmentShader:`
    varying vec2 vUv;
    uniform sampler2D picture;
    uniform vec2 px;
    void main(){
      vec2 d=px*vec2(1.,-1.);
      vec3 c=texture2D(picture,vUv+d).rgb+texture2D(picture,vUv-d).rgb
        +texture2D(picture,vUv+px).rgb+texture2D(picture,vUv-px).rgb;
      gl_FragColor=vec4(c*.25,1.);
    }`});
  const print=new T.ShaderMaterial({uniforms,vertexShader,depthTest:false,depthWrite:false,fragmentShader:`
    varying vec2 vUv;
    uniform sampler2D picture,soft,zMap;
    uniform vec2 px,clipRange;
    uniform float focus;
    vec3 shine(vec3 c){return c*smoothstep(.5,.96,max(c.r,max(c.g,c.b)));}
    void main(){
      float z=texture2D(zMap,vUv).r;
      float dist=clipRange.x*clipRange.y/mix(clipRange.y,clipRange.x,z);
      float coc=smoothstep(focus+.65,focus+6.,dist);
      vec3 c=texture2D(picture,vUv).rgb;
      vec2 dx=vec2(px.x*5.,0.),dy=vec2(0.,px.y*6.5);
      vec3 l=texture2D(soft,vUv-dx).rgb,r=texture2D(soft,vUv+dx).rgb;
      vec3 a=texture2D(soft,vUv-dy).rgb,b=texture2D(soft,vUv+dy).rgb;
      vec3 glow=(shine(l)+shine(r)+shine(a)+shine(b))*.25;
      vec3 blur=texture2D(soft,vUv).rgb*.5+(l+r+a+b)*.125;
      c=mix(c,blur,.73*coc);
      vec3 streak=shine(texture2D(soft,vUv-3.*dx).rgb)+shine(texture2D(soft,vUv+3.*dx).rgb);
      c+=.29*glow+.049*streak;
      float y=dot(c,vec3(.2126,.7152,.0722));
      c*=mix(vec3(.76,.96,1.),vec3(1.08,.99,.9),smoothstep(.08,.69,y));
      c=c*(1.29*c+.83)/(c*(1.02*c+.26)+.98);
      vec2 edge=vUv-.5;
      c*=1.-.61*dot(edge,edge);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const quad=new FullScreenQuad(down);
  return {
    draw(scene:T.Scene,camera:T.PerspectiveCamera,focus:number){
      const w=gl.domElement.width,h=gl.domElement.height;
      frame.setSize(w,h);
      plate.setSize(Math.max(1,w>>2),Math.max(1,h>>2));
      pixel.set(1/w,1/h);
      uniforms.clipRange.value.set(camera.near,camera.far);
      uniforms.focus.value=focus;
      gl.setRenderTarget(frame);
      gl.render(scene,camera);
      gl.setRenderTarget(plate);
      quad.material=down;
      quad.render(gl);
      gl.setRenderTarget(null);
      quad.material=print;
      quad.render(gl);
    },
    release(){
      // The depth and MSAA attachments have no use during the actual sortie.
      frame.setSize(1,1);plate.setSize(1,1);
    },
    dispose(){
      frame.dispose();plate.dispose();down.dispose();print.dispose();quad.dispose();
    }
  };
}
