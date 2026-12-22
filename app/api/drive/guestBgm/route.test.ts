/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';

import { GET } from './route';

const userUrl = 'https://invia.co.kr/api/drive/guestBgm?fileId=user-song';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('배경음악 전송', () => {
  it('개인 음원에서 요청한 구간만 가져오고 비공개 캐시를 유지한다', async () => {
    const range = 'bytes=64000-64002';
    const bytes = new Uint8Array([11, 22, 33]);
    const fetchAudio = jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(bytes, {
        status: 206,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': '3',
          'Accept-Ranges': 'bytes',
          'Content-Range': 'bytes 64000-64002/70000',
        },
      })
    );

    const response = await GET(
      new NextRequest(userUrl, { headers: { range } })
    );

    expect(fetchAudio).toHaveBeenCalledWith(
      'https://drive.google.com/uc?export=download&id=user-song',
      expect.objectContaining({ headers: expect.any(Headers) })
    );
    const headers = new Headers(fetchAudio.mock.calls[0][1]?.headers);
    expect(headers.get('range')).toBe(range);
    expect(response.status).toBe(206);
    expect(response.headers.get('content-type')).toBe('audio/mpeg');
    expect(response.headers.get('accept-ranges')).toBe('bytes');
    expect(response.headers.get('content-range')).toBe(
      'bytes 64000-64002/70000'
    );
    expect(response.headers.get('cache-control')).toContain('private');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  it('Drive 안내 페이지를 음원으로 전송하거나 캐시하지 않는다', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(
        new Response('unavailable', {
          headers: { 'Content-Type': 'text/html' },
        })
      );

    const response = await GET(new NextRequest(userUrl));

    expect(response.status).toBe(502);
    expect(response.headers.get('cache-control')).toBeNull();
  });
});
