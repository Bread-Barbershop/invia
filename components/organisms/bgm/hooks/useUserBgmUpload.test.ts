import { act, renderHook } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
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
  it('메타데이터를 읽는 중 마지막 BGM 블록을 삭제하고 다시 추가해도 이전 파일을 복원하지 않는다', async () => {
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = jest.fn(() => 'blob:pending');
    URL.revokeObjectURL = jest.fn();
    let resolveDuration = (duration: number): void => {
      throw new Error(`메타데이터 대기 상태가 초기화되지 않았습니다: ${duration}`);
    };
    jest.mocked(getAudioDurationFromUrl).mockReturnValueOnce(
      new Promise(resolve => {
        resolveDuration = resolve;
      })
    );
    const file = new File(['audio'], 'old.mp3', { type: 'audio/mpeg' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });
    useEditorStore.getState().addBlock('wedding', 'bgm', 'old');
    const { result } = renderHook(useUserBgmUpload);

    let upload!: Promise<boolean>;
    act(() => {
      upload = result.current.uploadUserBgm({ target: input } as never);
      useEditorStore.getState().deleteBlock('old');
      useEditorStore.getState().addBlock('wedding', 'bgm', 'new');
    });
    await act(async () => resolveDuration(60));

    expect(await upload).toBe(false);
    expect(useBgmStore.getState()).toMatchObject({
      selectedBgmId: null,
      userFile: null,
      userFileSrc: null,
    });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:pending');
    act(() => {
      useEditorStore.getState().reset();
      useBgmStore.getState().reset();
    });
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  });
});
