import { act, fireEvent, render, screen } from '@testing-library/react';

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
    render(
      <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
    );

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

    render(
      <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
    );

    expect(
      screen.getByRole('heading', { name: '이 초대장에 어울리는 표지' })
    ).toBeInTheDocument();

    const buttons = screen.getAllByRole('button', {
      name: /표지 바로 적용$/,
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
      expected.map(item => `${item.template.name} 표지 바로 적용`)
    );
  });

  it('추천 표지를 누르면 표지만 교체한다', () => {
    setBlocks([
      block('greeting', 'seminar', {
        title: 'ANNUAL BUSINESS CONFERENCE 2026',
      }),
      block('speakerInformation', 'seminar'),
      block('timeline', 'seminar'),
    ]);

    render(
      <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
    );

    const buttons = screen.getAllByRole('button', {
      name: /표지 바로 적용$/,
    });
    fireEvent.click(buttons[0]);

    const appliedName = buttons[0]
      .getAttribute('aria-label')!
      .replace(' 표지 바로 적용', '');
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
      name: /표지 바로 적용$/,
    });
    expect(buttons.length).toBeGreaterThanOrEqual(3);
    buttons.forEach(button => {
      const name = button
        .getAttribute('aria-label')!
        .replace(' 표지 바로 적용', '');
      expect(
        INVITATION_TEMPLATES.find(template => template.name === name)?.type
      ).toBe('birthday');
    });
  });

  it('추천 표지 목록을 마우스로 눌러 드래그하면 가로 스크롤되고 표지는 적용되지 않는다', () => {
    setBlocks([
      block('greeting', 'wedding', {
        title: '겨울 정원에서',
        messageHtml: '<p>작은 온실에서 가족과 저녁을 나눕니다.</p>',
      }),
      block('gallery', 'wedding'),
      block('place', 'wedding'),
    ]);

    render(
      <PosterRecommendationStrip onSelectTemplate={mockSelectTemplate} />
    );

    const list = screen.getByRole('list', { name: '추천 표지 목록' });
    Object.defineProperties(list, {
      clientWidth: { configurable: true, value: 260 },
      scrollWidth: { configurable: true, value: 420 },
      scrollLeft: { configurable: true, writable: true, value: 0 },
    });
    const firstCard = screen.getAllByRole('button', {
      name: /표지 바로 적용$/,
    })[0];

    fireEvent.mouseDown(firstCard, { button: 0, clientX: 200 });
    fireEvent.mouseMove(window, { clientX: 110 });
    fireEvent.mouseUp(window);
    fireEvent.click(firstCard);

    expect(list.scrollLeft).toBe(90);
    expect(mockSelectTemplate).not.toHaveBeenCalled();

    fireEvent.click(firstCard);
    expect(mockSelectTemplate).toHaveBeenCalledTimes(1);
  });
});
