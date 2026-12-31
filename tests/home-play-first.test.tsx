/** @vitest-environment jsdom */
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {HubPlayFirst} from '../src/ui/HubPlayFirst';
import {GameHub} from '../src/ui/GameHub';
import {EpisodeSession} from '../src/app/episode-session';
import ko from '../content/episode01/ko.json';
let host:HTMLDivElement,root:ReturnType<typeof createRoot>;
const t=(id:string)=>(ko.messages as Record<string,string>)[id]??id;
beforeEach(()=>{(globalThis as typeof globalThis&{IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;host=document.createElement('div');document.body.append(host);root=createRoot(host);});
afterEach(()=>{act(()=>root.unmount());host.remove();history.replaceState(null,'','/');});
it('starts each of the three retained modes',()=>{
 const guard=vi.fn(),watch=vi.fn(),story=vi.fn();act(()=>root.render(<HubPlayFirst t={t} onGuard={guard} onWatch={watch} onStory={story}/>));
 const click=(selector:string)=>act(()=>(host.querySelector(selector) as HTMLElement).click());
 click('.pf-start');expect(guard).toHaveBeenCalledOnce();expect(watch).not.toHaveBeenCalled();
 click('#pf-mode-watch');click('.pf-start');expect(watch).toHaveBeenCalledOnce();expect(guard).toHaveBeenCalledOnce();
 expect(host.querySelector('.pf-preview-button img')?.getAttribute('src')).toContain('watch-gameplay.png');
 expect(host.querySelector('#pf-mode-breaker')).toBeNull();
 click('#pf-mode-story');click('.pf-start');expect(story).toHaveBeenCalledOnce();expect(guard).toHaveBeenCalledOnce();expect(watch).toHaveBeenCalledOnce();
});
it('keeps the new experience opt-in until the artwork and layout are reviewed',()=>{
 const session=new EpisodeSession(),props={session,onPlay:vi.fn(),onNewGame:vi.fn()};
 expect(renderToStaticMarkup(<GameHub {...props}/>)).not.toContain('class="hub-play-first"');
 history.replaceState(null,'','/?main=play-first');const html=renderToStaticMarkup(<GameHub {...props}/>);
 expect(html).toContain('data-home-art="play-first-v3"');expect(html).toContain('class="hub-play-first"');expect(html).toContain('실제 플레이 화면');
});

 it('keeps the unified winter art active and ignores removed legacy theme query params',()=>{
 const session=new EpisodeSession(),props={session,onPlay:vi.fn(),onNewGame:vi.fn(),onWatchRemaster:vi.fn()};
 const html=renderToStaticMarkup(<GameHub {...props}/>);
 expect(html).toContain('data-home-season="winter-shift"');
 expect(html).toContain('/zero-day-winter-shift-ridgeline/portrait.webp');
 expect(html).toContain('/zero-day-winter-shift-ridgeline/wide.webp');
 expect(html).toContain('올해의 마지막 교대도, 무사히.');
 expect(html).toContain('시그널 워치 리마스터');
 for(const theme of ['operations','terminal','elite']){
  history.replaceState(null,'','/?home='+theme);
  const rendered=renderToStaticMarkup(<GameHub {...props}/>);
  expect(rendered).toContain('data-home-season="winter-shift"');
  expect(rendered).not.toContain('data-reignition-concept');
 }
});
