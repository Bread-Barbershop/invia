'use client';

import { DotLottieReact, type DotLottie } from '@lottiefiles/dotlottie-react';
import clsx from 'clsx';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import soundLottie from '../assets/sound_lottie.json';

// 사운드 로띠는 0~102 프레임(103프레임)이다.
// 0→47: 음소거(X)에서 음파로 바뀌는 재생 전환, 47→104: 음파에서 음소거(X)로 바뀌는 정지 전환
const PLAY_SEGMENT: [number, number] = [0, 47];
const PAUSE_SEGMENT: [number, number] = [47, 104];
const LAST_FRAME = 102;

interface BgmToggleButtonProps {
  isOn: boolean;
  onToggle: () => void;
  className?: string;
  inline?: boolean;
  trackTitle?: string;
}

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function BgmToggleButton({
  isOn,
  onToggle,
  className,
  inline = false,
  trackTitle,
}: BgmToggleButtonProps) {
  const trackTitleId = useId();
  const [loadedPlayer, setLoadedPlayer] = useState<DotLottie | null>(null);
  const syncedPlayerRef = useRef<DotLottie | null>(null);

  const handlePlayerRef = useCallback((player: DotLottie | null) => {
    if (!player) return;

    const handleLoad = () => setLoadedPlayer(player);

    player.addEventListener('load', handleLoad);
    if (player.isLoaded) handleLoad();
  }, []);

  useEffect(() => {
    if (!loadedPlayer) return;

    const isInitialSync = syncedPlayerRef.current !== loadedPlayer;
    syncedPlayerRef.current = loadedPlayer;

    const [start, end] = isOn ? PLAY_SEGMENT : PAUSE_SEGMENT;
    loadedPlayer.setSegment(start, end);

    // 첫 렌더에서는 현재 상태의 마지막 프레임(재생: 음파, 정지: 음소거 X)만 보여 준다.
    if (isInitialSync || prefersReducedMotion()) {
      loadedPlayer.setFrame(isOn ? PLAY_SEGMENT[1] : LAST_FRAME);
      return;
    }

    loadedPlayer.setFrame(start);
    loadedPlayer.play();
  }, [isOn, loadedPlayer]);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOn ? '배경음악 끄기' : '배경음악 켜기'}
      aria-describedby={trackTitle ? trackTitleId : undefined}
      className={clsx(
        // 44px 터치 영역 안에서 기존 32px 원의 중심 위치를 유지한다.
        'flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full',
        trackTitle ? 'max-w-[calc(100%-112px)] gap-2 px-1.5' : 'w-11',
        !inline && 'absolute right-4 top-4 z-50 -m-1.5',
        className
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black/45 backdrop-blur-md">
        <DotLottieReact
          data={soundLottie}
          loop={false}
          autoplay={false}
          dotLottieRefCallback={handlePlayerRef}
          className="pointer-events-none h-[60px] w-[60px] shrink-0 brightness-0 invert"
          aria-hidden="true"
        />
      </span>
      {trackTitle && (
        <span
          id={trackTitleId}
          className="truncate text-xs font-medium tracking-wide"
        >
          {trackTitle}
        </span>
      )}
    </button>
  );
}
