import {discharge} from './survivors-weapon-light';
import {cinematicLook,drawCinematicContact,drawCinematicAccent,drawVfxCell} from './survivors-cinematic-vfx';
import {balancedFeedbackPool,feedbackCoreOwners} from './survivors-vfx-composition';
import {drawIndustrialContact} from './survivors-industrial-art';
import type { ProjectileFeedback } from '../domain/survivors-projectile-feedback';
import { drawProjectileLight, drawProjectileVfx, PROJECTILE_VFX } from './survivors-projectile-vfx';
import {drawUltimateRelease,ULTIMATE_RELEASE_DURATION} from './survivors-ultimate-release';
import {drawAuthoredDroneLaunch} from './survivors-authored-drone-launch';
import {drawAuthoredRadioLaunch,VOICE_LENS_RELEASE_DURATION} from './survivors-authored-radio-launch';

type Effect = { event: ProjectileFeedback; age: number; duration: number };
export const MAX_PROJECTILE_FEEDBACK = 64;

/** A bounded presentation pool; hit positions come only from confirmed engine events. */
export class ProjectileFeedbackLayer {
  private effects: Effect[] = [];
  private ultimateObscured=false;
  private heldUltimate(e:Effect):boolean {return this.ultimateObscured&&e.event.kind==='shout_shockwave'&&e.event.phase==='launch'&&!e.event.worker;}
  get size(): number { return this.effects.length; }
  clear(): void { this.effects.length = 0;this.ultimateObscured=false; }
  advance(dt: number,ultimateObscured=false): void {
    this.ultimateObscured=ultimateObscured;
    const delta = Math.max(0, Math.min(.25, dt));
    this.effects = this.effects.filter(e => { if(!this.heldUltimate(e))e.age += delta; return e.age < e.duration; });
  }
  ingest(events: readonly ProjectileFeedback[], busy = false,equipped:readonly string[]=[]): void {
    // Area effects can report many contacts in one tick. Keep one response per
    // projectile/phase/cell, while preserving separate worker confirmations.
    const seen = new Set<string>();
    for (const event of events) {
      const key = `${event.projectileId}:${event.phase}:${event.targetId??`${Math.floor(event.x/24)}:${Math.floor(event.y/24)}`}:${event.worker}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (busy && event.phase === 'release') continue;
      const duration = event.finishing&&!event.worker&&!event.blocked?.48:event.phase === 'launch' ? (event.kind==='shout_shockwave'?ULTIMATE_RELEASE_DURATION:
        event.kind==='radio'&&equipped.includes('voice_lens')?VOICE_LENS_RELEASE_DURATION:.14) : event.phase === 'impact' ? (event.critical ? .30 : .24) : .22;
      this.effects.push({event, age:0, duration});
    }
    this.effects=balancedFeedbackPool(this.effects,MAX_PROJECTILE_FEEDBACK,equipped,e=>this.heldUltimate(e));
  }
  draw(ctx: CanvasRenderingContext2D, reducedMotion = false, busy = false, cinematic?:{lightPower?:number;atlas?:HTMLImageElement;materialAtlas?:HTMLImageElement;metalAtlas?:HTMLImageElement;debrisAtlas?:HTMLImageElement;vaporAtlas?:HTMLImageElement;droneLaunchAtlas?:HTMLImageElement;hunterLaunchAtlas?:HTMLImageElement;radioLaunchAtlas?:HTMLImageElement;equipped:readonly string[];levels?:Partial<Record<ProjectileFeedback['kind'],number>>;flashStrength?:number}): void {
    let lights=0;
    const cores=feedbackCoreOwners(this.effects,cinematic?.equipped);
    for (const effect of this.effects) {
      if(this.heldUltimate(effect))continue;
      const {event:e, age, duration} = effect;
      if(e.blocked&&e.phase==='release')continue;
      const t = age/duration, spec = PROJECTILE_VFX[e.kind];
      ctx.save();
      ctx.translate(e.x,e.y);
      if(!reducedMotion&&cinematic?.lightPower&&lights<(busy?3:9)&&cores.has(effect)){
        discharge(ctx,e,t,cinematic.lightPower);lights++;
      }
      ctx.globalAlpha = (1-t) * (e.phase === 'release' ? .28 : .78)*(e.worker?1:Math.max(.2,cinematic?.flashStrength??1));
      ctx.strokeStyle = e.worker ? '#34d399' : spec.color;
      ctx.lineWidth = e.critical ? 2.5 : 1.5;
      // Readable, brief ground-plane confirmation for every genuine non-worker
      // hit. This stays visible when heavy crowds suppress optional particle art.
      if(e.phase==='impact'&&!e.worker&&!e.blocked){
        ctx.save();
        ctx.globalAlpha=(1-t)*((busy||reducedMotion)? .38 : .68);
        ctx.strokeStyle=spec.color;ctx.lineWidth=e.critical?3:2;
        ctx.beginPath();
        ctx.ellipse(0,3,(e.critical?21:14)*(1+t*.55),(e.critical?8:6)*(1+t*.4),e.angle,0,Math.PI*2);
        ctx.stroke();
        if(!busy&&!reducedMotion){
          ctx.globalAlpha=(1-t)*.28;ctx.lineWidth=1.2;
          ctx.beginPath();ctx.ellipse(0,3,26+t*13,10+t*5,e.angle,0,Math.PI*2);ctx.stroke();
        }
        ctx.restore();
      }
      if(!e.worker&&e.kind==='shout_shockwave'&&e.phase==='launch'&&drawUltimateRelease(ctx,cinematic?.atlas,age,reducedMotion,busy)){
        ctx.restore();continue;
      }
      if(e.blocked&&!e.worker&&e.phase==='impact'){
        ctx.strokeStyle='#82d7e5';ctx.lineWidth=1.5;
        const spread=reducedMotion?9:9+(1-(1-t)**2)*6;
        ctx.beginPath();ctx.ellipse(0,0,spread,spread*.6,e.angle,0,Math.PI*2);ctx.stroke();
        if(!reducedMotion)drawVfxCell(ctx,cinematic?.atlas,3,0,0,24,18,(1-t)*.35,e.angle);
        ctx.restore();continue;
      }
      if(!e.worker&&!reducedMotion&&e.kind!=='shout_shockwave'&&e.phase!=='release'&&!cores.has(effect)&&cinematic?.atlas?.naturalWidth){
        drawCinematicAccent(ctx,e,age,duration,cinematicLook(e.kind,cinematic.levels?.[e.kind]??1,cinematic.equipped),cinematic.atlas,busy);
        ctx.restore();continue;
      }
      if(cores.has(effect)&&drawAuthoredDroneLaunch(ctx,cinematic?.droneLaunchAtlas,e,age,duration,reducedMotion,busy,cinematic?.equipped??[],cinematic?.hunterLaunchAtlas)){
        ctx.restore();continue;
      }
      if(cores.has(effect)&&drawAuthoredRadioLaunch(ctx,cinematic?.radioLaunchAtlas,e,age,duration,reducedMotion,busy,cinematic?.equipped??[])){
        ctx.restore();continue;
      }
      if (['beam','signal','arc'].includes(spec.family) && drawIndustrialContact(ctx, cinematic?.materialAtlas, e, age, duration, reducedMotion, busy,cinematic?.metalAtlas,cinematic?.debrisAtlas,cinematic?.vaporAtlas)) {
        if(!reducedMotion&&cinematic)drawCinematicAccent(ctx,e,age,duration,cinematicLook(e.kind,cinematic.levels?.[e.kind]??1,cinematic.equipped),cinematic.atlas,busy);
        ctx.restore();
        continue;
      }
      // Raster contacts replace the old wire cross; never double-stack white cores.
      if(!e.worker&&!reducedMotion&&cinematic?.atlas?.naturalWidth&&(spec.family==='beam'||spec.family==='signal')) {
        drawCinematicContact(ctx,e,age,duration,cinematicLook(e.kind,cinematic.levels?.[e.kind]??1,cinematic.equipped),cinematic.atlas,false,busy);
        ctx.restore();
        continue;
      }
      // Fast exposure attack, expanding contact, slower material release.
      // Confirmed contacts only; workers retain the calm instruction receipt.
      if(!e.worker&&!reducedMotion&&spec.family!=='physical') {
        const lightRadius=e.phase==='launch'?10*(1-t*.6):e.phase==='impact'?(e.critical?24:17)*(1+t*.5):12*(1-t);
        drawProjectileLight(ctx,spec.color,0,0,lightRadius,(1-t)*(1-t)*(busy?.25:.65));
      }
      // Instruction received: a calm floor check, never sparks on a person.
      if (e.worker) {
        ctx.beginPath();ctx.moveTo(-6,1);ctx.lineTo(-1,5);ctx.lineTo(8,-5);ctx.stroke();
      } else if (e.kind === 'cone_trap') {
        // Keep the approved cone sprite intact and emphasize ground contact.
        ctx.beginPath();ctx.ellipse(0,2,8,3,0,0,Math.PI*2);ctx.stroke();
      } else if (reducedMotion) {
        ctx.beginPath();ctx.ellipse(0,0,7,3,0,0,Math.PI*2);ctx.stroke();
      } else if (spec.family === 'powder' || spec.family === 'frost' || e.kind === 'grout_slug' || e.kind === 'hydraulic_wave') {
        // Reuse cached materials: a compact source puff becomes a broader
        // contact cloud and then a quiet, shrinking residual.
        const r = Math.min(30, Math.max(5,e.radius*.55)) * (e.phase === 'impact' ? 1+t*.7 : 1-t*.35);
        drawProjectileVfx(ctx, {id:e.projectileId,kind:e.kind,x:0,y:0,vx:Math.cos(e.angle),vy:Math.sin(e.angle),radius:r,damage:0,pierce:0,duration:(1-t)*spec.life},1,age,false,busy);
      } else if (spec.family === 'beam') {
        ctx.save();
        ctx.rotate(e.angle);
        const reach = e.phase === 'impact' ? 12+t*12 : 14*(1-t);
        ctx.beginPath();ctx.moveTo(-reach,0);ctx.lineTo(reach,0);ctx.stroke();
        if (e.phase === 'impact') {ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,4);ctx.stroke();}
        ctx.restore();
      } else if (spec.family === 'arc') {
        const r = 6+(e.phase === 'impact' ? t*12 : (1-t)*5);
        ctx.beginPath();ctx.moveTo(-r,2);ctx.lineTo(-r*.3,-3);ctx.lineTo(1,3);ctx.lineTo(r,-2);ctx.stroke();
      } else if (spec.family === 'barrier') {
        const r = 7+(e.phase === 'impact' ? t*8 : 0);
        ctx.beginPath();
        for(let i=0;i<=6;i++){const a=i*Math.PI/3;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r*.5):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r*.5);}
        ctx.stroke();
      } else {
        // Signal fronts and pressure pulses retain their own material color.
        const r = 5+(e.phase === 'impact' ? t*13 : (1-t)*6);
        ctx.beginPath();ctx.ellipse(0,0,r,r*.45,0,0,Math.PI*2);ctx.stroke();
      }
      if(cinematic)drawCinematicContact(ctx,e,age,duration,cinematicLook(e.kind,cinematic.levels?.[e.kind]??1,cinematic.equipped),cinematic.atlas,reducedMotion,busy);
      // Contact material follows the locked incoming direction. Never on workers.
      if (!e.worker && !reducedMotion && !busy && e.phase === 'impact' && spec.family !== 'powder' && spec.family !== 'frost') {
        ctx.rotate(e.angle);
        const count=e.critical?9:6;
        for(let i=0;i<count;i++) {
          const a=(i/(count-1)-.5)*1.9;
          // Ballistic spray decelerates; individual grains settle toward the floor.
          const distance=5+(1-(1-t)*(1-t))*(e.critical?32:23),length=5*(1-t);
          const fall=t*t*8;
          ctx.globalAlpha=(1-t)*(i%2?.5:.85);
          ctx.strokeStyle=i%2?spec.color:'#fff5df';ctx.lineWidth=i%2?1:1.7;
          ctx.beginPath();ctx.moveTo(Math.cos(a)*distance,Math.sin(a)*distance+fall);
          ctx.lineTo(Math.cos(a)*(distance+length),Math.sin(a)*(distance+length)+fall);ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
}
