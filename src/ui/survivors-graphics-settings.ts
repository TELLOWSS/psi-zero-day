export type GraphicsMode='smooth'|'recommended'|'vivid';
export const GRAPHICS_KEY='psi.survivors.graphics_v1';
export const GRAPHICS_PROFILES={
 smooth:{pixelRatio:1,particles:.35},
 recommended:{pixelRatio:1.5,particles:.65},
 vivid:{pixelRatio:2,particles:1},
} as const;

export interface GraphicsProbe {
 readonly deviceMemory?:number;
 readonly hardwareConcurrency?:number;
 readonly coarsePointer?:boolean;
 readonly reducedMotion?:boolean;
 readonly viewportMin?:number;
 readonly renderer?:string;
}

const LOW_END_GPU=/swiftshader|llvmpipe|software|mali-t|mali-g3|mali-g5|adreno(?:\s*\(tm\))?[\s_-]*(3\d\d|4\d\d|5\d\d|61\d|62\d)|powervr|apple gpu.*a(9|10|11)\b/i;

/**
 * Picks a safe default graphics tier for devices without a manual preference.
 * Keeps mid/low-end mobile and software WebGL on 'smooth' while allowing
 * capable hardware to run 'recommended' (users may opt into 'vivid' anytime).
 */
export function detectAutoGraphicsMode(probe:GraphicsProbe):GraphicsMode {
 if(probe.reducedMotion)return 'smooth';
 if(probe.renderer&&LOW_END_GPU.test(probe.renderer))return 'smooth';
 if(typeof probe.deviceMemory==='number'&&probe.deviceMemory>0&&probe.deviceMemory<=3)return 'smooth';
 if(typeof probe.hardwareConcurrency==='number'&&probe.hardwareConcurrency>0&&probe.hardwareConcurrency<=4)return 'smooth';
 if(probe.coarsePointer){
  if(typeof probe.deviceMemory==='number'&&probe.deviceMemory>0&&probe.deviceMemory<=4)return 'smooth';
  return 'recommended';
 }
 return 'recommended';
}

function probeDevice():GraphicsProbe {
 if(typeof window==='undefined')return {};
 const nav=typeof navigator==='undefined'?undefined:navigator as Navigator&{deviceMemory?:number};
 let renderer:string|undefined;
 try{
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
  if(gl){
   const ext=gl.getExtension('WEBGL_debug_renderer_info');
   if(ext)renderer=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'');
   gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
 }catch{/* hardware probing is optional */}
 return {
  deviceMemory:nav?.deviceMemory,
  hardwareConcurrency:nav?.hardwareConcurrency,
  coarsePointer:window.matchMedia?.('(pointer: coarse)').matches,
  reducedMotion:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  viewportMin:Math.min(window.innerWidth||0,window.innerHeight||0)||undefined,
  renderer,
 };
}

export function readGraphicsMode(raw:string|null):GraphicsMode {
 return raw==='smooth'||raw==='vivid'?raw:'recommended';
}

let current:GraphicsMode|undefined;
let source:'manual'|'auto'='auto';
const listeners=new Set<()=>void>();

export function getGraphicsSource():'manual'|'auto' {
 getGraphicsMode();
 return source;
}

export function getGraphicsMode():GraphicsMode {
 if(!current){
  try{
   const raw=localStorage.getItem(GRAPHICS_KEY);
   if(raw==='smooth'||raw==='recommended'||raw==='vivid'){current=raw;source='manual';}
   else{current=detectAutoGraphicsMode(probeDevice());source='auto';}
  }catch{current='recommended';source='auto';}
 }
 return current;
}

export function setGraphicsMode(mode:GraphicsMode):void {
 current=mode;source='manual';
 try{localStorage.setItem(GRAPHICS_KEY,mode);}catch{/* Session setting remains available. */}
 for(const listener of listeners)listener();
}

export function subscribeGraphics(listener:()=>void):()=>void {
 listeners.add(listener);return ()=>{listeners.delete(listener);};
}
