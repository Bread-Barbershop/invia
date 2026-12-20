import { existsSync } from 'node:fs';
import path from 'node:path';

import { showcaseItems } from '@/app/(home)/components/showcaseItems';
import { normalizeGuestBlock } from '@/app/guest/[id]/validation/normalizeGuestBlock';
import { parseStrictDate } from '@/shared/utils/dateValidation';

import { buildShowcaseInvitation as buildScheduledShowcaseInvitation } from './buildShowcaseInvitation';
import {
  getShowcaseInvitation,
  SHOWCASE_INVITATIONS,
} from './showcaseInvitations';

import type { JSONContent } from '@tiptap/core';

const TEST_EVENT_DATE = '2027-02-06';

function buildShowcaseInvitation(
  design: (typeof SHOWCASE_INVITATIONS)[number]
) {
  return buildScheduledShowcaseInvitation(design, TEST_EVENT_DATE);
}

describe('첫 화면 초대장 샘플', () => {
  it('모든 카드가 고유한 본문과 일대일로 연결된다', () => {
    expect(showcaseItems.length).toBeGreaterThanOrEqual(60);
    expect(new Set(showcaseItems.map(item => item.id)).size).toBe(
      showcaseItems.length
    );
    expect(SHOWCASE_INVITATIONS).toHaveLength(showcaseItems.length);
    expect(new Set(SHOWCASE_INVITATIONS.map(item => item.id)).size).toBe(
      showcaseItems.length
    );
    expect(new Set(SHOWCASE_INVITATIONS.map(item => item.heading)).size).toBe(
      showcaseItems.length
    );
    for (const card of showcaseItems)
      expect(getShowcaseInvitation(card.id)).toBeDefined();
    expect(getShowcaseInvitation('unknown')).toBeUndefined();
  });

  it('별빛반 인사말은 문단으로 나뉘고 관람 안내는 굵은 항목명으로 구성된다', () => {
    const design = getShowcaseInvitation('showcase-64');
    if (!design) throw new Error('별빛반 샘플을 찾을 수 없습니다.');

    const { blocks } = buildShowcaseInvitation(design);
    const greeting = blocks.find(block => block.component === 'greeting');
    expect(greeting?.props.messageJson?.content).toHaveLength(4);
    expect(greeting?.props.paragraphLayout).toBe('letter');

    const legacyMultiParagraphDesign = SHOWCASE_INVITATIONS.find(
      candidate =>
        candidate.id !== design.id && candidate.message.length > 1
    );
    expect(legacyMultiParagraphDesign).toBeDefined();
    if (!legacyMultiParagraphDesign) {
      throw new Error('기존 여러 문단 샘플을 찾을 수 없습니다.');
    }
    const legacyGreeting = buildShowcaseInvitation(
      legacyMultiParagraphDesign
    ).blocks.find(block => block.component === 'greeting');
    expect(legacyGreeting?.props.paragraphLayout).toBe('letter');

    const notice = blocks.find(block => block.component === 'notice');
    expect(notice?.props.noticeList?.[0]?.layout).toBe('labeled');
    const noticeContent = notice?.props.noticeList?.[0]?.content.messageJson;
    const noticeParagraphs = noticeContent?.content ?? [];
    expect(noticeParagraphs).toMatchObject([
      {
        type: 'paragraph',
        attrs: { textAlign: 'left' },
        content: [
          { type: 'text', text: '좌석', marks: [{ type: 'bold' }] },
          { type: 'hardBreak' },
          { type: 'text', text: expect.stringContaining('자유석') },
        ],
      },
      {
        type: 'paragraph',
        attrs: { textAlign: 'left' },
        content: [
          { type: 'text', text: '공연 중 · 촬영', marks: [{ type: 'bold' }] },
          { type: 'hardBreak' },
          { type: 'text', text: expect.stringContaining('사진과 영상') },
        ],
      },
      {
        type: 'paragraph',
        attrs: { textAlign: 'left' },
        content: [
          { type: 'text', text: '꽃다발 · 선물', marks: [{ type: 'bold' }] },
          { type: 'hardBreak' },
          { type: 'text', text: expect.stringContaining('교실 앞') },
        ],
      },
    ]);
    expect(notice?.props.noticeList?.[0]?.image).toEqual([
      '/images/showcase/kindergarten-garland.webp',
    ]);
    expect(notice?.props.noticeList?.[0]?.content.messageHtml).toContain(
      '<strong>좌석</strong>'
    );
  });

  it('모든 쇼케이스 인사말은 문단 사이 여백이 생기는 편지 레이아웃을 쓴다', () => {
    // paragraphLayout 이 없으면 본문 문단이 0px로 붙어 한 덩어리처럼 보인다.
    const layouts = SHOWCASE_INVITATIONS.map(design => ({
      id: design.id,
      layout:
        buildShowcaseInvitation(design).blocks.find(
          block => block.component === 'greeting'
        )?.props.paragraphLayout ?? null,
    }));
    expect(layouts.filter(row => row.layout !== 'letter')).toEqual([]);
  });

  it('인사말은 한 문단이 너무 길어지지 않게 문장 묶음으로 나뉜다', () => {
    const problems = SHOWCASE_INVITATIONS.flatMap(design => {
      const greeting = buildShowcaseInvitation(design).blocks.find(
        block => block.component === 'greeting'
      );
      const paragraphs = greeting?.props.messageJson?.content ?? [];
      const tooLong = paragraphs
        .map((paragraph: JSONContent) =>
          (paragraph.content ?? []).map(node => node.text ?? '').join('')
        )
        .filter(text => text.length > 150);
      return paragraphs.length === design.message.length && !tooLong.length
        ? []
        : [
            {
              id: design.id,
              paragraphs: paragraphs.length,
              expected: design.message.length,
              tooLong,
            },
          ];
    });
    expect(problems).toEqual([]);
  });

  it('라벨형 공지는 항목명이 굵게 선 문단으로 나뉜다', () => {
    const labeledNotices = SHOWCASE_INVITATIONS.flatMap(design =>
      design.sections.flatMap(section =>
        section.component === 'notice' && Array.isArray(section.message)
          ? [{ design, messageCount: section.message.length }]
          : []
      )
    );
    expect(labeledNotices.length).toBeGreaterThanOrEqual(3);

    const problems = labeledNotices.flatMap(({ design, messageCount }) => {
      const notice = buildShowcaseInvitation(design).blocks.find(
        block => block.component === 'notice'
      );
      const item = notice?.props.noticeList?.[0];
      const paragraphs = item?.content.messageJson?.content?.length ?? 0;
      return item?.layout === 'labeled' && paragraphs === messageCount
        ? []
        : [{ id: design.id, layout: item?.layout, paragraphs, messageCount }];
    });
    expect(problems).toEqual([]);
  });

  it('문자열 관람 안내는 기존 한 문단 형태로 계속 생성된다', () => {
    const design = getShowcaseInvitation('showcase-0');
    if (!design) throw new Error('기존 샘플을 찾을 수 없습니다.');

    const legacyNoticeSection = design.sections.find(
      section => section.component === 'notice'
    );
    if (!legacyNoticeSection || legacyNoticeSection.component !== 'notice') {
      throw new Error('기존 안내 문구를 찾을 수 없습니다.');
    }
    if (typeof legacyNoticeSection.message !== 'string') {
      throw new Error('기존 안내 문구 형식이 문자열이 아닙니다.');
    }

    const notice = buildShowcaseInvitation(design).blocks.find(
      block => block.component === 'notice'
    );
    expect(notice?.props.noticeList?.[0]?.content.messageJson?.content).toEqual(
      [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: legacyNoticeSection.message }],
        },
      ]
    );
    expect(notice?.props.noticeList?.[0]?.layout).toBeUndefined();
  });

  it.each(SHOWCASE_INVITATIONS)(
    '$name 샘플의 모든 블록을 게스트 화면에서 손실 없이 표시할 수 있다',
    design => {
      const sample = buildShowcaseInvitation(design);
      expect(
        sample.blocks.find(block => block.component === 'place')?.props
      ).toMatchObject({ placeName: design.venue });
      expect(new Set(sample.blocks.map(block => block.id)).size).toBe(
        sample.blocks.length
      );
      for (const [index, block] of sample.blocks.entries()) {
        const result = normalizeGuestBlock(block, index);
        expect(result).toMatchObject({ ok: true });
      }
      for (const section of design.sections) {
        if (section.component === 'myChild' && section.birthday) {
          expect(parseStrictDate(section.birthday, '.')).not.toBeNull();
        }
      }
      const calendar = sample.blocks.find(
        block => block.component === 'calendar'
      );
      expect(calendar?.props).toMatchObject({
        date: TEST_EVENT_DATE,
        showDday: false,
      });
      const greeting = sample.blocks.find(
        block => block.component === 'greeting'
      );
      expect(greeting?.props).toMatchObject({ title: design.heading });
    }
  );

  it.each(
    [
      { previousCount: 4, ids: [2, 5, 6, 17, 20] },
      {
        previousCount: 5,
        ids: [
          0, 1, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 21, 22, 23, 24,
          41,
        ],
      },
      { previousCount: 6, ids: [3] },
    ].flatMap(({ previousCount, ids }) =>
      ids.map(id => ({ id: `showcase-${id}`, previousCount }))
    )
  )(
    '$id의 본문은 첫 판의 $previousCount개 블록에서 3개 이상 늘어난다',
    ({ id, previousCount }) => {
      const design = getShowcaseInvitation(id);
      if (!design) throw new Error(`초대장 샘플을 찾을 수 없습니다: ${id}`);
      const added =
        buildShowcaseInvitation(design).blocks.length - previousCount;
      expect(added).toBeGreaterThanOrEqual(3);
      // 본문이 길어져도 스크롤 부담이 커지지 않도록 상한을 둔다.
      expect(buildShowcaseInvitation(design).blocks.length).toBeLessThanOrEqual(
        14
      );
    }
  );

  it('표지마다 서로 다른 블록 순서를 제공한다', () => {
    const layouts = SHOWCASE_INVITATIONS.map(design => {
      const { blocks } = buildShowcaseInvitation(design);
      return blocks.map(block => block.component).join(',');
    });
    expect(new Set(layouts).size).toBe(layouts.length);
  });

  it.each(SHOWCASE_INVITATIONS)(
    '$name의 본문 사진은 로컬 파일이거나 공개 Drive 주소다',
    design => {
      const { blocks } = buildShowcaseInvitation(design);
      // 사진 블록뿐 아니라 인터뷰·연사·후원사 등 중첩된 이미지 필드도 확인한다.
      // 저장소 용량을 늘리지 않도록 본문 사진은 Drive에 두고 링크로 불러온다.
      const isHostedPhoto = (image: string) =>
        /^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(image);
      function checkImages(value: unknown): void {
        if (!value || typeof value !== 'object') return;
        for (const [key, child] of Object.entries(value)) {
          if (key === 'image' || key === 'images') {
            expect(Array.isArray(child)).toBe(true);
            for (const image of child as string[]) {
              expect(typeof image).toBe('string');
              if (isHostedPhoto(image)) continue;
              expect(image).toMatch(/^\/(images|samples|templates)\//);
              expect(
                existsSync(path.join(process.cwd(), 'public', image))
              ).toBe(true);
            }
          } else {
            checkImages(child);
          }
        }
      }
      checkImages(blocks);
    }
  );

  it.each(
    SHOWCASE_INVITATIONS.filter(design =>
      ['wedding', 'firstBirthday', 'birthday'].includes(design.type)
    )
  )('$name은 실제 장소 주소·좌표로 지도와 길안내를 연다', design => {
    expect(design.venueAddress).toBeTruthy();
    expect(typeof design.venueLat).toBe('number');
    expect(typeof design.venueLng).toBe('number');
    const place = buildShowcaseInvitation(design).blocks.find(
      block => block.component === 'place'
    );
    expect(place?.props).toMatchObject({
      placeName: design.venue,
      placeAddress: design.venueAddress,
      lat: design.venueLat,
      lng: design.venueLng,
      openMap: true,
      openNavi: true,
    });
  });

  it.each(
    SHOWCASE_INVITATIONS.filter(design =>
      ['firstBirthday', 'birthday'].includes(design.type)
    )
  )('$name은 오시는 길 블록으로 대중교통 안내를 제공한다', design => {
    const transport = design.sections.find(
      section => section.component === 'transportation'
    );
    expect(transport).toBeDefined();
    expect(
      transport && 'subwayStation' in transport ? transport.subwayStation : ''
    ).toBeTruthy();
  });

  it.each(SHOWCASE_INVITATIONS)(
    '$name의 카운트다운은 예식 날짜·시간과 같다',
    design => {
      const countdown = buildShowcaseInvitation(design).blocks.find(
        block => block.component === 'countdown'
      );
      if (!countdown) return;
      expect(countdown.props).toMatchObject({
        eventDateTime: `${TEST_EVENT_DATE}T${design.time}`,
      });
    }
  );
});
