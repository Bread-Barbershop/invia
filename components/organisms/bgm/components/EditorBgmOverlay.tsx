'use client';

import { type ReactNode, useState } from 'react';

import { ReadingModeToolbar } from '@/features/invitation/reading/InvitationReadingMode';

import { useEditorBgmPlayer } from '../context/EditorBgmPlayerContext';

import { BgmPlaybackHint } from './BgmPlaybackHint';
import BgmToggleButton from './BgmToggleButton';

export function EditorBgmOverlay({
  readingToggle,
}: {
  readingToggle?: ReactNode;
}) {
  const { hasSelectedBgm, isPlaying, sourceKey, togglePlay } =
    useEditorBgmPlayer();

  if (!hasSelectedBgm || !sourceKey) {
    return readingToggle ? (
      <ReadingModeToolbar>{readingToggle}</ReadingModeToolbar>
    ) : null;
  }

  return (
    <EditorBgmOverlayForSource
      key={sourceKey}
      isPlaying={isPlaying}
      onToggle={togglePlay}
      readingToggle={readingToggle}
    />
  );
}

function EditorBgmOverlayForSource({
  isPlaying,
  onToggle,
  readingToggle,
}: {
  isPlaying: boolean;
  onToggle: () => void;
  readingToggle?: ReactNode;
}) {
  const [isHintDismissed, setIsHintDismissed] = useState(false);

  const handleToggle = () => {
    setIsHintDismissed(true);
    onToggle();
  };
  const musicToggle = (
    <BgmToggleButton
      inline={Boolean(readingToggle)}
      isOn={isPlaying}
      onToggle={handleToggle}
    />
  );

  return (
    <>
      <BgmPlaybackHint
        className={readingToggle ? '!top-[56px] !right-4' : undefined}
        isDismissed={isHintDismissed}
      />
      {readingToggle ? (
        <ReadingModeToolbar>
          {readingToggle}
          {musicToggle}
        </ReadingModeToolbar>
      ) : (
        musicToggle
      )}
    </>
  );
}
