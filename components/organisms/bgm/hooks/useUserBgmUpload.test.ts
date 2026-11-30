import { act, renderHook } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useBgmStore } from '../store/useBgmStore';
import { getAudioDurationFromUrl } from '../utils/getAudioDurationFromUrl';

import { useUserBgmUpload } from './useUserBgmUpload';

jest.mock('../utils/getAudioDurationFromUrl');

describe('사용자 배경음악 업로드', () => {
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
