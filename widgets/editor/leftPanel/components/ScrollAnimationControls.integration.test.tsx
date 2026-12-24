import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { parseGuestPayload } from '@/app/guest/[id]/validation/parseGuestPayload';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  MOTION_EASING_OPTIONS,
  MOTION_EASINGS,
} from '@/shared/utils/motionSettings';

import Edit from './Edit';
import { ScrollAnimationControls } from './ScrollAnimationControls';

jest.mock('@/shared/assets/icons/sectionArrow.svg', () => () => null);
jest.mock('@/widgets/mainPoster/components/MainPoster', () => ({
  MainPoster: () => null,
}));

function mockThumbnailAnimations() {
  const original = HTMLElement.prototype.animate;
  const animate = jest.fn<
    Animation,
    Parameters<typeof HTMLElement.prototype.animate>
  >(() => ({ cancel: jest.fn() }) as unknown as Animation);
  HTMLElement.prototype.animate = animate;
  return {
    animate,
    restore: () => {
      HTMLElement.prototype.animate = original;
    },
  };
}

describe('일괄 스크롤 애니메이션 편집', () => {
  beforeEach(() => useEditorStore.getState().reset());
  afterEach(() => act(() => useEditorStore.getState().reset()));

  it('선택한 블록과 무관하게 공통 설정을 바꾸고 이후 추가한 블록에도 적용한다', () => {
    act(() => {
      useEditorStore
        .getState()
        .addBlock('wedding', 'afterParty', 'first-block', {
          animationType: 'zoom-in',
          animationDurationMs: 2000,
        } as never);
      useEditorStore.getState().addBlock('wedding', 'gallery', 'second-block', {
        animationType: 'fade',
      } as never);
      useEditorStore.getState().selectedBlock('second-block');
    });

    render(<ScrollAnimationControls />);
    const effects = within(screen.getByRole('group', { name: '스크롤 효과' }));
    expect(effects.getAllByRole('button')).toHaveLength(8);
    expect(effects.getByRole('button', { name: '없음' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('slider', { name: '등장 시간' })).toBeDisabled();
    const trigger = within(
      screen.getByRole('group', { name: '스크롤 재생 조건' })
    );
    const easing = within(screen.getByRole('group', { name: '부드러움' }));
    [
      ...trigger.getAllByRole('button'),
      ...easing.getAllByRole('button'),
    ].forEach(button => expect(button).toBeDisabled());

    const fromLeft = effects.getByRole('button', { name: '왼쪽에서 등장' });
    fireEvent.click(fromLeft);
    expect(fromLeft).toHaveAttribute('aria-pressed', 'true');
    expect(
      trigger.getByRole('button', { name: '처음 내릴 때만' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(trigger.getAllByRole('button')).toHaveLength(3);
    expect(easing.getByRole('button', { name: '자연스럽게' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(easing.getAllByRole('button')).toHaveLength(3);
    const repeatDown = trigger.getByRole('button', { name: '내릴 때마다' });
    const soft = easing.getByRole('button', { name: '아주 부드럽게' });
    fireEvent.click(repeatDown);
    fireEvent.change(screen.getByRole('slider', { name: '등장 시간' }), {
      target: { value: '1400' },
    });
    fireEvent.click(soft);
    expect(repeatDown).toHaveAttribute('aria-pressed', 'true');
    expect(soft).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      useEditorStore.getState().addBlock('wedding', 'greeting', 'new-block');
    });

    const state = useEditorStore.getState();
    expect(state.scrollAnimation).toMatchObject({
      animationType: 'from-left',
      triggerMode: 'down-repeat',
      animationDurationMs: 1400,
      animationEasing: 'soft',
    });
    expect(state.block.map(block => block.props)).toEqual([
      expect.objectContaining({
        animationType: 'zoom-in',
        animationDurationMs: 2000,
      }),
      expect.objectContaining({ animationType: 'fade' }),
      expect.not.objectContaining({ animationType: 'fade' }),
    ]);
  });

  it('개별 블록 효과가 있으면 전체 효과가 없어도 세부 설정을 적용한다', () => {
    const { addBlock } = useEditorStore.getState();
    addBlock('birthday', 'gallery', 'photos', { entranceEffect: 'paired' });
    render(<ScrollAnimationControls />);

    const duration = screen.getByRole('slider', { name: '등장 시간' });
    expect(duration).toBeEnabled();
    fireEvent.change(duration, { target: { value: '1200' } });

    const { scrollAnimation, block } = useEditorStore.getState();
    expect(scrollAnimation).toMatchObject({
      animationType: 'none',
      animationDurationMs: 1200,
    });
    expect(block[0].props.entranceEffect).toBe('paired');
  });

  it.each([false, true])(
    '움직임 줄이기 설정이 %s일 때 카드 미리보기에 반영한다',
    reducedMotion => {
      const originalMatchMedia = window.matchMedia;
      const { animate, restore } = mockThumbnailAnimations();
      window.matchMedia = jest.fn(
        query =>
          ({
            matches:
              reducedMotion && query === '(prefers-reduced-motion: reduce)',
          }) as MediaQueryList
      );

      try {
        useEditorStore
          .getState()
          .updateScrollAnimation({ animationType: 'fade-up' });
        render(<ScrollAnimationControls />);
        const fromRight = screen.getByRole('button', {
          name: '오른쪽에서 등장',
        });
        fireEvent.mouseEnter(fromRight);
        fireEvent.focus(screen.getByRole('button', { name: '일정하게' }));
        fireEvent.mouseEnter(
          screen.getByRole('button', { name: '올리거나 내릴 때마다' })
        );
        expect(animate).toHaveBeenCalledTimes(reducedMotion ? 0 : 6);
        expect(useEditorStore.getState().scrollAnimation).toMatchObject({
          animationType: 'fade-up',
          animationEasing: 'natural',
          triggerMode: 'down-only',
        });
      } finally {
        window.matchMedia = originalMatchMedia;
        restore();
      }
    }
  );

  it('부드러움 카드의 미리보기는 각 선택지의 실제 움직임 곡선을 사용한다', () => {
    const { animate, restore } = mockThumbnailAnimations();
    try {
      useEditorStore
        .getState()
        .updateScrollAnimation({ animationType: 'fade-up' });
      render(<ScrollAnimationControls />);
      MOTION_EASING_OPTIONS.forEach(({ value, label }) => {
        fireEvent.focus(screen.getByRole('button', { name: label }));
        expect(animate).toHaveBeenLastCalledWith(
          [{ left: '0%' }, { left: '100%' }],
          expect.objectContaining({ easing: MOTION_EASINGS[value] })
        );
      });
    } finally {
      restore();
    }
  });

  it.each([
    ['처음 내릴 때만', [[0, 'translateY(5px)']]],
    [
      '내릴 때마다',
      [
        [0, 'translateY(5px)'],
        [1040, 'translateY(5px)'],
      ],
    ],
    [
      '올리거나 내릴 때마다',
      [
        [0, 'translateY(5px)'],
        [520, 'translateY(-5px)'],
        [1040, 'translateY(5px)'],
      ],
    ],
  ] as const)('%s 카드에서 해당 방향의 진입만 재생한다', (label, expected) => {
    const { animate, restore } = mockThumbnailAnimations();
    try {
      useEditorStore
        .getState()
        .updateScrollAnimation({ animationType: 'fade-up' });
      render(<ScrollAnimationControls />);
      fireEvent.mouseEnter(screen.getByRole('button', { name: label }));

      const passes = animate.mock.calls.flatMap(([frames, timing]) => {
        const transform = Array.isArray(frames)
          ? frames[0]?.transform
          : undefined;
        return transform && typeof timing === 'object'
          ? [[timing.delay, transform]]
          : [];
      });
      expect(passes).toEqual(expected);
    } finally {
      restore();
    }
  });

  it('세부 설정 비활성화와 화면 이탈 시 재생 중인 미리보기를 정리한다', () => {
    const { animate, restore } = mockThumbnailAnimations();
    try {
      const effects = useEditorStore.getState().updateScrollAnimation;
      effects({ animationType: 'fade-up' });
      const { unmount } = render(<ScrollAnimationControls />);
      const easing = screen.getByRole('button', { name: '일정하게' });
      const both = screen.getByRole('button', { name: '올리거나 내릴 때마다' });
      fireEvent.mouseEnter(easing);
      fireEvent.click(easing);
      fireEvent.focus(both);
      const firstPreviews = animate.mock.results.map(result => result.value);

      act(() => effects({ animationType: 'none' }));
      firstPreviews.forEach(preview =>
        expect(preview.cancel).toHaveBeenCalledTimes(1)
      );
      expect(easing).toBeDisabled();
      fireEvent.mouseEnter(easing);
      fireEvent.focus(both);
      expect(animate).toHaveBeenCalledTimes(firstPreviews.length);

      act(() => effects({ animationType: 'fade-up' }));
      fireEvent.focus(easing);
      const lastPreview = animate.mock.results.at(-1)!.value;
      unmount();
      expect(lastPreview.cancel).toHaveBeenCalledTimes(1);
    } finally {
      restore();
    }
  });

  it('저장 JSON을 다시 읽으면 공통 설정을 복원하고 구형 개별 값은 사용하지 않는다', () => {
    act(() =>
      useEditorStore.getState().updateScrollAnimation({
        animationType: 'zoom-in',
        triggerMode: 'down-repeat',
        animationDurationMs: 1400,
        animationEasing: 'soft',
      })
    );
    const serialized = JSON.stringify({
      blocks: [
        {
          id: 'legacy-block',
          type: 'wedding',
          component: 'afterParty',
          props: {
            entranceEffect: 'from-right',
            animationType: 'zoom-in',
            animationDurationMs: 1900,
          },
        },
      ],
      bulkData: {
        backgroundColor: '#ffffff',
        titleData: {
          font: 'font-lineseed',
          fontSize: '20px',
          fontWeight: '700',
          color: '#111111',
          isDefault: false,
        },
        bodyData: {
          font: 'font-pretendard',
          fontSize: '16px',
          fontWeight: '400',
          color: '#222222',
          isDefault: false,
        },
        isZoom: false,
        scrollAnimation: useEditorStore.getState().scrollAnimation,
      },
      mainPoster: { version: '1', objects: [] },
      bgm: {
        selectedBgmId: null,
        isLoop: false,
        volume: 0.2,
        userBgmTitle: null,
        userBgmDuration: null,
        userBgmFileId: null,
      },
    });
    const parsed = parseGuestPayload(JSON.parse(serialized));

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.payload.bulkData.scrollAnimation).toMatchObject({
      animationType: 'zoom-in',
      triggerMode: 'down-repeat',
      animationDurationMs: 1400,
      animationEasing: 'soft',
    });
    expect(parsed.payload.blocks[0].props).toMatchObject({
      entranceEffect: 'from-right',
      animationType: 'zoom-in',
      animationDurationMs: 1900,
    });
  });

  it('공통 설정이 없는 이전 저장 데이터에 기본값을 적용한다', () => {
    const parsed = parseGuestPayload({
      blocks: [],
      bulkData: {
        backgroundColor: '#ffffff',
        titleData: {
          font: 'font-lineseed',
          fontSize: '20px',
          fontWeight: '700',
          color: '#111111',
          isDefault: false,
        },
        bodyData: {
          font: 'font-pretendard',
          fontSize: '16px',
          fontWeight: '400',
          color: '#222222',
          isDefault: false,
        },
      },
      mainPoster: { version: '1', objects: [] },
      bgm: {
        selectedBgmId: null,
        isLoop: false,
        volume: 0.2,
        userBgmTitle: null,
        userBgmDuration: null,
        userBgmFileId: null,
      },
    });

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.payload.bulkData.scrollAnimation).toEqual({
      animationType: 'none',
      triggerMode: 'down-only',
      animationDurationMs: 1200,
      animationEasing: 'natural',
    });
  });
  it('두 갤러리 중 선택한 카드만 양옆에서 모이기를 적용하고 전체 설정으로 되돌린다', async () => {
    const { addBlock, selectedBlock } = useEditorStore.getState();
    addBlock('birthday', 'gallery', 'photos');
    addBlock('birthday', 'gallery', 'party');
    selectedBlock('photos');
    render(<Edit />);
    const effect = await screen.findByRole('combobox', {
      name: '페이지 등장 효과',
    });
    expect(effect).toHaveTextContent('전체 설정 따르기 (없음)');
    fireEvent.click(effect);
    fireEvent.click(screen.getByRole('option', { name: '양옆에서 모이기' }));
    expect(
      useEditorStore.getState().block.map(b => b.props.entranceEffect)
    ).toEqual(['paired', undefined]);
    expect(useEditorStore.getState().scrollAnimation.animationType).toBe(
      'none'
    );
    fireEvent.click(effect);
    fireEvent.click(screen.getByRole('option', { name: /전체 설정 따르기/ }));
    expect(
      useEditorStore.getState().block[0].props.entranceEffect
    ).toBeUndefined();
  });
});
