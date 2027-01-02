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
      soft.set(.41,v.y*.57+.25,Math.cos(a)).normalize();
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
    shader.vertexShader=(limbs?'attribute float pattern;':'')+'varying vec2 cutUV;varying vec3 cutCoord;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncutUV=uv;cutCoord='+(limbs?'vec3(uv,pattern)':'position')+';');
    const pattern=limbs?`
      float seam=-1.;
      if(cutCoord.z>1.5)seam=1.;
      else if(cutCoord.z>.5){
        float h=cutCoord.y+.02*cos(cutCoord.x*6.283);
        float strap=min(abs(cutCoord.y-.489),abs(cutCoord.y-.602))-.03;
        seam=min(strap,min(h-.362,.726-h));
      }
    `:`
      float y=cutCoord.y;
      float x=abs(cutCoord.x);
      float bodice=min(y-.343-1.83*x,cutCoord.z-.009);
      float shoulder=min(cutCoord.x-.045,y-.494+.16*cutCoord.x);
      float seam=max(y-.558,max(bodice,shoulder));
    `;
    shader.fragmentShader=(atlas?'uniform sampler2D tailoring;':'')+'uniform float ravenTier,ravenHeat; varying vec2 cutUV;varying vec3 cutCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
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
      diffuseColor.rgb=mix(diffuseColor.rgb,trim,piping*(cutCoord.z>.5?.035:.72));
      vec2 weave=cutCoord.xy*vec2(1330.,1770.);
      diffuseColor.rgb*=1.+.13*sin(weave.x)*sin(weave.y)*(1.-smoothstep(1.,4.,length(fwidth(weave))));
      totalEmissiveRadiance+=ravenHeat*vec3(.14,.65,1.)*(piping+.53*border)*(1.-skin);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.435,.232,.209),skin);
      ${atlas&&limbs?`
        // Cylindrical arm and leg panels use the fabric grain of the original
        // gauntlet. The contact seam darkens where a strap compresses the skin.
        float a=cutCoord.x*6.283;
        vec2 textile=vec2(162.+34.*sin(a)+64.*cutCoord.y,932.-189.*cutCoord.y);
        vec3 grain=texture2D(tailoring,vec2(textile.x/1024.,1.-textile.y/1536.)).rgb;
        diffuseColor.rgb+=grain*.48*(1.-skin)*(1.-piping);
        diffuseColor.rgb*=1.-.29*skin*exp(-abs(seam)*49.);
        diffuseColor.rgb+=skin*vec3(.018,.011,.01)*cos(a);
        if(cutCoord.z>1.5){
          float cap=smoothstep(.64,.97,cutCoord.y);
          float bounce=.5+.5*cos(a+.57);
          float hollow=(1.-smoothstep(.68,.91,cutCoord.y))*(1.-smoothstep(-.91,-.25,sin(a)));
          diffuseColor.rgb=mix(vec3(.322,.16,.136),vec3(.366,.193,.162),bounce);
          diffuseColor.rgb*=1.-.32*hollow-.13*exp(-abs(cutCoord.y-.115)*24.);
          float sheen=.5+.5*cos(a-.52);
          diffuseColor.rgb*=.89+.18*sheen;
          totalEmissiveRadiance+=diffuseColor.rgb*(.19+.22*cap+.14*bounce);
          totalEmissiveRadiance+=vec3(.062,.035,.037)*pow(bounce,6.);
        }else if(cutCoord.z>.5){
          float fy=622.-(cutCoord.y-.934)*249.;
          vec2 leg=vec2(306.+38.*sin(a),fy)/vec2(640.,960.);
          vec3 leather=texture2D(tailoring,vec2(leg.x,1.-leg.y)).rgb;
          diffuseColor.rgb=mix(diffuseColor.rgb,leather,.8*smoothstep(.74,.78,cutCoord.y));
          totalEmissiveRadiance+=diffuseColor.rgb*.34;
        }
      `:atlas?`
        // The tailoring UV chart uses the same dart layout as the sculpt.
        // Blend around the side seams into leather and the back panels.
        vec3 fabric=texture2D(tailoring,cutUV).rgb;
        float phi=atan(cutCoord.x,cutCoord.z-.04*exp(-pow(abs(y-.398)/.091,2.)));
        float chart=smoothstep(-2.12,-1.89,phi)*(1.-smoothstep(1.,1.66,phi));
        // Continue the far panel around the armhole with matching leather.
        float sideSeam=smoothstep(.79,1.24,phi);
        float inset=smoothstep(.464,.489,y);
        vec3 panel=mix(vec3(.019,.012,.023),vec3(.316,.168,.134),inset);
        fabric=mix(fabric,panel,sideSeam);
        float farShoulder=smoothstep(.53,.86,phi)*smoothstep(.459,.54,y);
        fabric=mix(fabric,vec3(.308,.161,.135),farShoulder);
        float back=smoothstep(1.48,1.99,abs(phi));
        fabric=mix(fabric,vec3(.023,.015,.027),back*(1.-smoothstep(.431,.512,y)));
        chart*=smoothstep(.014,.058,y)*(1.-smoothstep(.56,.613,y));
        float lacing=abs(phi+1.7+.14*cos(y*12.));
        fabric=mix(fabric,vec3(.014,.009,.014),smoothstep(1.52,1.83,-phi)*(1.-smoothstep(.4,.51,y)));
        fabric+=vec3(.064,.006,.012)*(1.-smoothstep(.01,.032,lacing));
        float exposed=smoothstep(.12,.26,fabric.r)*smoothstep(.055,.124,fabric.g);
        float dyed=smoothstep(.024,.18,fabric.r-fabric.g*2.);
        if(ravenTier>.5)fabric=mix(fabric,trim,.72*dyed*(1.-exposed));
        skin=mix(skin,exposed,chart);
        diffuseColor.rgb=mix(diffuseColor.rgb,fabric,chart);
        float underJaw=smoothstep(.601,.699,y);
        diffuseColor.rgb*=1.-.51*underJaw;
        float grain=sin(1460.*cutCoord.x)*sin(1924.*cutCoord.y);
        diffuseColor.rgb*=1.+grain*.1*(1.-skin)*(1.-smoothstep(.0002,.002,fwidth(y)));
        totalEmissiveRadiance+=chart*diffuseColor.rgb*.56;
      `:''}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.59,.9,skin);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor*=.62*(1.-skin);
    `);
    if(atlas&&!limbs)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.27+totalEmissiveRadiance*.29,.76*chart);
      #include <opaque_fragment>
    `);
  };
  return (form:number,power=0)=>{tier.value=form;heat.value=power};
}
