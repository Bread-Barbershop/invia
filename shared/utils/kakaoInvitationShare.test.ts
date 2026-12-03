import type { KakaoShareData } from '@/app/dashboard/types';
import {
  KAKAO_SDK_SRC,
  resetKakaoSdkLoaderForTest,
} from '@/shared/utils/kakaoSdkLoader';

import { shareInvitationWithKakao } from './kakaoInvitationShare';

const sampleShareData: KakaoShareData = {
  title: '민서·지훈 결혼식',
  description: '초대합니다',
  imageFileId: null,
  invitationUrl: 'https://invia.example/i/wedding',
  showLocationButton: false,
  locationInfo: null,
};

describe('shareInvitationWithKakao', () => {
  const originalKey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
  const originalKakao = (window as unknown as { Kakao?: unknown }).Kakao;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_KAKAO_JS_KEY = 'test-key';
    delete (window as unknown as { Kakao?: unknown }).Kakao;
    document.head.innerHTML = '';
    resetKakaoSdkLoaderForTest();
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
    } else {
      process.env.NEXT_PUBLIC_KAKAO_JS_KEY = originalKey;
    }
    if (originalKakao === undefined) {
      delete (window as unknown as { Kakao?: unknown }).Kakao;
    } else {
      (window as unknown as { Kakao?: unknown }).Kakao = originalKakao;
    }
    document.head.innerHTML = '';
    resetKakaoSdkLoaderForTest();
  });

  it('SDK 로드 중 취소 신호가 오면 로드가 끝난 뒤에도 sendDefault를 호출하지 않는다', async () => {
    const controller = new AbortController();
    const sendDefault = jest.fn();

    const sharePromise = shareInvitationWithKakao(
      sampleShareData,
      controller.signal
    );

    const script = document.querySelector<HTMLScriptElement>(
      `script[src="${KAKAO_SDK_SRC}"]`
    );
    expect(script).not.toBeNull();

    controller.abort();
    await sharePromise;

    (window as unknown as { Kakao?: unknown }).Kakao = {
      isInitialized: () => true,
      Share: { sendDefault },
    };
    script?.dispatchEvent(new Event('load'));
    await Promise.resolve();

    expect(sendDefault).not.toHaveBeenCalled();
  });

  it('취소되지 않으면 SDK 로드 완료 후 sendDefault로 초대장을 공유한다', async () => {
    const controller = new AbortController();
    const sendDefault = jest.fn();

    const sharePromise = shareInvitationWithKakao(
      sampleShareData,
      controller.signal
    );

    const script = document.querySelector<HTMLScriptElement>(
      `script[src="${KAKAO_SDK_SRC}"]`
    );
    (window as unknown as { Kakao?: unknown }).Kakao = {
      isInitialized: () => true,
      Share: { sendDefault },
    };
    script?.dispatchEvent(new Event('load'));

    await sharePromise;

    expect(sendDefault).toHaveBeenCalledTimes(1);
  });
});
