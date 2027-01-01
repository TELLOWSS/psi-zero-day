import * as T from 'three';

// Cut the pattern in rest space, before animation. The insert boundaries
// stay attached to each sleeve and thigh when the skeleton bends.
export function finishSuit(mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,limbs=false){
  const {geometry,material}=mesh;
  if(limbs){
    const panel=mesh.userData.panels as Record<string,number>;
    const ids=new Float32Array(geometry.getAttribute('position').count);
    const entries=Object.entries(panel);
    entries.forEach(([id,start],i)=>{
      const kind=id.startsWith('thigh')?1:id==='armL'?2:0;
      ids.fill(kind,start,entries[i+1]?.[1]??ids.length);
    });
    geometry.setAttribute('pattern',new T.BufferAttribute(ids,1));
  }
  const tier={value:0},heat={value:0};
  material.userData.finished=true;
  material.customProgramCacheKey=()=>limbs?'raven-limbs':'raven-bodice';
  material.onBeforeCompile=shader=>{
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
      float seam=max(side,max(bodice,shoulder));
    `;
    shader.fragmentShader='uniform float ravenTier,ravenHeat; varying vec3 cutCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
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
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.372,.279),skin);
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
