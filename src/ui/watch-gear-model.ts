import * as T from 'three';
import {Parts} from './watch-remaster/parts';
import {drone} from './watch-remaster/models';
import {kitIds,type KitId} from './watch-gear-index';

const black=0x142437,rubber=0x08131d,metal=0x607589,silver=0xb9ccd4,white=0xe2edf0,orange=0xff822b,blue=0x218cc2;
const half=Math.PI/2;
const sides=[-1,1];
// Units are local to each chassis. The camera fits the completed bounds.
export function instrument(id:KitId){
 const root=new T.Group(),p=new Parts(),l=new Parts(),idx=kitIds.indexOf(id);
 const special=idx>=12&&idx<=18||id.startsWith('legend')||idx>=37;
 const glow=[0x62edff,0xffb551,0x98ffbd,0xe396ff,0x72ccff][idx%5]!;
 const shell=special?0xe4b34d:[orange,blue,white,0x48bcac][idx%4]!;
 function bolts(x:number,y:number,z:number){
   for(const s of sides){
     p.tube(s*x,y,z,.049,.049,.05,silver,half);
     p.box(s*x,y,z+.03,.06,.011,.01,rubber,0,.7);
   }
 }
 function vents(x:number,y:number,z:number){
   for(let i=-2;i<=2;i++)p.box(x+i*.125,y,z,.066,.24,.038,rubber,0,-.24);
 }
 function eye(x:number,y:number,z:number,r:number){
   p.tube(x,y,z,r,r,.27,black,half);
   p.tube(x,y,z+.145,r*.84,r*.84,.04,silver,half);
   p.tube(x,y,z+.177,r*.7,r*.7,.044,rubber,half);
   l.tube(x,y,z+.21,r*.53,r*.53,.045,glow,half);
   l.oval(x-r*.14,y+r*.15,z+.234,r*.14,r*.12,.018,white);
 }
 function ring(r:number,y:number,c:number,count=24){
   for(let i=0;i<count;i++){
     const a=i*2*Math.PI/count;
     p.box(Math.sin(a)*r,y,Math.cos(a)*r,6.35*r/count,.105,.12,i%4?c:silver,0,0,a);
   }
 }
 function tower(x:number,z:number,h:number){
   p.tube(x,h/2,z,.13,.2,h,black);
   for(let i=1;i<6;i++)p.tube(x,h*i/7,z,.26,.21,.115,silver);
   l.tube(x,h-.08,z,.21,.21,.11,glow);
   p.oval(x,h+.11,z,.2,.18,.2,shell);
 }
 function foot(){
   p.plate(0,-.2,0,1.8,.42,1.46,black);
   p.box(0,.04,0,1.66,.12,1.32,shell);
   for(const s of sides)for(const t of sides)p.box(s*.78,-.35,t*.58,.32,.29,.37,metal);
   vents(0,-.21,.736);bolts(.65,-.22,.74);
   l.box(0,.055,.676,.8,.046,.04,glow);
 }
 if(id==='safety_drone'||id==='hunter_swarm'){
   for(let i=0;i<(special?3:1);i++){
     const d=drone(false,true,i);root.add(d);
     if(i){d.scale.setScalar(.58);d.position.set(i===1?-1.12:1.12,.58,-.4)}
   }
   return root;
 }
 if(id==='radio_boost'||id==='relay_scanner'||id==='shift_boost'){
   p.plate(0,0,0,1.32,2,.69,black);p.plate(0,.07,.32,1.14,1.76,.16,shell);
   p.box(0,.41,.43,.98,.62,.09,rubber);
   for(let i=-4;i<=4;i++)l.box(.092*i,.37,.49,.053,.13+.27*Math.abs(Math.sin(i*2+idx)),.02,glow);
   for(let i=0;i<5;i++)p.box(0,-.1-i*.09,.423,.79,.042,.038,black);
   for(const s of sides){p.tube(s*.38,1,0,.146,.146,.35,metal);p.box(s*.67,.02,0,.1,.63,.33,rubber)}
   bolts(.42,-.67,.425);p.tube(-.38,1.56,0,.045,.09,1.04,black);
   if(id==='relay_scanner')eye(0,-.32,.44,.43);
   if(id==='shift_boost')for(const s of sides)tower(s*.84,0,1.45);
   l.tube(-.38,2.08,0,.06,.06,.07,glow);
 }else if(id==='extinguisher'||id==='cryo_blizzard'){
   for(const s of special?sides:[0]){
     const x=s*.52;
     p.tube(x,0,0,.48,.48,1.72,special?blue:0xdb3826);p.oval(x,.86,0,.48,.28,.48,special?white:0xdb3826);
     for(const y of [-.83,-.56,.56])p.tube(x,y,0,.505,.505,.115,black);
     p.box(x,0,.47,.47,.78,.04,white);p.box(x,.2,.5,.4,.15,.025,special?blue:0xcd3320);
     p.tube(x,1.2,0,.14,.14,.3,metal);p.box(x+.11,1.39,0,.72,.09,.15,rubber,0,.17);
     eye(x,1.16,.17,.16);
   }
   p.hose([[0,1.21,0],[.86,1.1,0],[1.04,.15,0],[.87,-.23,.23]],.069,rubber);
   p.tube(.87,-.31,.28,.1,.24,.54,metal,-.32);
 }else if(id==='floodlight'||id==='relay_split'||id==='relay_storm'){
   for(let i=0;i<3;i++){const a=i*2.094;p.line([0,.24,0],[Math.sin(a)*.83,-.95,Math.cos(a)*.83],.1,metal)}
   p.tube(0,.29,0,.09,.12,1.38,silver);p.tube(0,.29,0,.17,.17,.3,shell);
   const n=id==='relay_storm'?3:2;
   for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*1.02;
     p.plate(x,1,0,.99,.78,.49,shell);p.box(x,1,.26,.84,.63,.07,black);
     if(id==='floodlight')for(const s of sides)for(const t of sides)l.box(x+s*.19,1+t*.133,.31,.329,.21,.04,0xffecb7);
     else eye(x,1,.28,.35);
     p.box(x,.55,0,.18,.26,.18,black);
   }
   p.box(0,.48,0,n,.1,.17,black);
 }else if(id==='cone_trap'||id==='emf_barricade'){
   for(const s of special?sides:[0]){
     const x=s*1.12;
     p.plate(x,-.07,0,1.57,.23,1.57,rubber);
     for(let i=0;i<5;i++)p.tube(x,.19+i*.32,0,.53-i*.098,.628-i*.098,.32,i%2?white:orange);
     eye(x,.3,.53,.17);l.tube(x,1.67,0,.145,.145,.12,glow);
   }
   if(special)for(let i=0;i<3;i++)l.box(0,.56+i*.37,0,2.1,.05,.05,glow);
 }else if(id==='steel_boots'||id==='relay_boots'||id==='shift_boots'||id==='legend_boots'){
   for(const s of sides){
     const x=.52*s,z=.25*s;
     p.plate(x,0,z,.89,.68,1.74,black);p.plate(x,.54,z-.37,.86,1.26,1.02,metal);
     p.plate(x,.134,z+.56,.91,.55,.78,shell);
     p.plate(x,1.16,z-.36,.96,.24,1.1,rubber);
     for(let i=0;i<5;i++)p.box(x,-.35,z-.65+i*.33,.88,.14,.21,rubber);
     for(let i=0;i<3;i++)p.box(x,.54+i*.185,z+.16,.8,.087,.1,silver);
     l.box(x,1,z+.16,.66,.068,.07,glow);
     if(id!=='steel_boots')for(let j=0;j<(special?2:1);j++)eye(x+s*.43,.36+j*.44,z-.34,.24);
   }
 }else if(id==='safety_harness'||id==='relay_shield'||id.endsWith('aegis')){
   p.plate(0,0,0,1.65,1.87,.6,black);
   for(const s of sides){
     p.hose([[s*.6,.5,-.24],[s*.76,1.36,.02],[s*.59,.74,.41],[s*.24,-.75,.43]],.146,shell);
     p.plate(.43*s,.26,.39,.75,.94,.28,metal,0,s*.18);
     for(let j=0;j<3;j++)p.box(s*.46,.14+.17*j,.55,.56,.08,.053,shell,0,.18*s);
     p.plate(s*.87,.84,0,.61,.4,.87,shell,0,-.55*s);
   }
   p.box(0,-.59,.43,1.8,.26,.17,rubber);p.box(0,-.59,.54,.51,.33,.14,silver);
   bolts(.14,-.59,.615);eye(0,.13,.55,special?.43:.26);
   if(special)for(const s of sides)p.plate(s*1.05,0,.03,.33,1.62,.47,white,0,-s*.32);
 }else if(id==='data_chip'||id==='quick_reflexes'){
   p.plate(0,0,0,1.83,1.83,.38,black);p.box(0,0,.2,1.64,1.64,.07,0x176e72);
   for(const s of sides)for(let i=-3;i<=3;i++){
     p.box(s*.84,i*.182,.24,.39,.076,.09,0xf1be58);p.box(i*.182,s*.84,.24,.076,.39,.09,0xf1be58);
   }
   p.plate(0,0,.31,1.22,1.22,.25,metal);bolts(.47,.47,.45);bolts(.47,-.47,.45);
   if(id==='quick_reflexes')eye(0,0,.44,.51);
   else for(const s of sides)for(const t of sides)l.box(s*.19,t*.19,.45,.32,.32,.054,glow);
 }else if(id==='magnet_beacon'||id==='shift_scanner'||id==='satellite_broadcast'){
   foot();p.tube(0,.41,0,.15,.23,.84,metal);
   if(special){
     for(let j=0;j<5;j++)p.tube(0,.86+j*.1,0,.45+j*.22,.23+j*.22,.1,j%2?white:silver);
     for(const s of sides)p.line([s*1,1.29,0],[0,1.99,0],.054,black);
     l.oval(0,1.98,0,.15,.18,.15,glow);
   }else{
     p.box(0,.66,0,1.52,.47,.56,black);
     for(const s of sides){p.plate(s*.57,1.01,0,.46,1.07,.54,s<0?blue:0xe9493b);p.box(s*.57,1.62,0,.46,.21,.55,silver)}
     eye(0,.63,.26,.24);
   }
 }else if(['grouting_gun','hydraulic_ram','kit_boost','kit_capacitor','relay_salvo'].includes(id)){
   p.plate(0,0,0,1.02,.92,2,black);p.plate(0,.16,-.27,1.11,.84,1.4,shell);
   p.plate(0,-.52,-.61,.43,.97,.51,metal,-.26);p.box(0,-.19,-.15,.18,.53,.14,rubber);
   for(const s of sides)for(let i=0;i<6;i++)p.box(s*.564,.2,-.76+i*.18,.044,.35,.092,rubber,.31);
   const n=id==='relay_salvo'?3:id==='kit_capacitor'?2:1;
   for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*.59;
     p.tube(x,0,1.22,.24,.32,1.16,silver,half);
     for(let j=0;j<4;j++)p.tube(x,0,.93+j*.17,.32,.32,.094,j%2?shell:black,half);
     eye(x,0,1.82,id==='hydraulic_ram'?.49:.29);
   }
   if(id==='kit_boost')for(const s of sides)p.box(s*.4,.26,1.3,.13,.33,2,metal);
   p.box(0,.65,0,.46,.2,.61,rubber);l.box(0,.66,.32,.29,.076,.042,glow);
 }else{
   foot();
   const blade=id.endsWith('shield');
   const n=id==='plasma_grid'?4:id==='tesla_dome'?3:id.endsWith('split')?2:1;
   p.tube(0,.42,0,.41,.52,.77,metal);
   for(let i=0;i<4;i++)ring(.47,.21+.15*i,i%2?shell:black,12);
   for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n,x=n===1?0:.94*Math.cos(a),z=n===1?0:.94*Math.sin(a);
     p.line([0,.26,0],[x,.26,z],.18,metal);tower(x,z,special?1.78:1.46);
   }
   const loops=blade||id.endsWith('nova')||id==='relay_stasis';
   if(loops||special)ring(1.15,1.13,shell);
   if(loops&&special)ring(1.15,.64,metal);
   const count=blade?4:id==='kit_scanner'?8:id==='relay_repulse'?6:3;
   for(let i=0;i<count;i++){
     const a=i*2*Math.PI/count,x=Math.sin(a),z=Math.cos(a);
     if(blade)p.plate(1.32*x,1.18,1.32*z,.36,.108,1.5,white,0,0,a+.53);
     else if(id==='kit_scanner')p.tube(x,.44,z,.095,.17,.43,metal);
     l.box(x*.76,.8,z*.76,.22,.091,.1,glow,0,0,a);
   }
   if(id==='relay_boost'||id.endsWith('capacitor'))for(const s of sides)p.tube(.63*s,.65,0,.21,.21,1.2,shell);
 }
 // Function-specific attachments read from both the front and the side.
 if(id==='quick_reflexes'){
   for(const s of sides)p.plate(0,1.2*s,0,1.08,.67,.23,metal);
   for(const s of sides)for(let j=0;j<3;j++)p.box(0,s*(1.02+j*.19),.13,.93,.07,.06,black);
 }
 if(id==='relay_boost'||id==='relay_stasis'||id==='relay_repulse'){
   const n=id==='relay_repulse'?6:4;
   for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n,x=Math.sin(a),z=Math.cos(a);
     if(id==='relay_repulse'){
       p.plate(x,1,z,.57,.93,.14,metal,.46,0,a);
       l.box(1.22*x,1.42,1.22*z,.46,.09,.1,glow,0,0,a);
     }else if(id==='relay_stasis'){
       p.line([x,.24,z],[x*.38,2.02,z*.38],.14,white);
       l.oval(x*.38,2.03,z*.38,.1,.12,.1,glow);
     }else for(let j=0;j<5;j++)p.box(x*.69,.36+j*.18,z*.69,.75,.08,.33,silver,0,0,a);
   }
 }
 if(id==='relay_nova'||id==='legend_split'){
   for(const s of sides){
     p.plate(1.13*s,1,0,.24,1.62,.78,black,0,-s*.32);
     for(let j=0;j<4;j++)l.box(s*(.95+j*.1),.47+j*.31,.407,.15,.13,.07,glow);
   }
   l.oval(0,1.87,0,.33,.33,.33,glow);
 }
 if(id==='relay_aegis'||id==='safety_harness'){
   for(const s of sides){
     p.plate(.55*s,-.64,.59,.48,.53,.25,shell);
     p.box(.55*s,-.59,.73,.41,.068,.04,white);
     if(special)for(let j=0;j<3;j++)p.plate(s*(1.11+j*.2),.26+j*.23,-.27,.27,1.53,.24,metal,0,-s*.4);
   }
 }
 if(id==='shift_scanner'||id==='relay_scanner'){
   for(const s of sides)p.box(s*.9,.5,-.22,.14,1.67,.16,silver,0,-s*.22);
   for(let j=0;j<3;j++)p.box(0,1.1+j*.23,-.28,1.96-j*.19,.08,.2,shell);
 }
 if(id==='legend_shield')for(const s of sides)p.plate(.94*s,.72,0,.39,.12,2.16,shell,0,0,-s*.5);
 if(id==='legend_boots'||id==='shift_boots')for(const s of sides){
   for(let j=0;j<(special?3:2);j++)p.plate(s*(.95+j*.13),.49+j*.22,-.46+s*.25,.16,.49,1.22,special?white:orange,.53);
 }
 if(id==='relay_capacitor'||id==='emp_generator')for(const s of sides){
   p.hose([[s*.3,.19,-.3],[s*1.01,.54,-.23],[s*.98,1.16,0],[s*.26,1.26,0]],.066,black);
 }
 if(id==='satellite_broadcast')for(const s of sides)for(let j=0;j<3;j++){
   p.box(s*(.81+j*.31),.55,0,.3,.054,.94,blue);
   for(let k=-2;k<3;k++)p.box(s*(.81+j*.31),.585,k*.18,.295,.01,.012,white);
 }
 p.build(root);l.build(root,true);
 return root;
}

export function studio(canvas:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,100);
 const key=new T.DirectionalLight(0xfff2dc,2.3),rim=new T.DirectionalLight(0x8fdcff,3.1);
 key.position.set(3,5,4);rim.position.set(-4,3,-3);
 scene.add(key,rim,new T.HemisphereLight(0xe1f2ff,0x899bba,1.8));
 const pivot=new T.Group();scene.add(pivot);camera.position.z=8;
 let current:KitId|undefined;
 function release(){
   pivot.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}});
   pivot.clear();
 }
 return {
   draw(id:KitId,yaw=-.57,pitch=.32,zoom=1){
     if(current!==id){
       release();
       const model=instrument(id),bounds=new T.Box3().setFromObject(model);
       const size=bounds.getSize(new T.Vector3());
       model.position.sub(bounds.getCenter(new T.Vector3()));
       pivot.add(model);pivot.scale.setScalar(1.65/Math.max(size.x,size.y,size.z));current=id;
     }
     const w=canvas.clientWidth||320,h=canvas.clientHeight||320,dpr=Math.min(2,window.devicePixelRatio);
     if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w*dpr,h*dpr,false);
     camera.zoom=zoom;camera.left=-Math.max(1,w/h);camera.right=-camera.left;camera.top=Math.max(1,h/w);camera.bottom=-camera.top;camera.updateProjectionMatrix();
     pivot.rotation.set(pitch,yaw,0,'XYZ');renderer.render(scene,camera);
   },
   dispose(){release();renderer.dispose()}
 };
}
