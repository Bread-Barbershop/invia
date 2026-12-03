'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

import GuestRenderer from '@/app/guest/[id]/components/GuestRenderer';
import { GuestSurfaceProvider } from '@/components/organisms/wrapper/GuestSurfaceContext';
import type { buildShowcaseInvitation } from '@/shared/data/buildShowcaseInvitation';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import type { ShowcaseInvitation } from '@/shared/data/showcaseInvitations';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import { useEmbeddedShowcasePreview } from './isEmbeddedShowcasePreview';
import styles from './ShowcaseDocument.module.css';

type Props = ReturnType<typeof buildShowcaseInvitation> & {
  design: ShowcaseInvitation;
};

export default function ShowcaseDocument({ design, blocks, bulkData }: Props) {
  const template = INVITATION_TEMPLATES.find(item => item.id === design.id)!;
  // 갤러리·홈 미리보기 모달(iframe)에는 바깥에 이미 제작 링크가 있으므로
  // 안쪽 초대장에는 제작 CTA를 두지 않는다.
  const embedded = useEmbeddedShowcasePreview();
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        event.preventDefault();
        return;
      }
      if (window.parent !== window) {
        event.preventDefault();
        window.parent.postMessage(
          { type: 'invia:close-showcase' },
          window.location.origin
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <article
      aria-label={`${design.name} 초대장`}
      style={{ backgroundColor: template.colors.background }}
    >
      <header className={styles.poster}>
        <h1 className="sr-only">{design.name}</h1>
        <InvitationTemplatePoster template={template} />
      </header>
      <GuestSurfaceProvider>
        <GuestRenderer blocks={blocks} bulkData={bulkData} isGuestPage />
      </GuestSurfaceProvider>
      <footer className="flex flex-col items-center gap-4 px-6 pt-2 pb-12 text-center">
        {!embedded && (
          <Link
            href={`/editor?template=${encodeURIComponent(design.id)}`}
            className="inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-semibold tracking-[-0.01em] shadow-[0_12px_30px_-22px_rgba(0,0,0,0.65)] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:hover:-translate-y-0.5"
            style={{
              backgroundColor: design.palette[2],
              color: design.palette[0],
            }}
          >
            이 템플릿으로 만들기
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
        <p
          className="text-[10px] opacity-50"
          style={{ color: design.palette[2] }}
        >
          디자인 예시 · 이름, 일정, 장소는 자유롭게 바꿀 수 있어요.
        </p>
      </footer>
    </article>
  );
}
