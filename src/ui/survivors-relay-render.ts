import type { SurvivorsGameState } from '../domain/patrol-survivors';
import type { Point, Channel } from '../domain/survivors-relay';
import { relayDestination, RELAY_RADIUS } from '../engine/survivors-relay';
import copy from '../../content/localization/survivors-relay-ko.json';

type Paint = CanvasRenderingContext2D;
const colors = { aid: '#45f5e0', power: '#ffb94f' };
const tau = Math.PI * 2;

function glow(ctx: Paint, p: Point, radius: number, color: string) {
  const g = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
  g.addColorStop(0,color+'62');
  g.addColorStop(.52,color+'22');
  g.addColorStop(1,color+'00');
  ctx.fillStyle = g;
  ctx.fillRect(p.x-radius,p.y-radius,radius*2,radius*2);
}

// Floor pass is beneath all actors, hazard warnings and depth-sorted props.
export function drawNightLighting(ctx: Paint, state: SurvivorsGameState, reduced: boolean, low: boolean) {
  const r = state.relay!;
  const p = state.player;
  const t = reduced ? 0 : state.gameTime;
  ctx.save();
  const shade = ctx.createRadialGradient(p.x,p.y,72,p.x,p.y,780);
  const gate = state.stageId === 'stage_01';
  shade.addColorStop(0,gate?'#07183305':'#07183344');
  shade.addColorStop(1,gate?'#02112353':'#021123b0');
  ctx.fillStyle = shade;
  ctx.fillRect(-150,-240,1700,1380);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx,p,132,'#328cab');
  if(!low) {
    for(const x of [0,1400]) {
      ctx.save();
      ctx.translate(x,0);
      if(x) ctx.scale(-1,1);
      ctx.rotate(.24+.21*Math.sin(t*.36+x));
      const beam = ctx.createLinearGradient(0,0,850,0);
      beam.addColorStop(0,x?'#379cff48':'#ff982646');
      beam.addColorStop(1,'#468bce00');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0,110);ctx.lineTo(870,80);ctx.lineTo(870,470);ctx.lineTo(0,130);ctx.fill();
      ctx.restore();
    }
  }
  if(r.step === 'choose') {
    glow(ctx,r.stations.aid,128,colors.aid);
    glow(ctx,r.stations.power,128,colors.power);
  } else if (r.step === 'cross'||r.step === 'return') glow(ctx,relayDestination(r),135,colors[r.selected!]);
  ctx.restore();
}

function glyph(ctx: Paint, channel: Channel, color: string) {
  ctx.fillStyle = '#061827';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();ctx.arc(0,0,17,0,tau);ctx.fill();ctx.stroke();
  ctx.fillStyle = color;
  if(channel==='aid') {
    ctx.fillRect(-9,-3,18,6);ctx.fillRect(-3,-9,6,18);
  } else {
    ctx.beginPath();ctx.moveTo(4,-12);ctx.lineTo(-8,2);ctx.lineTo(-1,2);
    ctx.lineTo(-4,12);ctx.lineTo(9,-3);ctx.lineTo(2,-3);ctx.fill();
  }
}

export function drawRelayStations(ctx: Paint, state: SurvivorsGameState, reduced: boolean, zoom: number, perspective=false) {
  const r = state.relay!;
  const t = reduced ? 0 : state.gameTime;
  // The three notches remember the chosen channels during boss combat too.
  const p = state.player;
  ctx.save();
  ctx.translate(p.x,p.y+3);
  ctx.scale(1,.46);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#9aeffe7a';
  ctx.beginPath();ctx.arc(0,0,25,0,Math.PI);ctx.stroke();
  for(let i=0;i<3;i++) {
    const link = r.history.find(h=>h.wave===i+1);
    ctx.strokeStyle = link ? colors[link.channel] : '#284a58';
    ctx.lineWidth = link ? 7 : 4;
    ctx.beginPath();ctx.arc(0,0,31,(2.17-i*.6)-.23,(2.17-i*.6)+.23);ctx.stroke();
  }
  ctx.restore();
  function beacon(point: Point, channel: Channel, title: string) {
    const color = colors[channel];
    const progress = r.charging === channel ? r.progress : 0;
    ctx.save();
    ctx.translate(point.x,point.y);
    if(perspective&&state.hazards.some(h=>h.isStageBoss&&Math.hypot(h.x-point.x,h.y-point.y)<120))ctx.globalAlpha=.27;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.fillStyle = color+'24';
    ctx.beginPath();ctx.arc(0,0,RELAY_RADIUS,0,tau);ctx.fill();ctx.stroke();
    ctx.save();
    ctx.rotate(t*.48);
    for(let i=0;i<32;i++) {
      ctx.rotate(tau/32);
      ctx.fillStyle = i%8===0 ? '#fff' : color+'aa';
      ctx.fillRect(-1.5,RELAY_RADIUS+3,3,i%8===0?9:4);
    }
    ctx.restore();
    if(progress) {
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#fff';
      ctx.beginPath();ctx.arc(0,0,RELAY_RADIUS-6,-Math.PI/2,tau*progress-Math.PI/2);ctx.stroke();
    }
    const light = ctx.createLinearGradient(0,5,0,-115);
    light.addColorStop(0,color+'85');light.addColorStop(1,color+'00');
    ctx.fillStyle = light;ctx.fillRect(-3,-115,6,120);
    ctx.translate(0,perspective&&progress?32:-16+Math.sin(t*3)*3);
    const scale = Math.max(.93,Math.min(1.55,1/zoom));
    ctx.scale(scale,perspective?scale*1.22:scale);
    if(!perspective||!progress)glyph(ctx,channel,color);
    ctx.translate(0,perspective&&progress?0:perspective?39:44);
    ctx.textAlign = 'center';ctx.font = '800 13px Pretendard, sans-serif';
    const label = progress ? Math.ceil(progress*100)+'%' : title;
    const w = ctx.measureText(label).width+22;
    ctx.fillStyle = '#041320ef';ctx.fillRect(-w/2,-13,w,24);
    ctx.fillStyle = color;ctx.fillText(label,0,4);
    ctx.restore();
  }
  if (r.step==='choose') {
    beacon(r.stations.aid,'aid',copy.aid);
    beacon(r.stations.power,'power',copy.power);
  } else if(r.step==='cross'||r.step==='return') {
    beacon(relayDestination(r),r.selected!,r.step==='cross'?copy.crossTarget:copy.returnTarget);
  }
}

export function drawRelayOverlay(ctx: Paint, state: SurvivorsGameState,
  view: {x:number;y:number;width:number;height:number;zoom:number}, reduced: boolean, low: boolean) {
  const r = state.relay!;
  const {x,y,width:w,height:h,zoom} = view;
  ctx.save();
  ctx.translate(x,y);
  if(!reduced && state.stageId === 'stage_01') {
    const t = state.gameTime;
    ctx.lineWidth = 1/zoom;
    ctx.strokeStyle = '#ace1ff46';
    ctx.beginPath();
    for(let i=0;i<Math.min(low ? 52 : 235,w*h/3600);i++) {
      const v = (i*173.24+t*(510+i%5*65))%(h+40)-20;
      const u = (i*317.3+2*w-v*.33)%(w+40);
      ctx.moveTo(u,v);ctx.lineTo(u-4,v+12);
    }
    ctx.stroke();
    ctx.strokeStyle = '#94deff66';
    for(let i=0;i<(low ? 0 : 22);i++) {
      const cycle=t*1.6+i*.318;
      ctx.globalAlpha=1-cycle%1;
      const u=(i*377+Math.floor(cycle)*171)%w, v=(i*123+Math.floor(cycle)*64)%h;
      ctx.beginPath();ctx.ellipse(u,v,13*(cycle%1),5*(cycle%1),0,0,tau);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  function pointer(p: Point, channel: Channel) {
    const pad = 30/zoom;
    const top = Math.min(h*.36,130/zoom);
    const bottom = h-Math.min(h*.3,110/zoom);
    const u = Math.min(w-pad,Math.max(pad,p.x-x));
    const v = Math.min(bottom,Math.max(top,p.y-y));
    const dx = p.x-x-u, dy = p.y-y-v;
    if (Math.hypot(dx,dy)<pad*.85) return;
    ctx.save();
    ctx.translate(u,v);ctx.scale(.85/zoom,.85/zoom);
    glyph(ctx,channel,colors[channel]);
    ctx.rotate(Math.atan2(dy,dx));ctx.beginPath();ctx.moveTo(30,0);
    ctx.lineTo(21,-6);ctx.lineTo(21,6);ctx.fill();ctx.restore();
  }
  if (r.step==='choose') {
    pointer(r.stations.aid,'aid');
    pointer(r.stations.power,'power');
  } else if(r.step==='cross'||r.step==='return') pointer(relayDestination(r),r.selected!);
  ctx.restore();
}
