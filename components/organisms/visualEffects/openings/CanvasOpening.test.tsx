import { fireEvent, render, screen } from '@testing-library/react';

import { CanvasOpening } from './CanvasOpening';
import { mountOpeningPlayer } from './openingPlayer';

jest.mock('./openingPlayer');

describe('편집기 캔버스 오프닝', () => {
  it('폴라로이드 재생 중 일시 정지와 건너뛰기 버튼을 숨긴다', () => {
    const stageClick = jest.fn();
    jest
      .mocked(mountOpeningPlayer)
      .mockImplementation((_stage, _canvas, _options, onModeChange) => {
        onModeChange('playing');
        return {
          toggle: jest.fn(),
          finish: jest.fn(),
          stageClick,
          beginDrag: jest.fn(),
          moveDrag: jest.fn(),
          endDrag: jest.fn(),
          resetStageClick: jest.fn(),
          dispose: jest.fn(),
        };
      });

    render(
      <CanvasOpening
        kind="polaroid"
        color="#282421"
        speed={1}
        showPlaybackControls={false}
        onComplete={jest.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: '일시 정지' })).toBeNull();
    expect(screen.queryByRole('button', { name: '건너뛰기' })).toBeNull();
    const stage = screen.getByRole('button', { name: '초대장 오프닝 재생 중' });
    expect(stage).toHaveFocus();
    fireEvent.click(stage);
    expect(stageClick).not.toHaveBeenCalled();
  });
});
