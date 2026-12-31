import {ArrowRight, BookOpen, Crosshair, Shield} from 'lucide-react';
import words from '../../content/localization/game-picker-ko.json';
import guardCopy from '../../content/localization/guard-breakwater-ko.json';
import type {ReignitionTitleProps} from './ReignitionTitle';
import {SIGNAL_WATCH_KEY_ART} from './signal-watch-art';

export function GamePicker(props:ReignitionTitleProps){
  const {status}=props;
  const games=[
    {id:'watch', title:words.watch, genre:words.action, description:words.move, Icon:Crosshair,
     art:SIGNAL_WATCH_KEY_ART, launch:props.onWatch, remaster:props.onWatchRemaster,
     newTitle:words.watchNew, edition:words.short, campaign:words.stages,
     clears:status.watchClears, total:50, unlocked:status.watchUnlocked, mastered:status.watchMastered},
    {id:'guard', title:words.guard, genre:words.strategy, description:words.defend, Icon:Shield,
     art:'/guard-remaster/black-tide.webp', launch:props.onGuard, remaster:props.onGuardRemaster,
     newTitle:guardCopy.entry, edition:words.sea, campaign:words.sites,
     clears:status.guardClears, total:6, unlocked:status.guardUnlocked, mastered:status.guardMastered},
  ] as const;
  const story=props.storyState==='complete'?words.chapter:props.storyState==='active'?words.resume:words.start;
  const suggest=props.onWatchRemaster&&!status.veteran&&!status.guardClears&&!status.watchClears;
  return <>
    <div className="pick-heading">
      <h2 id="rg-missions-title">{words.choose}</h2>
      <button type="button" onClick={props.onManual}><BookOpen size={16}/>{words.help}</button>
    </div>
    <div className="rg-mission-grid" data-compact-entry="full-card">
      {games.map(({id,title,genre,description,Icon,art,launch,remaster,newTitle,edition,campaign,clears,total,unlocked,mastered})=>{
        const prefetch=id==='guard'?props.onPrefetchGuardRemaster:undefined;
        const clearPct=Math.round(Math.max(0,Math.min(100,clears/total*100)));
        const masterPct=Math.round(Math.max(0,Math.min(100,mastered/total*100)));
        return <article className="pick-game" key={id} data-game={id} aria-labelledby={'pick-'+id}>
          <img src={art} alt="" decoding="async"/>
          <div className="pick-copy">
            <div className="pick-name"><h3 id={'pick-'+id}>{title}</h3><span><Icon size={15}/>{genre}</span></div>
            <p>{description}</p>
          </div>
          <div className="pick-actions">
            {remaster&&<button type="button" className={id==='guard'?'bt-entry':'rg-remaster-entry'}
              data-version="remaster" onPointerEnter={prefetch} onFocus={prefetch}
              onClick={remaster} aria-label={newTitle+' · '+edition}>
              <span>{words.remaster}<small>{edition}</small></span><ArrowRight size={17}/>
            </button>}
            <button type="button" className={'rg-card is-'+id} data-version="current" disabled={!launch} onClick={launch}
              aria-label={title+' · '+words.original+' · '+campaign+' · '+clears+'개 완료'}>
              <span><span className="pick-sr">{title} </span>{words.original}<small>{!launch?words.unavailable:clears?clears+' / '+total+' '+words.complete:campaign}</small></span>
              <ArrowRight size={17}/>
              <span className="pick-progress" role="progressbar" aria-label={id==='guard'?'가드 완료 작전':'워치 완료 스테이지'} aria-valuemin={0} aria-valuemax={total} aria-valuenow={clears}><i style={{width:clearPct+'%'}}/></span>
              {unlocked&&<span className="pick-sr" aria-label={(id==='guard'?'가드':'워치')+' 마스터 3성 '+mastered+'개 / '+total+'개'}><i style={{width:masterPct+'%'}}/></span>}
            </button>
          </div>
        </article>;
      })}
      <article className="pick-game" data-game="story" aria-labelledby="pick-story">
        <img src="/assets/episode01/cg/gate-dawn.webp" alt="" decoding="async"/>
        <div className="pick-copy">
          <div className="pick-name"><h3 id="pick-story">{words.story}</h3><span><BookOpen size={15}/>{words.storyGenre}</span></div>
          <p>{words.storyLead}</p>
        </div>
        <div className="pick-actions">
          <button type="button" className="rg-card is-story rg-story-button" data-version="story"
            onPointerEnter={props.onPrefetchStory} onFocus={props.onPrefetchStory}
            onClick={props.onStory} aria-label={story}>
            <span>{story}<small>{props.storyState==='complete'?words.storyGenre:words.episode}</small></span><ArrowRight size={18}/>
          </button>
        </div>
      </article>
    </div>
    {suggest&&<p className="pick-tip" data-new-operator="true"><strong>{words.new}</strong> {words.tip}</p>}
  </>;
}