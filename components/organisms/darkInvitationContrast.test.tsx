import { render } from '@testing-library/react';

import { InterviewPreviewItem } from '@/components/organisms/interview/InterviewPreviewItem';
import type { EditorBlock } from '@/shared/types/block';

import { AfterPartyPreview } from './afterParty/AfterPartyPreview';
import { ChecklistPreview } from './checklist/ChecklistPreview';
import { CountdownPreview } from './countdown/CountdownPreview';
import CoupleIntroductionPreview from './couple-introduction/CoupleIntroductionPreview';
import { DressCodeBlockPreview } from './dressCode/DressCodeBlockPreview';
import { EventGuidePreview } from './eventGuide/EventGuidePreview';
import { FaqPreview } from './faq/FaqPreview';
import { MemberPreview } from './myFamily/MemberPreview';
import { MyChildPreview } from './myChild/MyChildPreview';
import { MyFamilyWeddingPreview } from './myFamilyWedding/MyFamilyWeddingPreview';
import { NoticePreviewItem } from './notice/NoticePreviewItem';
import { OrganizerInformationPreview } from './organizerInfo/OrganizerInformationPreview';
import { TimelinePreview } from './timeline/TimelinePreview';
import { WreathPreview } from './wreath/WreathPreview';
import noticeBodyStyles from './notice/noticeBody.module.css';

import type { NoticeListItem } from './notice/noticeList';

const makeLabeledNotice = (layout?: 'labeled'): NoticeListItem => ({
  id: 'notice-labeled',
  notice: '관람 안내',
  ...(layout && { layout }),
  content: {
    messageJson: {
      type: 'doc',
      content: [
        ['좌석', '자유석으로 운영합니다.'],
        ['공연 중 · 촬영', '사진과 영상은 자리에서 남겨 주세요.'],
        ['꽃다발 · 선물', '공연이 끝난 뒤 전해 주세요.'],
      ].map(([label, body]) => ({
        type: 'paragraph',
        content: [
          { type: 'text', text: label, marks: [{ type: 'bold' }] },
          { type: 'hardBreak' },
          { type: 'text', text: body },
        ],
      })),
    },
    messageHtml:
      '<p><strong>좌석</strong><br>자유석으로 운영합니다.</p><p><strong>공연 중 · 촬영</strong><br>사진과 영상은 자리에서 남겨 주세요.</p><p><strong>꽃다발 · 선물</strong><br>공연이 끝난 뒤 전해 주세요.</p>',
  },
  image: [],
});

/**
 * 초대장 다크 카드(`[data-invitation-dark]`) 안에서 고정 회색 토큰은 배경에 묻힌다.
 * 어두운 카드 본문은 다크 글자색을 쓰고, 편집기의 연회색 사진 칸은 기존 글자색을 쓴다.
 */
const FIXED_TEXT_TOKENS = [
  'text-text-primary',
  'text-text-secondary',
  'text-text-tertiary',
];
const DARK_TOKEN_PREFIX = '[[data-invitation-dark]_&]:';

function expectNoFixedTextWithoutDarkVariant(container: HTMLElement) {
  const elements = Array.from(container.querySelectorAll<HTMLElement>('*'));
  const offenders: string[] = [];

  for (const element of elements) {
    const tokens = (element.className || '')
      .toString()
      .split(/\s+/)
      .filter(Boolean);
    const fixed = tokens.filter(token => FIXED_TEXT_TOKENS.includes(token));
    if (fixed.length === 0) continue;
    const hasDarkTextVariant = tokens.some(token =>
      token.startsWith(`${DARK_TOKEN_PREFIX}text-`)
    );
    if (!hasDarkTextVariant) {
      offenders.push(`${element.tagName}.${fixed.join(',')}`);
    }
  }

  expect(offenders).toEqual([]);
}

function expectDarkTextVariant(container: HTMLElement) {
  const tokens = Array.from(container.querySelectorAll<HTMLElement>('*'))
    .flatMap(element => (element.className || '').toString().split(/\s+/))
    .filter(token => token.startsWith(`${DARK_TOKEN_PREFIX}text-`));
  expect(tokens.length).toBeGreaterThan(0);
}

describe('어두운 초대장 배경에서 블록 텍스트 대비', () => {
  it('편집기의 빈 사진 칸은 다크 초대장에서도 연회색 바탕에 기존 글자색을 쓴다', () => {
    const { getAllByText } = render(
      <div data-invitation-dark>
        <CoupleIntroductionPreview
          blockInfo={{ props: {} } as EditorBlock<'coupleIntroduction'>}
        />
        <MyChildPreview
          blockInfo={{ props: {} } as EditorBlock<'myChild'>}
          className=""
        />
        <MemberPreview
          member={{ relation: '어머니', name: '이영희', image: [], flower: false }}
        />
        <OrganizerInformationPreview
          blockInfo={{ props: {} } as EditorBlock<'organizerInformation'>}
          className=""
        />
      </div>
    );

    const coupleHints = getAllByText('사진을 추가해 주세요.');
    const otherHints = getAllByText('사진을 추가해주세요.');
    expect(coupleHints).toHaveLength(2);
    expect(otherHints).toHaveLength(3);
    for (const hint of [...coupleHints, ...otherHints]) {
      expect(hint.parentElement).toHaveClass('bg-border-neutral');
      expect(hint.className).not.toContain(DARK_TOKEN_PREFIX);
    }
    coupleHints.forEach(hint => expect(hint).toHaveClass('text-text-primary'));
    otherHints.forEach(hint => expect(hint).toHaveClass('text-text-secondary'));
  });

  it('FAQ 질문·답변은 다크 대비 토큰을 함께 쓴다', () => {
    const block = {
      id: 'faq-1',
      component: 'faq',
      type: 'wedding',
      props: {
        title: '자주 묻는 질문',
        items: [
          { question: '주차장이 있나요?', answer: '지하 주차장을 이용해 주세요.' },
        ],
      },
    } as unknown as EditorBlock<'faq'>;

    const { container } = render(<FaqPreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('피로연 소개 문구와 항목 카드가 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'after-party-1',
      component: 'afterParty',
      type: 'wedding',
      props: {
        title: '피로연',
        venue: '인비아 라운지',
        address: '서울 중구 세종대로 1',
        dateTime: '2026-08-11T18:00',
        description: '식사 후 편하게 이야기 나눠요.',
        feeInfo: '1인 5만원',
        attendanceNote: '신랑·신부에게 알려 주세요.',
        mapUrl: '',
      },
    } as unknown as EditorBlock<'afterParty'>;

    const { container } = render(<AfterPartyPreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('이벤트 안내 소개·카드·칩이 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'event-1',
      component: 'eventGuide',
      type: 'firstBirthday',
      props: {
        title: '이벤트 안내',
        intro: '함께 즐길 수 있는 순서를 준비했어요.',
        items: [
          {
            id: 'a',
            title: '돌잡이',
            description: '아기가 무엇을 집을지 함께 지켜봐 주세요.',
            time: '12:00',
            place: '메인 테이블',
          },
        ],
      },
    } as unknown as EditorBlock<'eventGuide'>;

    const { container } = render(<EventGuidePreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('식순 시간·제목·설명이 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'timeline-1',
      component: 'timeline',
      type: 'wedding',
      props: {
        title: '행사 일정',
        items: [
          {
            id: 'a',
            time: '15:00',
            title: '예식 시작',
            description: '그랜드홀 입장',
          },
        ],
      },
    } as unknown as EditorBlock<'timeline'>;

    const { container } = render(<TimelinePreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('카운트다운 숫자·단위·안내 문구가 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'countdown-1',
      component: 'countdown',
      type: 'wedding',
      props: {
        title: '우리의 특별한 날',
        eventDateTime: '2999-01-01T12:00',
        onDayMessage: '오늘은 특별한 날입니다!',
        afterMessage: '함께해 주셔서 감사합니다.',
      },
    } as unknown as EditorBlock<'countdown'>;

    const { container } = render(<CountdownPreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('드레스 코드 안내 문구가 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'dress-1',
      component: 'dressCode',
      type: 'wedding',
      props: {
        title: '드레스 코드',
        colors: ['#F5F5F5', '#C8B6A6'],
        guidelines: ['편하게 오세요.'],
      },
    } as unknown as EditorBlock<'dressCode'>;

    const { container } = render(<DressCodeBlockPreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('체크리스트 안내·진행률·항목이 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'checklist-1',
      component: 'checklist',
      type: 'wedding',
      props: {
        title: '체크리스트',
        description: '준비물을 확인해 주세요.',
        items: [{ id: 'a', label: '축의금 봉투', note: '이름을 적어 주세요.' }],
      },
    } as unknown as EditorBlock<'checklist'>;

    const { container } = render(<ChecklistPreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('화환 안내 문구가 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'wreath-1',
      component: 'wreath',
      type: 'wedding',
      props: {
        title: '축하 화환 안내',
        mode: 'decline',
        declineMessage: '화환은 정중히 사양합니다.',
      },
    } as unknown as EditorBlock<'wreath'>;

    const { container } = render(<WreathPreview blockInfo={block} />);

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('인터뷰 질문과 더 읽어보기 버튼이 다크 카드에서 읽힌다', () => {
    const { container } = render(
      <InterviewPreviewItem
        question="가장 기억에 남는 순간은?"
        answerHtml="<p>첫 만남이요.</p>"
        isOpen={false}
        className=""
        onToggle={() => {}}
      />
    );

    expect(container.textContent).toContain('인터뷰 더 읽어보기');
    expect(
      container.querySelector('[class*="[[data-invitation-dark]_&]:bg-white/10"]')
    ).not.toBeNull();
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('공지 제목이 다크 카드에서 읽힌다', () => {
    const { container } = render(
      <NoticePreviewItem
        notice={{
          id: 'notice-1',
          notice: '주차 안내',
          content: { messageHtml: '<p>지하 주차장을 이용해 주세요.</p>' },
        }}
      />
    );

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('항목 모양이 같은 기존 공지는 명시적 레이아웃 없이 기본 스타일을 쓴다', () => {
    const { container } = render(
      <NoticePreviewItem notice={makeLabeledNotice()} />
    );

    expect(
      container.querySelector(`.${noticeBodyStyles.labeledNoticeBody}`)
    ).toBeNull();
  });

  it('템플릿이 명시한 항목형 공지만 레이블 스타일을 쓴다', () => {
    const { container } = render(
      <NoticePreviewItem notice={makeLabeledNotice('labeled')} />
    );

    expect(
      container.querySelector(`.${noticeBodyStyles.labeledNoticeBody}`)
    ).not.toBeNull();
  });

  it('아이 소개 이름·생일이 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'child-1',
      component: 'myChild',
      type: 'firstBirthday',
      props: {
        title: '우리 아이를 소개합니다',
        name: '김하늘',
        nickname: '하늘이',
        birthday: '2025-03-01',
        messageHtml: '<p>건강하게 자라길 바라요.</p>',
      },
    } as unknown as EditorBlock<'myChild'>;

    const { container } = render(
      <MyChildPreview blockInfo={block} className="" isGuestPage />
    );

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('가족 소개 이름이 다크 카드에서 읽힌다', () => {
    const { container } = render(
      <MemberPreview
        member={{
          relation: '어머니',
          name: '이영희',
          image: [],
          flower: false,
        }}
        isGuestPage
      />
    );

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('양가 가족 소개가 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'family-1',
      component: 'myFamilyWedding',
      type: 'wedding',
      props: {
        groomFamily: [{ name: '김철수', flower: false }],
        brideFamily: [{ name: '이영희', flower: false }],
      },
    } as unknown as EditorBlock<'myFamilyWedding'>;

    const { container } = render(
      <MyFamilyWeddingPreview blockInfo={block} className="" />
    );

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });

  it('주최사 이름이 다크 카드에서 읽힌다', () => {
    const block = {
      id: 'organizer-1',
      component: 'organizerInformation',
      type: 'seminar',
      props: {
        title: '주최사',
        organizer: '인비아',
        messageHtml: '<p>함께해 주셔서 감사합니다.</p>',
      },
    } as unknown as EditorBlock<'organizerInformation'>;

    const { container } = render(
      <OrganizerInformationPreview blockInfo={block} className="" isGuestPage />
    );

    expectDarkTextVariant(container);
    expectNoFixedTextWithoutDarkVariant(container);
  });
});
