import {
  buildInvitationCardAccessibleName,
  getInvitationCardTitleParts,
  getInvitationLinkPath,
  isGenericInvitationTitle,
} from './invitationCardA11y';

describe('카드 제목이 기본값인지 판단', () => {
  it.each([
    [undefined],
    [null],
    [''],
    ['   '],
    ['초대장'],
    ['초대장 - 2026년 11월 18일 01시 06분'],
    ['새 초대장'],
    ['제목 없는 초대장'],
    ['Untitled'],
  ])('%s 는 기본값으로 본다', title => {
    expect(isGenericInvitationTitle(title)).toBe(true);
  });

  it.each([
    ['민서·지훈 결혼식'],
    ['하은 돌잔치'],
    ['동료 여러분을 초대합니다'],
    ['초대장 디자인 시안'],
    ['초대장 - 가족 모임'],
    ['초대장 – 2026년 11월 18일'],
    ['가족 모임 (복사본)'],
  ])('%s 는 사람이 붙인 제목으로 본다', title => {
    expect(isGenericInvitationTitle(title)).toBe(false);
  });

  it.each([
    ['초대장 (복사본)'],
    ['초대장 - 2026년 11월 18일 21시 18분 (복사본)'],
    ['초대장 (복사본) (복사본)'],
  ])('%s 는 복사본이어도 기본값으로 본다', title => {
    expect(isGenericInvitationTitle(title)).toBe(true);
  });
});

describe('카드 제목·보조 정보 계산', () => {
  it('기본 폴더명은 "초대장"으로 줄이고 생성일을 보조 정보로 붙인다', () => {
    expect(
      getInvitationCardTitleParts('초대장 - 2026년 11월 18일 01시 06분', {
        createdLabel: '2026년 11월 18일 생성',
      })
    ).toEqual({
      title: '초대장',
      meta: '2026년 11월 18일 생성',
      isGeneric: true,
    });
  });

  it('제목이 비어 있으면 "제목 없는 초대장"으로 읽힌다', () => {
    expect(getInvitationCardTitleParts('', {})).toEqual({
      title: '제목 없는 초대장',
      meta: undefined,
      isGeneric: true,
    });
  });

  it('사람이 붙인 제목에도 생성일을 보조 정보로 붙인다', () => {
    expect(
      getInvitationCardTitleParts('민서·지훈 결혼식', {
        createdLabel: '2026년 11월 18일 생성',
      })
    ).toEqual({
      title: '민서·지훈 결혼식',
      meta: '2026년 11월 18일 생성',
      isGeneric: false,
    });
  });

  it('복사본은 24시간제 폴더명 대신 "초대장 (복사본)"으로 보여 준다', () => {
    expect(
      getInvitationCardTitleParts('초대장 - 2026년 11월 18일 21시 18분 (복사본)', {
        createdLabel: '2026년 11월 18일 오후 9:18 생성',
      })
    ).toEqual({
      title: '초대장 (복사본)',
      meta: '2026년 11월 18일 오후 9:18 생성',
      isGeneric: true,
    });
  });

  it('여러 번 복사한 카드도 복사본 표시를 잃지 않는다', () => {
    expect(
      getInvitationCardTitleParts('초대장 (복사본) (복사본)')
    ).toEqual({
      title: '초대장 (복사본) (복사본)',
      meta: undefined,
      isGeneric: true,
    });
  });

  it('제목이 기본값이면 생성일과 공유 링크 코드를 함께 보여 카드를 구분한다', () => {
    expect(
      getInvitationCardTitleParts('초대장', {
        createdLabel: '2026년 12월 13일 오후 5:22 생성',
        linkPath: '/i/PkG2',
      })
    ).toEqual({
      title: '초대장',
      meta: '2026년 12월 13일 오후 5:22 생성 · /i/PkG2',
      isGeneric: true,
    });
  });

  it('사람이 붙인 제목에는 공유 링크 코드를 붙이지 않는다', () => {
    expect(
      getInvitationCardTitleParts('민서·지훈 결혼식', {
        createdLabel: '2026년 12월 13일 오후 5:22 생성',
        linkPath: '/i/PkG2',
      })
    ).toEqual({
      title: '민서·지훈 결혼식',
      meta: '2026년 12월 13일 오후 5:22 생성',
      isGeneric: false,
    });
  });
});

describe('초대장 공유 링크 코드', () => {
  it.each([
    ['https://invia.co.kr/i/PkG2', '/i/PkG2'],
    ['https://dev.invia.co.kr/i/yaKg?audience=work', '/i/yaKg'],
    ['https://invia.co.kr/i/HZgr#top', '/i/HZgr'],
    ['/guest/previous_invitation-id?to=work', '/guest/previous_invitation-id'],
  ])('%s 에서 공유 경로를 뽑는다', (url, expected) => {
    expect(getInvitationLinkPath(url)).toBe(expected);
  });

  it.each([
    [undefined],
    [null],
    [''],
    ['https://invia.co.kr/dashboard?return=/i/PkG2'],
    ['/other/guest/example'],
  ])(
    '%s 는 식별 코드가 없다',
    url => {
      expect(getInvitationLinkPath(url)).toBeUndefined();
    }
  );
});

describe('카드 접근성 이름', () => {
  it('제목이 기본값이면 생성일과 공개 상태를 함께 읽어 카드를 구분한다', () => {
    expect(
      buildInvitationCardAccessibleName({
        title: '초대장',
        isGeneric: true,
        isPublished: false,
        createdLabel: '2026년 11월 18일 생성',
      })
    ).toBe('초대장, 비공개, 2026년 11월 18일 생성');
  });

  it('공개 중인 카드는 공개 상태를 읽어 준다', () => {
    expect(
      buildInvitationCardAccessibleName({
        title: '초대장',
        isGeneric: true,
        isPublished: true,
      })
    ).toBe('초대장, 공개');
  });

  it.each([
    ['partial', '일부 공개'],
    ['pending', '설정 확인'],
  ] as const)(
    '%s 공개 범위를 카드 이름에 반영한다',
    (audienceVisibility, label) => {
      expect(
        buildInvitationCardAccessibleName({
          title: '초대장',
          isGeneric: true,
          isPublished: true,
          audienceVisibility,
        })
      ).toBe(`초대장, ${label}`);
    }
  );

  it('사람이 붙인 제목은 제목만 읽는다', () => {
    expect(
      buildInvitationCardAccessibleName({
        title: '민서·지훈 결혼식',
        isGeneric: false,
        isPublished: true,
        createdLabel: '2026년 11월 18일 생성',
      })
    ).toBe('민서·지훈 결혼식');
  });

  it('기본 제목 카드는 시각 메타의 공유 링크 코드를 이름에 담아 구분한다', () => {
    expect(
      buildInvitationCardAccessibleName({
        title: '초대장',
        isGeneric: true,
        isPublished: false,
        createdLabel: '2026년 11월 18일 생성',
        linkCode: 'PkG2',
      })
    ).toBe('초대장, 비공개, 2026년 11월 18일 생성, 공유 링크 코드 PkG2');
  });

  it('사람이 붙인 제목 카드에는 공유 링크 코드를 읽지 않는다', () => {
    expect(
      buildInvitationCardAccessibleName({
        title: '민서·지훈 결혼식',
        isGeneric: false,
        linkCode: 'PkG2',
      })
    ).toBe('민서·지훈 결혼식');
  });

  it('같은 시각에 만든 기본 제목 카드도 순번으로 서로 다른 이름을 갖는다', () => {
    const createdAt = '2026년 11월 18일 오후 9:18 생성';
    const first = buildInvitationCardAccessibleName({
      title: '초대장',
      isGeneric: true,
      isPublished: false,
      createdLabel: createdAt,
      order: { position: 1, total: 2 },
    });
    const second = buildInvitationCardAccessibleName({
      title: '초대장',
      isGeneric: true,
      isPublished: false,
      createdLabel: createdAt,
      order: { position: 2, total: 2 },
    });

    expect(first).toBe(`초대장, 전체 2개 중 1번째, 비공개, ${createdAt}`);
    expect(second).toBe(`초대장, 전체 2개 중 2번째, 비공개, ${createdAt}`);
    expect(first).not.toBe(second);
  });

  it('카드가 하나뿐이면 순번은 읽지 않는다', () => {
    expect(
      buildInvitationCardAccessibleName({
        title: '초대장',
        isGeneric: true,
        isPublished: false,
        order: { position: 1, total: 1 },
      })
    ).toBe('초대장, 비공개');
  });
});
