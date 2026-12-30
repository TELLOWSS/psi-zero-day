// Ground units are retained for all gameplay. The perspective division on the
// overlay is the restriction of the camera projection to the ground plane.
export const pitch=.59;
export const depth=(y:number)=>y/.78;
export const compress=depth(pitch);
export function projection(width:number,height:number,intro=0){
  const tilt=pitch-.23*intro;
  const elevation=Math.sqrt(1-tilt*tilt);
  const convergence=width>height?.46:.25;
  const overscan=1/(1-convergence/2);
  const distance=elevation/(convergence*tilt);
  return {
    width:overscan,height:overscan/depth(tilt),distance,pitch:tilt,
    fov:360/Math.PI*Math.atan(.5/distance),
    transform:`matrix3d(${overscan},0,0,0,0,${overscan},0,${-overscan*convergence/height},0,0,1,0,0,0,0,1)`
  };
}