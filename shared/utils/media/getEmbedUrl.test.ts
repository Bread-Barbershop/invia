import { getEmbedUrl } from './getEmbedUrl';

describe('getEmbedUrl', () => {
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  ])('유튜브 주소를 embed 주소로 바꾼다: %s', url => {
    expect(getEmbedUrl(url)).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0'
    );
  });

  it('자동 재생·음소거 파라미터를 붙이지 않는다', () => {
    const embedUrl = getEmbedUrl('https://youtu.be/dQw4w9WgXcQ') ?? '';

    expect(embedUrl).not.toContain('autoplay');
    expect(embedUrl).not.toContain('mute');
    expect(embedUrl).toContain('playsinline=1');
  });

  it('유튜브가 아닌 주소·빈 값·http 주소는 embed 주소를 만들지 않는다', () => {
    expect(getEmbedUrl(undefined)).toBeNull();
    expect(getEmbedUrl('')).toBeNull();
    expect(getEmbedUrl('https://vimeo.com/123456')).toBeNull();
    expect(getEmbedUrl('http://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(getEmbedUrl('https://www.youtube.com/watch?v=short')).toBeNull();
  });
});
