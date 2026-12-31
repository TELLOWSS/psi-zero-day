import {GamePicker} from './GamePicker';
import {WinterAtmosphere} from './WinterAtmosphere';
import words from '../../content/localization/game-picker-ko.json';
import {BookOpen,Compass,FileText,Headphones,HelpCircle,Play,Settings,Users} from 'lucide-react';
import {useState,type ReactNode} from 'react';
import {useDialogFocus} from './useDialogFocus';
import type {EndgameHomeStatus} from '../app/endgame-home';
import {SurvivorsGraphicsSettings} from './SurvivorsGraphicsSettings';
import './guard-remaster/entry.css';
import './reignition-title.css';
import './psi-experience-ui.css';
import './watch-cinematic-entry.css';
import './zero-day-winter-shift.css';
import './game-picker.css';

const WINTER_HERO = '/assets/branding/zero-day-winter-shift-ridgeline';

export interface ReignitionTitleProps {
 readonly status:EndgameHomeStatus;
 readonly brand:string;
 readonly emblem:string;
 readonly heroWide:string;
 readonly heroPortrait:string;
 readonly winterShift?:boolean;
 readonly crew?:readonly {id:string;uri?:string;name:string;role:string}[];
 readonly onMap?:()=>void;
 readonly onGuard?:()=>void;
 readonly onWatch?:()=>void;
 readonly onGuardRemaster?:()=>void;
 readonly onWatchRemaster?:()=>void;
 readonly onPrefetchGuardRemaster?:()=>void;
 readonly onPrefetchStory?:()=>void;
 readonly storyState?:'new'|'active'|'complete';
 readonly onStory:()=>void;
 readonly onGuide:()=>void;
 readonly onPeople:()=>void;
 readonly onJournal:()=>void;
 readonly onManual:()=>void;
 readonly onSong:()=>void;
 readonly restartVisible?:boolean;
 readonly onRestart?:()=>void;
 readonly restartLabel?:string;
 readonly saveWarning?:string;
 readonly audioMuted:boolean;
 readonly onToggleAudio:()=>void;
 readonly motionEnabled:boolean;
 readonly onToggleMotion:()=>void;
 readonly children?:ReactNode;
}

/** The leading action must never advertise locked mastery to a first-time player. */
export function resolveHomePrimaryMission(status:EndgameHomeStatus,guardAvailable:boolean,watchAvailable:boolean):{mode:'guard'|'watch'|'none';label:string} {
  let mode:'guard'|'watch'|'none'='none';
  if(guardAvailable&&watchAvailable&&status.guardUnlocked&&status.watchUnlocked){
    const guardRemaining=Math.max(0,6-status.guardMastered);
    const watchRemaining=Math.max(0,50-status.watchMastered);
    // A completed mastery board must never take priority over unfinished work.
    // When both remain, focus the mode with the lower three-star completion rate.
    mode=guardRemaining===0&&watchRemaining>0?'watch':
      watchRemaining===0&&guardRemaining>0?'guard':
      status.watchMastered/50<status.guardMastered/6?'watch':'guard';
  }else if(status.guardUnlocked&&guardAvailable)mode='guard';
  else if(status.watchUnlocked&&watchAvailable)mode='watch';
  else if(guardAvailable&&watchAvailable)mode=status.watchClears/50>status.guardClears/6?'watch':'guard';
  else if(guardAvailable)mode='guard';
  else if(watchAvailable)mode='watch';
  const unlocked=mode==='guard'?status.guardUnlocked:mode==='watch'?status.watchUnlocked:false;
  const mastered=mode==='guard'?status.guardMastered>=6:mode==='watch'?status.watchMastered>=50:false;
  const progress=mode==='guard'?status.guardClears:mode==='watch'?status.watchClears:0;
  return {mode,label:unlocked?(mastered?'마스터 재도전':'마스터 작전 개시'):progress>0?'작전 이어하기':'첫 작전 시작'};
}

/** Uses only verified save totals; never invents a next-stage unlock or reward. */
export function resolveHomeNextChallenge(status:EndgameHomeStatus,guardAvailable:boolean,watchAvailable:boolean){
  const {mode}=resolveHomePrimaryMission(status,guardAvailable,watchAvailable);
  if(mode==='none')return {mode,title:'실행 가능한 작전이 없습니다',detail:'게임 진입 상태를 확인해 주세요.'};
  const guard=mode==='guard';
  const name=guard?'시그널 가드':'시그널 워치';
  const total=guard?6:50;
  const clears=Math.min(total,Math.max(0,guard?status.guardClears:status.watchClears));
  const unlocked=guard?status.guardUnlocked:status.watchUnlocked;
  const mastered=Math.min(total,Math.max(0,guard?status.guardMastered:status.watchMastered));
  if(!unlocked)return {mode,title:`${name} · 일반 작전 ${total-clears}개 남음`,detail:'현재 클리어 기록 기준 · 완료 시 마스터 난이도 해금'};
  if(mastered<total)return {mode,title:`${name} · 마스터 3성 ${total-mastered}개 남음`,detail:`검증된 마스터 3성 기록 ${mastered}/${total} · 기존 데이터 유지`};
  return {mode,title:`${name} · 마스터 전 구간 달성`,detail:'기존 기록을 유지하며 최고 성과에 다시 도전할 수 있습니다.'};
}

export function ReignitionTitle(props:ReignitionTitleProps){
 const [settings,setSettings]=useState(false);
 const [releaseOpen,setReleaseOpen]=useState(false);
 const settingsDialog=useDialogFocus(settings,()=>setSettings(false));
 const {status}=props;
 const winterShift=props.winterShift===true;
 const guardUnlocked=status.guardUnlocked;
 const watchUnlocked=status.watchUnlocked;
 const isNewOperator=!status.veteran&&status.guardClears===0&&status.watchClears===0;
 const mission=resolveHomePrimaryMission(status,Boolean(props.onGuard),Boolean(props.onWatch));
 const nextChallenge=resolveHomeNextChallenge(status,Boolean(props.onGuard),Boolean(props.onWatch));
 const heroGo=mission.mode==='guard'?props.onGuard:mission.mode==='watch'?props.onWatch:undefined;
 const scrollToMissions=()=>{
  const picker=document.getElementById('reignition-missions');
  picker?.focus({preventScroll:true});
  picker?.scrollIntoView?.({behavior:props.motionEnabled?'smooth':'auto',block:'end'});
 };
 return <main className="rg-home" data-title-layout="REIGNITION_V1" data-home-design="fullbleed-v2">
  <a className="rg-skip-missions" href="#reignition-missions">게임 선택 바로가기</a>
  <header className="rg-header">
   <div className="rg-brand">
    <img src={props.emblem} alt="" width={34} height={38}/>
    <div>
     <strong>PSI : ZERO DAY</strong>
     <small>{props.brand} / RE:IGNITION</small>
    </div>
   </div>
   <div className="rg-header-tools">
    <button type="button" className="rg-header-missions" onClick={scrollToMissions}>게임 선택</button>
    <button type="button" className="rg-header-icon" onClick={props.onManual} aria-label="도움말">
     <HelpCircle size={18} aria-hidden="true"/>
     <span>도움말</span>
    </button>
    <button type="button" className="rg-header-icon" onClick={()=>setSettings(true)} aria-label="게임 설정 열기">
     <Settings size={18} aria-hidden="true"/>
     <span>설정</span>
    </button>
   </div>
  </header>

  <section className="rg-stage" aria-label="PSI 제로데이 메인"
   data-home-season={winterShift?'winter-shift':undefined}>
   <picture className="rg-hero-picture">
    <source media="(max-width:670px) and (orientation:portrait)" srcSet={winterShift?WINTER_HERO+'/portrait.webp':props.heroPortrait}/>
    <img src={winterShift?WINTER_HERO+'/wide.webp':props.heroWide} className="rg-hero-art rg-story-keyart"
     alt="" fetchPriority="high" decoding="sync"/>
   </picture>
   <div className="rg-hero-shade" aria-hidden="true"/>
   <div className="rg-hero-grain" aria-hidden="true"/>
   <WinterAtmosphere enabled={props.motionEnabled}/>
   <div className="rg-hero-micro" aria-hidden="true"><span>PSI / OPERATIONS</span></div>

   <div className="rg-hero"
    data-hero-layout="mission-deck"
    data-home-season={winterShift?'winter-shift':undefined}>
    <div className="rg-hero-content">
     <p className="rg-hero-name"><small>PSI :</small><span>ZERO DAY</span></p>
     {winterShift&&<p className="rg-winter-kicker"><span lang="en">WINTER SHIFT</span><span>겨울 교대</span></p>}
     <h1>{winterShift?'올해의 마지막 교대도, 무사히.':'오늘도, 무사히.'}</h1>
     <p className="rg-hero-lead">{winterShift?'눈 내리는 야간 현장. 마지막 한 사람까지, 새해로 돌아간다.':'사고가 되기 전, 현장의 신호를 읽어라.'}</p>
     {!isNewOperator&&<div className="rg-hero-brief" aria-label="현재 저장된 작전 진행도">
      <span><small>GUARD</small><strong>{status.guardClears}<em>/ 06</em></strong></span>
      <i aria-hidden="true"/>
      <span><small>WATCH</small><strong>{status.watchClears}<em>/ 50</em></strong></span>
      <span className="rg-hero-record-label">{status.veteran?'VETERAN RECORD SYNCED':'OPERATOR RECORD'}</span>
     </div>}
     <a className="rg-hero-operations-link" href="#reignition-missions">{words.pick} <span aria-hidden="true">↓</span></a>
    </div>
   </div>

   <section className="game-picker" id="reignition-missions" tabIndex={-1} aria-labelledby="rg-missions-title">
    <GamePicker {...props}/>
   </section>
  </section>

  <div className="rg-lower">
   <details className="pick-records">
    <summary>{words.progress}<span>{status.guardClears} / 6　·　{status.watchClears} / 50</span></summary>
    <aside className="rg-command-status" aria-label="실제 클리어 기록 기반 도전 현황">
     <div className="rg-command-heading"><span className="rg-led" aria-hidden="true"/><strong>VETERAN RECORD</strong><small>저장기록 연동</small></div>
     <div className="rg-stats">
      <div><span>GUARD CLEAR</span><strong>{status.guardClears}<small>/6</small></strong><progress max={6} value={status.guardClears} aria-label="가드 작전 클리어 수"/><small>{guardUnlocked?'마스터 ★★★ '+status.guardMastered+'/6':'6개 작전 완료 시 마스터 해금'}</small></div>
      <div><span>WATCH CLEAR</span><strong>{status.watchClears}<small>/50</small></strong><progress max={50} value={status.watchClears} aria-label="워치 스테이지 클리어 수"/><small>{watchUnlocked?'마스터 ★★★ '+status.watchMastered+'/50':'50개 스테이지 완료 시 마스터 해금'}</small></div>
     </div>
     <div className="rg-next-challenge" data-next-mode={nextChallenge.mode} aria-label="실제 기록 기반 다음 도전">
      <span className="rg-next-kicker">NEXT CHALLENGE <small>VERIFIED SAVE</small></span>
      <strong>{nextChallenge.title}</strong>
      <span className="rg-next-description">{nextChallenge.detail}</span>
     </div>
     <p>{status.veteran?'기존 완료 기록은 유지됩니다. 마스터 기록과 새로운 도전 현황은 저장 데이터에 따라 표시됩니다.':'기존 작전을 완료하면 각 모드의 마스터 난이도가 열립니다.'}</p>
     {heroGo&&<button className="pick-next" type="button" onClick={heroGo}>{mission.mode==='guard'?words.guard:words.watch} · {mission.label} →</button>}
    </aside>
   </details>

   <nav className="rg-sidebar" aria-label="보조 메뉴">
    <button type="button" className="rg-rail-primary" onClick={heroGo} disabled={!heroGo}><Play size={15} aria-hidden="true"/><span>작전 개시</span></button>
    <button type="button" onClick={props.onMap}><Compass size={15} aria-hidden="true"/><span>스토리 진행 경로</span></button>
    <button type="button" onClick={props.onJournal}><FileText size={15} aria-hidden="true"/><span>작전 기록</span></button>
    <button type="button" onClick={props.onPeople}><Users size={15} aria-hidden="true"/><span>대원 정보</span></button>
    <button type="button" onClick={props.onGuide}><BookOpen size={15} aria-hidden="true"/><span>현장 안내</span></button>
    <button type="button" onClick={props.onSong}><Headphones size={15} aria-hidden="true"/><span>OST</span></button>
   </nav>

   {props.crew?.length?<details className="rg-crew-reveal">
    <summary>함께한 현장 동료 <span>CREW ARCHIVE / {props.crew.length} MEMBERS</span></summary>
    <div className="rg-crew-grid">{props.crew.map(member=><figure key={member.id} data-character={member.id} data-art-surface="main">
     <img src={member.uri} alt="" loading="lazy" decoding="async"/><figcaption><strong>{member.name}</strong><small>{member.role}</small></figcaption>
    </figure>)}</div>
   </details>:null}

   {props.restartVisible&&props.onRestart?<div className="rg-story-resume"><button type="button" className="story-restart-entry" onClick={props.onRestart}>{props.restartLabel??'스토리 기록 관리'}</button>{props.saveWarning?<p role="status" className="story-save-warning">{props.saveWarning}</p>:null}</div>:props.saveWarning?<p role="status" className="rg-save-warning story-save-warning">{props.saveWarning}</p>:null}

   <section className="rg-release">
    <button type="button" className="rg-release-toggle" aria-expanded={releaseOpen} aria-controls="rg-release-detail" onClick={()=>setReleaseOpen(v=>!v)}>
     <span>2026.11 업데이트 · 무엇이 달라졌나요?</span><span aria-hidden="true">{releaseOpen?'−':'+'}</span>
    </button>
    {releaseOpen?<div id="rg-release-detail" className="rg-release-items"><p><strong>시그널 가드</strong> 6개 작전 완료 이후 더 강한 적 특성과 새로운 대응 과제. 마스터 별도 기록.</p><p><strong>시그널 워치</strong> 50스테이지 완주 이후 마스터 난이도. 보스 경고·회피·약점 파악이 중요합니다.</p><p><strong>복귀 유저</strong> 기존 저장기록 유지, 완료 수치 표시, 다음 마스터 목표 자동 안내.</p></div>:<div id="rg-release-detail" hidden/>}
   </section>

   <footer className="rg-footer"><span>PSI : ZERO DAY</span><span>RE:IGNITION · BUILD PEOPLE A SAFER TOMORROW</span><span>VETERAN EDITION · 2026.11</span></footer>
  </div>

  {settings?<div ref={settingsDialog.dialogRef} onKeyDown={settingsDialog.onKeyDown} className="rg-settings-backdrop" role="presentation" onClick={()=>setSettings(false)}>
   <section role="dialog" aria-modal="true" aria-labelledby="rg-settings-title" className="rg-settings-panel" onClick={e=>e.stopPropagation()}>
    <header><h2 id="rg-settings-title">게임·화면 설정</h2><button ref={settingsDialog.closeRef} type="button" onClick={()=>setSettings(false)}>닫기 ×</button></header>
    <SurvivorsGraphicsSettings/>
    <button type="button" className="rg-help-from-settings" onClick={()=>{setSettings(false);props.onManual();}}>게임 도움말 열기</button>
    <label>화면 애니메이션 <input type="checkbox" checked={props.motionEnabled} onChange={props.onToggleMotion}/></label>
    <label>배경음·효과음 <input type="checkbox" checked={!props.audioMuted} onChange={props.onToggleAudio}/></label>
    <p>설정은 이 브라우저에 저장되며, 기존 게임 기록에는 영향을 주지 않습니다. <kbd>ESC</kbd>로 닫을 수 있습니다.</p>
   </section>
  </div>:null}
  {props.children}
 </main>;
}
