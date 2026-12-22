import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  collectPosterSignals,
  recommendPosterTemplates,
} from '@/shared/data/invitationTemplates/recommend';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { PosterRecommendationStrip } from './PosterRecommendationStrip';

const mockSelectTemplate = jest.fn();

const block = (
  component: string,
  type: string,
  props: Record<string, unknown> = {}
) => ({ id: `${component}-${type}`, component, type, props }) as never;

const setBlocks = (blocks: ReturnType<typeof block>[]) =>
  act(() => useEditorStore.setState({ block: blocks as never }));

describe('이 초대장에 어울리는 표지', () => {
  beforeEach(() => {
    mockSelectTemplate.mockClear();
    useEditorStore.setState({ block: [] });
  });

  it('아직 블록이 없으면 추천을 보여 주지 않는다', () => {
    render(<PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />);

    expect(
      screen.queryByRole('heading', { name: '이 초대장에 어울리는 표지' })
    ).not.toBeInTheDocument();
  });

  it('작성 중인 초대장과 같은 행사 유형의 표지를 3~5장 보여 준다', () => {
    setBlocks([
      block('greeting', 'wedding', {
        title: '겨울 정원에서',
        messageHtml: '<p>작은 온실에서 가족과 저녁을 나눕니다.</p>',
      }),
      block('gallery', 'wedding'),
      block('place', 'wedding'),
    ]);

    render(<PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />);

    expect(
      screen.getByRole('heading', { name: '이 초대장에 어울리는 표지' })
    ).toBeInTheDocument();

    const buttons = screen.getAllByRole('button', {
      name: /추천 표지 미리보기$/,
    });
    expect(buttons.length).toBeGreaterThanOrEqual(3);
    expect(buttons.length).toBeLessThanOrEqual(5);

    const expected = recommendPosterTemplates(
      collectPosterSignals({
        blocks: useEditorStore.getState().block,
        stylePresetId: useEditorStore.getState().stylePresetId,
        titleColor: useEditorStore.getState().titleData?.color,
      })!
    );
    expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual(
      expected.map(item => `${item.template.name} 추천 표지 미리보기`)
    );
  });

  it('추천 표지를 누르면 해당 디자인을 미리 보도록 선택한다', () => {
    setBlocks([
      block('greeting', 'seminar', {
        title: 'ANNUAL BUSINESS CONFERENCE 2026',
      }),
      block('speakerInformation', 'seminar'),
      block('timeline', 'seminar'),
    ]);

    render(<PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />);

    const buttons = screen.getAllByRole('button', {
      name: /추천 표지 미리보기$/,
    });
    fireEvent.click(buttons[0]);

    const appliedName = buttons[0]
      .getAttribute('aria-label')!
      .replace(' 추천 표지 미리보기', '');
    const appliedTemplate = INVITATION_TEMPLATES.find(
      template => template.name === appliedName
    );

    expect(mockSelectTemplate).toHaveBeenCalledTimes(1);
    expect(mockSelectTemplate).toHaveBeenCalledWith(appliedTemplate?.id);
    expect(appliedTemplate?.type).toBe('seminar');
  });

  it('블록이 바뀌면 추천도 그 내용으로 다시 고른다', () => {
    const { rerender } = render(
      <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
    );
    expect(
      screen.queryByRole('heading', { name: '이 초대장에 어울리는 표지' })
    ).not.toBeInTheDocument();

    setBlocks([
      block('greeting', 'birthday', { title: '민혁이의 스물일곱 번째 생일' }),
      block('gallery', 'birthday'),
    ]);
    rerender(
      <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
    );

    const buttons = screen.getAllByRole('button', {
      name: /추천 표지 미리보기$/,
    });
    expect(buttons.length).toBeGreaterThanOrEqual(3);
    buttons.forEach(button => {
      const name = button
        .getAttribute('aria-label')!
        .replace(' 추천 표지 미리보기', '');
      expect(
        INVITATION_TEMPLATES.find(template => template.name === name)?.type
      ).toBe('birthday');
    });
  });

  describe('가로 그랩 드래그 스크롤', () => {
    const setupOverflowingStrip = (clientWidth = 240, scrollWidth = 420) => {
      const clientWidthSpy = jest
        .spyOn(Element.prototype, 'clientWidth', 'get')
        .mockReturnValue(clientWidth);
      const scrollWidthSpy = jest
        .spyOn(Element.prototype, 'scrollWidth', 'get')
        .mockReturnValue(scrollWidth);

      const renderStrip = () =>
        render(
          <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
        );

      return {
        renderStrip,
        restore: () => {
          clientWidthSpy.mockRestore();
          scrollWidthSpy.mockRestore();
        },
      };
    };

    it('목록이 넘치면 그랩 커서와 네이티브 드래그 방지 속성을 적용한다', () => {
      const { renderStrip, restore } = setupOverflowingStrip(240, 420);
      try {
        setBlocks([
          block('greeting', 'wedding', { title: '가을 햇살 아래에서' }),
          block('gallery', 'wedding'),
        ]);
        renderStrip();

        const list = screen.getByRole('list', { name: '추천 표지 목록' });
        const firstButton = screen.getAllByRole('button', {
          name: /추천 표지 미리보기$/,
        })[0];

        expect(list).toHaveClass(
          'cursor-grab',
          'active:cursor-grabbing',
          'select-none'
        );
        expect(firstButton).toHaveClass('cursor-inherit');
        expect(firstButton).toHaveAttribute('draggable', 'false');
      } finally {
        restore();
      }
    });

    it('목록이 넘치지 않으면 그랩 커서를 붙이지 않는다', () => {
      const { renderStrip, restore } = setupOverflowingStrip(420, 320);
      try {
        setBlocks([
          block('greeting', 'wedding', { title: '가을 햇살 아래에서' }),
          block('gallery', 'wedding'),
        ]);
        renderStrip();

        const list = screen.getByRole('list', { name: '추천 표지 목록' });
        const firstButton = screen.getAllByRole('button', {
          name: /추천 표지 미리보기$/,
        })[0];

        expect(list).not.toHaveClass('cursor-grab');
        expect(firstButton).toHaveClass('cursor-pointer');
      } finally {
        restore();
      }
    });

    it('블록이 뒤늦게 생겨 추천 목록이 열려도 넘침을 감지해 드래그할 수 있다', async () => {
      const user = userEvent.setup();
      const { renderStrip, restore } = setupOverflowingStrip(240, 420);
      try {
        const { rerender } = renderStrip();
        expect(
          screen.queryByRole('list', { name: '추천 표지 목록' })
        ).not.toBeInTheDocument();

        setBlocks([
          block('greeting', 'birthday', { title: '민혁이의 생일 파티' }),
          block('gallery', 'birthday'),
        ]);
        rerender(
          <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
        );

        const list = screen.getByRole('list', { name: '추천 표지 목록' });
        const firstButton = screen.getAllByRole('button', {
          name: /추천 표지 미리보기$/,
        })[0];
        firstButton.setPointerCapture = jest.fn();

        expect(list).toHaveClass('cursor-grab');

        await user.pointer([
          {
            target: firstButton,
            keys: '[MouseLeft>]',
            coords: { clientX: 150 },
          },
          { target: firstButton, coords: { clientX: 60 } },
          { target: firstButton, keys: '[/MouseLeft]' },
        ]);

        expect(list.scrollLeft).toBe(90);
        expect(mockSelectTemplate).not.toHaveBeenCalled();
      } finally {
        restore();
      }
    });

    it('마우스 드래그는 목록만 스크롤하고 다음 클릭은 표지를 선택한다', async () => {
      const user = userEvent.setup();
      const { renderStrip, restore } = setupOverflowingStrip(240, 420);
      try {
        setBlocks([
          block('greeting', 'wedding', { title: '겨울 정원에서' }),
          block('gallery', 'wedding'),
        ]);
        renderStrip();

        const list = screen.getByRole('list', { name: '추천 표지 목록' });
        const firstButton = screen.getAllByRole('button', {
          name: /추천 표지 미리보기$/,
        })[0];
        firstButton.setPointerCapture = jest.fn();

        await user.pointer([
          {
            target: firstButton,
            keys: '[MouseLeft>]',
            coords: { clientX: 160 },
          },
          { target: firstButton, coords: { clientX: 70 } },
          { target: firstButton, keys: '[/MouseLeft]' },
        ]);

        expect(list.scrollLeft).toBe(90);
        expect(mockSelectTemplate).not.toHaveBeenCalled();

        await user.click(firstButton);
        expect(mockSelectTemplate).toHaveBeenCalledTimes(1);
      } finally {
        restore();
      }
    });

    it('추천 표지 목록 위에서 세로 마우스 휠을 굴리면 가로로 스크롤된다', () => {
      const { renderStrip, restore } = setupOverflowingStrip(240, 420);
      try {
        setBlocks([
          block('greeting', 'wedding', { title: '겨울 정원에서' }),
          block('gallery', 'wedding'),
        ]);
        renderStrip();

        const list = screen.getByRole('list', { name: '추천 표지 목록' });
        const wheelEvent = new WheelEvent('wheel', {
          deltaY: 80,
          cancelable: true,
        });
        list.dispatchEvent(wheelEvent);

        expect(list.scrollLeft).toBe(80);
        expect(wheelEvent.defaultPrevented).toBe(true);
      } finally {
        restore();
      }
    });
  });
});
