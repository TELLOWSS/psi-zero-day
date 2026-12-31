import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,it,expect,vi} from 'vitest';
import {ReignitionTitle,resolveHomePrimaryMission,resolveHomeNextChallenge} from '../src/ui/ReignitionTitle';
import type {EndgameHomeStatus} from '../src/app/endgame-home';

const status:EndgameHomeStatus={guardClears:6,guardMastered:3,watchClears:50,watchMastered:7,veteran:true,guardUnlocked:true,watchUnlocked:true,lastStageNumber:50};
const actions={onGuard:()=>{},onWatch:()=>{},onStory:()=>{},onGuide:()=>{},onPeople:()=>{},onJournal:()=>{},onManual:()=>{},onSong:()=>{},onToggleAudio:()=>{},onToggleMotion:()=>{}};

describe('RE:IGNITION unified full-bleed title',()=>{
 it('renders a single full-bleed launcher without the removed 4-theme prototype picker',()=>{
  const html=renderToStaticMarkup(React.createElement(ReignitionTitle,{status,brand:'NEW-PSI',emblem:'/assets/branding/home-new-psi-v6/shield.svg',heroWide:'/wide.webp',heroPortrait:'/portrait.webp',audioMuted:false,motionEnabled:true,...actions}));
  expect(html).toContain('data-home-design="fullbleed-v2"');
  expect(html).toContain('data-hero-layout="mission-deck"');
  expect(html).toContain('class="rg-atmosphere"');
  expect(html).toContain('class="rg-hero-operations-link" href="#reignition-missions"');
  expect(html).not.toContain('data-reignition-concept=');
  expect(html).not.toContain('class="rg-appearance"');
  expect(html).not.toContain('class="rg-theme-picker"');
  expect(html).not.toContain('화면 스타일');
  expect(html).not.toContain('aria-pressed=');
  expect(html).not.toContain('rg-terminal-grid');
  expect(html).not.toContain('rg-cinematic-rings');
  expect(html).not.toContain('class="rg-mobile-dock"');
  expect(html).not.toContain('omegaLab=1');
  expect(html).not.toContain('OMEGA PROTOCOL');
  expect(html).toContain('class="rg-card is-story rg-story-button"');
  expect(html).toContain('RE:IGNITION');
  expect(html).toContain('src="/wide.webp"');
  expect(html).not.toContain('aira-silver-dawn.webp');
  expect(html).toContain('시그널 가드');expect(html).toContain('시그널 워치');
  expect(html).toContain('max="6" value="6"');expect(html).toContain('max="50" value="50"');
  expect(html).toContain('가드 마스터 3성 3개 / 6개');expect(html).toContain('워치 마스터 3성 7개 / 50개');
  expect(html).not.toContain('/signal-breaker-dev/index.html?entry=play');
  expect(html).toContain('rg-story-button');
 });

 it('ignores legacy saved theme preferences and respects reduced motion',()=>{
  const getItem=vi.fn(()=>'elite');
  vi.stubGlobal('window',{location:{search:'?home=terminal'},localStorage:{getItem}});
  try{
   const html=renderToStaticMarkup(React.createElement(ReignitionTitle,{
    status,brand:'NEW-PSI',emblem:'/shield.svg',heroWide:'/wide.webp',
    heroPortrait:'/portrait.webp',audioMuted:false,motionEnabled:false,...actions
   }));
   expect(html).toContain('data-home-design="fullbleed-v2"');
   expect(html).not.toContain('data-reignition-concept=');
   expect(html).not.toContain('rg-atmosphere');
   expect(getItem).not.toHaveBeenCalled();
  }finally{vi.unstubAllGlobals();}
 });

 it('never fakes completion for new users',()=>{
  const newPlayer={...status,guardClears:0,watchClears:0,guardMastered:0,watchMastered:0,veteran:false,guardUnlocked:false,watchUnlocked:false};
  const html=renderToStaticMarkup(React.createElement(ReignitionTitle,{status:newPlayer,brand:'NEW-PSI',emblem:'/shield.svg',heroWide:'/wide.webp',heroPortrait:'/portrait.webp',audioMuted:true,motionEnabled:false,...actions}));
  expect(html).toContain('max="6" value="0"');expect(html).toContain('max="50" value="0"');
  expect(html).toContain('50개 스테이지 완료 시 마스터 해금');
  expect(html).toContain('첫 작전 시작');
  expect(html).not.toContain('마스터 작전 개시');
 });

 it('routes the hero call-to-action to a genuinely available game and unlock',()=>{
  expect(resolveHomePrimaryMission(status,true,true)).toEqual({mode:'watch',label:'마스터 작전 개시'});
  expect(resolveHomePrimaryMission({...status,guardClears:3,guardUnlocked:false},true,true)).toEqual({mode:'watch',label:'마스터 작전 개시'});
  expect(resolveHomePrimaryMission({...status,watchClears:20,watchUnlocked:false,guardClears:0,guardUnlocked:false},true,true)).toEqual({mode:'watch',label:'작전 이어하기'});
  expect(resolveHomePrimaryMission({...status,watchClears:0,watchUnlocked:false,guardClears:0,guardUnlocked:false},true,true)).toEqual({mode:'guard',label:'첫 작전 시작'});
  expect(resolveHomePrimaryMission({...status,guardUnlocked:true},false,true).mode).toBe('watch');
  expect(resolveHomePrimaryMission(status,false,false).mode).toBe('none');
  expect(resolveHomePrimaryMission({...status,guardMastered:6},true,true).mode).toBe('watch');
  expect(resolveHomePrimaryMission({...status,watchMastered:50},true,true).mode).toBe('guard');
  expect(resolveHomePrimaryMission({...status,guardMastered:6,watchMastered:50},true,true)).toEqual({mode:'guard',label:'마스터 재도전'});
  expect(resolveHomeNextChallenge({...status,guardMastered:6},true,true).title).toBe('시그널 워치 · 마스터 3성 43개 남음');
  expect(resolveHomeNextChallenge({...status,guardMastered:0,watchMastered:50},true,true).title).toBe('시그널 가드 · 마스터 3성 6개 남음');
  expect(resolveHomeNextChallenge({...status,guardClears:0,guardUnlocked:false,watchClears:0,watchUnlocked:false,veteran:false},true,true).title).toBe('시그널 가드 · 일반 작전 6개 남음');
  expect(resolveHomeNextChallenge(status,false,false).mode).toBe('none');
 });

 it('exposes truthful in-card progress, editorial brief and independent mobile game launchers',()=>{
  const html=renderToStaticMarkup(React.createElement(ReignitionTitle,{status,brand:'NEW-PSI',emblem:'/shield.svg',heroWide:'/wide.webp',heroPortrait:'/portrait.webp',audioMuted:false,motionEnabled:true,...actions}));
  expect(html).toContain('class="rg-hero-micro"');
  expect(html).toContain('class="rg-hero-brief"');
  expect(html).toContain('aria-label="현재 저장된 작전 진행도"');
  expect(html).toContain('aria-label="가드 완료 작전" aria-valuemin="0" aria-valuemax="6" aria-valuenow="6"');
  expect(html).toContain('aria-label="워치 완료 스테이지" aria-valuemin="0" aria-valuemax="50" aria-valuenow="50"');
  expect(html).toContain('style="width:100%"');
  expect(html).toContain('class="rg-mission-grid"');
  expect(html).toContain('data-next-mode="watch"');
  expect(html).toContain('시그널 워치 · 마스터 3성 43개 남음');
  expect(html).toContain('style="width:50%"');
  expect(html).toContain('style="width:14%"');
  expect(html).toContain('aria-label="시그널 가드 ·');
  expect(html).toContain('aria-label="시그널 워치 ·');
  expect(html).toContain('class="rg-header-missions"');
  const empty=renderToStaticMarkup(React.createElement(ReignitionTitle,{status:{...status,guardClears:0,watchClears:0,guardUnlocked:false,watchUnlocked:false,veteran:false},brand:'NEW-PSI',emblem:'/shield.svg',heroWide:'/wide.webp',heroPortrait:'/portrait.webp',audioMuted:false,motionEnabled:true,...actions}));
  expect(empty).toContain('aria-label="가드 완료 작전" aria-valuemin="0" aria-valuemax="6" aria-valuenow="0"');
  expect(empty).toContain('aria-label="워치 완료 스테이지" aria-valuemin="0" aria-valuemax="50" aria-valuenow="0"');
  expect(empty).not.toContain('VETERAN RECORD SYNCED');
 });
});
