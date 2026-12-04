import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';

import {
  openingPosterMetadata,
  openingPosterPhotoCrop,
  resolveSavedOpeningPoster,
} from './invitationOpeningPoster';

jest.mock('@/shared/data/registry/blockAvailability', () => ({
  isBlockEnabled: jest.fn(() => true),
}));

describe('오프닝 포스터 데이터', () => {
  const coverSlot = {
    type: 'Image',
    slot: { filled: true, aspectMode: 'cover', order: 1 },
    slotFrameLeft: 187.5,
    slotFrameTop: 391,
    slotFrameWidth: 277,
    slotFrameHeight: 304,
    slotFrameAngle: 0,
  };
  const child = {
    component: 'myChild',
    type: 'firstBirthday',
    props: { name: '민준', image: ['/images/child.webp'] },
  };
  const calendar = { component: 'calendar', props: { date: '2027-02-20' } };

  it('하객에게 표시하는 아이 이름, 날짜, 사진을 선물 상자에 사용한다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        blocks: [child, calendar],
        mainPoster: { thumbnailFileId: '/poster.webp' },
      },
      'gift'
    );

    expect(poster).toMatchObject({
      posterTitle: '민준',
      posterOccasion: '첫돌 잔치',
      posterDate: '2027. 02. 20',
      photoUrl: '/images/child.webp',
      posterPhotoCrop: undefined,
      posterUrl: '/poster.webp',
    });
  });

  it('비활성화한 소개 블록의 이름과 사진을 사용하지 않는다', () => {
    jest
      .mocked(isBlockEnabled)
      .mockImplementationOnce(() => false)
      .mockImplementationOnce(() => false);

    const poster = resolveSavedOpeningPoster(
      {
        blocks: [child],
        mainPoster: { thumbnailFileId: '/poster.webp' },
      },
      'gift'
    );

    expect(poster.posterTitle).toBeUndefined();
    expect(poster.photoUrl).toBeUndefined();
  });

  it('커플 이름을 표시 순서에 맞춰 쓰고 공유 파일명과 종료 문구를 사용하지 않는다', () => {
    const data = {
      shareUrl: { title: 'template-filename.webp' },
      blocks: [
        { component: 'closingComment', props: { eventName: '감사합니다' } },
        {
          component: 'coupleIntroduction',
          type: 'wedding',
          props: { groom: '재은', bride: '선영', brideFirst: true },
        },
      ],
    };

    expect(openingPosterMetadata(data, 'ribbon').posterTitle).toBe(
      '선영 · 재은'
    );
  });

  it('비공개 처리된 이름, 생년월일, 사진을 오프닝에서도 숨긴다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        activePrivacyFields: ['name', 'birthday', 'media'],
        blocks: [child, calendar],
        mainPoster: { thumbnailFileId: '/poster.webp', objects: [coverSlot] },
      },
      'gift'
    );
    expect(poster).toMatchObject({
      posterTitle: undefined,
      posterDate: undefined,
      posterUrl: undefined,
      photoUrl: undefined,
      posterPhotoCrop: undefined,
    });
  });

  it('메인 포스터가 비공개면 판독할 수 있는 이미지와 문구를 쓰지 않는다', () => {
    const protectedPoster = resolveSavedOpeningPoster(
      {
        activePrivacyFields: ['poster'],
        blocks: [child, calendar],
        mainPoster: { thumbnailFileId: '/poster.webp' },
      },
      'gift'
    );
    expect(protectedPoster).toEqual({});
  });

  it('별도 소개 사진보다 채워진 표지 슬롯을 먼저 사용한다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        blocks: [child],
        mainPoster: { thumbnailFileId: '/poster.webp', objects: [coverSlot] },
      },
      'gift'
    );
    expect(poster.photoUrl).toBeUndefined();
    expect(poster.posterPhotoCrop).toEqual({
      x: 49 / 375,
      y: 239 / 812,
      width: 277 / 375,
      height: 304 / 812,
    });
  });

  it.each(['polaroid', 'dreamBlur', 'birthdayPost'] as const)(
    '%s에는 공개 표지와 슬롯 영역을 사용한다',
    kind => {
      const poster = resolveSavedOpeningPoster(
        {
          blocks: [child],
          mainPoster: {
            thumbnailFileId: '/poster.webp',
            objects: [{ ...coverSlot, src: '/original-image.webp' }],
          },
        },
        kind
      );

      expect(poster.posterUrl).toBe('/poster.webp');
      expect(poster.posterPhotoCrop).toEqual(
        openingPosterPhotoCrop([coverSlot])
      );
      expect(poster.photoUrl).toBeUndefined();
    }
  );

  it('첫돌 우체국은 사진 슬롯이 없으면 아이 소개 사진을 사용하지 않는다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        blocks: [child],
        mainPoster: { thumbnailFileId: '/poster.webp' },
      },
      'birthdayPost'
    );

    expect(poster.posterTitle).toBe('민준');
    expect(poster.posterPhotoCrop).toBeUndefined();
    expect(poster.photoUrl).toBeUndefined();
  });

  it('손글씨는 익명 처리된 이름과 초안의 표지 사진을 사용하지 않는다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        activePrivacyFields: ['name', 'media'],
        blocks: [
          {
            component: 'coupleIntroduction',
            type: 'wedding',
            props: { groom: '박○○', bride: '김○○' },
          },
        ],
        mainPoster: { thumbnailFileId: '/poster.webp' },
      },
      'handwriting',
      undefined,
      {
        posterNames: ['박민성', '김아현'],
        posterPhotoCrop: openingPosterPhotoCrop([coverSlot]),
      }
    );

    expect(poster).toMatchObject({
      posterTitle: '결혼식에 초대합니다',
      posterUrl: undefined,
      posterPhotoCrop: undefined,
    });
    expect(poster.posterNames).toBeUndefined();
  });

  it.each([
    [
      'gift',
      [
        { id: 'firstBirthday_03-8', type: 'Textbox', text: '하연이의 첫 생일' },
        { id: 'firstBirthday_03-9', type: 'Textbox', text: '첫돌 잔치' },
        {
          id: 'firstBirthday_03-17',
          type: 'Textbox',
          text: '2027.03.06 · 12:00',
        },
      ],
      {
        posterTitle: '하연이의 첫 생일',
        posterOccasion: '첫돌 잔치',
        posterDate: '2027.03.06 · 12:00',
      },
    ],
    [
      'ribbon',
      [
        { id: 'wedding_15-1', type: 'Textbox', text: '결혼식에 초대합니다' },
        { id: 'wedding_15-2', type: 'Textbox', text: '서영과 도균' },
        { id: 'wedding_15-5', type: 'Textbox', text: '2027년 6월 24일' },
      ],
      {
        posterTitle: '서영과 도균',
        posterOccasion: '결혼식에 초대합니다',
        posterDate: '2027년 6월 24일',
      },
    ],
  ] as const)(
    '본문 블록이 없으면 %s 공식 표지의 편집된 공개 문구를 사용한다',
    (kind, objects, expected) => {
      const poster = resolveSavedOpeningPoster(
        {
          blocks: [],
          mainPoster: { thumbnailFileId: '/poster.webp', objects },
        },
        kind
      );
      expect(poster).toMatchObject(expected);
    }
  );

  it('숨겨진 표지 문구와 알 수 없는 텍스트 상자를 사용하지 않는다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        blocks: [],
        mainPoster: {
          thumbnailFileId: '/poster.webp',
          objects: [
            {
              id: 'wedding_15-2',
              type: 'Textbox',
              text: '숨김',
              visible: false,
            },
            { id: 'other', type: 'Textbox', text: '주소가 포함된 문구' },
          ],
        },
      },
      'ribbon'
    );
    expect(poster).toMatchObject({
      posterTitle: '초대합니다',
      posterOccasion: undefined,
      posterDate: undefined,
    });
  });

  it('포스터에서 복제한 문구에도 이름 비공개 설정을 적용한다', () => {
    const poster = resolveSavedOpeningPoster(
      {
        activePrivacyFields: ['name'],
        blocks: [],
        mainPoster: {
          thumbnailFileId: '/poster.webp',
          objects: [
            { id: 'wedding_15-2', type: 'Textbox', text: '윤재와 시현' },
          ],
        },
      },
      'ribbon'
    );
    expect(poster).toMatchObject({
      posterTitle: '초대합니다',
      posterUrl: undefined,
      posterPhotoCrop: undefined,
    });
  });

  it('회전하거나 포스터를 벗어나거나 숨겨진 슬롯은 잘라 쓰지 않는다', () => {
    expect(
      openingPosterPhotoCrop([
        { ...coverSlot, visible: false },
        { ...coverSlot, slotFrameAngle: 30 },
        { ...coverSlot, slotFrameLeft: 10 },
        { ...coverSlot, slotFrameWidth: NaN },
      ])
    ).toBeUndefined();
  });
});
