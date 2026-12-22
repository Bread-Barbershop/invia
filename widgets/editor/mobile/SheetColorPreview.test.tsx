import type { Dispatch } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';

import ColorPickerBase from '@/components/molecules/color-picker/ColorPickerBase';

import { SheetColorPreview } from './SheetColorPreview';

jest.mock('@uiw/react-color-saturation', () => ({
  __esModule: true,
  default: ({ onChange }: { onChange: Dispatch<{ s: number; v: number }> }) => (
    <button type="button" onPointerMove={() => onChange({ s: 100, v: 100 })}>
      팔레트
    </button>
  ),
}));

function palette(enabled = true) {
  return (
    <SheetColorPreview enabled={enabled}>
      <ColorPickerBase defaultValue="#FFFFFF" />
    </SheetColorPreview>
  );
}

function drag() {
  const control = screen.getByRole('button', { name: '팔레트' });
  fireEvent.pointerDown(control);
  fireEvent.pointerMove(control);
}

describe('모바일 색상 미리보기', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('조절 중에는 견본을 유지하고, 손을 뗀 뒤 원래 패널로 복귀한다', () => {
    render(palette());
    drag();
    const chip = screen.getByText('#FF0000');
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(chip).toHaveAttribute('data-visible', 'true');
    fireEvent.pointerUp(window);
    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(chip).toHaveAttribute('data-visible', 'false');
  });

  it.each(['pointercancel', 'blur'])('%s 이후 견본이 남지 않는다', name => {
    render(palette());
    drag();
    fireEvent(window, new Event(name));
    expect(screen.getByText('#FF0000')).toHaveAttribute(
      'data-visible',
      'false'
    );
    expect(document.querySelector('[data-adjusting-color]')).toBeNull();
  });

  it('색상 코드 입력과 최근 색상 선택도 보여 주며 다음 조절을 방해하지 않는다', () => {
    render(palette());
    fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
      target: { value: '#A13562' },
    });
    expect(screen.getByText('#A13562')).toHaveAttribute('data-visible', 'true');
    fireEvent.click(
      screen.getByRole('button', { name: '색상 선택 #FFFFFF (화이트)' })
    );
    expect(screen.getByText('#FFFFFF')).toHaveAttribute('data-visible', 'true');
    drag();
    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(screen.getByText('#FF0000')).toHaveAttribute('data-visible', 'true');
  });

  it('태블릿 두 칸 모드에서는 미리보기가 본문을 가리지 않는다', () => {
    render(palette(false));
    drag();
    expect(screen.queryByText('#FF0000')).not.toBeInTheDocument();
    expect(document.querySelector('[data-adjusting-color]')).toBeNull();
  });
});
