import { NextResponse } from 'next/server';

// 카카오톡 공유 '위치보기' 버튼이 감싸는 카카오맵 링크만 리다이렉트한다.
const ALLOWED_REDIRECT_HOSTS = ['map.kakao.com'];
const MAX_REDIRECT_URL_LENGTH = 2048;

function safeRedirectUrl(input: string | null): string | null {
  if (!input || input.length > MAX_REDIRECT_URL_LENGTH) return null;
  try {
    const url = new URL(input);
    if (
      url.protocol !== 'https:' ||
      !ALLOWED_REDIRECT_HOSTS.includes(url.hostname.toLowerCase()) ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get('url');

  if (!rawUrl) {
    return new NextResponse('Missing URL', { status: 400 });
  }

  const targetUrl = safeRedirectUrl(rawUrl);
  if (!targetUrl) {
    return new NextResponse('Invalid URL', { status: 400 });
  }

  return NextResponse.redirect(targetUrl);
}
