import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useRef } from 'react';

import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { CanvasOpening } from './openings/CanvasOpening';
import { InvitationVisualEffects } from './VisualEffectsPreview';

jest.mock('./openings/CanvasOpening', () => ({
  CanvasOpening: jest.fn(
    ({ posterUrl, message }: { posterUrl?: string; message?: string }) => (
      <>
        <p>{posterUrl}</p>
        <p>{message}</p>
      </>
    )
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

describe('초대장 오프닝 오버레이', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('재생할 장면이 준비될 때까지 버튼 없이 로딩을 표시하고, 재생이 끝나면 배경 효과로 전환한다', async () => {
    const complete = jest.fn();
    render(
      <InvitationVisualEffects
        effects={effects}
        posterUrl="/cover.webp"
        onOpeningComplete={complete}
      />
    );

    const dialog = screen.getByRole('dialog', { name: '초대장 오프닝' });
    const progress = within(dialog).getByRole('progressbar', {
      name: '오프닝을 불러오는 중',
    });
    expect(within(dialog).queryByRole('button')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.querySelector('.invia-effect-confetti')).toBeNull();
    expect(await screen.findByText('/cover.webp')).toBeInTheDocument();
    expect(screen.getByText('함께 축하해 주세요')).toBeInTheDocument();
    expect(progress).toBeInTheDocument();

    const scene = jest.mocked(CanvasOpening).mock.lastCall![0];
    act(() => scene.onReady?.());
    expect(progress).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button')).not.toBeInTheDocument();
    expect(complete).not.toHaveBeenCalled();

    act(() => scene.onComplete());
    expect(dialog).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(complete).toHaveBeenCalledTimes(1);
    expect(
      document.querySelector('.invia-effect-confetti')
    ).toBeInTheDocument();
  });

  it('프레임에서 Esc를 누르면 로딩 중에도 본문의 상호작용과 기존 포커스를 복원한다', () => {
    const complete = jest.fn();
    const outerKeyDown = jest.fn();
    function Frame({ showOpening }: { showOpening: boolean }) {
      const content = useRef<HTMLDivElement>(null);
      return (
        <div onKeyDown={outerKeyDown}>
          <div ref={content}>
            <button type="button">초대장 본문</button>
          </div>
          {showOpening && (
            <InvitationVisualEffects
              scope="frame"
              effects={effects}
              contentRef={content}
              onOpeningComplete={complete}
            />
          )}
        </div>
      );
    }
    const view = render(<Frame showOpening={false} />);
    const opener = screen.getByRole('button', { name: '초대장 본문' });
    opener.focus();
    view.rerender(<Frame showOpening />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveFocus();
    expect(opener.parentElement).toHaveAttribute('inert');
    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(dialog).not.toBeInTheDocument();
    expect(opener.parentElement).not.toHaveAttribute('inert');
    expect(opener).toHaveFocus();
    expect(outerKeyDown).not.toHaveBeenCalled();
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('하객 화면에서 Esc로 오프닝을 닫으면 스크롤과 기존 포커스를 복원한다', () => {
    const complete = jest.fn();
    const view = render(<button type="button">초대장 본문</button>);
    const opener = screen.getByRole('button', { name: '초대장 본문' });
    opener.focus();
    view.rerender(
      <>
        <button type="button">초대장 본문</button>
        <InvitationVisualEffects
          effects={effects}
          onOpeningComplete={complete}
        />
      </>
    );

    const dialog = screen.getByRole('dialog');
    fireEvent(dialog, new Event('cancel', { cancelable: true }));

    expect(dialog).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(opener).toHaveFocus();
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('장면 로딩이 멈추면 자동으로 초대장 본문을 표시한다', async () => {
    jest.useFakeTimers();
    const complete = jest.fn();
    render(
      <InvitationVisualEffects effects={effects} onOpeningComplete={complete} />
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    await act(async () => {
      jest.advanceTimersByTime(8_000);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it.each(['envelope', 'gift'] as const)(
    '모션 최소화 설정에서는 %s 오프닝을 표시하지 않고 즉시 본문으로 전환한다',
    async opening => {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: jest.fn((query: string) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        })),
      });
      const complete = jest.fn();
      const visitKey = `invia:opening:reduced-motion-invitation:${opening}`;

      try {
        render(
          <InvitationVisualEffects
            effects={resolveInvitationEffects(
              { opening, openingCustomization: { skipOnRevisit: true } },
              []
            )}
            openingVisitKey="reduced-motion-invitation"
            onOpeningComplete={complete}
          />
        );

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(CanvasOpening).not.toHaveBeenCalled();
        await waitFor(() => expect(complete).toHaveBeenCalledTimes(1));
        expect(
          screen.queryByRole('button', { name: '오프닝 다시 보기' })
        ).not.toBeInTheDocument();
      } finally {
        window.localStorage.removeItem(visitKey);
        Reflect.deleteProperty(window, 'matchMedia');
      }
    }
  );

  it('재방문에서 건너뛴 오프닝을 다시 보면 자동으로 재생한다', async () => {
    const settings = resolveInvitationEffects(
      {
        opening: 'gift',
        openingCustomization: { skipOnRevisit: true },
      },
      []
    );
    const visitKey = 'invia:opening:shared-invitation:gift';
    window.localStorage.setItem(visitKey, '1');
    const complete = jest.fn();

    render(
      <InvitationVisualEffects
        effects={settings}
        openingVisitKey="shared-invitation"
        posterUrl="/replay.webp"
        onOpeningComplete={complete}
      />
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '오프닝 다시 보기' }));
    expect(await screen.findByText('/replay.webp')).toBeInTheDocument();
    act(() => jest.mocked(CanvasOpening).mock.lastCall![0].onComplete());

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(complete).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(visitKey)).toBe('1');
    window.localStorage.removeItem(visitKey);
  });
});
