import { timingSafeEqual } from 'node:crypto';

import { NextResponse } from 'next/server';

import sitemap from '@/app/sitemap';
import {
  normalizeIndexNowUrls,
  submitIndexNow,
} from '@/shared/utils/indexnow';


/**
 * 변경된 페이지를 네이버(IndexNow)에 알리는 관리용 엔드포인트.
 *
 * 배포 직후·수정 직후에 한 번 호출해 색인 갱신을 앞당기는 용도이며, 색인을 보장하지 않는다.
 * 아무나 호출해 검색엔진에 요청을 보내지 않도록 `INDEXNOW_SUBMIT_SECRET`과 비교한다.
 * (환경변수가 없으면 503으로 닫힌 상태를 유지한다.)
 *
 *   curl -X POST https://invia.co.kr/api/indexnow \
 *     -H "Authorization: Bearer $INDEXNOW_SUBMIT_SECRET" \
 *     -H "Content-Type: application/json" \
 *     -d '{"urls":["https://invia.co.kr/gallery"]}'
 *
 * `urls`를 생략하면 사이트맵에 들어 있는 주소 전체를 보낸다.
 */
export const dynamic = 'force-dynamic';

/** 한 번 호출로 보낼 수 있는 URL 수 상한(사이트맵 전체가 22개 수준이라 넉넉하다). */
const MAX_URLS_PER_CALL = 200;

function isAuthorized(request: Request, secret: string) {
  const expected = Buffer.from(`Bearer ${secret}`);
  const provided = Buffer.from(request.headers.get('authorization') ?? '');
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

function readUrls(value: unknown): string[] | null {
  if (value === undefined) return null;
  if (!Array.isArray(value)) return null;
  if (!value.every(item => typeof item === 'string')) return null;
  return value as string[];
}

export async function POST(request: Request) {
  const secret = process.env.INDEXNOW_SUBMIT_SECRET;
  if (!secret) {
    return NextResponse.json(
      {
        ok: false,
        error: 'indexnow_not_configured',
        message: 'INDEXNOW_SUBMIT_SECRET 환경변수가 없어 제출을 열지 않았습니다.',
      },
      { status: 503 }
    );
  }

  if (!isAuthorized(request, secret)) {
    return NextResponse.json(
      { ok: false, error: 'unauthorized' },
      { status: 401 }
    );
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'invalid_json' },
      { status: 400 }
    );
  }

  const requested = readUrls((body as { urls?: unknown } | null)?.urls);
  if (requested === null && (body as { urls?: unknown } | null)?.urls !== undefined) {
    return NextResponse.json(
      { ok: false, error: 'invalid_urls', message: 'urls는 문자열 배열이어야 합니다.' },
      { status: 400 }
    );
  }

  const candidates =
    requested ?? sitemap().map(entry => entry.url);
  const urls = normalizeIndexNowUrls(candidates).slice(0, MAX_URLS_PER_CALL);

  if (urls.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        error: 'no_valid_urls',
        message: 'invia.co.kr의 https 주소만 제출할 수 있습니다.',
      },
      { status: 400 }
    );
  }

  const results = await submitIndexNow(urls);

  return NextResponse.json({
    ok: results.some(result => result.ok),
    submitted: urls.length,
    urls,
    results,
  });
}
