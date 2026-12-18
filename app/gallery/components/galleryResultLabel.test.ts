import {
  galleryNoSearchResultMessage,
  galleryResultCountLabel,
  galleryResultScope,
} from './galleryResultLabel';

describe('갤러리 결과 안내 문구', () => {
  it('전체 분류에서는 범위 없이 전체 템플릿 수를 보여 준다', () => {
    expect(galleryResultScope({ category: 'all' })).toBe('');
    expect(galleryResultCountLabel({ category: 'all', query: '' }, 66)).toBe(
      '총 66개 템플릿'
    );
  });

  it('분류가 선택되면 분류 이름을 결과 수에 함께 보여 준다', () => {
    expect(galleryResultScope({ category: 'birthday' })).toBe('생일 분류');
    expect(
      galleryResultCountLabel({ category: 'birthday', query: '' }, 13)
    ).toBe('생일 분류 템플릿 13개');
  });

  it('검색 결과 수에 선택한 분류와 검색어를 함께 표시한다', () => {
    expect(
      galleryResultCountLabel(
        { category: 'birthday', query: '빈티지' },
        3
      )
    ).toBe('생일 분류에서 ‘빈티지’ 검색 결과 3개 템플릿');
    expect(
      galleryResultCountLabel({ category: 'all', query: '빈티지' }, 17)
    ).toBe('‘빈티지’ 검색 결과 17개 템플릿');
  });

  it('모르는 분류 값은 결과 범위로 표시하지 않는다', () => {
    ['unknown', 'constructor', '__proto__'].forEach(category => {
      expect(galleryResultScope({ category })).toBe('');
      expect(galleryResultCountLabel({ category, query: '' }, 0)).toBe(
        '총 0개 템플릿'
      );
    });
  });

  it('검색 결과가 없으면 전체 또는 선택 분류 범위를 먼저 알려 준다', () => {
    expect(
      galleryNoSearchResultMessage({ category: 'all', query: '없는단어' })
    ).toBe('‘없는단어’와 맞는 템플릿이 없어요.');
    expect(
      galleryNoSearchResultMessage({ category: 'birthday', query: '없는단어집' })
    ).toBe('생일 분류에는 ‘없는단어집’과 맞는 템플릿이 없어요.');
  });
});
