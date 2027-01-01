/**
 * Responsive floating virtual joystick math for touch screens.
 * - Deadzone suppresses tiny thumb jitter.
 * - Radius scales cleanly with screen size.
 * - Origin follows the thumb past maxRadius so reversing direction feels instant.
 */
export interface JoystickState {
  originX:number;
  originY:number;
  inputX:number;
  inputZ:number;
  thumbX:number;
  thumbY:number;
  maxRadius:number;
}

export function joystickRadius(viewportMin:number):number {
  const safe=Number.isFinite(viewportMin)&&viewportMin>0?viewportMin:390;
  return Math.round(Math.min(62,Math.max(40,safe*0.11)));
}

export function computeJoystickMove(
  originX:number,
  originY:number,
  clientX:number,
  clientY:number,
  viewportMin:number,
):JoystickState {
  const maxRadius=joystickRadius(viewportMin);
  const deadzone=Math.max(5,maxRadius*0.13);
  let ox=originX,oy=originY;
  let dx=clientX-ox,dy=clientY-oy;
  let dist=Math.hypot(dx,dy);

  // Pull anchor along when the thumb travels beyond maxRadius so turnbacks react immediately.
  if(dist>maxRadius){
    const excess=dist-maxRadius;
    ox+=(dx/dist)*excess;
    oy+=(dy/dist)*excess;
    dx=clientX-ox;
    dy=clientY-oy;
    dist=maxRadius;
  }

  if(dist<=deadzone){
    return {originX:ox,originY:oy,inputX:0,inputZ:0,thumbX:dx,thumbY:dy,maxRadius};
  }
  const normalized=Math.min(1,(dist-deadzone)/(maxRadius-deadzone));
  const ux=dx/dist,uy=dy/dist;
  return {
    originX:ox,
    originY:oy,
    inputX:ux*normalized,
    inputZ:uy*normalized,
    thumbX:ux*dist,
    thumbY:uy*dist,
    maxRadius,
  };
}

/**
 * Faster adaptive resolution scaling for mid/low-end mobile GPUs.
 * Drops first to 0.78 (disables shadow rig & shafts, switches lens to lite),
 * then to 0.62 if frames remain slower than ~27 FPS.
 */
export function nextAdaptiveScale(
  scale:number,
  slowCount:number,
  dt:number,
):{scale:number;slowCount:number;changed:boolean} {
  const isSlow=dt>0.036&&dt<0.3;
  const nextSlow=isSlow?slowCount+1:Math.max(0,slowCount-0.3);
  if(scale>0.8&&nextSlow>=10)return {scale:0.78,slowCount:0,changed:true};
  if(scale>0.64&&nextSlow>=14)return {scale:0.62,slowCount:0,changed:true};
  return {scale,slowCount:nextSlow,changed:false};
}
