import { NextResponse } from 'next/server';
import sharp from 'sharp';

import { DEFAULT_OG_IMAGE_PATH } from '@/shared/config/seo';
import { getShowcaseInvitation } from '@/shared/data/showcaseInvitations';
import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';

import {
  getShowcasePosterCacheControl,
  renderShowcasePoster,
} from '../poster/renderShowcasePoster';
import { SHOWCASE_OG_IMAGE_SIZE } from '../showcaseMetadata';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Keep the entire 750×1624 poster visible in the 1200×630 sharing card. */
const COVER_HEIGHT_RATIO = 0.9;

/**
 * `/showcase/[id]` sharing card (1200×630 JPEG).
 *
 * The poster is rendered from the same scheduled Fabric JSON as the gallery
 * preview. This avoids fetching the application's own poster endpoint.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const design = getShowcaseInvitation(id);
  const template = getShowcaseOriginalTemplate(id);
  if (!design || !template) return new NextResponse(null, { status: 404 });

  const now = new Date();
  try {
    const rendered = await renderShowcasePoster(id, now);
    if (!rendered) return new NextResponse(null, { status: 404 });

    const { width, height } = SHOWCASE_OG_IMAGE_SIZE;
    const poster = Buffer.from(rendered.image);
    const [backdrop, foreground] = await Promise.all([
      sharp(poster)
        .resize(width, height, { fit: 'cover', position: 'attention' })
        .blur(28)
        .modulate({ brightness: 0.92 })
        .toBuffer(),
      sharp(poster)
        .resize({ height: Math.round(height * COVER_HEIGHT_RATIO), fit: 'inside' })
        .toBuffer(),
    ]);
    const image = await sharp(backdrop)
      .composite([{ input: foreground, gravity: 'center' }])
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    return new NextResponse(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(image.length),
        'Cache-Control': getShowcasePosterCacheControl(now, rendered.degraded),
      },
    });
  } catch (error) {
    console.error(`showcase cover failed: ${design.id}`, error);
    // The service default remains usable when poster generation is unavailable.
    return NextResponse.redirect(new URL(DEFAULT_OG_IMAGE_PATH, request.url), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}
