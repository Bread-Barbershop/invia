import { act, render } from '@testing-library/react';

import {
  createPreviewSnapshot,
  parsePreviewSnapshot,
  PREVIEW_MESSAGE,
} from '@/features/invitation/preview/previewSnapshot';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import DraftInvitationDocument from './DraftInvitationDocument';

import type { PreviewSnapshot } from '@/features/invitation/preview/previewSnapshot';

jest.mock('@/app/guest/[id]/components/GuestInvitationView', () => ({
  __esModule: true,
  default: () => <div data-testid="guest-view" />,
}));

const parentPostMessage = jest.fn();
const fakeParent = { postMessage: parentPostMessage } as unknown as Window;

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(window, 'parent', 'get').mockReturnValue(fakeParent);
});

afterEach(() => {
  jest.restoreAllMocks();
});

function createSnapshot(): PreviewSnapshot {
  return createPreviewSnapshot(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  ).snapshot;
}

function dispatchSnapshot(snapshot: unknown, seq?: number) {
  const event = new MessageEvent('message', {
    data: { type: PREVIEW_MESSAGE.snapshot, snapshot, seq },
    origin: window.location.origin,
  });
  // jsdom 의 MessageEvent 는 source 를 항상 null 로 두기 때문에 직접 지정한다.
  Object.defineProperty(event, 'source', { value: fakeParent });
  act(() => {
    window.dispatchEvent(event);
  });
}

it('미리보기는 저장된 일정만 자동 종료일로 사용한다', () => {
  const editor = useEditorStore.getState();
  editor.reset();
  editor.addBlock('wedding', 'calendar', 'calendar', { date: undefined });
  editor.setAllowLargeText(false);

  try {
    expect(parsePreviewSnapshot(createSnapshot())?.payload.bulkData).toMatchObject(
      { allowLargeText: false, invitationPrivacy: { enabled: true, eventDate: '' } }
    );
  } finally {
    editor.reset();
  }
});

describe('DraftInvitationDocument 핸드셰이크', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('snapshot을 받을 때까지 ready를 다시 보낸다', () => {
    render(<DraftInvitationDocument />);

    expect(parentPostMessage).toHaveBeenCalledWith(
      { type: PREVIEW_MESSAGE.ready },
      window.location.origin
    );

    // 부모가 첫 ready를 놓쳤어도 다시 알려 snapshot을 받아 낸다.
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(parentPostMessage).toHaveBeenCalledTimes(2);

    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(parentPostMessage).toHaveBeenCalledTimes(3);
  });

  it('snapshot을 받으면 다시 알리지 않고 그렸다고 알린다', () => {
    render(<DraftInvitationDocument />);

    dispatchSnapshot(createSnapshot(), 1);

    expect(parentPostMessage).toHaveBeenCalledWith(
      { type: PREVIEW_MESSAGE.rendered },
      window.location.origin
    );

    const readyCount = parentPostMessage.mock.calls.filter(
      ([data]) => data?.type === PREVIEW_MESSAGE.ready
    ).length;
    act(() => {
      jest.advanceTimersByTime(3_000);
    });
    expect(
      parentPostMessage.mock.calls.filter(
        ([data]) => data?.type === PREVIEW_MESSAGE.ready
      ).length
    ).toBe(readyCount);
  });

  it('같은 순번의 snapshot을 다시 받아도 두 번 그리지 않는다', () => {
    render(<DraftInvitationDocument />);

    dispatchSnapshot(createSnapshot(), 2);
    dispatchSnapshot(createSnapshot(), 2);

    expect(
      parentPostMessage.mock.calls.filter(
        ([data]) => data?.type === PREVIEW_MESSAGE.rendered
      ).length
    ).toBe(1);
  });

  it('쓸 수 없는 snapshot이면 다시 ready를 보내 계속 기다린다', () => {
    render(<DraftInvitationDocument />);

    dispatchSnapshot({ previewFolderId: 'folder-1' }, 3);

    expect(parentPostMessage).not.toHaveBeenCalledWith(
      { type: PREVIEW_MESSAGE.rendered },
      window.location.origin
    );

    const before = parentPostMessage.mock.calls.length;
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(parentPostMessage.mock.calls.length).toBe(before + 1);
    expect(parentPostMessage).toHaveBeenLastCalledWith(
      { type: PREVIEW_MESSAGE.ready },
      window.location.origin
    );
  });
});

describe('DraftInvitationDocument Escape 처리', () => {
  it('갤러리 팝업에서 첫 Escape는 팝업만 닫고 두 번째 Escape는 미리보기를 닫는다', () => {
    render(<DraftInvitationDocument />);

    const galleryDialog = document.createElement('div');
    galleryDialog.setAttribute('role', 'dialog');
    galleryDialog.setAttribute('aria-modal', 'true');
    document.body.appendChild(galleryDialog);

    const dismissGallery = jest.fn(() => galleryDialog.remove());
    // Register after the preview handler to cover the case where its listener runs first.
    window.addEventListener('keydown', dismissGallery);

    try {
      const firstEscape = new KeyboardEvent('keydown', {
        key: 'Escape',
        cancelable: true,
      });
      window.dispatchEvent(firstEscape);

      expect(firstEscape.defaultPrevented).toBe(true);
      expect(dismissGallery).toHaveBeenCalledTimes(1);
      expect(parentPostMessage).not.toHaveBeenCalledWith(
        { type: PREVIEW_MESSAGE.close },
        window.location.origin
      );

      const secondEscape = new KeyboardEvent('keydown', {
        key: 'Escape',
        cancelable: true,
      });
      window.dispatchEvent(secondEscape);

      expect(parentPostMessage).toHaveBeenCalledWith(
        { type: PREVIEW_MESSAGE.close },
        window.location.origin
      );
    } finally {
      window.removeEventListener('keydown', dismissGallery);
      galleryDialog.remove();
    }
  });

  it('열린 네이티브 dialog의 Escape 기본 동작을 유지한다', () => {
    render(<DraftInvitationDocument />);

    const nativeDialog = document.createElement('dialog');
    nativeDialog.setAttribute('open', '');
    document.body.appendChild(nativeDialog);

    try {
      const escape = new KeyboardEvent('keydown', {
        key: 'Escape',
        cancelable: true,
      });
      window.dispatchEvent(escape);

      expect(escape.defaultPrevented).toBe(false);
      expect(parentPostMessage).not.toHaveBeenCalledWith(
        { type: PREVIEW_MESSAGE.close },
        window.location.origin
      );
    } finally {
      nativeDialog.remove();
    }
  });
});
