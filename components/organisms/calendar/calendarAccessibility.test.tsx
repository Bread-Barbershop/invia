import { render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { CalendarPreview } from './CalendarPreview';
import { getMonthGridLabel } from './utils/utils';

import type { EditorBlock } from '@/shared/types/block';

const BASE_PROPS = {
  title: '예식 일시',
  subTitle: 'THE WEDDING CEREMONY',
  date: '2026-12-17',
  time: '오후 01:00',
  showStringDate: true,
  showCalendar: true,
  showDday: false,
  messageJson: null,
  messageHtml: null,
  isSubTitle: true,
};

function calendarBlock(template: string): EditorBlock<'calendar'> {
  return {
    id: 'calendar-1',
    component: 'calendar',
    type: 'wedding',
    props: { ...BASE_PROPS, template },
  };
}

function renderTemplate(template: string) {
  return render(
    <CalendarPreview
      blockInfo={calendarBlock(template)}
      className=""
      language="ko"
      onClick={() => {}}
    />
  );
}

describe('달력 접근성 이름', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('월과 말일을 한 번에 읽는다', () => {
    expect(getMonthGridLabel(2026, 1)).toBe('2026년 1월, 날짜 1~31');
    expect(getMonthGridLabel(2026, 2)).toBe('2026년 2월, 날짜 1~28');
    expect(getMonthGridLabel(2028, 2)).toBe('2028년 2월, 날짜 1~29');
    expect(getMonthGridLabel(2026, 4)).toBe('2026년 4월, 날짜 1~30');
    expect(getMonthGridLabel(2026, 12)).toBe('2026년 12월, 날짜 1~31');
  });

  it('1월부터 12월까지 1~말일을 모두 포함한다', () => {
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    daysInMonth.forEach((lastDay, index) => {
      const label = getMonthGridLabel(2026, index + 1);

      expect(label).toContain('날짜 1~');
      expect(label).toContain(`1~${lastDay}`);
      for (const day of [1, lastDay]) {
        expect(label).toContain(`1~${lastDay}`);
        expect(day).toBeGreaterThanOrEqual(1);
      }
    });
  });

  it.each([
    'calendarType1',
    'calendarType2',
    'calendarType3',
    'calendarType4',
    'calendarType5',
    'calendarType6',
    'calendarType7',
    'calendarType8',
    'calendarType9',
  ])('%s 템플릿은 달력 영역에 월·말일 이름을 붙인다', template => {
    renderTemplate(template);

    expect(screen.getByLabelText('2026년 12월, 날짜 1~31')).toBeInTheDocument();
  });

  it.each([
    'calendarType1',
    'calendarType2',
    'calendarType3',
    'calendarType4',
    'calendarType5',
  ])('%s 템플릿은 날짜 숫자를 낱개로 읽지 않도록 그리드를 숨긴다', template => {
    const { container } = renderTemplate(template);

    // 월·말일 이름이 있으므로 날짜 칸은 접근성 트리에서 제외한다
    // (카드형 6~9는 표/목록 의미를 유지하려고 칸을 남긴다).
    expect(
      container.querySelectorAll('[aria-hidden="true"]').length
    ).toBeGreaterThan(0);
  });
});
