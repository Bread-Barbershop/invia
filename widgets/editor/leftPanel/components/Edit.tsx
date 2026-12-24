'use client';
import { useShallow } from 'zustand/shallow';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { BlockEditorAppearanceContext } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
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
  const compact = useCompactEditor();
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
          ? '가운데에서 표지를 선택해 주세요'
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
          compact ? (
            <details className="w-full group rounded-xl bg-neutral-50 px-2 mb-1">
              <summary className="flex h-10 cursor-pointer list-none items-center justify-between px-1 text-[13px] font-semibold text-text-secondary [&::-webkit-details-marker]:hidden">
                페이지 스타일 · 효과 · 색상
                <span
                  aria-hidden="true"
                  className="text-lg motion-safe:transition-transform duration-300 group-open:rotate-45"
                >
                  ＋
                </span>
              </summary>
              <div className="motion-safe:animate-fade-in">
                <SectionStyleControls block={block} />
              </div>
            </details>
          ) : (
            <SectionStyleControls block={block} />
          )
        ) : null
      }
    >
      <EditorErrorBoundary
        label="페이지 편집 도구"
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
