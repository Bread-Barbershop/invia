'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useRef } from 'react';
import { useShallow } from 'zustand/shallow';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import { resolveMealMenuStyle } from '@/components/organisms/mealMenu/mealMenuContent';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { GlobalStyleCategory } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';
import { PANEL_PHASE_SECONDS } from '@/shared/utils/motionSettings';

import { useComponentType } from './hooks/useComponentType';

const panelLoading = <div aria-hidden="true" className="min-h-40 w-full" />;

const TypePanel = createEditorDynamic(() => import('./components/TypePanel'), {
  label: '설정 패널',
  loading: panelLoading,
});

const PosterPanel = createEditorDynamic(
  () => import('./components/PosterPanel').then(module => module.PosterPanel),
  { label: '설정 패널', loading: panelLoading }
);

const MealMenuDesignCards = createEditorDynamic(
  () =>
    import('@/components/organisms/mealMenu/MealMenuDesignCards').then(
      module => module.MealMenuDesignCards
    ),
  { label: '설정 패널', loading: panelLoading }
);

const InvitationEffectsControls = createEditorDynamic(
  () =>
    import('../leftPanel/components/InvitationEffectsControls').then(
      module => module.InvitationEffectsControls
    ),
  { label: '설정 패널', loading: panelLoading }
);

const AmbientStylePanel = createEditorDynamic(
  () =>
    import('../leftPanel/components/AmbientStylePanel').then(
      module => module.AmbientStylePanel
    ),
  { label: '설정 패널', loading: panelLoading }
);

const Bgm = createEditorDynamic(
  () => import('@/components/organisms/bgm/Bgm'),
  { label: '설정 패널', loading: panelLoading }
);

const ScrollAnimationControls = createEditorDynamic(
  () =>
    import('../leftPanel/components/ScrollAnimationControls').then(
      module => module.ScrollAnimationControls
    ),
  { label: '설정 패널', loading: panelLoading }
);

const AppearanceStylePanel = createEditorDynamic(
  () =>
    import('../leftPanel/components/AppearanceStylePanel').then(
      module => module.AppearanceStylePanel
    ),
  { label: '설정 패널', loading: panelLoading }
);

function RightPanel() {
  const { block, selectedId, isEdit, category, updateBlock } = useEditorStore(
    useShallow(state => ({
      block: state.block,
      selectedId: state.selectedId,
      isEdit: state.isEdit,
      category: state.globalStyleCategory,
      updateBlock: state.updateBlock,
    }))
  );
  const { typeArray } = useComponentType({ block, selectedId });
  const mealMenu = block.find(
    item => item.id === selectedId && item.component === 'mealMenu'
  );
  const hasBlockDesign = Boolean(typeArray?.length || mealMenu);
  const isPosterSelected = selectedId === 'mainPoster';
  const isVisible = isPosterSelected || hasBlockDesign;
  const panelRef = useRef<HTMLDivElement>(null);
  const styleInspectorRef = useRef<HTMLElement>(null);

  if (isEdit) {
    return (
      <aside
        ref={styleInspectorRef}
        id="editor-global-style-inspector"
        aria-label="전체 스타일 상세 설정"
        className={cn(
          'mr-5 flex h-[810px] w-93.75 shrink-0 overflow-hidden rounded-lg border border-stroke-neutral bg-white shadow-edit min-[1540px]:mr-15',
          category === 'ambient' ? 'max-h-[calc(100dvh-6rem)]' : 'max-h-[810px]'
        )}
      >
        <div
          key={category}
          className="min-h-0 w-full overflow-x-hidden overflow-y-auto px-5 pt-1.5 pb-6 [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]"
        >
          <EditorErrorBoundary
            label="전체 스타일 설정"
            title="전체 스타일 설정을 불러오지 못했어요."
            resetKey={category}
            className="w-full"
          >
            <GlobalStyleDetails category={category} />
          </EditorErrorBoundary>
        </div>
        <EditorHelpCallout
          calloutId="right-panel"
          targetRef={styleInspectorRef}
        />
      </aside>
    );
  }

  return (
    <div
      ref={panelRef}
      aria-hidden={!isVisible || undefined}
      className={`${isVisible ? 'visible' : 'invisible'} w-93.75 h-full max-h-[810px] mr-5 min-[1540px]:mr-15 flex flex-col gap-5`}
    >
      <div className="w-93.75 min-h-0 h-full flex-1 bg-white rounded-lg shadow-edit flex-center flex-col px-5">
        <div className="w-full flex-1 min-h-0 flex flex-col">
          <EditorErrorBoundary
            label="페이지 설정 패널"
            title="설정 패널을 불러오지 못했어요."
            resetKey={`${selectedId}:${isPosterSelected}:${hasBlockDesign}`}
            className="w-full"
          >
            <AnimatePresence mode="wait">
            {hasBlockDesign ? (
              <motion.div
                key="type"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: PANEL_PHASE_SECONDS, ease: 'easeOut' }}
                className="w-full h-full min-h-0 flex flex-col pt-5"
              >
                {mealMenu ? (
                  <section
                    aria-label="식사 메뉴 디자인"
                    className="flex min-h-0 flex-1 flex-col"
                  >
                    <NavigationBar className="shrink-0">
                      식사 메뉴 디자인
                    </NavigationBar>
                    <MealMenuDesignCards
                      thumbnail
                      className="min-h-0 flex-1 overflow-y-auto p-1.5 pb-5 [scrollbar-width:thin]"
                      selectedStyle={
                        resolveMealMenuStyle(
                          'menuStyle' in mealMenu.props
                            ? mealMenu.props.menuStyle
                            : undefined
                        ).id
                      }
                      onChoose={({ id, hasArtwork }) =>
                        updateBlock<'mealMenu'>(mealMenu.id, {
                          menuStyle: id,
                          showCornerArt: hasArtwork,
                        })
                      }
                    />
                  </section>
                ) : (
                  <TypePanel typeArray={typeArray} selectedId={selectedId} />
                )}
              </motion.div>
            ) : isPosterSelected ? (
              <motion.div
                key="poster"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: PANEL_PHASE_SECONDS, ease: 'easeOut' }}
                className="w-full h-full min-h-0 flex flex-col pt-2"
              >
                <PosterPanel />
              </motion.div>
            ) : null}
            </AnimatePresence>
          </EditorErrorBoundary>
        </div>
      </div>
      <EditorHelpCallout
        calloutId="right-panel"
        targetRef={panelRef}
        available={isVisible}
      />
    </div>
  );
}

function GlobalStyleDetails({ category }: { category: GlobalStyleCategory }) {
  switch (category) {
    case 'opening':
      return <InvitationEffectsControls />;
    case 'ambient':
      return <AmbientStylePanel />;
    case 'music':
      return <Bgm />;
    case 'scroll':
      return <ScrollAnimationControls />;
    default:
      return <AppearanceStylePanel category={category} />;
  }
}

export default RightPanel;
