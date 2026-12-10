import { render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';

import { DressCodeBlock } from './dressCode/DressCodeBlock';
import { getSampleMenuCourses } from './mealMenu/mealMenuContent';
import { MealMenuBlock } from './mealMenu/MealMenuBlock';
import { TimelineBlock } from './timeline/TimelineBlock';
import { createTimelineItem } from './timeline/timelineItems';
import { TransportationBlock } from './transportation/TransportationBlock';
import { VisualEffectsBlock } from './visualEffects/VisualEffectsBlock';
import { WreathBlock } from './wreath/WreathBlock';

describe('블록 편집 패널 입력창 가로 폭 통일', () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
  });

  it('식순/타임라인의 제목과 항목 입력창이 전체 폭을 채운다', () => {
    const block: EditorBlock<'timeline'> = {
      id: 'timeline-1',
      component: 'timeline',
      type: 'wedding',
      props: {
        title: '식순 안내',
        items: [createTimelineItem({ time: '12:00', title: '입장', description: '본식' })],
      },
    };
    render(<TimelineBlock blockInfo={block} id={block.id} />);

    for (const label of ['제목', '시간', '일정 제목', '상세 설명']) {
      const input = screen.getByLabelText(label);
      expect(input).toHaveClass('w-full', 'min-w-0');
      expect(input.closest('label')).toHaveClass('w-full', 'min-w-0');
    }
  });

  it('교통/주차의 제목과 상세 입력창이 전체 폭을 채운다', () => {
    const block: EditorBlock<'transportation'> = {
      id: 'transport-1',
      component: 'transportation',
      type: 'wedding',
      props: {
        title: '오시는 길',
        subwayLine: '',
        subwayStation: '',
        subwayExit: '',
        subwayWalk: '',
        busRoutes: '',
        shuttleStop: '',
        shuttleInterval: '',
        parkingHours: '',
        alternativeParking: '',
        navigationUrl: '',
      },
    };
    render(<TransportationBlock blockInfo={block} id={block.id} />);

    for (const label of [
      '제목',
      '호선',
      '버스 번호 및 하차 정류장',
      '무료 주차 및 이용 시간',
      '내비게이션 링크 (네이버·카카오·티맵·구글 지도)',
    ]) {
      const input = screen.getByLabelText(label);
      expect(input).toHaveClass('w-full', 'min-w-0');
      expect(input.closest('label')).toHaveClass('w-full', 'min-w-0');
    }
  });

  it('드레스 코드의 제목 입력창과 안내 텍스트 영역이 전체 폭을 채운다', () => {
    const block: EditorBlock<'dressCode'> = {
      id: 'dress-1',
      component: 'dressCode',
      type: 'wedding',
      props: {
        title: '드레스 코드',
        colors: ['#F1DED9'],
        guidelines: ['편안한 복장으로 오세요.'],
      },
    };
    render(<DressCodeBlock blockInfo={block} id={block.id} />);

    expect(screen.getByLabelText('제목')).toHaveClass('w-full', 'min-w-0');
    expect(screen.getByLabelText('안내 1')).toHaveClass('w-full', 'min-w-0');
  });

  it('식사 메뉴의 모든 입력창과 텍스트 영역이 전체 폭을 채운다', () => {
    const block: EditorBlock<'mealMenu'> = {
      id: 'menu-1',
      component: 'mealMenu',
      type: 'wedding',
      props: {
        title: '식사 메뉴',
        subtitle: 'Dinner Menu',
        courses: getSampleMenuCourses(),
        note: '',
        menuStyle: 'classic',
        showCornerArt: true,
      },
    };
    render(<MealMenuBlock blockInfo={block} id={block.id} />);

    expect(screen.getByLabelText('메뉴 제목')).toHaveClass('w-full', 'min-w-0');
    expect(screen.getByLabelText('보조 제목 (선택)')).toHaveClass('w-full', 'min-w-0');
    expect(screen.getByLabelText('하단 안내 (선택)')).toHaveClass('w-full', 'min-w-0');
  });

  it('축하 화환의 제목·안내 문구 및 주문 입력창이 전체 폭을 채운다', () => {
    const block: EditorBlock<'wreath'> = {
      id: 'wreath-1',
      component: 'wreath',
      type: 'wedding',
      props: {
        title: '축하 화환',
        mode: 'order',
        declineMessage: '',
        orderMessage: '축하 화환 안내',
        hallName: '',
        hallAddress: '',
        eventDate: '',
        groomName: '',
        brideName: '',
        partnerCode: '',
      },
    };
    render(<WreathBlock blockInfo={block} id={block.id} />);

    for (const label of [
      '제목',
      '주문 안내 문구',
      '예식장 이름',
      '예식장 주소',
      '예식 날짜 · 시간',
    ]) {
      const field = screen.getByLabelText(label);
      expect(field).toHaveClass('w-full', 'min-w-0');
      expect(field.closest('label')).toHaveClass('w-full', 'min-w-0');
    }
  });

  it('배경·오프닝 효과의 재생 속도 슬라이더가 전체 폭을 채운다', () => {
    const block: EditorBlock<'visualEffects'> = {
      id: 'effects-1',
      component: 'visualEffects',
      type: 'wedding',
      props: {
        title: '배경 효과',
        effect: 'none',
        effectSpeed: 1,
        motionEasing: 'natural',
        showEnvelopeIntro: false,
      },
    };
    render(<VisualEffectsBlock blockInfo={block} id={block.id} />);

    const slider = screen.getByLabelText('재생 속도');
    expect(slider).toHaveClass('w-full');
    expect(slider.closest('label')).toHaveClass('w-full', 'min-w-0');
  });
});
