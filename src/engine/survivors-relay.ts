import type { SurvivorsGameState } from '../domain/patrol-survivors';
import { operationTiming } from './survivors-operation';
import { terrainContains } from './survivors-terrain';

import type { Channel, Point, RelayState } from '../domain/survivors-relay';

export const RELAY_RADIUS = 62;
export const RELAY_HOLD = 1.2;
export const RELAY_HUB = { x: 700, y: 450 };
const ROUTES = [
  { id: 'link', cross: false, returnHome: false, limit: 0 },
  { id: 'return', cross: false, returnHome: true, limit: 9 },
  { id: 'cross', cross: true, returnHome: false, limit: 0 },
  { id: 'rush', cross: true, returnHome: false, limit: 10 },
  { id: 'circuit', cross: true, returnHome: true, limit: 15 },
] as const;
export function relayRoute(stageNumber: number) {
  return ROUTES[Math.floor((stageNumber - 1) / 10)]!;
}

// Keep the green exit lane and authored hazards clear. Search outward from
// the wave's preferred pair, using the run's actual terrain after handoff.
function station(state: SurvivorsGameState, wave: number, side: number): Point {
  const seed = state.stage.stageNumber - 1;
  const y = [450, 245, 655][(seed + wave - 1) % 3]!;
  const x = 700 + side * (245 + (seed * 37 % 155));
  const targetY = side < 0 ? y : 900 - y;
  let best = Infinity;
  let point: Point | undefined;
  for (let u = 160; u <= 550; u += 25) {
    for (let v = 150; v <= 750; v += 25) {
      const p = { x: 700 + side * u, y: v };
      const cost = (x - p.x) ** 2 + (targetY - v) ** 2;
      if (cost >= best || state.terrain?.some(o => terrainContains(o, p, 66))) continue;
      if (state.stage.hazards.some(h => Math.hypot(h.x - p.x, h.y - p.y) < RELAY_RADIUS + h.radius + 12)) continue;
      point = p;
      best = cost;
    }
  }
  // All 50 stages have a checked site on both flanks.
  if (!point) throw new Error('No clear relay area in ' + state.stageId);
  return point;
}

export function openRelay(state: SurvivorsGameState, wave = 1): RelayState {
  const timing = operationTiming(state.maxTime);
  const side = (wave + state.stage.stageNumber) % 2 ? 1 : -1;
  return {
    wave, stations: { aid: station(state, wave, side), power: station(state, wave, -side) },
    history: state.relay?.history ?? [], step: 'choose', progress: 0, deadline: 0,
    until: [timing.wave2At, timing.wave3At, timing.bossAt][wave - 1]!, feedbackUntil: 0,
  };
}

export function relayDestination(r: RelayState) {
  return r.step === 'cross' ? r.stations[r.selected === 'aid' ? 'power' : 'aid'] : RELAY_HUB;
}

function finish(state: SurvivorsGameState, r: RelayState) {
  const channel = r.selected!;
  r.history.push({ wave: r.wave, channel });
  r.step = 'done';
  r.feedback = channel;
  r.feedbackUntil = state.gameTime + 3;
  const player = state.player;
  if (channel === 'aid') {
    player.hp = Math.min(player.maxHp, player.hp + 25);
    if (state.fieldTactics) state.fieldTactics.supportCharges++;
  } else {
    state.ultimateCharge = Math.min(state.maxUltimateCharge, state.ultimateCharge + 25);
    if (state.fieldTactics) state.fieldTactics.lineCharges++;
  }
  if (r.history.length === 3) {
    player.dashMaxCooldown = Math.min(player.dashMaxCooldown ?? 3.2, 2);
    player.dashCooldown = 0;
  }
  return channel;
}

/** Operates on simulation time only. No rewards are required to clear a stage. */
export function tickRelay(state: SurvivorsGameState, dt: number): Channel | undefined {
  let r = state.relay;
  if (!r || state.phase !== 'playing' || r.step === 'closed') return;
  const now = state.gameTime;
  while (now >= r.until) {
    if (r.wave === 3) { r.step = 'closed'; return; }
    r = state.relay = openRelay(state, r.wave + 1);
  }
  if (r.step === 'done') return;
  const inside = (p: Point) => Math.hypot(state.player.x - p.x, state.player.y - p.y) <= RELAY_RADIUS;
  const route = relayRoute(state.stage.stageNumber);
  if (r.step === 'choose') {
    const here = inside(r.stations.aid) ? 'aid' : inside(r.stations.power) ? 'power' : undefined;
    if (here !== r.charging) r.progress = 0;
    r.charging = here;
    if (!here) return;
    r.progress = Math.min(1, r.progress + dt / RELAY_HOLD);
    if (r.progress < 1 - 1e-9) return;
    r.selected = here;
    r.charging = undefined;
    r.feedback = undefined;
    r.deadline = route.limit ? Math.min(now + route.limit, r.until) : r.until;
    if (route.cross) r.step = 'cross';
    else if (route.returnHome) r.step = 'return';
    else return finish(state, r);
    return;
  }
  if (now >= r.deadline) {
    r.step = 'choose';
    r.progress = 0;
    r.selected = undefined;
    r.feedback = 'retry';
    r.feedbackUntil = now + 1.6;
    return;
  }
  if (!inside(relayDestination(r))) return;
  if (r.step === 'cross' && route.returnHome) r.step = 'return';
  else return finish(state, r);
}
