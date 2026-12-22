import { useEffect } from 'react';

const BLOCKED_EVENTS = [
  'keydown',
  'keypress',
  'beforeinput',
  'paste',
  'cut',
  'drop',
] as const;

/**
 * 저장이 진행되는 동안 편집기로 입력·단축키가 들어가지 않도록 막는다.
 *
 * 저장을 시작한 시점의 내용은 그대로 서버에 보내지므로, 저장이 끝나기 전에
 * 본문·사진·설정이 바뀌면 저장 결과와 화면이 어긋난다. 저장 모달이 열려 있는
 * 동안 포인터 입력은 배경 오버레이가 막고, 여기서는 키보드 입력을 막는다.
 */
export function useSavingInputGuard(active: boolean) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return;

    const blockEvent = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    BLOCKED_EVENTS.forEach(type => {
      document.addEventListener(type, blockEvent, true);
    });

    return () => {
      BLOCKED_EVENTS.forEach(type => {
        document.removeEventListener(type, blockEvent, true);
      });
    };
  }, [active]);
}
