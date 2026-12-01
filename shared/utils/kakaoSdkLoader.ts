/**
 * 카카오톡 공유 SDK를 필요할 때 한 번만 내려받는다.
 *
 * 예전에는 app/layout.tsx에서 모든 페이지에 스크립트를 걸어 두어 홈·갤러리·
 * 하객 초대장 화면까지 86KB를 내려받았다. 실제로 쓰는 곳은 대시보드/저장 완료
 * 화면의 공유 모달뿐이라, 공유를 시도하는 시점에 불러오도록 옮겼다.
 */

export const KAKAO_SDK_SRC =
  'https://t1.kakaocdn.net/kakao_js_sdk/2.7.9/kakao.min.js';

const KAKAO_SDK_INTEGRITY =
  'sha384-JpLApTkB8lPskhVMhT+m5Ln8aHlnS0bsIexhaak0jOhAkMYedQoVghPfSpjNi9K1';

const SCRIPT_ID = 'kakao-share-sdk';

let loading: Promise<void> | null = null;
let injectedScript: HTMLScriptElement | null = null;

const findExistingScript = () =>
  typeof document === 'undefined'
    ? null
    : (document.getElementById(SCRIPT_ID) ??
      document.querySelector<HTMLScriptElement>(`script[src="${KAKAO_SDK_SRC}"]`));

/** 이미 로드된 SDK가 있는지. 렌더링 중 버튼 상태를 정할 때 쓴다. */
export function isKakaoSdkLoaded() {
  return typeof window !== 'undefined' && Boolean(window.Kakao);
}

export function ensureKakaoSdkLoaded(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(
      new Error('카카오 SDK는 브라우저에서만 불러올 수 있습니다.')
    );
  }
  if (isKakaoSdkLoaded()) return Promise.resolve();
  if (loading) return loading;

  loading = new Promise<void>((resolve, reject) => {
    const fail = () => {
      // 실패한 태그를 남겨 두면 다음 시도가 이미 죽은 태그를 다시 기다리게 된다.
      if (injectedScript?.parentNode) injectedScript.remove();
      injectedScript = null;
      loading = null;
      reject(new Error('카카오 SDK를 불러오지 못했습니다.'));
    };

    const existing = findExistingScript();
    if (existing) {
      // 이전 페이지 이동 등으로 이미 태그가 붙어 있는 경우 로드 완료만 기다린다.
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', fail);
      return;
    }

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = KAKAO_SDK_SRC;
    script.async = true;
    script.integrity = KAKAO_SDK_INTEGRITY;
    script.crossOrigin = 'anonymous';
    script.addEventListener('load', () => resolve());
    script.addEventListener('error', fail);
    injectedScript = script;
    document.head.appendChild(script);
  });

  return loading;
}

/** 테스트에서 로더 상태를 초기화한다. */
export function resetKakaoSdkLoaderForTest() {
  loading = null;
  injectedScript = null;
}
