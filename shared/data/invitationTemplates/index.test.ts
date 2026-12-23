import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { normalizeGuestBlock } from '@/app/guest/[id]/validation/normalizeGuestBlock';
import { parseGuestPayload } from '@/app/guest/[id]/validation/parseGuestPayload';
import { showcaseItems } from '@/app/(home)/components/showcaseItems';
import { isTemplateImageUrl } from '@/shared/utils/media/templateMedia';
import { usesDarkInvitationCards } from '@/shared/utils/invitationBackgroundColor';
import { buildShowcaseInvitation } from '../buildShowcaseInvitation';
import { buildShowcaseBgmData } from '../showcaseBgm';
import { SHOWCASE_PHOTOS } from '../showcaseImages';
import {
  getShowcaseInvitation,
  SHOWCASE_INVITATIONS,
} from '../showcaseInvitations';
import { SHOWCASE_ORIGINAL_TEMPLATES } from '../showcaseOriginalTemplates';
import { resolveSectionStyle } from '../sectionStyles';

import {
  createInvitationTemplate,
  getInvitationTemplates,
  INVITATION_TEMPLATES,
  schedulePoster,
} from './index';

const originalFetch = global.fetch;

const expectedOpeningTextNames: Partial<
  Record<string, Readonly<Record<string, string>>>
> = {
  '/templates/json/wedding_01.v1.json': {
    'text-1781770126074': 'invitation-opening:text-1781770126074',
    'text-1781770219122': 'invitation-opening:text-1781770219122',
    'wedding_01-bride': 'invitation-opening:wedding_01-bride',
    'text-1781770371293': 'invitation-opening:text-1781770371293',
  },
  '/templates/json/wedding_02_kor.v1.json': {
    'text-1781770854585': 'invitation-opening:text-1781770854585',
    'text-1781771141547': 'invitation-opening:text-1781771141547',
    'text-1781771498353': 'invitation-opening:text-1781771498353',
    'wedding_02_kor-bride': 'invitation-opening:wedding_02_kor-bride',
  },
  '/templates/json/wedding_03.v1.json': {
    'text-1781574611981': 'invitation-opening:text-1781574611981',
    'text-1781574740181': 'invitation-opening:text-1781574740181',
    'text-1781574795570': 'invitation-opening:text-1781574795570',
  },
  '/templates/json/firstBirthday_03.v1.json': {
    'firstBirthday_03-8': 'invitation-opening:firstBirthday_03-8',
    'firstBirthday_03-9': 'invitation-opening:firstBirthday_03-9',
    'firstBirthday_03-17': 'invitation-opening:firstBirthday_03-17',
  },
  '/templates/json/firstBirthday_09.v1.json': {
    'firstBirthday_09-34': 'invitation-opening:firstBirthday_09-34',
    'firstBirthday_09-98': 'invitation-opening:firstBirthday_09-98',
    'firstBirthday_09-99': 'invitation-opening:firstBirthday_09-99',
  },
  '/templates/json/wedding_15.v1.json': {
    'wedding_15-1': 'invitation-opening:wedding_15-1',
    'wedding_15-2': 'invitation-opening:wedding_15-2',
    'wedding_15-5': 'invitation-opening:wedding_15-5',
  },
};

const readOriginal = (url: string) =>
  JSON.parse(
    readFileSync(join(process.cwd(), 'public', url.replace(/^\//, '')), 'utf8')
  ) as Record<string, unknown>;

const withoutFreshIds = (value: unknown, key?: string): unknown => {
  if (Array.isArray(value)) return value.map(item => withoutFreshIds(item));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).flatMap(([childKey, child]) => {
      if (childKey === 'id' || (key === 'slot' && childKey === 'key'))
        return [];
      return [[childKey, withoutFreshIds(child, childKey)]];
    })
  );
};

const collectIds = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(collectIds);
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) =>
    key === 'id' && typeof child === 'string' && child !== 'background-layer'
      ? [child]
      : collectIds(child)
  );
};

beforeAll(() => {
  global.fetch = jest.fn(async input => {
    const pathname = new URL(String(input), 'http://localhost').pathname;
    return {
      ok: true,
      status: 200,
      json: async () => readOriginal(pathname),
    } as Response;
  }) as typeof fetch;
});

afterAll(() => {
  global.fetch = originalFetch;
});

describe('홈과 편집기가 공유하는 초대장 컬렉션', () => {
  it.each([
    ['showcase-77', '2028. 12. 28   THU   19:30'],
    ['showcase-78', '2028년 12월 28일 목요일 오전 11시 30분'],
    ['showcase-81', '2028. 12. 28   THU   16:30'],
    ['showcase-82', '2028. 12. 28   THU   15:00'],
    ['showcase-83', '2028. 12. 28   THU   18:00'],
    ['showcase-84', '2028. 12. 28 — 01. 06'],
    ['showcase-85', '2028. 12. 28   THU   17:00'],
    ['showcase-86', '2028. 12. 28   THU   13:00'],
    ['showcase-87', '2028년 12월 28일 목요일 오후 1시'],
    ['showcase-88', '2028. 12. 28   THU   18:30'],
    ['showcase-89', '2028. 12. 28   THU   12:00'],
    ['showcase-90', '2028. 12. 28   THU   19:30'],
    ['showcase-91', '2028. 12. 28   THU   11:30'],
    ['showcase-92', '2028년 12월 28일 목요일 오후 1시'],
    ['showcase-93', '2028. 12. 28   THU   17:00'],
    ['showcase-94', '2028. 12. 28   THU   15:00'],
  ])(
    '%s의 표지 그림을 교체할 수 있고 새 일정으로 본문과 함께 열린다',
    async (id, dateText) => {
      const { posterJson, blocks } = await createInvitationTemplate(
        id,
        '2028-12-28'
      );
      expect(posterJson.objects).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'Image',
            slot: expect.objectContaining({ filled: true, replaceable: true }),
          }),
          expect.objectContaining({
            type: 'Textbox',
            editable: true,
            text: dateText,
          }),
        ])
      );
      expect(
        blocks.find(block => block.component === 'calendar')?.props
      ).toMatchObject({ date: '2028-12-28' });
    }
  );

  it.each(['showcase-89', 'showcase-92'])(
    '%s의 돌잔치를 윤일에 열면 전년 2월 말일이 아기 생일로 표시된다',
    async id => {
      const { blocks } = await createInvitationTemplate(id, '2028-02-29');
      expect(blocks.find(block => block.component === 'myChild')?.props)
        .toMatchObject({ birthday: '2027.02.28' });
    }
  );

  it('볼링 생일 공지에 레인 사진과 모임 나흘 전 회신 기한을 담는다', async () => {
    const { blocks } = await createInvitationTemplate('showcase-93', '2028-03-02');
    const notice = blocks.find(block => block.component === 'notice');
    expect(notice?.props).toMatchObject({
      noticeList: [
        {
          image: [SHOWCASE_PHOTOS.bowlLane],
          content: { messageHtml: expect.stringContaining('2월 27일까지') },
        },
      ],
    });
  });

  it.each(['showcase-85', 'showcase-86'])(
    '%s의 편지와 가로 사진 사이에서 세로선을 따로 편집할 수 있다',
    async id => {
      const { blocks } = await createInvitationTemplate(id);
      expect(blocks.slice(0, 3)).toMatchObject([
        {
          component: 'greeting',
          props: {
            checkedSubTitle: false,
            messageHtml: expect.stringContaining('<br'),
          },
        },
        {
          component: 'divider',
          props: { height: 96, thickness: 1, topSpacing: 8, bottomSpacing: 24 },
        },
        {
          component: 'picture',
          props: {
            imageRatio: '4/3',
            contentsHtml: expect.stringContaining('<br'),
          },
        },
      ]);
    }
  );

  it.each(['showcase-85', 'showcase-86', 'showcase-87', 'showcase-88'])(
    '%s의 표지 선과 본문 구분선이 사진과 별도로 편집된다',
    async id => {
      const { blocks, posterJson } = await createInvitationTemplate(id);
      expect(posterJson.objects).toContainEqual(
        expect.objectContaining({
          type: 'Rect',
          width: 1,
          selectable: true,
          evented: true,
        })
      );
      const heights = blocks.flatMap(({ component, props }) =>
        component === 'divider' && 'height' in props ? [props.height] : []
      );
      expect(new Set(heights).size).toBeGreaterThan(1);
    }
  );

  it('사진 인터뷰와 두 사람의 독사진을 편집기에 그대로 전달한다', async () => {
    const sunset = await createInvitationTemplate('showcase-85');
    const studio = await createInvitationTemplate('showcase-86');
    expect(sunset.blocks.find(block => block.component === 'interview')?.props)
      .toMatchObject({
        questions: [
          { image: [SHOWCASE_PHOTOS.veilBus] },
          { image: [SHOWCASE_PHOTOS.veilCoffee] },
        ],
      });
    expect(studio.blocks.find(block => block.component === 'coupleIntroduction')?.props)
      .toMatchObject({
        showProfileImage: true,
        groomImage: {
          id: expect.stringMatching(/\S/),
          image: [SHOWCASE_PHOTOS.poppyGroom],
        },
        brideImage: {
          id: expect.stringMatching(/\S/),
          image: [SHOWCASE_PHOTOS.poppyBride],
        },
      });
  });

  it('흑백 웨딩은 어두운 배경에 맞춰 달력과 예식 정보를 밝게 표시한다', async () => {
    const { backgroundColor, titleData, bodyData } =
      await createInvitationTemplate('showcase-88');
    expect(usesDarkInvitationCards(backgroundColor, titleData, bodyData)).toBe(true);
  });

  it('그림엽서 마켓은 개막일과 그 이후에 사흘간의 운영 일정을 표시한다', async () => {
    const editor = await createInvitationTemplate('showcase-67', '2026-12-18');
    const schedule =
      '12월 18일 금요일부터 12월 20일 일요일까지\n매일 낮 12시부터 저녁 7시까지';

    expect(
      editor.blocks.find(block => block.component === 'countdown')?.props
    ).toMatchObject({
      eventDateTime: '2026-12-18T12:00',
      onDayMessage: schedule,
      afterMessage: schedule,
    });
  });

  it('책방 웨딩을 편집할 때 양쪽 계좌번호를 빈 값으로 시작한다', async () => {
    const editor = await createInvitationTemplate('showcase-66');

    expect(
      editor.blocks.find(block => block.component === 'account')?.props
    ).toMatchObject({ accountList: [[{ account: '' }], [{ account: '' }]] });
  });

  it('홈의 모든 디자인을 실제 제작 가능한 카테고리별 템플릿으로 제공한다', () => {
    expect(showcaseItems.map(item => item.id)).toEqual(
      INVITATION_TEMPLATES.map(item => item.id)
    );
    expect(INVITATION_TEMPLATES.map(item => item.id)).toEqual(
      SHOWCASE_INVITATIONS.map(item => item.id)
    );
    expect(getInvitationTemplates('all')).toHaveLength(89);
    expect(getInvitationTemplates('wedding')).toHaveLength(22);
    expect(getInvitationTemplates('seminar')).toHaveLength(15);
    expect(getInvitationTemplates('birthday')).toHaveLength(16);
    expect(getInvitationTemplates('firstBirthday')).toHaveLength(14);
    expect(getInvitationTemplates('bridalShower')).toHaveLength(8);
    expect(getInvitationTemplates('homeParty')).toHaveLength(5);
    expect(getInvitationTemplates('exhibition')).toHaveLength(6);
    expect(getInvitationTemplates('yearEnd')).toHaveLength(3);
    expect(new Set(SHOWCASE_INVITATIONS.map(item => item.id)).size).toBe(
      SHOWCASE_INVITATIONS.length
    );
    const originalTemplateUrls = Object.values(SHOWCASE_ORIGINAL_TEMPLATES).map(
      template => template.jsonUrl
    );
    expect(new Set(originalTemplateUrls).size).toBe(
      originalTemplateUrls.length
    );
    expect(SHOWCASE_ORIGINAL_TEMPLATES['showcase-72']?.jsonUrl).toBe(
      '/templates/json/exhibition_05.v1.json'
    );
    expect(getInvitationTemplates('homeParty').map(item => item.id)).toEqual([
      'showcase-69',
      'showcase-83',
      'showcase-52',
      'showcase-53',
      'showcase-54',
    ]);
    expect(getInvitationTemplates('bridalShower').map(item => item.id)).toEqual(
      [
        'showcase-70',
        'showcase-91',
        'showcase-94',
        'showcase-45',
        'showcase-46',
        'showcase-47',
        'showcase-50',
        'showcase-77',
      ]
    );
    expect(getInvitationTemplates('exhibition').map(item => item.id)).toEqual([
      'showcase-67',
      'showcase-84',
      'showcase-55',
      'showcase-56',
      'showcase-57',
      'showcase-72',
    ]);
    expect(getInvitationTemplates('yearEnd').map(item => item.id)).toEqual([
      'showcase-60',
      'showcase-61',
      'showcase-62',
    ]);
    expect(Object.keys(SHOWCASE_ORIGINAL_TEMPLATES)).toEqual(
      SHOWCASE_INVITATIONS.map(item => item.id)
    );
    expect(SHOWCASE_ORIGINAL_TEMPLATES['showcase-74']?.jsonUrl).toBe(
      '/templates/json/seminar_15.v1.json'
    );

    for (const template of INVITATION_TEMPLATES) {
      expect(template.posterImage === `/showcase/${template.id}/poster`).toBe(
        true
      );
      expect(
        existsSync(
          join(
            process.cwd(),
            'public',
            template.posterJsonUrl.replace(/^\//, '')
          )
        )
      ).toBe(true);
    }
  });

  it('은퇴한 디자인은 공개 카탈로그·조회·제작에서 사용할 수 없다', async () => {
    const retiredIds = ['showcase-42', 'showcase-43', 'showcase-44'];
    const catalogIds = new Set(
      getInvitationTemplates('all').map(item => item.id)
    );
    const homeIds = new Set(showcaseItems.map(item => item.id));

    for (const id of retiredIds) {
      expect(catalogIds.has(id)).toBe(false);
      expect(homeIds.has(id)).toBe(false);
      expect(getShowcaseInvitation(id)).toBeUndefined();
      expect(SHOWCASE_ORIGINAL_TEMPLATES[id]).toBeUndefined();
      await expect(createInvitationTemplate(id)).rejects.toThrow(
        `Unknown template: ${id}`
      );
    }
    expect(
      INVITATION_TEMPLATES.every(item => !Object.hasOwn(item, 'largePrint'))
    ).toBe(true);
    expect(
      INVITATION_TEMPLATES.every(item => !item.tags.includes('큰 글씨'))
    ).toBe(true);
  });

  it('생신 꽃편지는 일반 생일 본문 글씨 크기로 제작한다', async () => {
    const applied = await createInvitationTemplate('showcase-41');

    expect(applied.titleData.fontSize).toBe('22px');
    expect(applied.bodyData.fontSize).toBe('14px');
  });

  it('클래식 모먼트의 예시 사진이 편집 가능한 표지 슬롯에 들어 있다', async () => {
    const { posterJson } = await createInvitationTemplate('showcase-0');
    const objects = posterJson.objects as Record<string, unknown>[];
    const slotImage = objects.find(object => object.type === 'Image');
    expect(slotImage).toMatchObject({
      src: 'https://cdn.invia.co.kr/images/27b5e460198c5fc2a5e2bd2c.webp',
      slot: { replaceable: true, filled: true },
      slotFrameWidth: 334.8242,
      slotFrameHeight: 562.4384,
    });
  });

  it('원본 JSON 로드에 실패하면 문서 적용에 쓸 데이터를 만들지 않는다', async () => {
    const mockFetch = jest.mocked(global.fetch);
    mockFetch.mockRejectedValueOnce(new Error('network failure'));
    await expect(createInvitationTemplate('showcase-24')).rejects.toThrow(
      'network failure'
    );
    await expect(
      createInvitationTemplate('showcase-24')
    ).resolves.toMatchObject({
      posterJson: { objects: expect.any(Array) },
    });
  });

  it('원본 JSON 응답이 멈추면 제한 시간 후 다시 요청할 수 있다', async () => {
    const mockFetch = jest.mocked(global.fetch);
    mockFetch.mockImplementationOnce(() => new Promise<Response>(() => {}));
    jest.useFakeTimers();

    try {
      const pending = createInvitationTemplate('showcase-23');
      const pendingError = expect(pending).rejects.toThrow('timed out');
      await jest.advanceTimersByTimeAsync(15_000);
      await pendingError;
    } finally {
      jest.useRealTimers();
    }

    await expect(
      createInvitationTemplate('showcase-23')
    ).resolves.toMatchObject({
      posterJson: { objects: expect.any(Array) },
    });
  });

  it.each(SHOWCASE_INVITATIONS)(
    '$name의 원본 포스터와 본문을 편집해 저장 후 복원한다',
    async design => {
      const eventDate = '2031-09-23';
      const original = SHOWCASE_ORIGINAL_TEMPLATES[design.id];
      const sourcePoster = readOriginal(original.jsonUrl);
      JSON.stringify(sourcePoster, (key, value) => {
        if (key === 'src') expect(isTemplateImageUrl(value)).toBe(true);
        return value;
      });
      const preview = buildShowcaseInvitation(design, eventDate);
      const editor = await createInvitationTemplate(design.id, eventDate);
      const template = INVITATION_TEMPLATES.find(
        item => item.id === design.id
      )!;
      const sourceFonts = new Set<string>();
      for (const object of sourcePoster.objects as Record<string, unknown>[]) {
        if (typeof object.fontFamily === 'string') {
          sourceFonts.add(object.fontFamily);
        }
        if (Array.isArray(object.styles)) {
          for (const run of object.styles as Record<string, unknown>[]) {
            const style = run.style as Record<string, unknown> | undefined;
            if (typeof style?.fontFamily === 'string') {
              sourceFonts.add(style.fontFamily);
            }
          }
        }
      }
      expect(template.fontFamilies).toEqual([...sourceFonts]);

      expect(editor.backgroundColor).toBe(preview.bulkData.backgroundColor);
      expect(editor.titleData).toEqual(preview.bulkData.titleData);
      expect(editor.bodyData).toEqual(preview.bulkData.bodyData);
      expect(editor.sectionStyle).toBe(preview.bulkData.sectionStyle);
      expect(editor.bgm).toEqual(buildShowcaseBgmData(design.id));
      expect(editor.bgm.selectedBgmId).not.toBeNull();
      expect(resolveSectionStyle(editor.sectionStyle)).toBe(
        editor.sectionStyle
      );
      expect(editor.sectionStyle).toBeDefined();
      expect(editor.blocks.map(block => block.component)).toEqual(
        preview.blocks.map(block => block.component)
      );
      expect(
        editor.blocks
          .map(block => block.component)
          .filter(
            component => component !== 'spacer' && component !== 'divider'
          )
      ).toEqual(template.blockTypes);
      expect(withoutFreshIds(editor.blocks)).toEqual(
        withoutFreshIds(preview.blocks)
      );
      const originalObjects = sourcePoster.objects as Record<string, unknown>[];
      const expectedNames = expectedOpeningTextNames[original.jsonUrl];
      const namedPoster = expectedNames
        ? {
            ...sourcePoster,
            objects: originalObjects.map(object => {
              const id = object.id;
              return typeof id === 'string' && Object.hasOwn(expectedNames, id)
                ? { ...object, name: expectedNames[id] }
                : object;
            }),
          }
        : sourcePoster;
      const expectedPoster = schedulePoster(namedPoster, eventDate);

      expect(editor.posterJson.objects).toHaveLength(originalObjects.length);
      expect(withoutFreshIds(editor.posterJson)).toEqual(
        withoutFreshIds({ ...expectedPoster, openingTemplateType: design.type })
      );

      const objects = editor.posterJson.objects as Record<string, unknown>[];
      expect(objects.map(object => object.type)).toEqual(
        originalObjects.map(object => object.type)
      );
      expect(
        objects.some(object => object.type === 'Textbox' && object.editable)
      ).toBe(true);
      expect(
        objects
          .filter(object => object.slot)
          .every(object => {
            const slot = object.slot as { filled?: boolean };
            return slot.filled === (object.type === 'Image');
          })
      ).toBe(true);
      expect(objects.some(object => object.id === 'background-layer')).toBe(
        originalObjects.some(object => object.id === 'background-layer')
      );

      const saved = JSON.parse(JSON.stringify(editor));
      saved.blocks.forEach((block: unknown, index: number) => {
        const normalized = normalizeGuestBlock(block, index);
        expect(normalized.ok).toBe(true);
        if (normalized.ok) {
          expect(normalized.block.props).not.toHaveProperty('collectionStyle');
          expect(normalized.block.props).toEqual(
            (block as { props: unknown }).props
          );
        }
      });
      const guest = parseGuestPayload({
        blocks: saved.blocks,
        mainPoster: saved.posterJson,
        bulkData: {
          backgroundColor: saved.backgroundColor,
          sectionStyle: saved.sectionStyle,
          titleData: saved.titleData,
          bodyData: saved.bodyData,
          isZoom: false,
        },
        bgm: {
          selectedBgmId: null,
          isLoop: false,
          volume: 0.5,
          userBgmTitle: null,
          userBgmDuration: null,
          userBgmFileId: null,
        },
      });
      expect(guest.ok).toBe(true);
      if (guest.ok) {
        expect(guest.warnings).toEqual([]);
        expect(guest.payload.blocks).toHaveLength(editor.blocks.length);
        expect(guest.payload.bulkData.sectionStyle).toBe(editor.sectionStyle);
        expect(guest.payload.mainPoster.objects).toEqual(
          saved.posterJson.objects
        );
      }
    }
  );

  it('같은 원본을 다시 적용해도 Fabric 오브젝트와 블록 ID를 새로 만든다', async () => {
    for (const design of SHOWCASE_INVITATIONS) {
      const a = await createInvitationTemplate(design.id);
      const b = await createInvitationTemplate(design.id);
      const first = collectIds(a);
      const second = collectIds(b);
      const firstObjects = a.posterJson.objects as Record<string, unknown>[];
      const secondObjects = b.posterJson.objects as Record<string, unknown>[];

      expect(a.blocks).toHaveLength(design.sections.length);
      for (const block of a.blocks) {
        expect(block.id).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
        );
      }
      expect(second).toHaveLength(first.length);
      expect(new Set(first).size).toBe(first.length);
      expect(first.every(id => !second.includes(id))).toBe(true);
      const objectIds = firstObjects
        .map(object => object.id)
        .filter((id): id is string => typeof id === 'string');
      expect(new Set(objectIds).size).toBe(objectIds.length);
      expect(
        firstObjects.find(object => object.id === 'background-layer')?.id
      ).toBe(
        secondObjects.find(object => object.id === 'background-layer')?.id
      );
    }
  });

  it('원본 JSON과 교체된 Fabric ID 모두에서 포스터 일정을 복제해 바꾼다', () => {
    const source = readOriginal('/templates/json/wedding_05.v1.json');
    const pristine = JSON.stringify(source);
    const sourceObjects = source.objects as Record<string, unknown>[];
    const day = sourceObjects.find(object => object.text === '11')!;
    const splitDate = sourceObjects.find(object =>
      String(object.text).startsWith('August 2026')
    )!;
    const rawResult = schedulePoster(source, '2031-09-23');
    const renewedIds = {
      ...source,
      objects: sourceObjects.map((object, index) => ({
        ...object,
        ...(object.id ? { id: `renewed-${index}` } : {}),
      })),
    };
    const renewedResult = schedulePoster(renewedIds, '2031-09-23');
    const rawObjects = rawResult.objects as Record<string, unknown>[];
    const renewedObjects = renewedResult.objects as Record<string, unknown>[];

    expect(JSON.stringify(source)).toBe(pristine);
    expect(rawObjects.find(object => object.text === '23')).toMatchObject({
      posterReviewField: 'day',
    });
    expect(
      rawObjects.find(object => object.text === 'September 2031\nTUE 15:00')
    ).toMatchObject({ posterReviewField: 'schedule' });
    expect(renewedObjects.map(object => object.text)).toEqual(
      rawObjects.map(object => object.text)
    );
    expect(renewedObjects.map(object => object.id)).toEqual(
      (renewedIds.objects as Record<string, unknown>[]).map(object => object.id)
    );
    expect(day.text).toBe('11');
    expect(splitDate.text).toBe('August 2026\nTUE 15:00');
  });

  it('전시 기간과 RSVP 기한을 상대적인 간격으로 새 일정에 맞춘다', () => {
    const eventDate = '2031-09-24';
    const exhibition = schedulePoster(
      readOriginal('/templates/json/exhibition_04.v1.json'),
      eventDate
    );
    const homeParty = schedulePoster(
      readOriginal('/templates/json/homeParty_03.v1.json'),
      eventDate
    );
    const koreanRsvp = schedulePoster(
      {
        width: 375,
        objects: [
          { type: 'Textbox', text: '2027.01.17' },
          { type: 'Textbox', text: '스무 자리 · 1월 10일까지 회신' },
        ],
      },
      eventDate
    );
    const yearEnd = schedulePoster(
      readOriginal('/templates/json/yearEnd_02.v1.json'),
      eventDate
    );
    const datedTitles = [
      schedulePoster(
        readOriginal('/templates/json/homeParty_01.v1.json'),
        eventDate
      ),
      schedulePoster(
        readOriginal('/templates/json/homeParty_02.v1.json'),
        eventDate
      ),
      schedulePoster(
        readOriginal('/templates/json/homeParty_04.v1.json'),
        eventDate
      ),
      schedulePoster(
        readOriginal('/templates/json/yearEnd_01.v1.json'),
        eventDate
      ),
      schedulePoster(
        readOriginal('/templates/json/yearEnd_03.v1.json'),
        eventDate
      ),
    ];
    const texts = (poster: Record<string, unknown>) =>
      (poster.objects as Record<string, unknown>[]).map(object => object.text);

    expect(texts(exhibition)).toContain('09.24 — 09.26');
    expect(texts(exhibition)).toContain(
      '수 · 목 · 금  12:00 — 19:00  ·  입장 무료'
    );
    expect(texts(homeParty)).toContain('RSVP BY 09.17');
    expect(texts(koreanRsvp)).toContain('스무 자리 · 9월 17일까지 회신');
    expect(texts(yearEnd)).toContain('BYE, 2031 — SEE YOU AT MIDNIGHT');
    expect(texts(yearEnd)).toContain('MIDNIGHT · CHAMPAGNE · 2032');
    expect(texts(datedTitles[0])).toContain('수요일의 긴 점심');
    expect(texts(datedTitles[1])).toContain('WEDNESDAY NIGHT · MANGWON');
    expect(texts(datedTitles[2])).toContain('9월의 수요일 · 저녁 여섯 시');
    expect(texts(datedTitles[3])).toContain('9월의\n마지막 병');
    expect(texts(datedTitles[4])).toContain(
      '북촌의 수요일, 마당에 식탁을 폅니다'
    );
  });

  it('유효하지 않은 템플릿으로 빈 편집기를 만들지 않는다', async () => {
    await expect(createInvitationTemplate('unknown-template')).rejects.toThrow(
      'Unknown template'
    );
  });
});
