import { NextResponse } from 'next/server';

import {
  getShowcasePosterCacheControl,
  renderShowcasePoster,
} from './renderShowcasePoster';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const now = new Date();

  try {
    const rendered = await renderShowcasePoster(id, now);
    if (!rendered) return new NextResponse(null, { status: 404 });

    return new NextResponse(new Uint8Array(rendered.image), {
      headers: {
        'Content-Type': 'image/webp',
        'Content-Length': String(rendered.image.length),
        'Cache-Control': getShowcasePosterCacheControl(now, rendered.degraded),
      },
    });
  } catch (error) {
    console.error(`showcase poster failed: ${id}`, error);
    return new NextResponse(null, {
      status: 503,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}
