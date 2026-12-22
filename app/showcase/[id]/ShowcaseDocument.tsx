'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import GuestBgm from '@/app/guest/[id]/components/GuestBgm';
import GuestRenderer from '@/app/guest/[id]/components/GuestRenderer';
import { GuestSurfaceProvider } from '@/components/organisms/wrapper/GuestSurfaceContext';
import {
  ReadingModeToggle,
  ReadingModeToolbar,
} from '@/features/invitation/reading/InvitationReadingMode';
import { useReadingMode } from '@/features/invitation/reading/useReadingMode';
import { SHOWCASE_ACTION_CLASS_NAME } from '@/features/showcase/components/showcaseActionStyles';
import { useShowcaseAmbientOverride } from '@/features/showcase/components/showcaseAmbientPreview';
import type { buildShowcaseInvitation } from '@/shared/data/buildShowcaseInvitation';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { buildShowcaseBgmData } from '@/shared/data/showcaseBgm';
import type { ShowcaseInvitation } from '@/shared/data/showcaseInvitations';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import { useEmbeddedShowcasePreview } from './isEmbeddedShowcasePreview';
import styles from './ShowcaseDocument.module.css';

import type { CSSProperties } from 'react';

type Props = ReturnType<typeof buildShowcaseInvitation> & {
  design: ShowcaseInvitation;
};

export default function ShowcaseDocument({ design, blocks, bulkData }: Props) {
  const { largeText, toggleReadingMode, bodyRef } = useReadingMode(
    true,
    `showcase:${design.id}`
  );
  const template = INVITATION_TEMPLATES.find(item => item.id === design.id)!;
  // 갤러리·홈 미리보기 모달(iframe)에는 바깥에 이미 제작 링크가 있으므로
  // 안쪽 초대장에는 제작 CTA를 두지 않는다.
  const embedded = useEmbeddedShowcasePreview();
  const ambientOverride = useShowcaseAmbientOverride(embedded);
  const previewBulkData = ambientOverride
    ? {
        ...bulkData,
        invitationEffects: {
          ...bulkData.invitationEffects,
          ambientEffect: ambientOverride,
          ambientScope: 'screen' as const,
        },
      }
    : bulkData;
  const dockStyle = {
    '--showcase-dock-background': design.palette[0],
    '--showcase-dock-ink': design.palette[2],
  } as CSSProperties;
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.querySelector('dialog[open]')) return;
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
      className={
        embedded ? styles.preview : `${styles.preview} ${styles.standalone}`
      }
      style={{ backgroundColor: template.colors.background }}
    >
      <div className={styles.controls} style={{ color: template.colors.text }}>
        <GuestBgm
          key={design.id}
          mode="showcase"
          bgm={buildShowcaseBgmData(design.id)}
        />
        <ReadingModeToolbar>
          <ReadingModeToggle large={largeText} onToggle={toggleReadingMode} />
        </ReadingModeToolbar>
      </div>
      <header className={styles.poster} data-opening-poster>
        <h1 className="sr-only">{design.name}</h1>
        <InvitationTemplatePoster template={template} />
      </header>
      <GuestSurfaceProvider>
        <GuestRenderer
          blocks={blocks}
          bulkData={previewBulkData}
          readingBodyRef={bodyRef}
          largeText={largeText}
          isGuestPage
        />
      </GuestSurfaceProvider>
      <footer className="flex flex-col items-center gap-4 px-6 pt-2 pb-12 text-center">
        <p
          className="text-[10px] opacity-50"
          style={{ color: design.palette[2] }}
        >
          디자인 예시 · 이름, 일정, 장소는 자유롭게 바꿀 수 있어요.
        </p>
        {!embedded && (
          <nav
            aria-label="쇼케이스 링크"
            className="flex items-center gap-4 text-[12px]"
            style={{ color: design.palette[2] }}
          >
            <Link href="/" className="underline-offset-2 hover:underline">
              홈
            </Link>
            <Link
              href="/gallery"
              className="underline-offset-2 hover:underline"
            >
              갤러리
            </Link>
          </nav>
        )}
      </footer>
      {!embedded && (
        <div
          aria-label="템플릿 제작"
          className={styles.actionDock}
          data-showcase-action-dock=""
          role="region"
          style={dockStyle}
        >
          <Link
            href={`/editor?template=${encodeURIComponent(design.id)}`}
            className={SHOWCASE_ACTION_CLASS_NAME}
          >
            이거 쓸래요
          </Link>
        </div>
      )}
    </article>
  );
}
