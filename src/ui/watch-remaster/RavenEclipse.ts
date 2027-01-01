import * as T from 'three';
import {Parts} from './parts';
import {transformation,ease,type RavenClip} from './RavenPerformance';

// Each vane folds at its own root, foremost feather first.
export function eclipseRig(root:T.Object3D){
  const fan=new T.Group();root.add(fan);
  const vanes=Array.from({length:14},(_,n)=>{
    const side=n%2?1:-1,i=n>>1,h=1.27-i*.088;
    const group=new T.Group(),inlay=new Parts();
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([
      0,0,0, -.073,.51,0, 0,.41,.053, .084,.65,0, .038,1,0, .162,h,.018
    ],3));
    geo.setIndex([0,2,1,0,3,2,1,2,4,2,3,4,4,3,5]);geo.computeVertexNormals();
    const shell=new T.Mesh(geo,new T.MeshStandardMaterial({color:i%2?0x244166:0x2c1b37,side:T.DoubleSide,metalness:.52,roughness:.29}));
    group.add(shell);
    inlay.hose([[0,0,0],[.082,.65,0],[.162,h,.018]],.006,i%3?0x85faff:0xffd386);
    inlay.line([0,.41,.054],[.038,1,0],.009,0xa5e6ff);
    inlay.build(group,true);fan.add(group);
    group.position.set(.116*side,1.33-i*.031,-.31-i*.02);
    return {group,side,i};
  });
  const orbits=new Parts();
  orbits.rim(0,0,0,.99,.008,0xffc074);
  orbits.rim(0,0,0,1.025,.002,0x7defff);
  for(let i=0;i<72;i++){
    const a=Math.PI*i/36;
    orbits.box(Math.sin(a),Math.cos(a),0,.007,i%6?.025:.089,.008,0xffe4ba,0,-a);
  }
  const sun=orbits.build(fan,true);sun.position.set(0,1.4,-.78);
  const flakes=new T.InstancedMesh(new T.OctahedronGeometry(.007),new T.MeshBasicMaterial({color:0xadfaff}),112);
  flakes.frustumCulled=false;fan.add(flakes);
  const tmp=new T.Object3D();
  return (age:number|undefined,reduced:boolean)=>{
    fan.visible=age!==undefined;
    if(age===undefined)return;
    const {wings}=transformation(age);
    for(const {i,side,group} of vanes){
      const k=ease(wings,.055*i,.67+.055*i);
      group.scale.set(side*k,k,k);
      group.rotation.set(-.31+.14*k,.25*side,-side*(1.7-k*(1.21-.268*i)));
    }
    sun.rotation.z=reduced?0:age*.41;sun.scale.setScalar(ease(age,1.22,2.17));
    flakes.visible=!reduced;
    if(reduced)return;
    for(let i=0;i<flakes.count;i++){
      const k=(i*.618+age*(.41+.09*Math.sin(i)))%1,a=i*13.3+age*1.41;
      const r=(.35+.97*k)*(.51+wings);
      tmp.position.set(Math.cos(a)*r,.72+k*1.93,Math.sin(a)*r);
      tmp.scale.set(1,2.8,1).multiplyScalar(Math.sin(k*Math.PI));tmp.rotation.z=a;
      tmp.updateMatrix();flakes.setMatrixAt(i,tmp.matrix);
    }
    flakes.instanceMatrix.needsUpdate=true;
  };
}

export function filmShot(camera:T.PerspectiveCamera,clip:RavenClip,reduced:boolean){
  const {age:t,kind}=clip,portrait=camera.aspect<.8;
  let yaw=0,y=1.16,cy=1.37,r=portrait?Math.max(4.7,2.5/camera.aspect):4.05;
  camera.fov=portrait?53:43;
  if(!reduced&&kind==='eclipse'){
    if(t<.98){
      y=1.894;cy=1.985-.104*t;r=(portrait?1.15:.88)-.17*t;
      camera.fov=portrait?40:30;yaw=-.23+.32*t;
    }else if(t<1.65){
      const k=ease(t,.98,1.65);
      y=1.45+.26*k;cy=1.19+.29*k;r=portrait?2.54:1.91;yaw=-.82+.54*k;
    }else{
      const k=ease(t,1.65,2.48);
      yaw=-.33+.58*k-.17*ease(t,2.4,3.25);r=(portrait?Math.max(3.4,2.15/camera.aspect):2.81)+1.09*k;
      y=1.36;cy=.76+.36*k;
    }
  }else if(!reduced)yaw=-.63+.31*t;
  camera.position.set(Math.sin(yaw)*r,cy,5+Math.cos(yaw)*r);
  camera.lookAt(0,y,5);camera.updateProjectionMatrix();
  return Math.hypot(r,cy-y);
}
