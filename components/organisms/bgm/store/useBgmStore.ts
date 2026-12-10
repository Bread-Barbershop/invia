'use client';

import { create } from 'zustand';

export const USER_BGM_ID = 'user-bgm';

interface BgmState {
  uploadGeneration: number;
  selectedBgmId: string | null;
  isLoop: boolean;
  volume: number;
  userFile: File | null;
  userFileSrc: string | null;
  userFileName: string | null;
  userDuration: string | null;
}

interface BgmActions {
  setSelectedBgmId: (id: string | null) => void;
  setIsLoop: (isLoop: boolean) => void;
  setVolume: (volume: number) => void;
  setUserFile: (file: File, fileName: string, duration: string) => void;
  beginUserFileUpload: () => number;
  finishUserFileUpload: (
    generation: number,
    file: File,
    duration: string
  ) => boolean;
  clearUserFile: () => void;
  reset: () => void;
}

type Store = BgmState & BgmActions;

const initialState: BgmState = {
  uploadGeneration: 0,
  selectedBgmId: null,
  isLoop: false,
  volume: 0.2,
  userFile: null,
  userFileSrc: null,
  userFileName: null,
  userDuration: null,
};

function replacementFile(
  currentSrc: string | null,
  file: File,
  fileName: string,
  duration: string
) {
  const userFileSrc = URL.createObjectURL(file);
  if (currentSrc) URL.revokeObjectURL(currentSrc);

  return {
    userFile: file,
    userFileSrc,
    userFileName: fileName,
    userDuration: duration,
  };
}

export const useBgmStore = create<Store>((set, get) => ({
  ...initialState,

  setSelectedBgmId: id =>
    set(state => ({
      selectedBgmId: id,
      uploadGeneration: state.uploadGeneration + 1,
    })),
  setIsLoop: isLoop => set({ isLoop }),
  setVolume: volume => set({ volume }),

  setUserFile: (file, fileName, duration) =>
    set(state => ({
      ...replacementFile(state.userFileSrc, file, fileName, duration),
      uploadGeneration: state.uploadGeneration + 1,
    })),

  beginUserFileUpload: () => {
    const uploadGeneration = get().uploadGeneration + 1;
    set({ uploadGeneration });
    return uploadGeneration;
  },

  finishUserFileUpload: (generation, file, duration) => {
    const { uploadGeneration, userFileSrc } = get();
    if (generation !== uploadGeneration) return false;

    set({
      ...replacementFile(userFileSrc, file, file.name, duration),
      selectedBgmId: USER_BGM_ID,
      uploadGeneration: uploadGeneration + 1,
    });
    return true;
  },

  clearUserFile: () =>
    set(state => {
      if (state.userFileSrc) URL.revokeObjectURL(state.userFileSrc);

      return {
        userFile: null,
        selectedBgmId:
          state.selectedBgmId === USER_BGM_ID ? null : state.selectedBgmId,
        userFileSrc: null,
        userFileName: null,
        userDuration: null,
        uploadGeneration: state.uploadGeneration + 1,
      };
    }),

  reset: () =>
    set(state => {
      if (state.userFileSrc) URL.revokeObjectURL(state.userFileSrc);
      return { ...initialState, uploadGeneration: state.uploadGeneration + 1 };
    }),
}));
