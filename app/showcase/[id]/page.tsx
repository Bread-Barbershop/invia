import { notFound } from 'next/navigation';

import { getShowcaseInvitation } from '@/shared/data/showcaseInvitations';

import { buildShowcaseDocumentProps } from './buildShowcaseDocumentProps';
import ShowcaseDocument from './ShowcaseDocument';
import { buildShowcaseMetadata } from './showcaseMetadata';

import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return buildShowcaseMetadata(id);
}

export const dynamic = 'force-dynamic';

export default async function ShowcasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const source = getShowcaseInvitation(id);
  if (!source) notFound();

  return (
    <main
      data-invitation-document
      style={{ backgroundColor: source.palette[0] }}
      className="min-h-dvh"
    >
      <div className="mx-auto w-full max-w-[430px]">
        <ShowcaseDocument {...buildShowcaseDocumentProps(source)} />
      </div>
    </main>
  );
}
