/** @jest-environment node */
import { createHash } from 'node:crypto';

import { GlobalFonts } from '@napi-rs/canvas';

import { getShowcaseFontAssetUrl } from '@/shared/data/showcaseFontAssets';

import { registerPosterFonts } from './registerPosterFonts';

jest.mock('@napi-rs/canvas', () => ({
  GlobalFonts: { register: jest.fn(() => ({})) },
}));
jest.mock('@/shared/data/showcaseFontAssets', () => ({
  getShowcaseFontAssetUrl: jest.fn(),
}));

const data = 'test font';
const key = createHash('sha256').update(data).digest('hex').slice(0, 24);
const url = `https://cdn.invia.co.kr/fonts/${key}.woff2`;
const font = (body = data, type = 'font/woff2') =>
  new Response(body, { headers: { 'content-type': type } });

describe('표지 서버의 CDN 글꼴 등록', () => {
  beforeEach(() => {
    jest.mocked(getShowcaseFontAssetUrl).mockReturnValue(url);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('동시 렌더링과 다음 요청이 같은 글꼴 등록을 공유한다', async () => {
    const request = jest.spyOn(global, 'fetch').mockResolvedValue(font());
    const families = new Set(['공유']);
    expect(
      await Promise.all([
        registerPosterFonts(families),
        registerPosterFonts(families),
      ])
    ).toEqual([false, false]);
    expect(await registerPosterFonts(families)).toBe(false);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(
      url,
      expect.objectContaining({ redirect: 'error' })
    );
    expect(GlobalFonts.register).toHaveBeenCalledTimes(1);
    expect(GlobalFonts.register).toHaveBeenCalledWith(
      Buffer.from(data),
      '공유'
    );
  });

  it('CDN 오류가 캐시에 고정되지 않고 다음 렌더링에서 복구된다', async () => {
    const request = jest
      .spyOn(global, 'fetch')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(font());
    const families = new Set(['재시도']);
    expect(await registerPosterFonts(families)).toBe(true);
    expect(await registerPosterFonts(families)).toBe(false);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['원본 해시 불일치', () => font('damaged')],
    ['HTML 오류 페이지', () => font(data, 'text/html')],
    ['요청 실패', () => new Response(null, { status: 503 })],
    [
      '허용 크기 초과',
      () =>
        new Response(data, {
          headers: {
            'content-type': 'font/woff2',
            'content-length': '20000000',
          },
        }),
    ],
  ])('%s 응답을 등록하지 않는다', async (name, response) => {
    jest.spyOn(global, 'fetch').mockResolvedValue(response());
    expect(await registerPosterFonts(new Set([name]))).toBe(true);
    expect(GlobalFonts.register).not.toHaveBeenCalled();
  });

  it('지정된 CDN 이외의 주소로는 요청을 보내지 않는다', async () => {
    jest
      .mocked(getShowcaseFontAssetUrl)
      .mockReturnValue('https://example.org/fonts/' + key + '.woff2');
    const request = jest.spyOn(global, 'fetch');
    expect(await registerPosterFonts(new Set(['외부']))).toBe(true);
    expect(request).not.toHaveBeenCalled();
  });
});
