import * as T from 'three';
import {rainFilm} from './rain-film';
import {depth} from './projection';

// Static particle buffers; closed-form motion stays locked to the mission clock.
export function storm(scene:T.Scene){
  const clock={value:0};
  const drops=new Float32Array(1800*6);
  for(let i=0;i<1800;i++)for(let j=0;j<2;j++){
    const k=i*6+j*3;
    drops[k]=(i*7919%1601)-100;
    drops[k+1]=i*613%601;
    drops[k+2]=(i*3989%2003)-230;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(drops,3));
  const rain=new T.LineSegments(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{clock},
    vertexShader:`
      uniform float clock;
      varying float alpha;
      void main(){
        float end=mod(float(gl_VertexID),2.);
        vec3 p=position;
        p.y=mod(p.y-clock*(690.+mod(p.x,221.)),601.)+end*22.;
        p.x+=p.y*.22;
        alpha=(.035+.19*end)*(1.-smoothstep(280.,601.,p.y));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.57,.8,1.,alpha);}`
  }));
  rain.frustumCulled=false;scene.add(rain);
  const ripples=new T.InstancedMesh(new T.RingGeometry(.89,1,16),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,color:0xc6eaff,opacity:.22,blending:T.AdditiveBlending
  }),128);
  ripples.frustumCulled=false;scene.add(ripples);
  const ring=new T.Object3D();ring.rotation.x=-Math.PI/2;
  return (t:number,density:number)=>{
    rain.visible=ripples.visible=density>0;
    if(!rain.visible)return;
    clock.value=t;geo.setDrawRange(0,Math.floor(1800*density)*2);
    ripples.count=Math.floor(128*density);
    for(let i=0;i<ripples.count;i++){
      const age=t*2.25+i*.619,n=i+Math.floor(age)*43,f=age%1;
      ring.position.set((n*113)%1399,1,depth((n*593)%901));
      ring.scale.setScalar(f*10);ring.updateMatrix();
      ripples.setMatrixAt(i,ring.matrix);
      ripples.setColorAt(i,new T.Color().setScalar((1-f)*.9));
    }
    ripples.instanceMatrix.needsUpdate=true;
    if(ripples.instanceColor)ripples.instanceColor.needsUpdate=true;
  };
}

// Keep the original floor UVs exactly registered to the campaign coordinates.
// Wet aggregate catches the moving inspection light and the light towers.
export function concrete(scene:T.Scene,image:HTMLImageElement,night:boolean){
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  const surface=new T.MeshPhongMaterial({map,shininess:night?29:8,
    specular:night?0x263d51:0x141519,bumpMap:map,bumpScale:night?2.1:.55});
  const deck=new T.Mesh(new T.PlaneGeometry(1400,depth(900)),surface);
  deck.receiveShadow=true;deck.rotation.x=-Math.PI/2;
  deck.position.set(700,0,depth(450));scene.add(deck);
  const surround=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.MeshPhongMaterial({color:0x172432}));
  surround.rotation.x=-Math.PI/2;surround.position.set(700,-3,depth(450));scene.add(surround);
  const film=night?rainFilm(scene,deck,surround):undefined;
  return {film,dispose(){map.dispose();film?.dispose()}};
}