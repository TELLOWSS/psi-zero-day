import * as T from 'three';
import {Parts, red} from '../watch-remaster/parts';

const ink=0x101820, tyre=0x161921,steel=0x677e90,silver=0xb8c8cf,yellow=0xff9b16;
const sides=[-1,1], half=Math.PI/2;

// Mesh colour batches are shared across instances. Only axles, suspension and
// warning beacons move independently of the chassis.
export function vehicle(boss:boolean){
  const root=new T.Group(),cab=new T.Group(),body=new Parts(),lamps=new Parts(),alarm=new Parts();
  root.add(cab);
  const paint=boss?yellow:0xe95c13;
  body.box(0,15,0,52,13,88,ink);
  body.plate(0,28,29,61,28,38,paint);
  body.plate(0,45,27,56,20,31,0x133047);
  body.plate(0,56,27,61,5,36,paint);
  body.box(0,30,49,29,18,3,ink);
  for(let i=0;i<5;i++)body.box(0,23+i*3.4,51,27,1.3,1,steel);
  body.box(0,14,49,64,9,8,steel);
  body.box(0,52,43,59,2,2,ink);
  body.box(0,45,43,2,17,2,ink);
  body.box(0,59,28,39,2,18,0x674225);
  for(let x=-14;x<16;x+=4)body.box(x,60,28,1.5,1.5,16,ink);
  const wheel=new Parts();
  wheel.tube(0,0,0,12,12,11,tyre,0,half);
  for(const s of sides){
    wheel.tube(5.6*s,0,0,7,7,1,steel,0,half);
    wheel.tube(6.3*s,0,0,4,4,1,ink,0,half);
    for(let j=0;j<6;j++)wheel.box(6.8*s,Math.cos(j*1.047)*5,Math.sin(j*1.047)*5,1,1,1,silver);
    body.box(s*25,31,48,10,9,4,ink);
    lamps.box(s*25,32,50.4,8,5,1,0xfff5d1);
    body.box(s*28,46,39,3,19,3,paint);
    body.box(s*28,46,15,3,18,3,paint);
    body.box(s*28,46,25,1.4,18,1.5,ink);
    body.box(s*31,34,22,1,2,7,ink);
    body.box(s*31,29,32,1,3,21,0xffe3ba);
    body.box(s*33,24,29,9,3,33,0x2e3745);
    body.line([s*6,39,44],[s*21,44,44],1.25,ink);
    body.box(s*18,39,45,17,1.4,1,ink,0,s*.13);
    lamps.box(s*28,26,50,6,2,2,0xff8008);
    for(let j=0;j<3;j++){
      body.box(s*32.5,11+4*j,10,7,1.3,9,steel);
      body.box(s*31,32+j*4,13,.8,1.9,3,ink);
    }
    for(let j=0;j<5;j++)body.box(s*34,19,-44+j*10,3,4,7,j%2?0xf1e2b8:0xdb3614);
    body.tube(s*29,36,4,1,1.5,29,steel);
    body.box(s*32,18,-44,12,14,2,tyre);
    body.box(s*33,46,37,10,2,2,ink);
    body.box(s*38,46,37,3,10,6,steel);
    body.box(s*27,40,2,5,30,5,ink);
    body.tube(s*27,56,2,2.2,2.5,8,silver);
    alarm.tube(s*20,61,40,2.8,3.5,6,red);
    lamps.box(s*23,19,-46,11,4,3,red);
    for(let j=0;j<5;j++)body.box(s*(4+j*6),14,53.3,3,9,1,ink,0,s*.42);
  }
  for(let j=0;j<14;j++){
    const a=j*Math.PI/7;
    wheel.box(0,12*Math.cos(a),12*Math.sin(a),11.3,1.6,2.3,0x29303a,a);
  }
  const master=wheel.build(root);
  const wheels=sides.flatMap(s=>(boss?[-35,-9,31]:[-28,31]).map((z,i)=>{
    const w=i===0&&s===-1?master:master.clone();root.add(w);w.position.set(s*28,13,z);return w;
  }));
  if(boss){
    // Open tipper with double flanges, reinforcing ribs and aggregate.
    body.box(0,26,-23,68,7,55,0x9d5015);
    for(const s of sides){
      body.box(s*32,41,-23,4,28,56,paint);
      body.box(s*32,56,-23,7,3,61,0xffc141);
      for(let z=-48;z<=4;z+=10)body.box(s*34,40,z,4,31,3,0xbc6811,-.17);
    }
    for(const z of [-50,4])body.box(0,41,z,68,31,5,paint);
    body.box(0,62,9,72,4,17,paint);
    for(const s of sides){
      body.box(33*s,57,-21,6,2,60,0x8c500f);
      body.box(34*s,35,-24,3,9,45,0x2b3035);
      for(let i=0;i<5;i++)body.box(36*s,35,-42+i*9,2,9,4,0xf7b334,-.43);
      body.box(24*s,46,-55,13,8,2,ink);
      lamps.box(24*s,46,-56,10,4,2,red);
    }
    body.box(0,51,-54,47,3,2,steel);
    body.box(0,40,-55,25,13,3,ink);
    for(let j=0;j<3;j++)body.box(0,36+j*4,-57,20,2,1,steel);
    for(let i=0;i<28;i++)body.box((i%5-2)*10,39+Math.sin(i*21)*6,-43+Math.floor(i/5)*8,13,16,12,i%2?0x45515c:steel,i,i*2);
    for(let x=-30;x<=30;x+=10)body.box(x,42,-54,4,25,3,0xbd6210);
  }else{
    body.box(0,30,-20,53,20,43,steel);
    for(const s of sides)body.box(s*17,37,-20,5,10,45,yellow);
    body.box(0,41,-20,51,3,44,ink);
    for(let i=0;i<4;i++)body.tube(-18+i*12,48,-21,5,5,45,silver,half);
  }
  body.build(cab);lamps.build(cab,true);
  const beacon=alarm.build(cab,true);
  return {root,wheels,cab,beacon};
}

// Unprotected workers receive a helmet and green signal when the engine
// transfers them from the active risk list to the evacuation route.
export function crew(){
  const root=new T.Group(),torso=new T.Group(),coat=new Parts(),helmet=new Parts();
  root.add(torso);
  coat.tube(0,9,0,10,8,20,0xe85a12);
  coat.oval(0,18,0,12,5,7,0x27334a);
  coat.tube(0,5,0,9.2,9,3,0xffefac);
  coat.tube(0,0,0,9.1,9,3,ink);
  coat.oval(0,26,1,7.4,9,7,0xc08b68);
  coat.oval(0,30,-.5,7.6,6,7.6,0x261e20);
  coat.oval(0,26,-3,7.1,7,5.6,0x261e20);
  coat.plate(0,26,6.5,13,3,2.8,0x152235);
  coat.plate(0,22,6,10,5,4,silver);
  helmet.oval(0,31,0,8.7,6.8,8.7,0xffbc17);
  helmet.oval(0,30,1,9.4,1.5,10.6,0xffce25);
  for(const s of sides){
    for(const z of [-1,1])coat.box(s*5,13,z*7.6,2.6,15,2,0xffed9b,0,s*-.13);
    coat.box(s*6,14,0,3,12,12,0xff7517);
  }
  coat.oval(0,17,.01,11.8,5.6,7.8,0xdb611f);
  coat.plate(0,11,-8,12,5,1.6,0x1a3342);
  coat.box(0,11,-9,9,1.3,.6,0xcce2e8);
  coat.box(0,11,8,1,17,1.6,ink);
  coat.plate(0,0,8,6,3,1.4,steel);
  for(const s of sides){
    coat.oval(s*7.1,25,0,1.15,2.2,1.2,0xc08b68);
    coat.plate(s*9,1,1,4,6,7,ink);
    coat.plate(s*6,9,8,5.8,5,1.7,0xb84312);
    coat.tube(s*6,10,9,1,1,.7,silver,Math.PI/2);
    helmet.box(s*5,34,.6,1.1,1.7,10,0xffc348);
  }
  coat.build(torso);
  const hat=helmet.build(torso);
  const limbs=sides.map(s=>{
    const hip=new T.Group(),knee=new T.Group(),arm=new T.Group();
    torso.add(hip,arm);hip.add(knee);
    hip.position.x=4.7*s;knee.position.y=-14;arm.position.set(11*s,17,0);
    const a=new Parts(),b=new Parts(),c=new Parts();
    a.tube(0,-7,0,5.1,4,15,0x25374b);
    a.plate(s*3.6,-7,0,3,6,8,0x344d63);
    a.oval(0,-14,2,4.2,4,4.1,ink);a.build(hip);
    b.plate(0,-6,0,8,15,9,0x314058);b.box(0,-8,0,8.2,2,9.2,steel);
    b.plate(0,-13,2,9,7,14,ink);b.build(knee);
    c.oval(0,-1,0,4.4,5,5,0x405875);c.tube(0,-7,0,4.3,3.6,13,0x455771);c.tube(0,-6,0,4.3,4.3,1.6,0xf9e39a);c.plate(0,-15,5,7,7,14,0x344259,-.3);
    c.oval(0,-13,11,3.4,3.1,3.9,0xe9a645);c.build(arm);
    return {s,hip,knee,arm};
  });
  return {root,torso,hat,limbs};
}

export function animateCrew(rig:ReturnType<typeof crew>,step:number,safe:boolean,moving:boolean){
  rig.hat.visible=safe;
  rig.torso.position.y=30+(moving?Math.sin(step*2)*1.6:0);
  rig.torso.rotation.x=safe?.19:.1;
  rig.torso.rotation.y=moving?Math.cos(step)*.14:0;
  for(const {s,hip,knee,arm} of rig.limbs){
    const swing=moving?s*Math.sin(step):0;
    hip.rotation.x=-.16-.63*swing;knee.rotation.x=.22+Math.max(0,-s*Math.cos(step))*(moving?.85:0);
    arm.rotation.set(.7*swing-.1,0,s*.17);
  }
}