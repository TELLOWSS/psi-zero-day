import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import type {GraphicsMode} from '../survivors-graphics-settings';

// Move the lens off-axis to leave the near half of the frame to the mission controls.
// The optical centre returns to the player before control passes to the tactical rig.
export function harborShot(time:number,aspect:number,still:boolean){
  const narrow=aspect<=.8?1:0;
  const motion=still?0:Math.sin(time*.34);
  const dolly=still?0:1-Math.exp(-time*.64);
  const distance=2.36-.17*dolly+.059*motion+1.08*narrow;
  const yaw=-.085+motion*.1+.11*dolly;
  return {
    x:Math.sin(yaw)*distance,z:Math.cos(yaw)*distance,
    y:1.55+.03*motion,focus:distance,aim:1.545-.738*narrow,
    offset:.225*(1-narrow)+.016*narrow,
    fov:36+17*narrow+8*(1-narrow)*(1-T.MathUtils.smoothstep(aspect,.8,1.35))
  };
}

export function harborBudget(compact:boolean,quality:GraphicsMode){
  return quality==='smooth'?720000:compact?1020000:quality==='vivid'?2100000:1480000;
}

// A single scene draw. The quarter-size plate carries both the defocused image
// and the light for the horizontal flare. During combat only the print and
// highlight response remain, preserving the full depth of the battlefield.
export function createHarborLens(gl:T.WebGLRenderer,compact:boolean){
  const frame=new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),
    samples:compact?0:Math.min(4,gl.capabilities.maxSamples)
  });
  const plate=new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace});
  const pixel=new T.Vector2();
  const uniforms={
    studio:{value:0},picture:{value:frame.texture},zMap:{value:frame.depthTexture},soft:{value:plate.texture},
    px:{value:pixel},clipRange:{value:new T.Vector2()},focus:{value:3},cinema:{value:1},lite:{value:0}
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
    uniform float focus,cinema,lite,studio;
    vec3 shine(vec3 c){return c*smoothstep(.5,.96,max(c.r,max(c.g,c.b)));}
    void main(){
      vec3 c=texture2D(picture,vUv).rgb;
      if(lite<.5){
        vec2 dx=vec2(px.x*5.,0.),dy=vec2(0.,px.y*6.);
        vec3 l=texture2D(soft,vUv-dx).rgb,r=texture2D(soft,vUv+dx).rgb;
        vec3 a=texture2D(soft,vUv-dy).rgb,b=texture2D(soft,vUv+dy).rgb;
        vec3 glow=(shine(l)+shine(r)+shine(a)+shine(b))*.25;
        if(cinema>.5){
          float z=texture2D(zMap,vUv).r;
          float dist=clipRange.x*clipRange.y/mix(clipRange.y,clipRange.x,z);
          float coc=smoothstep(focus+.38,focus+4.,dist);
          vec3 blur=texture2D(soft,vUv).rgb*.4+(l+r+a+b)*.15;
          c=mix(c,blur,.91*coc);
          if(studio>.5){
            float back=smoothstep(focus+.58,focus+1.45,dist);
            c*=mix(vec3(1.),vec3(.32,.26,.28),back);
          }
          vec3 streak=shine(texture2D(soft,vUv-3.*dx).rgb)+shine(texture2D(soft,vUv+3.*dx).rgb);
          c+=.038*streak;
        }
        c+=mix(.135,.23,cinema)*glow;
      }
      // A common blue-black toe and warm shoulder for both cuts and gameplay.
      float y=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(y),c,.83+.12*smoothstep(.23,.82,y));
      c*=mix(vec3(.77,.95,1.02),vec3(1.08,1.,.91),smoothstep(.045,.57,y));
      c=c*(1.68*c+.58)/(c*(1.15*c+.25)+1.);
      vec2 edge=vUv-.5;
      c*=1.-mix(.55,.87,cinema)*dot(edge,edge);
      float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      c+=vec3(.001,.0024,.004)+dither*(.002+.009*sqrt(y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const quad=new FullScreenQuad(down);
  return {
    draw(scene:T.Scene,camera:T.PerspectiveCamera,focus:number|undefined,lite=false,studio=false){
      uniforms.studio.value=studio?1:0;
      const w=gl.domElement.width,h=gl.domElement.height;
      frame.setSize(w,h);
      plate.setSize(Math.max(1,w>>2),Math.max(1,h>>2));
      pixel.set(1/w,1/h);
      uniforms.clipRange.value.set(camera.near,camera.far);
      uniforms.focus.value=focus??0;
      uniforms.cinema.value=focus===undefined?0:1;
      uniforms.lite.value=lite?1:0;
      gl.setRenderTarget(frame);
      gl.render(scene,camera);
      if(!lite){
        gl.setRenderTarget(plate);
        quad.material=down;
        quad.render(gl);
      }
      gl.setRenderTarget(null);
      quad.material=print;
      quad.render(gl);
    },
    dispose(){
      frame.dispose();plate.dispose();down.dispose();print.dispose();quad.dispose();
    }
  };
}
