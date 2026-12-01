import {
  ensureKakaoSdkLoaded,
  isKakaoSdkLoaded,
  KAKAO_SDK_SRC,
  resetKakaoSdkLoaderForTest,
} from './kakaoSdkLoader';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('kakaoSdkLoader', () => {
  const originalKakao = (window as unknown as { Kakao?: unknown }).Kakao;

  beforeEach(() => {
    resetKakaoSdkLoaderForTest();
    delete (window as unknown as { Kakao?: unknown }).Kakao;
    document.head.innerHTML = '';
  });

  afterEach(() => {
    delete (window as unknown as { Kakao?: unknown }).Kakao;
    if (originalKakao !== undefined) {
      (window as unknown as { Kakao?: unknown }).Kakao = originalKakao;
    }
    document.head.innerHTML = '';
  });

  it('SDK가 이미 있으면 스크립트를 새로 넣지 않는다', async () => {
    (window as unknown as { Kakao?: unknown }).Kakao = {};

    await ensureKakaoSdkLoaded();

    expect(document.querySelectorAll(`script[src="${KAKAO_SDK_SRC}"]`)).toHaveLength(
      0
    );
    expect(isKakaoSdkLoaded()).toBe(true);
  });

  it('공유를 처음 시도할 때 스크립트를 한 번만 넣는다', async () => {
    const first = ensureKakaoSdkLoaded();
    const second = ensureKakaoSdkLoaded();

    const scripts = document.querySelectorAll<HTMLScriptElement>(
      `script[src="${KAKAO_SDK_SRC}"]`
    );
    expect(scripts).toHaveLength(1);
    expect(scripts[0].async).toBe(true);

    (window as unknown as { Kakao?: unknown }).Kakao = {};
    scripts[0].dispatchEvent(new Event('load'));

    await expect(first).resolves.toBeUndefined();
    await expect(second).resolves.toBeUndefined();
    expect(isKakaoSdkLoaded()).toBe(true);
  });

  it('스크립트 로드에 실패하면 오류를 알리고 다음 시도에서 다시 넣는다', async () => {
    const promise = ensureKakaoSdkLoaded();
    const script = document.querySelector<HTMLScriptElement>(
      `script[src="${KAKAO_SDK_SRC}"]`
    );
    script?.dispatchEvent(new Event('error'));

    await expect(promise).rejects.toThrow('카카오 SDK를 불러오지 못했습니다.');
    await flush();
    expect(
      document.querySelectorAll(`script[src="${KAKAO_SDK_SRC}"]`)
    ).toHaveLength(0);

    void ensureKakaoSdkLoaded().catch(() => {});
    expect(
      document.querySelectorAll(`script[src="${KAKAO_SDK_SRC}"]`)
    ).toHaveLength(1);
  });
});
