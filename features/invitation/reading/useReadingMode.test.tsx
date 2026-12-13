import { act, fireEvent, render, screen } from '@testing-library/react';

import { useReadingMode } from './useReadingMode';

function Invitation({ allowLargeText }: { allowLargeText?: boolean }) {
  const { largeText, toggleReadingMode, bodyRef } =
    useReadingMode(allowLargeText);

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

afterEach(() => {
  if (originalMatchMedia) {
    Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  } else {
    Reflect.deleteProperty(window, 'matchMedia');
  }
});

function setup(reduceMotion = false) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({ matches: reduceMotion }),
  });
  const view = render(<Invitation />);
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
      view.rerender(<Invitation allowLargeText={allowed} />),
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
