'use client';
import { useShallow } from 'zustand/shallow';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { BlockEditorAppearanceContext } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import {
  blockEditComponents,
  BlockEditLoading,
} from '@/shared/data/registry/editComponents';
import { supportsSectionStyle } from '@/shared/data/sectionStyles';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { SectionStyleControls } from './SectionStyleControls';

const MainPoster = createEditorDynamic(
  () =>
    import('@/widgets/mainPoster/components/MainPoster').then(
      module => module.MainPoster
    ),
  {
    label: '표지 편집 도구',
    loading: <BlockEditLoading />,
  }
);

const ShareUrl = createEditorDynamic(
  () =>
    import('@/components/organisms/share-url/ShareUrl').then(
      module => module.default
    ),
  {
    label: '공유 썸네일 편집 도구',
    loading: <BlockEditLoading />,
  }
);

function Edit() {
  const { block, selectedId, isEmpty } = useEditorStore(
    useShallow(state => ({
      block: state.block.find(b => b.id === state.selectedId),
      selectedId: state.selectedId,
      isEmpty: !state.block.some(item => isBlockEnabled(item.component)),
    }))
  );
  if (selectedId === 'mainPoster')
    return (
      <EditorErrorBoundary
        label="표지 편집 도구"
        title="표지 편집 도구를 불러오지 못했어요."
        resetKey={selectedId}
        className="w-full"
      >
        <MainPoster />
      </EditorErrorBoundary>
    );
  if (selectedId === 'shareUrl')
    return (
      <EditorErrorBoundary
        label="공유 썸네일 편집 도구"
        title="공유 썸네일 편집 도구를 불러오지 못했어요."
        resetKey={selectedId}
        className="w-full"
      >
        <ShareUrl />
      </EditorErrorBoundary>
    );

  const isLegacyMusicSelected = block?.component === 'bgm';
  if (!block || !selectedId || isLegacyMusicSelected)
    return (
      <div className="h-203 flex-center font-semibold text-sm">
        {isEmpty && (!selectedId || isLegacyMusicSelected)
          ? '가운데에서 포스터를 선택해 주세요'
          : '페이지를 추가해주세요'}
      </div>
    );

  if (!isBlockEnabled(block.component)) {
    return (
      <div className="h-203 flex-center px-6 text-center text-sm text-text-secondary">
        방명록은 현재 사용할 수 없습니다. 다른 페이지를 선택해 주세요.
      </div>
    );
  }

  const EditInfo = blockEditComponents[block.component];
  return (
    <BlockEditorAppearanceContext.Provider
      value={
        supportsSectionStyle(block.component) ? (
          <SectionStyleControls block={block} />
        ) : null
      }
    >
      <EditorErrorBoundary
        label="블록 편집 도구"
        title="편집 도구를 불러오지 못했어요."
        resetKey={selectedId}
        className="w-full"
      >
        <EditInfo key={selectedId} blockInfo={block} id={selectedId} />
      </EditorErrorBoundary>
    </BlockEditorAppearanceContext.Provider>
  );
}
export default Edit;
