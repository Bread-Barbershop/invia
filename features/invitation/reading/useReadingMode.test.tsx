import { act, fireEvent, render, screen } from '@testing-library/react';

import { useReadingMode } from './useReadingMode';

function Invitation() {
  const { largeText, toggleReadingMode, posterRef, bodyRef } =
    useReadingMode<HTMLElement>();

  return (
    <>
      <button onClick={toggleReadingMode} aria-pressed={largeText}>
        {largeText ? '기본 글씨' : '큰 글씨'}
      </button>
      <header ref={posterRef} role="banner" />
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
  render(<Invitation />);
  const finishers: (() => void)[] = [];
  const animate = jest.fn(() => {
    let finish!: () => void;
    const finished = new Promise<void>(resolve => {
      finish = resolve;
    });
    finishers.push(finish);
    return { finished, cancel: finish };
  });
  for (const role of ['banner', 'main']) {
    Object.defineProperty(screen.getByRole(role), 'animate', {
      value: animate,
    });
  }

  return {
    animate,
    finishAnimations: () =>
      act(async () => finishers.splice(0).forEach(finish => finish())),
  };
}

describe('초대장 글씨 크기 전환', () => {
  it('표지와 본문이 흐려진 뒤 글씨 크기를 바꾸고 다시 선명하게 만든다', async () => {
    const { animate, finishAnimations } = setup();
    expect(animate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(animate).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');

    await finishAnimations();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(animate).toHaveBeenCalledTimes(4);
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
});
