'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import GuestInvitationView from '@/app/guest/[id]/components/GuestInvitationView';
import {
  parsePreviewSnapshot,
  PREVIEW_HANDSHAKE,
  PREVIEW_MESSAGE,
  type PreviewSnapshot,
} from '@/features/invitation/preview/previewSnapshot';
import { applyInvitationPrivacy } from '@/features/invitation/privacy/applyInvitationPrivacy';

export default function DraftInvitationDocument() {
  const [snapshot, setSnapshot] = useState<PreviewSnapshot | null>(null);
  // 부모가 ready를 놓쳤을 때를 대비해 snapshot을 받을 때까지 ready를 다시 보낸다.
  const hasSnapshotRef = useRef(false);
  // 같은 snapshot을 여러 번 받아 다시 그리지 않도록 부모가 붙인 순번을 기억한다.
  const lastSeqRef = useRef(Number.NEGATIVE_INFINITY);

  useEffect(() => {
    if (window.parent === window) return;

    const announceReady = () => {
      if (hasSnapshotRef.current) return;
      window.parent.postMessage(
        { type: PREVIEW_MESSAGE.ready },
        window.location.origin
      );
    };
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        event.data?.type !== PREVIEW_MESSAGE.snapshot
      )
        return;
      const seq = typeof event.data.seq === 'number' ? event.data.seq : null;
      if (seq !== null && seq <= lastSeqRef.current) return;
      const next = parsePreviewSnapshot(event.data.snapshot);
      // 쓸 수 없는 snapshot이면 계속 ready를 다시 보내 부모가 다시 보내게 한다.
      if (!next) return;
      if (seq !== null) lastSeqRef.current = seq;
      hasSnapshotRef.current = true;
      setSnapshot({ ...next, payload: applyInvitationPrivacy(next.payload) });
    };
    const keyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      window.parent.postMessage(
        { type: PREVIEW_MESSAGE.close },
        window.location.origin
      );
    };
    // 뒤로 가기로 되살아난 문서(bfcache)는 리스너가 이미 등록돼 있어
    // 다시 열린 부모에게 ready를 한 번 더 알려야 한다.
    const onPageShow = () => {
      hasSnapshotRef.current = false;
      announceReady();
    };

    window.addEventListener('message', receive);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('pageshow', onPageShow);
    announceReady();

    const startedAt = Date.now();
    const retry = window.setInterval(() => {
      if (
        hasSnapshotRef.current ||
        Date.now() - startedAt > PREVIEW_HANDSHAKE.readyRetryLimitMs
      ) {
        window.clearInterval(retry);
        return;
      }
      announceReady();
    }, PREVIEW_HANDSHAKE.readyRetryMs);

    return () => {
      window.clearInterval(retry);
      window.removeEventListener('message', receive);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  useEffect(() => {
    if (snapshot)
      window.parent.postMessage(
        { type: PREVIEW_MESSAGE.rendered },
        window.location.origin
      );
  }, [snapshot]);

  return (
    <div data-clarity-mask="true" data-invitation-document>
      {snapshot ? (
        <GuestInvitationView
          payload={snapshot.payload}
          mode="dashboard-preview"
          previewFolderId={snapshot.previewFolderId}
          localAudioSrc={snapshot.localAudioSrc}
          openingDesign={snapshot.openingDesign}
          readingDesign={snapshot.readingDesign}
          fitPosterToViewport
        />
      ) : (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[#F5F4F0] px-6 text-center text-sm text-text-secondary">
          <p className="break-keep">편집 화면에서 미리보기를 열어주세요.</p>
          <Link
            href="/editor"
            target="_top"
            className="underline underline-offset-4"
          >
            편집 화면으로 이동
          </Link>
        </main>
      )}
    </div>
  );
}
