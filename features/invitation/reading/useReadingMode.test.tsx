import { act, fireEvent, render, screen } from '@testing-library/react';

import { getReadingModeStorageKey } from './readingModePreference';
import { useReadingMode } from './useReadingMode';

function Invitation({
  allowLargeText,
  storageScope,
}: {
  allowLargeText?: boolean;
  storageScope?: string;
}) {
  const { largeText, toggleReadingMode, bodyRef } = useReadingMode(
    allowLargeText,
    storageScope
  );

  return (
    <>
      <button onClick={toggleReadingMode} aria-pressed={largeText}>
        {largeText ? '기본 글씨' : '큰 글씨'}
      </button>
      <div ref={bodyRef} role="main" />
    </>
  );
}

const originalMatchMedia = Object.getOwnPropertyDescriptor(
  window,
  'matchMedia'
);

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
  jest.restoreAllMocks();
  if (originalMatchMedia) {
    Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  } else {
    Reflect.deleteProperty(window, 'matchMedia');
  }
});

function setup(
  reduceMotion = false,
  options: { allowLargeText?: boolean; storageScope?: string } = {}
) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: reduceMotion }),
  });
  const view = render(<Invitation {...options} />);
  const finishers: (() => void)[] = [];
  const animate = jest.fn(() => {
    let cancel = () => {};
    return {
      get finished() {
        return new Promise<void>((resolve, reject) => {
          finishers.push(resolve);
          cancel = () => reject(new DOMException('Canceled', 'AbortError'));
        });
      },
      cancel: () => cancel(),
    };
  });
  Object.defineProperty(screen.getByRole('main'), 'animate', {
    value: animate,
  });

  return {
    animate,
    setAllowLargeText: (allowed: boolean) =>
      view.rerender(<Invitation {...options} allowLargeText={allowed} />),
    setStorageScope: (storageScope?: string) =>
      view.rerender(<Invitation {...options} storageScope={storageScope} />),
    unmount: () => view.unmount(),
    finishAnimations: () =>
      act(async () => finishers.splice(0).forEach(finish => finish())),
  };
}

describe('초대장 글씨 크기 전환', () => {
  it('본문이 흐려진 뒤 글씨 크기를 바꾸고 다시 선명하게 만든다', async () => {
    const { animate, finishAnimations } = setup();
    expect(animate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(animate).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');

    await finishAnimations();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it('연달아 두 번 누르면 마지막으로 선택한 기본 글씨가 적용된다', async () => {
    const { finishAnimations } = setup();
    const button = screen.getByRole('button', { name: '큰 글씨' });

    fireEvent.click(button);
    fireEvent.click(button);
    await finishAnimations();

    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('동작 줄이기를 켠 경우 페이드 없이 즉시 글씨 크기를 바꾼다', () => {
    const { animate } = setup(true);

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(animate).not.toHaveBeenCalled();
  });

  it('전환 중 큰 글씨 사용을 막으면 기본 글씨를 유지하고 마지막 선택을 기억한다', async () => {
    const { animate, finishAnimations, setAllowLargeText } = setup();

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    setAllowLargeText(false);
    await finishAnimations();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    expect(animate).toHaveBeenCalledTimes(1);

    setAllowLargeText(true);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('큰 글씨 선택 기억', () => {
  it('같은 초대장에서 켠 선택을 새로고침(재마운트) 후 복원한다', () => {
    const first = setup(true, { storageScope: 'invitation-a' });
    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(
      window.localStorage.getItem(getReadingModeStorageKey('invitation-a'))
    ).toBe('1');
    first.unmount();

    setup(true, { storageScope: 'invitation-a' });
    expect(screen.getByRole('button', { name: '기본 글씨' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // 복원된 상태에서 끄면 그 선택도 기억한다.
    fireEvent.click(screen.getByRole('button', { name: '기본 글씨' }));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    expect(
      window.localStorage.getItem(getReadingModeStorageKey('invitation-a'))
    ).toBe('0');
  });

  it('다른 초대장에서는 기본 글씨로 시작한다', () => {
    window.localStorage.setItem(getReadingModeStorageKey('invitation-a'), '1');

    const { setStorageScope } = setup(true, { storageScope: 'invitation-a' });
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');

    setStorageScope('invitation-b');
    expect(screen.getByRole('button', { name: '큰 글씨' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('allowLargeText가 false면 저장값을 무시하고 바꾸지도 않는다', () => {
    window.localStorage.setItem(getReadingModeStorageKey('invitation-a'), '1');

    setup(true, { allowLargeText: false, storageScope: 'invitation-a' });
    expect(screen.getByRole('button', { name: '큰 글씨' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    expect(
      window.localStorage.getItem(getReadingModeStorageKey('invitation-a'))
    ).toBe('1');
  });

  it('저장소 접근이 막혀도 오류 없이 이번 화면에서만 선택을 유지한다', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    setup(true, { storageScope: 'invitation-blocked' });
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('초대장 코드가 없는 화면은 선택을 기억하지 않는다', () => {
    const first = setup(true);
    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.length).toBe(0);
    first.unmount();

    setup(true);
    expect(screen.getByRole('button', { name: '큰 글씨' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('저장 범위가 있어도 페이드 전환 뒤에 선택을 적용·저장한다', async () => {
    const { finishAnimations } = setup(false, {
      storageScope: 'invitation-fade',
    });

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');

    await finishAnimations();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(
      window.localStorage.getItem(getReadingModeStorageKey('invitation-fade'))
    ).toBe('1');
  });
});
