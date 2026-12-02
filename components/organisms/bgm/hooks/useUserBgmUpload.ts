import { useMemo, useRef, type ChangeEvent } from 'react';

import { useToast } from '@/shared/hooks/useToast';

import { useBgmStore } from '../store/useBgmStore';
import { formatDuration } from '../utils/formatDuration';
import { getAudioDurationFromUrl } from '../utils/getAudioDurationFromUrl';

import type { BgmItem } from '../data/bgmList';

export const USER_BGM_ID = 'user-bgm';

export function useUserBgmUpload() {
  const { userFile, userFileSrc, userFileName, userDuration, setUserFile } =
    useBgmStore();
  const { error } = useToast();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const userBgm: BgmItem | null = useMemo(() => {
    if (!userFile || !userFileSrc || !userFileName || !userDuration) {
      return null;
    }

    return {
      id: USER_BGM_ID,
      title: userFileName,
      duration: userDuration,
      src: userFileSrc,
    };
  }, [userDuration, userFile, userFileName, userFileSrc]);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const uploadUserBgm = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';

    if (!file) return false;

    if (
      file.type !== 'audio/mpeg' &&
      !file.name.toLowerCase().endsWith('.mp3')
    ) {
      error('MP3 파일만 올릴 수 있어요.');
      return false;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      error('음악 파일은 10MB까지 올릴 수 있어요.');
      return false;
    }

    const resetGeneration = useBgmStore.getState().resetGeneration;
    const tempUrl = URL.createObjectURL(file);
    let duration = '00:00';

    try {
      const durationSeconds = await getAudioDurationFromUrl(tempUrl);
      duration = formatDuration(durationSeconds);
    } catch {
      duration = '00:00';
    } finally {
      URL.revokeObjectURL(tempUrl);
    }

    if (useBgmStore.getState().resetGeneration !== resetGeneration)
      return false;

    setUserFile(file, file.name, duration);

    return true;
  };

  return {
    fileInputRef,
    openFilePicker,
    uploadUserBgm,
    userBgm,
  };
}
