import {describe,it,expect} from 'vitest';
import {existsSync,readFileSync} from 'node:fs';
describe('retired mode boundaries',()=>{
 it('removes Omega public runtime and review entrypoints',()=>{
  for(const path of ['src/ui/OmegaProtocolPlaytest.tsx','public/assets/omega','public/omega-canonical-art-review','public/assets/reignition/aira-silver-dawn.webp'])expect(existsSync(path),path).toBe(false);
  expect(readFileSync('src/ui/GameHub.tsx','utf8')).not.toMatch(/omegaLab|OmegaProtocolPlaytest/);
  expect(JSON.parse(readFileSync('vercel.json','utf8')).buildCommand).toBe('npm run build');
 });
 it('removes Signal Breaker runtime and build entrypoints',()=>{
  for(const path of ['public/signal-breaker-dev','src/ui/signal-breaker-shared-actor.ts','public/assets/shared/signal-breaker-actors.js','public/assets/branding/home-v3/breaker-gameplay.png'])expect(existsSync(path),path).toBe(false);
  expect(readFileSync('src/ui/GameHub.tsx','utf8')).not.toContain('/signal-breaker-dev/');
  expect(readFileSync('package.json','utf8')).not.toMatch(/assets:breaker-runtime|check-signal-breaker-release/);
  expect(existsSync('public/assets/episode01/field-guide/realistic-v3/chipping_breaker.webp')).toBe(true);
 });
 it('retains native Watch and Guard render paths and shared Watch art',()=>{
  expect(readFileSync('src/ui/PatrolSurvivorsGame.tsx','utf8')).toContain('drawGroundedSprite(ctx, charMapSpr');
  expect(readFileSync('src/ui/DefenseGame.tsx','utf8')).toContain('GuardEvolutionFX');
  expect(existsSync('public/assets/reignition/watch-omega-reactor.svg')).toBe(true);
 });
});
