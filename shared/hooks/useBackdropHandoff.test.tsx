/**
 * @jest-environment jsdom
 */

import { render, screen } from '@testing-library/react';
import { StrictMode, useRef } from 'react';

import { useBackdropHandoff } from './useBackdropHandoff';

function Modal({ name, open }: { name: string; open?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useBackdropHandoff(ref, open);
  return <div ref={ref} data-testid={name} />;
}

describe('이어서 열리는 창의 배경', () => {
  let now = 0;

  beforeEach(() => {
    // 앞 테스트에서 닫힌 창과 이어지지 않도록 시간을 넉넉히 띄운다.
    now += 10_000;
    jest.spyOn(performance, 'now').mockImplementation(() => now);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('처음 여는 창은 배경도 처음부터 나타난다', () => {
    render(<Modal name="save" />);

    expect(screen.getByTestId('save')).not.toHaveAttribute(
      'data-backdrop-kept'
    );
  });

  it('창이 닫히자마자 열린 창은 배경이 나타나던 지점부터 이어 간다', () => {
    const { rerender } = render(<Modal key="confirm" name="confirm" />);
    now += 200;
    rerender(<Modal key="save" name="save" />);

    const save = screen.getByTestId('save');
    expect(save).toHaveAttribute('data-backdrop-kept');
    expect(save.style.getPropertyValue('--backdrop-delay')).toBe('-200ms');

    now += 900;
    rerender(<Modal key="share" name="share" />);
    expect(
      screen.getByTestId('share').style.getPropertyValue('--backdrop-delay')
    ).toBe('-1100ms');
  });

  it('닫고 나서 따로 연 창은 다시 처음부터 나타난다', () => {
    const { rerender } = render(<Modal key="confirm" name="confirm" />);
    now += 1000;
    rerender(<></>);
    now += 400;
    rerender(<Modal key="settings" name="settings" />);

    expect(screen.getByTestId('settings')).not.toHaveAttribute(
      'data-backdrop-kept'
    );
  });

  it('닫아도 화면에 남아 있는 창은 열 때마다 새로 판단한다', () => {
    const view = (before: boolean, picker: boolean) => (
      <>
        <Modal name="before" open={before} />
        <Modal name="picker" open={picker} />
      </>
    );
    const { rerender } = render(view(true, false));
    now += 1000;
    rerender(view(false, true));
    expect(screen.getByTestId('picker')).toHaveAttribute('data-backdrop-kept');

    now += 1000;
    rerender(view(false, false));
    now += 1000;
    rerender(view(false, true));
    expect(screen.getByTestId('picker')).not.toHaveAttribute(
      'data-backdrop-kept'
    );
  });

  it('개발 모드에서 effect가 두 번 실행돼도 자기 자신과 이어졌다고 보지 않는다', () => {
    render(
      <StrictMode>
        <Modal name="save" />
      </StrictMode>
    );

    expect(screen.getByTestId('save')).not.toHaveAttribute(
      'data-backdrop-kept'
    );
  });
});
