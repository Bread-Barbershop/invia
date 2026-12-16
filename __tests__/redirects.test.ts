import nextConfig from '@/next.config';

describe('영구 URL 리디렉션', () => {
  it('/wedding을 웨딩 갤러리 분류로 영구 이동한다', async () => {
    const redirects = await nextConfig.redirects?.();

    expect(redirects).toContainEqual({
      source: '/wedding',
      destination: '/gallery?category=wedding',
      permanent: true,
    });
  });
});
