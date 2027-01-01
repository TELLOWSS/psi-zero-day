import * as T from 'three';

// Cut the pattern in rest space, before animation. The insert boundaries
// stay attached to each sleeve and thigh when the skeleton bends.
export function finishSuit(mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,limbs=false,atlas?:T.Texture){
  const {geometry,material}=mesh;
  if(limbs){
    const panel=mesh.userData.panels as Record<string,number>;
    const ids=new Float32Array(geometry.getAttribute('position').count);
    const entries=Object.entries(panel);
    entries.forEach(([id,start],i)=>{
      const kind=id.startsWith('thigh')?1:id==='armL'?2:0;
      ids.fill(kind,start,entries[i+1]?.[1]??ids.length);
    });
    // Smooth the inward half of the exposed deltoid into the collarbone.
    // Average the split UV seam as well, so there is no frontal light stripe.
    const n=geometry.getAttribute('normal'),uv=geometry.getAttribute('uv');
    const v=new T.Vector3(),soft=new T.Vector3();
    for(let i=0;i<ids.length;i++){
      if(ids[i]!==2)continue;
      const a=uv.getX(i)*2*Math.PI,h=uv.getY(i);
      const strength=T.MathUtils.smoothstep(h,.62,.86)*(1-T.MathUtils.smoothstep(Math.sin(a),-.72,.34));
      v.fromBufferAttribute(n,i);
      if(uv.getX(i)===0||uv.getX(i)===1)v.x=0;
      soft.set(.19,v.y*.55+.21,Math.cos(a)).normalize();
      v.lerp(soft,.83*strength).normalize();
      n.setXYZ(i,v.x,v.y,v.z);
    }
    geometry.setAttribute('pattern',new T.BufferAttribute(ids,1));
  }
  const tier={value:0},heat={value:0};
  material.userData.finished=true;
  material.customProgramCacheKey=()=>limbs?'raven-limbs':'raven-bodice';
  material.onBeforeCompile=shader=>{
    if(atlas)shader.uniforms.tailoring={value:atlas};
    shader.uniforms.ravenTier=tier;shader.uniforms.ravenHeat=heat;
    shader.vertexShader=(limbs?'attribute float pattern;':'')+'varying vec3 cutCoord;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncutCoord='+(limbs?'vec3(uv,pattern)':'position')+';');
    const pattern=limbs?`
      float seam=-1.;
      if(cutCoord.z>1.5)seam=1.;
      else if(cutCoord.z>.5){
        float h=cutCoord.y+.021*cos(cutCoord.x*6.283);
        float strap=min(abs(h-.452),abs(h-.531))-.027;
        seam=min(strap,min(cutCoord.y-.28,.675-cutCoord.y));
      }
    `:`
      float y=cutCoord.y;
      float x=abs(cutCoord.x);
      float bodice=min(y-.343-1.83*x,cutCoord.z-.009);
      float shoulder=min(cutCoord.x-.045,y-.494+.16*cutCoord.x);
      float side=min(.095-abs(y-.212),x-.083-.41*abs(y-.2));
      float seam=max(y-.579,max(side,max(bodice,shoulder)));
    `;
    shader.fragmentShader=(atlas?'uniform sampler2D tailoring;':'')+'uniform float ravenTier,ravenHeat; varying vec3 cutCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${pattern}
      float edgeWidth=max(.0015,fwidth(seam)*.65);
      float skin=smoothstep(-edgeWidth,edgeWidth,seam);
      float piping=1.-smoothstep(.006,.009+edgeWidth,abs(seam+.008));
      vec3 trim=ravenTier<1.5?vec3(.44,.006,.025):ravenTier<2.5?vec3(.54,.85,1.):vec3(.98,.51,.128);
      vec3 silk=ravenTier<1.5?vec3(.195,.004,.018):ravenTier<2.5?vec3(.087,.18,.32):vec3(.103,.019,.164);
      float border=1.-smoothstep(.002,.003+edgeWidth,abs(seam+.033));
      if(ravenTier>.5){
        float stripe=1.-smoothstep(.025,.14,abs(seam+.045));
        diffuseColor.rgb=mix(diffuseColor.rgb,silk,.85*stripe+.13);
        diffuseColor.rgb=mix(diffuseColor.rgb,trim,border*.81);
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,trim,piping);
      vec2 weave=cutCoord.xy*vec2(1330.,1770.);
      diffuseColor.rgb*=1.+.13*sin(weave.x)*sin(weave.y)*(1.-smoothstep(1.,4.,length(fwidth(weave))));
      totalEmissiveRadiance+=ravenHeat*vec3(.14,.65,1.)*(piping+.53*border)*(1.-skin);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.302,.257),skin);
      ${atlas&&limbs?`
        // Cylindrical arm and leg panels use the fabric grain of the original
        // gauntlet. The contact seam darkens where a strap compresses the skin.
        float a=cutCoord.x*6.283;
        vec2 textile=vec2(162.+34.*sin(a)+64.*cutCoord.y,932.-189.*cutCoord.y);
        vec3 grain=texture2D(tailoring,vec2(textile.x/1024.,1.-textile.y/1536.)).rgb;
        diffuseColor.rgb+=grain*.48*(1.-skin)*(1.-piping);
        diffuseColor.rgb*=1.-.29*skin*exp(-abs(seam)*49.);
        diffuseColor.rgb+=skin*vec3(.018,.011,.01)*cos(a);
      `:atlas?`
        // Register the front panels with the waist, lapels and collar in the portrait.
        float center=548.-57.*smoothstep(.332,.592,y);
        float px=center+cutCoord.x*(985.+130.*smoothstep(.29,.42,y));
        float py=969.-y*931.-max(y-.43,0.)*161.;
        vec3 leather=texture2D(tailoring,vec2(px/1024.,1.-py/1536.)).rgb;
        float faceOn=smoothstep(.012,.087,cutCoord.z);
        float projection=faceOn*smoothstep(.01,.08,y)*(1.-smoothstep(.534,.578,y));
        float exposed=smoothstep(.134,.26,leather.r)*smoothstep(.046,.125,leather.g);
        float dyed=smoothstep(.018,.15,leather.r-leather.g*2.);
        vec3 pigment=leather*(1.-exposed*.34);
        if(ravenTier>.5) pigment=mix(pigment,trim,dyed*(1.-exposed)*.79);
        diffuseColor.rgb=mix(diffuseColor.rgb,pigment,projection*.97);
        totalEmissiveRadiance+=projection*pigment*.28;
        skin=mix(skin,exposed,projection);
        float underJaw=smoothstep(.616,.696,y);
        diffuseColor.rgb*=1.-.34*underJaw;
        diffuseColor.rgb+=skin*vec3(.013,.005,.003)*sin(x*2100.)*cos(y*1885.)*(1.-smoothstep(.0005,.003,fwidth(y)));
      `:''}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.45,.79,skin);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor*=1.-skin;
    `);
  };
  return (form:number,power=0)=>{tier.value=form;heat.value=power};
}
