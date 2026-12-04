import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';

import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { InvitationVisualEffects } from './VisualEffectsPreview';

jest.mock('./openings/CanvasOpening', () => ({
  CanvasOpening: ({
    onComplete,
    onReady,
    posterUrl,
    message,
    showPlaybackControls = true,
  }: {
    onComplete: () => void;
    onReady?: () => void;
    posterUrl?: string;
    message?: string;
    showPlaybackControls?: boolean;
  }) => (
    <>
      <p>{posterUrl}</p>
      <p>{message}</p>
      <button type="button" data-invia-opening-action onClick={onComplete}>
        장식 풀기
      </button>
      {showPlaybackControls && (
        <button type="button" onClick={onComplete}>
          애니메이션 건너뛰기
        </button>
      )}
      {onReady && (
        <button type="button" onClick={onReady}>
          첫 장면 준비
        </button>
      )}
    </>
  ),
}));

const effects = resolveInvitationEffects(
  {
    opening: 'gift',
    openingMessage: '함께 축하해 주세요',
    ambientEffect: 'confetti',
    ambientScope: 'screen',
  },
  []
);

describe('하객용 오프닝 오버레이', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it('하객이 오프닝을 건너뛰면 스크롤을 복원하고 화면 전체 컨페티를 표시한다', async () => {
    const complete = jest.fn();
    render(
      <InvitationVisualEffects
        effects={effects}
        posterUrl="/cover.webp"
        onOpeningComplete={complete}
      />
    );

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.querySelector('.invia-effect-confetti')).toBeNull();
    expect(
      screen.getByRole('progressbar', { name: '오프닝을 불러오는 중' })
    ).not.toHaveAttribute('aria-valuenow');
    expect(screen.queryByRole('button', { name: '건너뛰기' })).toBeNull();
    expect(await screen.findByText('/cover.webp')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText('함께 축하해 주세요')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: '애니메이션 건너뛰기' })
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(complete).toHaveBeenCalledTimes(1);
    expect(
      document.querySelector('.invia-effect-confetti')
    ).toBeInTheDocument();
  });

  it('미리보기에서 Esc를 누르면 그 프레임의 오프닝만 닫는다', async () => {
    const complete = jest.fn();
    const outerKeyDown = jest.fn();
    function Frame() {
      const content = useRef<HTMLDivElement>(null);
      return (
        <div onKeyDown={outerKeyDown}>
          <div ref={content} data-testid="frame-content">
            초대장 본문
          </div>
          <InvitationVisualEffects
            scope="frame"
            effects={effects}
            contentRef={content}
            onOpeningComplete={complete}
          />
        </div>
      );
    }
    render(<Frame />);
    const action = await screen.findByRole('button', { name: '장식 풀기' });
    expect(screen.getByTestId('frame-content')).toHaveAttribute('inert');

    fireEvent.keyDown(action, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('frame-content')).not.toHaveAttribute('inert');
    expect(outerKeyDown).not.toHaveBeenCalled();
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('초대장 미리보기의 첫 장면을 그릴 때까지 진행 상태를 표시한다', async () => {
    render(
      <InvitationVisualEffects effects={effects} showPlaybackControls={false} />
    );

    const firstFrame = await screen.findByRole('button', {
      name: '첫 장면 준비',
    });
    expect(
      screen.getByRole('progressbar', { name: '오프닝을 불러오는 중' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /건너뛰기/ })
    ).not.toBeInTheDocument();

    fireEvent.click(firstFrame);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
