import { act, renderHook } from '@testing-library/react';

import { useToastStore } from '@/shared/store/useToastStore';

import { useBgmStore } from '../store/useBgmStore';
import { getAudioDurationFromUrl } from '../utils/getAudioDurationFromUrl';

import { useUserBgmUpload } from './useUserBgmUpload';

jest.mock('../utils/getAudioDurationFromUrl');

describe('사용자 배경음악 업로드', () => {
  beforeEach(() => {
    useToastStore.setState({ message: null, isVisible: false });
  });

  it('MP3가 아닌 파일은 브라우저 alert 대신 오류 토스트로 알려 준다', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    const file = new File(['audio'], 'cover.wav', { type: 'audio/wav' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });
    const { result } = renderHook(useUserBgmUpload);

    let upload!: boolean;
    await act(async () => {
      upload = await result.current.uploadUserBgm({ target: input } as never);
    });

    expect(upload).toBe(false);
    expect(useToastStore.getState()).toMatchObject({
      isVisible: true,
      variant: 'error',
      message: 'MP3 파일만 올릴 수 있어요.',
    });
    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('10MB를 넘는 파일은 브라우저 alert 대신 오류 토스트로 알려 준다', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    const file = new File(['audio'], 'long.mp3', { type: 'audio/mpeg' });
    Object.defineProperty(file, 'size', { value: 11 * 1024 * 1024 });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });
    const { result } = renderHook(useUserBgmUpload);

    let upload!: boolean;
    await act(async () => {
      upload = await result.current.uploadUserBgm({ target: input } as never);
    });

    expect(upload).toBe(false);
    expect(useToastStore.getState()).toMatchObject({
      isVisible: true,
      variant: 'error',
      message: '음악 파일은 10MB까지 올릴 수 있어요.',
    });
    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });
  describe('음원 메타데이터 대기 중 변경', () => {
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;

    beforeEach(() => {
      URL.createObjectURL = jest.fn(file => `blob:${(file as File).name}`);
      URL.revokeObjectURL = jest.fn();
      useBgmStore.getState().reset();
    });

    afterEach(() => {
      act(() => useBgmStore.getState().reset());
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
    });

    function inputFor(fileName: string) {
      const file = new File(['audio'], fileName, { type: 'audio/mpeg' });
      const input = document.createElement('input');
      Object.defineProperty(input, 'files', { value: [file] });
      return { target: input } as never;
    }

    function delayMetadata() {
      let resolveDuration = (duration: number): void => {
        throw new Error(`메타데이터 대기 상태가 초기화되지 않았습니다: ${duration}`);
      };
      jest.mocked(getAudioDurationFromUrl).mockReturnValueOnce(
        new Promise(resolve => {
          resolveDuration = resolve;
        })
      );
      return resolveDuration;
    }

    it('이전 저장 음원의 재생 시간이 비어도 다시 선택할 수 있다', () => {
      const file = new File(['audio'], 'saved.mp3', { type: 'audio/mpeg' });
      useBgmStore.getState().setUserFile(file, file.name, '');
      const { result } = renderHook(useUserBgmUpload);

      expect(result.current.userBgm).toEqual({
        id: 'user-bgm',
        title: 'saved.mp3',
        src: 'blob:saved.mp3',
        duration: '00:00',
      });
    });

    it.each([
      ['없음 선택', () => useBgmStore.getState().setSelectedBgmId(null)],
      ['다른 초대장으로 전환', () => useBgmStore.getState().reset()],
    ] as const)('%s 후 이전 음원을 복원하지 않는다', async (_, invalidate) => {
      const resolveDuration = delayMetadata();
      useBgmStore.getState().setSelectedBgmId('quiet-step-to-forever');
      const { result } = renderHook(useUserBgmUpload);

      let upload!: Promise<boolean>;
      act(() => {
        upload = result.current.uploadUserBgm(inputFor('old.mp3'));
        invalidate();
      });
      await act(async () => resolveDuration(60));

      expect(await upload).toBe(false);
      expect(useBgmStore.getState()).toMatchObject({
        selectedBgmId: null,
        userFile: null,
        userFileSrc: null,
      });
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:old.mp3');
    });

    it('여러 파일 중 가장 최근에 고른 파일로만 배경음악을 교체한다', async () => {
      const resolveOld = delayMetadata();
      const resolveNew = delayMetadata();
      const { result } = renderHook(useUserBgmUpload);

      let oldUpload!: Promise<boolean>;
      let newUpload!: Promise<boolean>;
      act(() => {
        oldUpload = result.current.uploadUserBgm(inputFor('old.mp3'));
        newUpload = result.current.uploadUserBgm(inputFor('new.mp3'));
      });
      await act(async () => resolveNew(72));
      await act(async () => resolveOld(60));

      expect(await oldUpload).toBe(false);
      expect(await newUpload).toBe(true);
      expect(useBgmStore.getState()).toMatchObject({
        selectedBgmId: 'user-bgm',
        userFileName: 'new.mp3',
        userDuration: '01:12',
      });
    });
  });
});
