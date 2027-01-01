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
  material.userData.finished=true;
  material.customProgramCacheKey=()=>limbs?'raven-limbs':'raven-bodice';
  material.onBeforeCompile=shader=>{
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
      float shoulder=min(cutCoord.x-.042,y-.5+.038*cutCoord.x);
      float side=min(.095-abs(y-.212),x-.083-.41*abs(y-.2));
      float seam=max(side,max(bodice,shoulder));
    `;
    shader.fragmentShader='varying vec3 cutCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${pattern}
      float edgeWidth=max(.0015,fwidth(seam)*.65);
      float skin=smoothstep(-edgeWidth,edgeWidth,seam);
      float piping=1.-smoothstep(.006,.009+edgeWidth,abs(seam+.008));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.006,.021),piping);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.372,.279),skin);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.45,.79,skin);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor*=1.-skin;
    `);
  };
}
