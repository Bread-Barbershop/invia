// app/guest/[id]/components/GuestBgm.tsx
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { BgmPlaybackHint } from '@/components/organisms/bgm/components/BgmPlaybackHint';
import BgmToggleButton from '@/components/organisms/bgm/components/BgmToggleButton';
import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';
import { ReadingModeToolbar } from '@/features/invitation/reading/InvitationReadingMode';

import type { GuestBgm as GuestBgmData } from '../types/guestTypes';
import type { ReactNode } from 'react';

interface GuestBgmProps {
  bgm: GuestBgmData;
  mode?: 'guest' | 'dashboard-preview' | 'showcase';
  previewFolderId?: string;
  localAudioSrc?: string | null;
  readingToggle?: ReactNode;
}

const USER_BGM_ID = 'user-bgm';
const PREVIEW_CONTROL_TOP = '!top-[var(--phone-frame-bgm-top,2rem)]';
const HINT_FALLBACK_DELAY_MS = 1_200;

function driveAudioUrl(fileId: string) {
  return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download`;
}

function proxyAudioUrl(fileId: string) {
  return `/api/drive/guestBgm?fileId=${encodeURIComponent(fileId)}`;
}

function previewAudioUrl(fileId: string, folderId?: string) {
  // 미리보기에서는 비공개 사용자 BGM도 재생해야 하므로 초대장 범위가 검증되는 프록시를 사용한다.
  const params = new URLSearchParams({
    kind: 'audio',
    fileId,
  });

  if (folderId) {
    params.set('folderId', folderId);
  }

  return `/api/drive/previewAsset?${params.toString()}`;
}

function clampVolume(volume: number) {
  if (Number.isNaN(volume)) return 0.2;
  return Math.min(1, Math.max(0, volume));
}

function GuestBgm({
  bgm,
  mode = 'guest',
  previewFolderId,
  localAudioSrc,
  readingToggle,
}: GuestBgmProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isOn, setIsOn] = useState(false);
  const [isHintDismissed, setIsHintDismissed] = useState(false);
  const [isHintReady, setIsHintReady] = useState(false);
  const [directFailedUserBgmFileId, setDirectFailedUserBgmFileId] = useState<
    string | null
  >(null);
  const [requestedAudioKey, setRequestedAudioKey] = useState<string | null>(
    null
  );

  const isUserBgm = bgm.selectedBgmId === USER_BGM_ID;
  const shouldUseProxyForUserBgm =
    isUserBgm &&
    bgm.userBgmFileId !== null &&
    (mode === 'dashboard-preview' ||
      directFailedUserBgmFileId === bgm.userBgmFileId);

  const selectedAudioKey = useMemo(() => {
    if (!bgm.selectedBgmId) return null;

    if (isUserBgm) {
      if (mode === 'dashboard-preview' && localAudioSrc?.startsWith('blob:'))
        return `${USER_BGM_ID}:${localAudioSrc}`;
      if (!bgm.userBgmFileId) return null;
      return `${USER_BGM_ID}:${bgm.userBgmFileId}`;
    }

    return bgm.selectedBgmId;
  }, [bgm.selectedBgmId, bgm.userBgmFileId, isUserBgm, mode, localAudioSrc]);

  const track = BGM_LIST.find(item => item.id === bgm.selectedBgmId);
  const selectedAudioSrc = useMemo(() => {
    if (!bgm.selectedBgmId) return null;

    if (isUserBgm) {
      if (mode === 'dashboard-preview' && localAudioSrc?.startsWith('blob:'))
        return localAudioSrc;
      if (!bgm.userBgmFileId) return null;
      if (mode === 'dashboard-preview') {
        // 공개 Drive URL 실패를 기다리지 않고 처음부터 인증 프록시로 요청한다.
        return previewAudioUrl(bgm.userBgmFileId, previewFolderId);
      }

      return shouldUseProxyForUserBgm
        ? proxyAudioUrl(bgm.userBgmFileId)
        : driveAudioUrl(bgm.userBgmFileId);
    }

    return track?.src ?? null;
  }, [
    track,
    bgm.selectedBgmId,
    bgm.userBgmFileId,
    isUserBgm,
    mode,
    previewFolderId,
    shouldUseProxyForUserBgm,
    localAudioSrc,
  ]);

  const src =
    selectedAudioKey !== null && requestedAudioKey === selectedAudioKey
      ? selectedAudioSrc
      : null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = bgm.isLoop;
    audio.volume = clampVolume(bgm.volume);
  }, [bgm.isLoop, bgm.volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!src) {
      audio.pause();
      if (audio.hasAttribute('src')) {
        audio.removeAttribute('src');
        audio.load();
      }
      return;
    }

    audio.pause();
    audio.src = src;
    audio.load();
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleError = () => {
      if (isUserBgm && bgm.userBgmFileId && !shouldUseProxyForUserBgm) {
        setDirectFailedUserBgmFileId(bgm.userBgmFileId);
        return;
      }

      setIsOn(false);
    };

    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('error', handleError);
    };
  }, [bgm.userBgmFileId, isUserBgm, shouldUseProxyForUserBgm]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!src || !isOn) {
      audio.pause();
      return;
    }

    let cancelled = false;
    const tryPlay = () => {
      void audio.play().catch(() => {
        if (!cancelled) setIsOn(false);
      });
    };

    if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      tryPlay();
    } else {
      audio.addEventListener('canplay', tryPlay, { once: true });
    }

    return () => {
      cancelled = true;
      audio.removeEventListener('canplay', tryPlay);
    };
  }, [isOn, src]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  useEffect(() => {
    // 쇼케이스에서는 사용자가 넘겨 보는 표지 위에 재생 안내를 띄우지 않는다.
    if (mode === 'showcase') return;
    const handlePosterReady = () => setIsHintReady(true);

    window.addEventListener('guest-main-poster-ready', handlePosterReady, {
      once: true,
    });
    // 대표 포스터가 없거나 로드에 실패해 준비 이벤트가 오지 않아도 안내가 보이게 한다.
    const fallbackTimer = window.setTimeout(
      handlePosterReady,
      HINT_FALLBACK_DELAY_MS
    );

    return () => {
      window.removeEventListener('guest-main-poster-ready', handlePosterReady);
      window.clearTimeout(fallbackTimer);
    };
  }, [mode]);

  const handleToggle = () => {
    if (!selectedAudioKey) return;

    setIsHintDismissed(true);
    setRequestedAudioKey(selectedAudioKey);
    setIsOn(prev => !prev);
  };
  const isDashboardPreview = mode === 'dashboard-preview';
  const bgmToggle = selectedAudioSrc && (
    <BgmToggleButton
      inline={Boolean(readingToggle) || mode === 'showcase'}
      trackTitle={mode === 'showcase' ? track?.title : undefined}
      className={
        isDashboardPreview && !readingToggle
          ? `${PREVIEW_CONTROL_TOP} !right-[var(--phone-frame-bgm-right,2rem)]`
          : ''
      }
      isOn={isOn}
      onToggle={handleToggle}
    />
  );

  return (
    <>
      <audio ref={audioRef} preload={src && !isUserBgm ? 'auto' : 'none'} />
      {readingToggle ? (
        <ReadingModeToolbar phoneFrame={isDashboardPreview}>
          {readingToggle}
          {bgmToggle}
        </ReadingModeToolbar>
      ) : (
        bgmToggle
      )}
      {selectedAudioSrc && isHintReady && (
        <BgmPlaybackHint
          className={
            readingToggle
              ? isDashboardPreview
                ? '!top-[calc(var(--phone-frame-bgm-top,2rem)+38px)] !right-[var(--phone-frame-bgm-right,2rem)]'
                : '!top-[56px] !right-4'
              : isDashboardPreview
                ? `${PREVIEW_CONTROL_TOP} !right-[calc(var(--phone-frame-bgm-right,2rem)+40px)] !bg-white/72 !text-text-plain
                  in-[.phone-preview-frame]:h-auto! in-[.phone-preview-frame]:min-h-8
                  in-[.phone-preview-frame]:max-w-[calc(100%-var(--phone-frame-bgm-right)-48px)]
                  in-[.phone-preview-frame]:px-[min(0.75rem,3%)]! in-[.phone-preview-frame]:py-1`
                : ''
          }
          isDismissed={isHintDismissed}
        />
      )}
    </>
  );
}

export default GuestBgm;
