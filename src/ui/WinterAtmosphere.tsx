import {useEffect,useRef} from 'react';

interface Flake {
  x:number;
  y:number;
  r:number;
  vx:number;
  vy:number;
  alpha:number;
  phase:number;
  warm:boolean;
}

/**
 * Ultra-lightweight 2D canvas snowfall and lantern dust overlay.
 * Deliberately avoids WebGL so the launcher leaves GPU contexts free for
 * Signal Watch / Guard 3D modes and stays cool on mobile WebViews.
 */
export function WinterAtmosphere({enabled}:{enabled:boolean}){
  const canvasRef=useRef<HTMLCanvasElement|null>(null);

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas||!enabled||typeof window==='undefined')return;
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(reduced)return;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;

    let width=0;
    let height=0;
    let flakes:Flake[]=[];
    let raf=0;
    let last=0;
    let hidden=document.hidden;

    const seed=(w:number,h:number)=>{
      const compact=w<760;
      const count=compact?24:42;
      flakes=Array.from({length:count},(_,i)=>{
        const depth=i%3; // 0: distant dust, 1: mid snow, 2: soft near flake
        const warm=i%7===0;
        return {
          x:warm?w*(0.62+Math.random()*0.38):Math.random()*w,
          y:warm?Math.random()*h*0.58:Math.random()*h,
          r:warm?1.2+Math.random()*1.8:depth===0?0.9+Math.random()*0.7:depth===1?1.5+Math.random()*1.1:2.3+Math.random()*1.6,
          vx:(warm?-6:-(10+depth*9))*(0.65+Math.random()*0.7),
          vy:warm?4+Math.random()*8:(16+depth*16)*(0.7+Math.random()*0.6),
          alpha:warm?0.18+Math.random()*0.28:depth===0?0.18+Math.random()*0.18:depth===1?0.26+Math.random()*0.24:0.16+Math.random()*0.18,
          phase:Math.random()*Math.PI*2,
          warm,
        };
      });
    };

    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      width=Math.max(1,Math.round(rect.width));
      height=Math.max(1,Math.round(rect.height));
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*dpr);
      canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      seed(width,height);
    };

    const step=(now:number)=>{
      if(hidden){raf=0;return;}
      const dt=last?Math.min(0.05,(now-last)/1000):0.016;
      last=now;
      ctx.clearRect(0,0,width,height);
      const t=now*0.001;
      for(const f of flakes){
        f.x+=(f.vx+Math.sin(t*0.85+f.phase)*6)*dt;
        f.y+=f.vy*dt;
        if(f.y>height+8){f.y=-8;f.x=Math.random()*(width+40);}
        if(f.x<-12){f.x=width+12;}
        const twinkle=f.warm?0.72+0.28*Math.sin(t*2.1+f.phase):1;
        ctx.beginPath();
        ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
        ctx.fillStyle=f.warm
          ?`rgba(255,210,145,${(f.alpha*twinkle).toFixed(3)})`
          :`rgba(225,238,255,${f.alpha.toFixed(3)})`;
        ctx.fill();
      }
      raf=window.requestAnimationFrame(step);
    };

    const onVisibility=()=>{
      hidden=document.hidden;
      if(hidden&&raf){window.cancelAnimationFrame(raf);raf=0;last=0;}
      else if(!hidden&&!raf){raf=window.requestAnimationFrame(step);}
    };

    resize();
    window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',onVisibility);
    raf=window.requestAnimationFrame(step);

    return ()=>{
      if(raf)window.cancelAnimationFrame(raf);
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',onVisibility);
      ctx.clearRect(0,0,width,height);
    };
  },[enabled]);

  if(!enabled)return null;
  return <canvas ref={canvasRef} className="rg-atmosphere" aria-hidden="true"/>;
}
