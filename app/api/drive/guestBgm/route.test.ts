/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';

import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';

import { GET } from './route';

const libraryUrl = new URL(BGM_LIST[0].src, 'https://invia.co.kr');

afterEach(() => {
  jest.restoreAllMocks();
});

describe('배경음악 전송', () => {
  it('내장곡의 요청 구간만 Drive 원본에서 가져오고 공개 캐시를 허용한다', async () => {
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
      new NextRequest(libraryUrl, { headers: { range } })
    );

    const fileId = libraryUrl.searchParams.get('fileId');
    expect(fetchAudio).toHaveBeenCalledWith(
      `https://drive.usercontent.google.com/download?id=${fileId}&export=download`,
      expect.objectContaining({ headers: expect.any(Headers) })
    );
    const headers = new Headers(fetchAudio.mock.calls[0][1]?.headers);
    expect(headers.get('range')).toBe(range);
    expect(response.status).toBe(206);
    expect(response.headers.get('content-type')).toBe('audio/mpeg');
    expect(response.headers.get('accept-ranges')).toBe('bytes');
    expect(response.headers.get('content-range')).toBe('bytes 64000-64002/70000');
    expect(response.headers.get('cache-control')).toContain('public');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
  });

  it('개인 음원에는 기존 다운로드 경로와 비공개 캐시를 유지한다', async () => {
    const fetchAudio = jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response('mp3', { headers: { 'Content-Type': 'audio/mpeg' } })
    );
    const response = await GET(
      new NextRequest('https://invia.co.kr/api/drive/guestBgm?fileId=user-song')
    );

    expect(fetchAudio).toHaveBeenCalledWith(
      'https://drive.google.com/uc?export=download&id=user-song',
      expect.anything()
    );
    expect(response.headers.get('cache-control')).toContain('private');
  });

  it('Drive 안내 페이지를 음원으로 전송하거나 캐시하지 않는다', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response('unavailable', { headers: { 'Content-Type': 'text/html' } })
    );

    const response = await GET(new NextRequest(libraryUrl));

    expect(response.status).toBe(502);
    expect(response.headers.get('cache-control')).toBeNull();
  });
});
