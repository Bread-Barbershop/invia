import {
  galleryNoSearchResultMessage,
  galleryResultCountLabel,
  galleryResultScope,
} from './galleryResultLabel';

describe('galleryResultLabel (갤러리 결과 안내 문구)', () => {
  it('분류·큰 글씨 필터가 꺼져 있으면 범위를 말하지 않는다', () => {
    expect(galleryResultScope({ category: 'all', largePrintOnly: false })).toBe(
      ''
    );
    expect(
      galleryResultCountLabel(
        { category: 'all', query: '', largePrintOnly: false },
        66
      )
    ).toBe('총 66개 템플릿');
  });

  it('분류만 켜져 있으면 분류 이름을 함께 보여 준다', () => {
    expect(galleryResultScope({ category: 'birthday', largePrintOnly: false })).toBe(
      '생일 분류'
    );
    expect(
      galleryResultCountLabel(
        { category: 'birthday', query: '', largePrintOnly: false },
        13
      )
    ).toBe('생일 분류 템플릿 13개');
  });

  it('큰 글씨 필터만 켜져 있으면 큰 글씨 템플릿이라고 알려 준다', () => {
    expect(galleryResultScope({ category: 'all', largePrintOnly: true })).toBe(
      '큰 글씨'
    );
    expect(
      galleryResultCountLabel(
        { category: 'all', query: '', largePrintOnly: true },
        3
      )
    ).toBe('큰 글씨 템플릿 3개');
  });

  it('분류와 큰 글씨 필터를 함께 쓰면 두 범위를 모두 알려 준다', () => {
    expect(
      galleryResultScope({ category: 'birthday', largePrintOnly: true })
    ).toBe('생일 분류 큰 글씨');
    expect(
      galleryResultCountLabel(
        { category: 'birthday', query: '', largePrintOnly: true },
        0
      )
    ).toBe('생일 분류 큰 글씨 템플릿 0개');
  });

  it('검색어가 있으면 분류를 좁혀 놓았을 때 그 범위 안에서 찾았다고 알려 준다', () => {
    expect(
      galleryResultCountLabel(
        { category: 'birthday', query: '빈티지', largePrintOnly: false },
        3
      )
    ).toBe('생일 분류에서 ‘빈티지’ 검색 결과 3개 템플릿');
    expect(
      galleryResultCountLabel(
        { category: 'all', query: '빈티지', largePrintOnly: false },
        17
      )
    ).toBe('‘빈티지’ 검색 결과 17개 템플릿');
    expect(
      galleryResultCountLabel(
        { category: 'birthday', query: '빈티지', largePrintOnly: true },
        0
      )
    ).toBe('생일 분류 큰 글씨에서 ‘빈티지’ 검색 결과 0개 템플릿');
  });

  it('모르는 분류 값은 범위로 말하지 않는다', () => {
    expect(galleryResultScope({ category: 'unknown', largePrintOnly: false })).toBe(
      ''
    );
    expect(
      galleryResultCountLabel(
        { category: 'unknown', query: '', largePrintOnly: false },
        66
      )
    ).toBe('총 66개 템플릿');
  });

  it('검색 결과가 없을 때는 어느 범위에서 찾았는지 먼저 말한다', () => {
    expect(
      galleryNoSearchResultMessage({
        category: 'all',
        query: '없는단어',
        largePrintOnly: false,
      })
    ).toBe('‘없는단어’와 맞는 템플릿이 없어요.');

    expect(
      galleryNoSearchResultMessage({
        category: 'birthday',
        query: '없는단어집',
        largePrintOnly: false,
      })
    ).toBe('생일 분류에는 ‘없는단어집’과 맞는 템플릿이 없어요.');

    expect(
      galleryNoSearchResultMessage({
        category: 'birthday',
        query: '빈티지',
        largePrintOnly: true,
      })
    ).toBe('생일 분류 큰 글씨에는 ‘빈티지’와 맞는 템플릿이 없어요.');
  });
});
