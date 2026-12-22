'use client';

import { type ComponentProps, useEffect, useRef, useState } from 'react';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import type { AudienceGroup } from '@/features/invitation/audiences/model';

const InvitationAudiencesDialog = createEditorDynamic(
  () => import('./InvitationAudiencesDialog'),
  {
    label: '하객별 구분',
    title: '하객별 구분을 불러오지 못했어요.',
    presentation: 'modal',
    className: 'w-[335px] max-w-[calc(100vw-32px)]',
    loading: null,
  }
);

function openAudienceEditor(group: AudienceGroup) {
  const params = new URLSearchParams({ uuid: group.invitationUuid });
  // 새 편집기 세션에서 Zustand와 Fabric을 대상 초대장의 데이터로 초기화한다.
  window.location.assign(
    `/editor/${encodeURIComponent(group.folderId)}?${params}`
  );
}

export default function InvitationAudiencesButton({
  upload,
  audienceName,
}: {
  upload: ComponentProps<typeof InvitationAudiencesDialog>['upload'];
  audienceName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  return (
    <div className="grid gap-1.5">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        disabled={upload.isLoading || upload.isCleaningUp}
        onClick={() => setIsOpen(true)}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-white text-sm font-semibold shadow-edit transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        하객별 구분
      </button>
      <EditorHelpCallout calloutId="audiences-button" targetRef={triggerRef} />
      {audienceName && (
        <p
          title={`${audienceName} 편집 중`}
          className="truncate rounded-md bg-bg-sub px-2 py-1 text-center text-xs font-semibold text-blue-700"
        >
          {audienceName} 편집 중
        </p>
      )}
      {isOpen && (
        <InvitationAudiencesDialog
          upload={upload}
          onClose={() => setIsOpen(false)}
          onOpenEditor={openAudienceEditor}
          onErrorDismiss={() => setIsOpen(false)}
          errorDismissLabel="닫기"
        />
      )}
    </div>
  );
}
