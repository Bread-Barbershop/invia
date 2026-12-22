'use client';

import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import type { EditorDraftKey } from '@/features/editor/draft/editorDraft';
import MobileEditorTools from '@/widgets/editor/mobile/MobileEditorTools';

import InvitationSettingsButton from '../preview/components/AdditionalFeaturesButton';
import AddPageButton from '../preview/components/AddPageButton';
import InvitationAudiencesButton from '../preview/components/InvitationAudiencesButton';
import InvitationPreviewButton from '../preview/components/InvitationPreviewButton';
import OrderPanel from '../preview/components/OrderPanel';
import { ShareUrlButton } from '../preview/components/ShareUrlButton';
import UploadButton from '../preview/components/UploadButton';
import { useInvitationUpload } from '../preview/hooks/useInvitationUpload';

import type { RefObject } from 'react';

function MenuPanel({
  audienceName,
  draftKey,
  toolbarRef,
}: {
  audienceName?: string;
  draftKey?: EditorDraftKey;
  toolbarRef: RefObject<HTMLDivElement | null>;
}) {
  const upload = useInvitationUpload(audienceName, draftKey);
  const compact = useCompactEditor();

  if (compact) {
    return (
      <MobileEditorTools
        controls={compact}
        toolbarRef={toolbarRef}
        upload={upload}
        audienceName={audienceName}
      />
    );
  }

  return (
    <div ref={toolbarRef} className="w-28 flex flex-col gap-4">
      <EditorErrorBoundary
        label="순서 패널"
        title="순서 패널을 불러오지 못했어요."
        compact
        className="w-full"
      >
        <OrderPanel />
      </EditorErrorBoundary>
      <EditorErrorBoundary
        label="페이지 추가"
        title="페이지 추가를 불러오지 못했어요."
        compact
        className="w-full"
      >
        <AddPageButton />
      </EditorErrorBoundary>
      <EditorErrorBoundary
        label="공유 정보"
        title="공유 정보를 불러오지 못했어요."
        compact
        className="w-full"
      >
        <ShareUrlButton />
      </EditorErrorBoundary>
      <EditorErrorBoundary
        label="초대장 설정"
        title="초대장 설정을 불러오지 못했어요."
        compact
        className="w-full"
      >
        <InvitationSettingsButton />
      </EditorErrorBoundary>
      <EditorErrorBoundary
        label="하객별 구분"
        title="하객별 구분을 불러오지 못했어요."
        compact
        className="w-full"
      >
        <InvitationAudiencesButton
          upload={upload}
          audienceName={audienceName}
        />
      </EditorErrorBoundary>
      <EditorErrorBoundary
        label="미리보기"
        title="미리보기를 불러오지 못했어요."
        compact
        className="w-full"
      >
        <InvitationPreviewButton />
      </EditorErrorBoundary>
      {/* 저장 버튼은 다른 메뉴 청크와 별도 경계로 감싸 실패해도 저장 경로를 지킨다. */}
      <EditorErrorBoundary
        label="저장 버튼"
        title="저장 버튼을 불러오지 못했어요."
        compact
        className="w-full"
      >
        <UploadButton upload={upload} />
      </EditorErrorBoundary>
    </div>
  );
}

export default MenuPanel;
