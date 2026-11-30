import {
  buildInvitationCardAccessibleName,
  getInvitationCardTitleParts,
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
  ])('%s 는 사람이 붙인 제목으로 본다', title => {
    expect(isGenericInvitationTitle(title)).toBe(false);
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
});
