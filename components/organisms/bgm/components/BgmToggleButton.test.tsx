import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useState } from 'react';

import BgmToggleButton from './BgmToggleButton';

const mockPlayer = {
  isLoaded: true,
  addEventListener: jest.fn(),
  setSegment: jest.fn(),
  setFrame: jest.fn(),
  play: jest.fn(),
};

jest.mock('@lottiefiles/dotlottie-react', () => ({
  DotLottieReact: ({ dotLottieRefCallback }: any) => {
    useEffect(() => {
      dotLottieRefCallback?.(mockPlayer);
      return () => dotLottieRefCallback?.(null);
    }, [dotLottieRefCallback]);
    return null;
  },
}));

function BgmToggleButtonHarness() {
  const [isOn, setIsOn] = useState(false);
  return (
    <BgmToggleButton isOn={isOn} onToggle={() => setIsOn(prev => !prev)} />
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('BgmToggleButton', () => {
  it('터치 영역을 44px로 넓히고 보이는 원은 32px로 유지한다', () => {
    render(<BgmToggleButton isOn={false} onToggle={jest.fn()} />);

    const button = screen.getByRole('button', { name: '배경음악 켜기' });
    expect(button).toHaveClass('h-11', 'w-11', '-m-1.5');

    const circle = button.firstElementChild;
    expect(circle).toHaveClass('h-8', 'w-8');
    expect(circle).toHaveClass('bg-black/45');
  });

  it('음악 버튼이 편집기 포스터 위에 표시되는 레이어를 유지한다', () => {
    render(<BgmToggleButton isOn={false} onToggle={jest.fn()} />);

    expect(screen.getByRole('button', { name: '배경음악 켜기' })).toHaveClass(
      'z-50'
    );
  });

  it('처음에는 정지 상태인 음소거 마지막 프레임을 표시하고 재생하지 않는다', () => {
    render(<BgmToggleButton isOn={false} onToggle={jest.fn()} />);

    expect(mockPlayer.setSegment).toHaveBeenCalledWith(47, 104);
    expect(mockPlayer.setFrame).toHaveBeenCalledWith(102);
    expect(mockPlayer.play).not.toHaveBeenCalled();
  });

  it('켤 때는 음파 재생 구간을, 끌 때는 음소거 구간을 처음부터 재생한다', () => {
    render(<BgmToggleButtonHarness />);

    fireEvent.click(screen.getByRole('button', { name: '배경음악 켜기' }));
    expect(mockPlayer.setSegment).toHaveBeenLastCalledWith(0, 47);
    expect(mockPlayer.setFrame).toHaveBeenLastCalledWith(0);
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '배경음악 끄기' }));
    expect(mockPlayer.setSegment).toHaveBeenLastCalledWith(47, 104);
    expect(mockPlayer.setFrame).toHaveBeenLastCalledWith(47);
    expect(mockPlayer.play).toHaveBeenCalledTimes(2);
  });
});
