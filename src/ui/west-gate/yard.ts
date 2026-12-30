import * as T from 'three';
import {Parts,ice,amber} from '../watch-remaster/parts';
import type {TerrainObject} from '../../domain/survivors-terrain';

import {depth} from './projection';
const dark=0x192535,steel=0x596f83,silver=0xaeBDC8,brass=0xd89426;
const sides=[-1,1];

// Transparent light pools and contact shadows are projected onto the floor.
// Reuse one radial texture for all instances and all colours.
export function radial(){
  const size=64, data=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    const r=Math.hypot(i%size-31.5,Math.floor(i/size)-31.5)/32;
    data.set([255,255,255,255*Math.pow(Math.max(0,1-r*r),3)],i*4);
  }
  const texture=new T.DataTexture(data,size,size);
  texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
  return texture;
}
export function pool(scene:T.Object3D,map:T.Texture,color:number,w:number,h:number,opacity:number){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
    color,map,transparent:true,opacity,depthWrite:false,
    blending:color===0?T.NormalBlending:T.AdditiveBlending
  }));
  mesh.rotation.x=-Math.PI/2;scene.add(mesh);mesh.position.y=1;
  return mesh;
}

export function structure(o:TerrainObject){
  const root=new T.Group(),p=new Parts(),l=new Parts();
  const w=o.width,d=depth(o.height);
  root.position.set(o.x+w/2,0,depth(o.y)+d/2);
  if(o.kind==='pillar'){
    p.box(0,6,0,w,12,d,steel);
    // Rebar cage with cross ties, anchor shoes and four corner guard rails.
    for(const s of sides){
      for(let i=-1;i<=1;i++){
        p.tube(16*i,102,s*(d/2-15),1.45,1.45,24+(i+1)*4,0x6d4931);
        p.tube(s*(w/2-15),102,16*i,1.45,1.45,23+(1-i)*4,0x60402c);
      }
      for(const y of [94,107]){
        p.box(0,y,s*(d/2-16),w-28,1.1,1.1,0x513928);
        p.box(s*(w/2-16),y,0,1.1,1.1,d-28,0x513928);
      }
      for(const t of sides){
        p.box(s*(w/2-11),13,t*(d/2-12),19,4,18,0x243140);
        p.tube(s*(w/2-13),17,t*(d/2-13),2,2,5,silver);
      }
    }
    p.box(0,48,0,w-11,80,d-12,0x758290);
    p.box(0,89,0,w-9,3,d-10,0xabb0b2);
    for(const s of sides){
      for(const z of sides){
        p.box(s*(w/2-6),34,z*(d/2-6),12,62,12,brass);
        for(let y=18;y<60;y+=17)p.box(s*(w/2-6),y,z*(d/2-6),12.5,7,12.5,dark);
        p.tube(s*(w/2-15),101,z*(d/2-15),2.4,2.7,29,0x644035);
        l.box(s*(w/2-6),67,z*(d/2-6),10,3,10,amber);
      }
      for(const y of [28,71]){
        p.box(0,y,0,w-6,3,d-8,steel);
        for(const x of [-23,0,23])p.box(x,y,s*(d/2-3),6,6,3,dark);
      }
    }
    for(let i=-2;i<=2;i++)p.box(i*11,91,0,1,1,d-12,0x88919a);
    l.build(root,true);
  }else if(o.kind==='cover'){
    // A strapped rack of galvanized pipe on timber sleepers.
    for(const x of [-.33,.33])p.box(x*w,4,0,14,8,d,0x945829);
    for(let i=-2;i<=2;i++){
      p.tube(0,16,i*14,6.8,6.8,w,silver,0,Math.PI/2);
      for(const s of sides)p.tube(s*w/2,16,i*14,5.5,5.5,1,dark,0,Math.PI/2);
    }
    for(const x of [-.32,.32])p.box(x*w,16,0,5,17,d-3,brass);
  }else{
    for(let i=0;i<29;i++)p.box(((i*17)%31/31-.5)*(w-18),6+(i%4)*3,((i*7)%19/19-.5)*(d-18),
      17+i%11,11,15+i%9,[0x725b4b,0xa6a49c,0x85786e,0x515665][i%4]!,i,i*2,i*.31);
    for(const s of sides)p.line([-w*.46,24,s*28],[w*.47,25,-s*18],4,0x773f30);
  }
  p.build(root);
  return root;
}

export function equipment(tower:boolean,map:T.Texture){
  const root=new T.Group(),p=new Parts(),l=new Parts();
  if(tower){
    for(const s of sides){
      p.line([0,40,0],[s*17,1,12],3,steel);
      p.box(s*14,60,0,25,18,10,dark,-.34,0,s*.23);
      for(const y of [57,62])l.box(s*14,y,6,20,3,2,0xfff6d5,-.34,0,s*.23);
      const halo=new T.Sprite(new T.SpriteMaterial({map,color:0xffbd63,blending:T.AdditiveBlending,depthWrite:false,opacity:.75}));
      root.add(halo);halo.position.set(s*14,60,9);halo.scale.set(84,69,1);
    }
    p.line([0,40,0],[0,1,-17],3,steel);
    p.tube(0,33,0,2.4,3,57,brass);p.box(0,52,0,46,3,6,steel);
    p.plate(0,8,0,24,14,14,dark);l.box(0,10,8,12,3,2,amber);
    l.build(root,true);
  }else{
    p.tube(0,21,0,17,17,42,0xcf4319);
    for(const y of [2,15,29,42])p.tube(0,y,0,17.8,17.8,2,0x422f2c);
    p.tube(0,43,0,16,16,1,0xed6124);
    p.tube(9,44,-5,3,3,3,steel);
    for(const s of sides){
      p.box(0,22,s*17,10,10,1,0xfaf1cd,0,.785);
      p.box(0,22,s*17.7,5,5,1,dark,0,.785);
    }
  }
  if(tower){
    p.hose([[-9,52,1],[-18,39,-3],[-9,15,-6],[5,7,-6]],1.1,dark);
    for(const s of sides){
      p.box(s*14,61,-6,19,13,6,steel);
      for(let i=-3;i<=3;i++)p.box(s*14+i*2.5,61,-10,1,13,4,dark);
      p.box(s*17,1,12,9,2,6,dark);
      p.box(s*14,70,0,25,1.5,15,steel);
    }
  }else{
    for(const s of sides){
      p.tube(0,21+s*14,0,17.3,17.3,2.2,0xf9842b);
      p.box(s*17,22,0,2,7,10,0xffe7a0);
      p.box(0,35,17*s,14,3,1,0xffe2ba);
      p.tube(s*8,44,s*6,2,2,2,steel);
    }
  }
  p.build(root);return root;
}

export function perimeter(scene:T.Scene,map:T.Texture){
  const frame=new Parts(), lights=new Parts();
  for(const s of sides){
    const x=s<0?-18:1418,c=s<0?amber:ice;
    for(let j=0;j<11;j++){
      const z=j*132;
      frame.box(x,45,z,30,90,8,steel);
      frame.box(x,44,z,32,17,10,brass);
      frame.line([x,5,z],[x,84,z+132],5,steel);
      for(const y of [12,78])frame.box(x,y,z+66,9,10,132,steel);
      if(j%2===0){
        lights.box(x-s*13,91,z,15,7,29,c);
        pool(scene,map,c,320,300,.35).position.set(x,1,z);
      }
    }
    for(let i=0;i<5;i++)frame.tube(x+s*(35+i*15),12,depth(450),7,7,1680,i%2?steel:dark,Math.PI/2);
    for(let i=0;i<6;i++){
      const cx=50+i*256,cz=s<0?-80:depth(900)+94;
      if(i===2||i===3)continue;
      const paint=(i+(s+1)/2)%2?0x904021:0x224561;
      frame.box(cx,42,cz,242,84,106,paint);
      for(let k=-110;k<120;k+=12){
        frame.box(cx+k,85,cz,5,3,101,paint);
        frame.box(cx+k,42,cz-s*53,5,80,4,paint);
      }
      for(const dx of sides)frame.box(cx+dx*118,43,cz,7,87,110,steel);
      lights.box(cx,51,cz-s*56,27,4,4,c);
    }
    for(let j=0;j<35;j++){
      const x0=20+j*40;
      if(x0>600&&x0<800)continue;
      frame.box(x0,3,s<0?3:depth(900)-3,40,6,9,dark);
      frame.box(x0,6,s<0?3:depth(900)-3,16,2,10,brass,0,0,.36);
    }
  }
  // Recessed drainage runs and low rail lamps follow the playable perimeter.
  for(const s of sides){
    const x=s<0?22:1378;
    frame.box(x,.35,depth(450),21,1,depth(900),dark);
    for(let i=0;i<128;i++)frame.box(x,1,i*9,17,1.1,3,steel);
    for(let i=0;i<10;i++){
      const z=61+i*113;
      frame.box(x,4,z,29,9,23,dark);
      lights.box(x,9,z,18,2,5,s<0?amber:ice);
      for(const j of sides)frame.box(x+s*16,16,z+7*j,4,23,4,brass);
    }
    // Suspended power bus and catenary lead, kept outside collision lanes.
    for(let i=0;i<9;i++){
      const z=i*132;
      frame.hose([[x+34*s,83,z],[x+41*s,61,z+65],[x+34*s,83,z+132]],2.1,0x121a21);
    }
  }
  frame.build(scene);lights.build(scene,true);
  // Rail-mounted travelling hoist and suspended spreader north of the gate.
  const rail=new Parts(),hoist=new T.Group(),block=new Parts();
  for(const y of [53,94])rail.box(700,y,-58,1600,8,20,brass);
  for(let x=-50;x<1480;x+=55)rail.line([x,55,-58],[x+55,93,-58],7,brass);
  rail.build(scene);
  block.plate(0,73,0,124,57,62,0x9b4c19);
  for(const s of sides)block.box(s*42,36,0,4,75,5,dark);
  block.box(0,9,0,152,14,16,0xffad32);
  block.build(hoist);scene.add(hoist);
  return (time:number)=>hoist.position.set(700+Math.sin(time*.2)*470,0,-50);
}
