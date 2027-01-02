import * as T from 'three';

// Skin the continuous torso and the fitted metalwork with the same rest pose.
// Vertices remain in the original pattern space for the portrait UV projection.
export function torsoSkin(pelvis:T.Bone,lumbar:T.Bone,ribs:T.Bone,neck:T.Bone){
  const bones=[pelvis,lumbar,ribs,neck];
  pelvis.updateWorldMatrix(true,true);
  const skeleton=new T.Skeleton(bones);
  return <M extends T.Material>(mesh:T.Mesh<T.BufferGeometry,M>)=>{
    const geometry=mesh.geometry,pos=geometry.getAttribute('position');
    const indices=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i);
      const lower=T.MathUtils.smoothstep(y,.07,.238);
      const upper=T.MathUtils.smoothstep(y,.239,.402);
      const throat=T.MathUtils.smoothstep(y,.597,.691);
      indices.set([0,1,2,3],4*i);
      weights.set([1-lower,lower-upper,upper-throat,throat],4*i);
    }
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
    geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    const skin=new T.SkinnedMesh(geometry,mesh.material);
    skin.castShadow=mesh.castShadow;skin.receiveShadow=mesh.receiveShadow;
    skin.frustumCulled=false;
    const parent=mesh.parent!;
    parent.remove(mesh);parent.add(skin);
    skin.updateWorldMatrix(true,false);
    skin.bind(skeleton,skin.matrixWorld);
    return skin;
  };
}

const down=new T.Vector3(0,-1,0);
const clamp=T.MathUtils.clamp;
// Two-link IK in actor space. Pole is a direction to the outside of the
// elbow or to the front of the knee. Clamp unreachable goals without stretching.
export class Chain {
  private start=new T.Vector3();
  private axis=new T.Vector3();
  private bend=new T.Vector3();
  private mid=new T.Vector3();
  private tip=new T.Vector3();
  private rotation=new T.Quaternion();
  private parentQ=new T.Quaternion();
  private q=new T.Quaternion();
  private endQ=new T.Quaternion();
  private m=new T.Matrix4();
  constructor(private upper:T.Bone,private lower:T.Bone,private end:T.Bone){}
  solve(inverse:T.Matrix4,goal:T.Vector3,pole:T.Vector3,weight:number,plant=false){
    if(weight<=0)return;
    const {upper,lower,end,start,axis,bend,mid,tip,q,parentQ,m}=this;
    upper.parent!.updateWorldMatrix(true,false);
    m.multiplyMatrices(inverse,upper.parent!.matrixWorld);
    parentQ.setFromRotationMatrix(m);
    start.copy(upper.position).applyMatrix4(m);
    const a=lower.position.length(),b=end.position.length();
    axis.subVectors(goal,start);
    const length=clamp(axis.length(),Math.abs(a-b)+.0001,a+b-.0001);
    if(axis.lengthSq()<1e-10)axis.copy(down);
    axis.normalize();
    const projected=(a*a-b*b+length*length)/(2*length);
    bend.copy(pole).addScaledVector(axis,-pole.dot(axis));
    if(bend.lengthSq()<1e-8){
      bend.set(Math.abs(axis.x)<.9?1:0,0,Math.abs(axis.x)<.9?0:1);
      bend.addScaledVector(axis,-bend.dot(axis));
    }
    bend.normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-projected*projected)));
    mid.copy(axis).multiplyScalar(projected).add(bend);
    tip.copy(axis).multiplyScalar(length).sub(mid);
    // Keep axial twist of the parent. Work in the solved upper bone's frame
    // before determining the hinge angle for the lower segment.
    q.setFromUnitVectors(down,mid.normalize().applyQuaternion(this.rotation.copy(parentQ).invert()));
    parentQ.multiply(q);
    upper.quaternion.slerp(q,weight);
    q.setFromUnitVectors(down,tip.normalize().applyQuaternion(this.rotation.copy(parentQ).invert()));
    lower.quaternion.slerp(q,weight);
    this.endQ.copy(parentQ).multiply(q).invert();
    if(plant)end.quaternion.slerp(this.endQ,weight);
  }
}

export function swordRig(actor:T.Group,hipRise:number,limbs:Array<{s:number;thigh:T.Bone;shin:T.Bone;ankle:T.Bone;arm:T.Bone;elbow:T.Bone;hand:T.Bone}>){
  const feet=limbs.map(l=>new Chain(l.thigh,l.shin,l.ankle));
  const arms=limbs.map(l=>new Chain(l.arm,l.elbow,l.hand));
  const inverse=new T.Matrix4(),goal=new T.Vector3(),pole=new T.Vector3();
  const palm=new T.Vector3(),grip=new T.Vector3(),aim=new T.Vector3();
  const toActor=new T.Matrix4(),base=new T.Quaternion();
  const hands=limbs.map(l=>l.hand);
  const offset=new T.Vector3(0,-.052,.02);
  function hold(i:number,where:T.Vector3,w:number){
    const hand=hands[i]!;
    // Refine the wrist once using the actual palm offset instead of placing
    // both wrists on the hilt. Reset before interpolation to avoid double blending.
    const l=limbs[i]!;
    const arm=rest[i]!,elbow=bent[i]!;
    arm.copy(l.arm.quaternion);elbow.copy(l.elbow.quaternion);
    pole.set(l.s*.74,-.86,-.38);
    goal.copy(where).addScaledVector(back,.05);
    for(let pass=0;pass<2;pass++){
      arms[i]!.solve(inverse,goal,pole,1);
      hand.updateWorldMatrix(true,false);
      toActor.multiplyMatrices(inverse,hand.matrixWorld);
      palm.copy(offset).applyQuaternion(base.setFromRotationMatrix(toActor));
      goal.copy(where).sub(palm);
    }
    l.arm.quaternion.copy(arm);l.elbow.quaternion.copy(elbow);
    arms[i]!.solve(inverse,goal,pole,w);
  }
  const rest=[new T.Quaternion(),new T.Quaternion()],bent=rest.map(()=>new T.Quaternion());
  const back=new T.Vector3(0,.4,-.92);
  return (move:number,u:number,pose:{x:number;y:number;z:number;weight:number;drive:number},ground:number,stance:number)=>{
    actor.updateWorldMatrix(true,false);inverse.copy(actor.matrixWorld).invert();
    for(let i=0;i<2;i++){
      const s=limbs[i]!.s;
      goal.set(s*(.148+.032*stance),.115,s*(.113+.078*stance));
      pole.set(s*.28,0,1);
      feet[i]!.solve(inverse,goal,pole,ground,true);
    }
    const w=pose.weight;
    if(!w)return;
    const both=move===5||move===9;
    const lift=both?Math.max(0,pose.y)*.285:0;
    const depth=move===3?.5:.319;
    const travel=both?.118:.223;
    // The hand leads the point. A thrust extends forward, a cut transfers
    // weight across the trunk, and a heavy cut brings both hands together.
    grip.set(-.046+pose.x*travel,
      1.268+hipRise+lift+.115*pose.y+.055*pose.drive,
      depth+.112*pose.drive-.05*Math.abs(pose.x));
    hold(0,grip,w);
    if(both){
      hands[0]!.updateWorldMatrix(true,false);
      grip.copy(offset).applyMatrix4(toActor.multiplyMatrices(inverse,hands[0]!.matrixWorld));
      aim.set(pose.x,pose.y,pose.z);
      grip.addScaledVector(aim,-.125);
      hold(1,grip,w*(1-T.MathUtils.smoothstep(u,.66,.91)));
    }
  };
}
