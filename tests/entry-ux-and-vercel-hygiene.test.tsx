/** @vitest-environment jsdom */
import { existsSync, readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EpisodeSession } from '../src/app/episode-session';
import { GameHub } from '../src/ui/GameHub';
import { ShiftBrief } from '../src/ui/watch-remaster/LastShift';
import { journal } from '../src/engine/watch-shift';
import { CinematicLoadingScreen } from '../src/ui/CinematicLoadingScreen';
import { SignalWatchLoadingScreen } from '../src/ui/SignalWatchLoadingScreen';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  act(() => root.unmount());
  host.remove();
  history.replaceState(null, '', '/');
  localStorage.clear();
});

describe('Streamlined one-click game entry UX and Vercel deploy hygiene', () => {
  it('shows beginner-friendly game picker with edition comparison on cinematic home for new operators', () => {
    const session = new EpisodeSession();
    const html = renderToStaticMarkup(
      <GameHub
        session={session}
        onPlay={vi.fn()}
        onNewGame={vi.fn()}
        onGuardRemaster={vi.fn()}
        onWatchRemaster={vi.fn()}
      />,
    );
    expect(html).toContain('data-new-operator="true"');
    expect(html).toContain('어떤 게임을 해볼까요?');
    expect(html).toContain('2·5분 빠른 판');
    expect(html).toContain('3D 해상 방어');
    expect(html).toContain('50단계 본편');
    expect(html).toContain('6개 현장 본편');
    expect(html).toContain('현재판');
    expect(html).toContain('리마스터');
    expect(html).toContain('스토리 시작');
    expect(html).not.toContain('NEW OPERATOR');
  });

  it('shows dynamic Story button labels based on saved storyState', async () => {
    const { GamePicker } = await import('../src/ui/GamePicker');
    const base = {
      status: { veteran: false, guardClears: 0, watchClears: 0, guardMastered: 0, watchMastered: 0, guardUnlocked: false, watchUnlocked: false, lastStageNumber: 0 },
      brand: '', emblem: '', heroWide: '', heroPortrait: '',
      onStory: vi.fn(), onGuide: vi.fn(), onPeople: vi.fn(), onJournal: vi.fn(), onManual: vi.fn(), onSong: vi.fn(),
      audioMuted: false, onToggleAudio: vi.fn(), motionEnabled: true, onToggleMotion: vi.fn(),
    };
    expect(renderToStaticMarkup(<GamePicker {...base} storyState="new" />)).toContain('스토리 시작');
    expect(renderToStaticMarkup(<GamePicker {...base} storyState="active" />)).toContain('스토리 이어하기');
    expect(renderToStaticMarkup(<GamePicker {...base} storyState="complete" />)).toContain('에피소드 선택');
  });

  it('shows a short beginner hint on Signal Watch ShiftBrief when player has no clears yet', () => {
    const noop = () => {};
    const freshHtml = renderToStaticMarkup(
      <ShiftBrief crew={null} log={journal()} start={noop} select={noop} classic={noop} menu={noop} />,
    );
    expect(freshHtml).toContain('data-beginner="true"');
    expect(freshHtml).toContain('2분 중계전');

    const veteranHtml = renderToStaticMarkup(
      <ShiftBrief crew={null} log={journal({ best: 4500 })} start={noop} select={noop} classic={noop} menu={noop} />,
    );
    expect(veteranHtml).not.toContain('data-beginner="true"');
  });

  it('fails open on CinematicLoadingScreen instead of locking out on slow/failed assets', async () => {
    const onComplete = vi.fn();
    await act(async () => {
      root.render(
        <CinematicLoadingScreen
          preloadUris={['/broken-portrait.png']}
          onComplete={onComplete}
          onExit={vi.fn()}
        />,
      );
    });
    await act(async () => {
      vi.advanceTimersByTime(4600);
    });
    expect(host.textContent).toContain('바로 입장');
    await act(async () => {
      vi.advanceTimersByTime(1500);
    });
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(onComplete).toHaveBeenCalled();
  });

  it('shows quick-enter fallback on SignalWatchLoadingScreen once game chunk resolves', async () => {
    const onComplete = vi.fn();
    await act(async () => {
      root.render(
        <SignalWatchLoadingScreen
          loadGame={() => Promise.resolve({})}
          onComplete={onComplete}
          onExit={vi.fn()}
        />,
      );
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(host.textContent).toContain('바로 입장');
  });

  it('excludes docs/qa/artifacts from Vercel uploads while preserving required build/typecheck files', () => {
    expect(existsSync('.vercelignore')).toBe(true);
    const ignore = readFileSync('.vercelignore', 'utf8');
    expect(ignore).toContain('docs/*');
    expect(ignore).toContain('!docs/art-source/watch-remaining-20261019/provenance.json');
    expect(ignore).toContain('!docs/branding/PLAYER-STAGE12-HANDOFF-APPROVAL.json');
    expect(ignore).toContain('qa/');
    expect(ignore).toContain('!art-source/story-cinema-v1/');
    expect(existsSync('scripts/optimize-dist-assets.mjs')).toBe(true);
  });
});
