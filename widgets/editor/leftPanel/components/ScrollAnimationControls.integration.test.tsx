import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { parseGuestPayload } from '@/app/guest/[id]/validation/parseGuestPayload';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import Edit from './Edit';
import { ScrollAnimationControls } from './ScrollAnimationControls';

jest.mock('@/shared/assets/icons/sectionArrow.svg', () => () => null);
jest.mock('@/widgets/mainPoster/components/MainPoster', () => ({
  MainPoster: () => null,
}));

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
    const fromLeft = effects.getByRole('button', { name: '왼쪽에서 등장' });
    fireEvent.click(fromLeft);
    expect(fromLeft).toHaveAttribute('aria-pressed', 'true');
    const trigger = screen.getByRole('combobox', { name: /스크롤 재생 조건/ });
    expect(trigger).toHaveTextContent('처음 내릴 때만');
    fireEvent.click(trigger);
    expect(
      within(screen.getByRole('listbox'))
        .getAllByRole('option')
        .map(option => option.textContent)
    ).toEqual(['처음 내릴 때만', '내릴 때마다', '올리거나 내릴 때마다']);
    fireEvent.click(screen.getByRole('option', { name: '내릴 때마다' }));
    fireEvent.change(screen.getByRole('slider', { name: '등장 시간' }), {
      target: { value: '1400' },
    });
    fireEvent.click(screen.getByRole('combobox', { name: '부드러움' }));
    fireEvent.click(screen.getByRole('option', { name: '아주 부드럽게' }));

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
      const originalAnimate = HTMLElement.prototype.animate;
      const animate = jest.fn(
        () => ({ cancel: jest.fn() }) as unknown as Animation
      );
      window.matchMedia = jest.fn(
        query =>
          ({
            matches:
              reducedMotion && query === '(prefers-reduced-motion: reduce)',
          }) as MediaQueryList
      );
      HTMLElement.prototype.animate = animate;

      try {
        render(<ScrollAnimationControls />);
        const fromRight = screen.getByRole('button', {
          name: '오른쪽에서 등장',
        });
        fireEvent.mouseEnter(fromRight);
        expect(animate).toHaveBeenCalledTimes(reducedMotion ? 0 : 1);
        expect(useEditorStore.getState().scrollAnimation.animationType).toBe(
          'none'
        );
      } finally {
        window.matchMedia = originalMatchMedia;
        HTMLElement.prototype.animate = originalAnimate;
      }
    }
  );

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
      animationDurationMs: 700,
      animationEasing: 'natural',
    });
  });
  it('두 갤러리 중 선택한 카드만 양옆에서 모이기를 적용하고 전체 설정으로 되돌린다', () => {
    const { addBlock, selectedBlock } = useEditorStore.getState();
    addBlock('birthday', 'gallery', 'photos');
    addBlock('birthday', 'gallery', 'party');
    selectedBlock('photos');
    render(<Edit />);
    const effect = screen.getByRole('combobox', { name: '블록 등장 효과' });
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
