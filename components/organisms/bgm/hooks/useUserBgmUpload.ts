import { useMemo, useRef, type ChangeEvent } from 'react';

import { useToast } from '@/shared/hooks/useToast';

import { USER_BGM_ID, useBgmStore } from '../store/useBgmStore';
import { formatDuration } from '../utils/formatDuration';
import { getAudioDurationFromUrl } from '../utils/getAudioDurationFromUrl';

import type { BgmItem } from '../data/bgmList';

export { USER_BGM_ID } from '../store/useBgmStore';

export function useUserBgmUpload() {
  const { userFile, userFileSrc, userFileName, userDuration } = useBgmStore();
  const { error } = useToast();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const userBgm: BgmItem | null = useMemo(() => {
    if (!userFile || !userFileSrc || !userFileName) {
      return null;
    }

    return {
      id: USER_BGM_ID,
      title: userFileName,
      duration: userDuration || '00:00',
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

    const { beginUserFileUpload, finishUserFileUpload } =
      useBgmStore.getState();
    const generation = beginUserFileUpload();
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

    return finishUserFileUpload(generation, file, duration);
  };

  return {
    fileInputRef,
    openFilePicker,
    uploadUserBgm,
    userBgm,
  };
}
