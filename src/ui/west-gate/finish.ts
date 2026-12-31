import * as T from 'three';

// Project the stage's concrete grain along the dominant face of each panel.
// Local coordinates keep chips and dirt fixed as the wheels and body move.
export function weathering(){
  // Keep paint visible until the surface texture has decoded.
  const pending=new Set<T.MeshPhongMaterial>();
  function attach(material:T.MeshPhongMaterial){
    material.map=grain;material.bumpMap=grain;material.bumpScale=.85;
    material.needsUpdate=true;
  }
  const grain=new T.TextureLoader().load('/watch-remaster/floor.webp',()=>{
    pending.forEach(attach);pending.clear();
  });
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  const treated=new WeakSet<T.BufferGeometry>();
  function apply(root:T.Object3D){
    root.traverse(o=>{
      if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshPhongMaterial))return;
      const g=o.geometry;
      if(!treated.has(g)){
        const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
        for(let i=0;i<p.count;i++){
          const top=Math.abs(n.getY(i))>.65,side=Math.abs(n.getX(i))>.65;
          uv.setXY(i,(side?p.getZ(i):p.getX(i))/126,(top?p.getZ(i):p.getY(i))/126);
        }
        treated.add(g);
      }
      if(grain.image)attach(o.material);else pending.add(o.material);
      o.material.specular.setHex(0x465668);o.material.shininess=38;
    });
  }
  return {apply,dispose(){pending.clear();grain.dispose()}};
}

export function makeBeam(root:T.Object3D,color:number){
  const geo=new T.ConeGeometry(1,1,24,1,true);
  geo.translate(0,-.5,0);
  const shaft=new T.Mesh(geo,new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{tint:{value:new T.Color(color)}},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform vec3 tint;
      void main(){
        float level=.21*pow(v.y,2.)*(.87+.13*sin(v.x*60.));
        gl_FragColor=vec4(tint,level);
      }`
  }));
  root.add(shaft);
  return shaft;
}

export function gasSource(scene:T.Scene,map:T.Texture){
  const root=new T.Group();
  scene.add(root);
  const bottle=new T.Mesh(new T.CylinderGeometry(8,8,32,12),new T.MeshPhongMaterial({color:0xaabd42}));
  bottle.position.y=17;bottle.castShadow=true;root.add(bottle);
  const head=new T.Mesh(new T.CylinderGeometry(3,7,6,12),new T.MeshPhongMaterial({color:0x647184}));
  head.position.y=36;root.add(head);
  const vapor=Array.from({length:9},()=>{
    const cloud=new T.Sprite(new T.SpriteMaterial({map,color:0x97e474,transparent:true,depthWrite:false}));
    root.add(cloud);return cloud;
  });
  return {root,vapor,bottle,head};
}