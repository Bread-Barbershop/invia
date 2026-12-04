import sitemap from '@/app/sitemap';
import {
  CONTENT_UPDATED_AT,
  SHOWCASE_CONTENT_UPDATED_AT,
  SHOWCASE_LAST_MODIFIED,
} from '@/shared/config/seo';
import { SHOWCASE_INDEXABLE_IDS } from '@/shared/data/showcaseIndexable';

describe('sitemap.xml', () => {
  const entries = sitemap();
  const urls = entries.map(entry => entry.url);

  it('공개 페이지 /, /gallery, /faq, /policy를 먼저 담는다', () => {
    expect(urls.slice(0, 4)).toEqual([
      'https://invia.co.kr',
      'https://invia.co.kr/gallery',
      'https://invia.co.kr/faq',
      'https://invia.co.kr/policy',
    ]);
  });

  it('검색에 연 대표 템플릿을 모두 담는다', () => {
    SHOWCASE_INDEXABLE_IDS.forEach(id => {
      expect(urls).toContain(`https://invia.co.kr/showcase/${id}`);
    });
    expect(urls).toHaveLength(4 + SHOWCASE_INDEXABLE_IDS.length);
  });

  it('검색에 열지 않은 템플릿은 넣지 않는다', () => {
    expect(urls).not.toContain('https://invia.co.kr/showcase/showcase-2');
  });

  it('주소가 중복되지 않고 쿼리 주소를 넣지 않는다', () => {
    expect(new Set(urls).size).toBe(urls.length);
    urls.forEach(url => {
      expect(url).not.toContain('?');
    });
  });

  it('/gallery는 홈 다음으로 높은 우선순위와 주간 갱신을 알린다', () => {
    const gallery = entries.find(entry => entry.url.endsWith('/gallery'));
    expect(gallery?.priority).toBe(0.8);
    expect(gallery?.changeFrequency).toBe('weekly');
  });

  it('lastmod는 빌드 시각이 아니라 실제 내용 수정일이다', () => {
    const page = entries.find(entry => entry.url === 'https://invia.co.kr');
    const showcase = entries.find(
      entry => entry.url === 'https://invia.co.kr/showcase/showcase-0'
    );

    expect(new Date(page!.lastModified!).toISOString()).toBe(
      new Date(CONTENT_UPDATED_AT).toISOString()
    );
    expect(new Date(showcase!.lastModified!).toISOString()).toBe(
      new Date(SHOWCASE_CONTENT_UPDATED_AT).toISOString()
    );
  });

  it('나중에 발행한 대표 템플릿은 그 템플릿의 수정일을 lastmod로 쓴다', () => {
    const newer = entries.find(
      entry => entry.url === 'https://invia.co.kr/showcase/showcase-63'
    );

    expect(newer).toBeDefined();
    expect(SHOWCASE_LAST_MODIFIED['showcase-63']).toBe('2026-12-02');
    expect(new Date(newer!.lastModified!).toISOString()).toBe(
      new Date(SHOWCASE_LAST_MODIFIED['showcase-63']).toISOString()
    );
  });

  it('모든 항목이 invia.co.kr 도메인을 쓴다', () => {
    urls.forEach(url => {
      expect(url.startsWith('https://invia.co.kr')).toBe(true);
    });
  });
});
