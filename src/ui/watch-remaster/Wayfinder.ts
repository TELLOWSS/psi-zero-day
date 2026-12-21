import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';
import {milestoneState} from '../../engine/watch-expedition';

// The guide and contact test share the same world-space point and radius.
export function wayfinder(scene:T.Scene){
  const group=new T.Group();scene.add(group);
  const tint=new T.Color(),progress={value:0},clock={value:0};
  const disc=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{tint:{value:tint},progress,clock},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float progress,clock;
      void main(){
        float r=length(p);
        if(r>1.)discard;
        float az=fract(atan(p.x,p.y)/6.283185+1.);
        float tick=step(.77,fract(az*32.))*step(.78,r)*step(r,.9);
        float rim=smoothstep(.93,.96,r);
        float arc=step(az,progress)*step(.73,r)*step(r,.9);
        float center=1.-smoothstep(.021,.042,abs(abs(p.x)+abs(p.y)-.18));
        float wave=1.-smoothstep(.0,.05,abs(r-fract(clock*.6)*.7));
        vec3 light=mix(tint,vec3(1.),max(center,arc));
        gl_FragColor=vec4(light,min(1.,.125+.14*r+.14*wave+.52*tick+arc+rim+center));
        #include <colorspace_fragment>
      }`
  }));
  disc.rotation.x=-Math.PI/2;group.add(disc);
  const arrow=new T.Shape();
  arrow.moveTo(-.27,-.18);arrow.lineTo(0,.02);arrow.lineTo(.27,-.18);
  arrow.lineTo(.27,-.045);arrow.lineTo(0,.17);arrow.lineTo(-.27,-.045);arrow.closePath();
  const path=new T.InstancedMesh(new T.ShapeGeometry(arrow).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0xffdc62,transparent:true,depthWrite:false}),32);
  path.frustumCulled=false;group.add(path);
  const pose=new T.Object3D();
  return (g:WestGate,t:number)=>{
    const route=g.expedition,node=route?.active;
    group.visible=!!node;
    if(!route||!node)return;
    const {distance,inside,opensIn,wait}=milestoneState(node,g.player,g.time);
    disc.position.set(node.x,.097,node.z);
    disc.scale.setScalar(node.radius);
    tint.setHex(inside&&!wait&&!opensIn?0x36ffb2:0xffc633);
    progress.value=route.progress/(node.seconds??1);clock.value=t;
    const dx=node.x-g.player.x,dz=node.z-g.player.z;
    path.count=0;
    pose.rotation.y=Math.atan2(-dx,-dz);
    path.material.opacity=.82+.16*Math.cos(t*4);
    for(let d=.65;d<distance-node.radius-.1&&path.count<32;d+=.75){
      pose.position.set(g.player.x+dx*d/distance,.104,g.player.z+dz*d/distance);
      pose.updateMatrix();path.setMatrixAt(path.count++,pose.matrix);
    }
    path.instanceMatrix.needsUpdate=true;
  };
}
