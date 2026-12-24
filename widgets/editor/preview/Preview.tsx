'use client';
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  type Modifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import React, { type RefObject, useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import { InvitationBackgroundTexture } from '@/components/molecules/invitation-background-texture/InvitationBackgroundTexture';
import { getBlockEntrance } from '@/components/molecules/scroll-fade-in/animationConfig';
import { ScrollFadeIn } from '@/components/molecules/scroll-fade-in/ScrollFadeIn';
import { EditorBgmOverlay } from '@/components/organisms/bgm/components/EditorBgmOverlay';
import InvitationChapter, {
  getBlockTitleColor,
} from '@/components/organisms/invitation-chapter/InvitationChapter';
import { AmbientParticles } from '@/components/organisms/visualEffects/ParticleLayer';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import {
  InvitationReadingBody,
  ReadingModeToggle,
} from '@/features/invitation/reading/InvitationReadingMode';
import { useReadingMode } from '@/features/invitation/reading/useReadingMode';
import CalloutIcon from '@/shared/assets/icons/callout.svg';
import { componentCls } from '@/shared/data/componentsInfo/componentInfo';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import { blockRegistry } from '@/shared/data/registry/registry';
import { getStylePreset } from '@/shared/data/stylePresets';
import { hasCustomFontFace, loadCustomFont } from '@/shared/fonts/fontLoader';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { effectiveStylePreset } from '@/shared/utils/effectiveStylePreset';
import { usesDarkInvitationCards } from '@/shared/utils/invitationBackgroundColor';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';
import { isAdvancedOpening } from '@/shared/utils/invitationOpenings';
import EmptyPosterGuide from '@/widgets/mainPoster/components/EmptyPosterGuide';
import { MainPosterPreview } from '@/widgets/mainPoster/components/MainPosterPreview';

import { EditorCanvasOpeningPreview } from './components/EditorCanvasOpeningPreview';
import { EditorOpeningPreview } from './components/EditorOpeningPreview';
import EmptyCanvasGuide from './components/EmptyCanvasGuide';
import { SortablePreviewBlock } from './components/SortablePreviewBlock';
import { useEditorHelpTour } from './hooks/useEditorHelpTour';
import styles from './Preview.module.css';
import { previewTitleVariants } from './previewTitle.style';

const blockLabels = new Map(
  componentCls.flatMap(category =>
    category.list.map(item => [item.component, item.contents] as const)
  )
);

const restrictPreviewDragToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});
function Preview({
  toolbarRef,
}: {
  toolbarRef?: RefObject<HTMLDivElement | null>;
}) {
  const compact = useCompactEditor();
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const previewScrollContainerRef = useRef<HTMLDivElement>(null);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const blockRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const draggingRef = useRef(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 300, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const {
    block,
    selectedId,
    selectedBlock,
    setIsEdit,
    baseBackgroundColor,
    baseBackgroundTexture,
    titleData,
    bodyData,
    allowLargeText,
    invitationFolderId,
    stylePresetId,
    scrollAnimation,
    invitationEffects,
    invitationEffectsReplay,
    baseSectionStyle,
    moveBlock,
  } = useEditorStore(
    useShallow(state => ({
      block: state.block,
      selectedId: state.selectedId,
      selectedBlock: state.selectedBlock,
      setIsEdit: state.setIsEdit,
      baseBackgroundColor: state.backgroundColor,
      baseBackgroundTexture: state.backgroundTexture,
      titleData: state.titleData,
      bodyData: state.bodyData,
      allowLargeText: state.allowLargeText,
      invitationFolderId: state.invitationFolderId,
      stylePresetId: state.stylePresetId,
      scrollAnimation: state.scrollAnimation,
      invitationEffects: state.invitationEffects,
      invitationEffectsReplay: state.invitationEffectsReplay,
      baseSectionStyle: state.sectionStyle,
      moveBlock: state.moveBlock,
    }))
  );
  // 저장된 초대장은 그 초대장 단위로 기억하고, 코드 없는 초안은 기억하지 않는다.
  const { largeText, toggleReadingMode, bodyRef } = useReadingMode(
    allowLargeText,
    invitationFolderId ? `editor:${invitationFolderId}` : undefined
  );
  const effective = effectiveStylePreset(
    {
      backgroundColor: baseBackgroundColor,
      backgroundTexture: baseBackgroundTexture,
      titleData,
      bodyData,
      sectionStyle: baseSectionStyle,
    },
    stylePresetId
  );
  const { backgroundColor, backgroundTexture, sectionStyle } = effective;
  const darkCards = usesDarkInvitationCards(
    backgroundColor,
    effective.titleData,
    effective.bodyData
  );
  useEffect(() => {
    const preset = stylePresetId && getStylePreset(stylePresetId);
    if (!preset) return;
    [preset.titleData, preset.bodyData].forEach(({ font, fontWeight }) => {
      if (hasCustomFontFace(font, fontWeight))
        void loadCustomFont(font, fontWeight).catch(() => {});
    });
  }, [stylePresetId]);
  const effects = resolveInvitationEffects(invitationEffects, block);
  const playingAdvancedOpening =
    invitationEffectsReplay > 0 && isAdvancedOpening(effects.opening)
      ? effects.opening
      : null;
  const { isTourActive, toggleTour } = useEditorHelpTour();
  const visibleBlocks = block.filter(item => isBlockEnabled(item.component));
  const [posterEmpty, setPosterEmpty] = useState(false);
  const editingPoster =
    selectedId === 'mainPoster' &&
    (compact?.tool === 'poster' || compact?.tool === 'edit');
  const promptForCover = !!compact && posterEmpty && !editingPoster;
  const welcome =
    !visibleBlocks.length && (compact ? promptForCover : !selectedId);
  const inlineCover = promptForCover && visibleBlocks.length > 0;
  const openCover = (tool: 'design' | 'edit') => {
    selectedBlock('mainPoster');
    setIsEdit(false);
    if (promptForCover && tool === 'edit')
      useEditorStore.getState().setActiveTab('text');
    compact?.open(tool);
  };

  useEffect(() => {
    if (!selectedId || draggingRef.current) return;
    const el = blockRefs.current[selectedId];
    if (!el) return;

    el.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
      block: 'center',
    });
  }, [selectedId, block]);

  useEffect(() => {
    if (invitationEffectsReplay > 0 && previewScrollContainerRef.current) {
      previewScrollContainerRef.current.scrollTop = 0;
    }
  }, [invitationEffectsReplay, playingAdvancedOpening]);

  const finishDrag = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const blocks = useEditorStore.getState().block;
      const from = blocks.findIndex(item => item.id === active.id);
      const to = blocks.findIndex(item => item.id === over.id);
      if (from >= 0 && to >= 0) moveBlock(from, to);
    }
    setActiveDragId(null);
    // Do not let selection scrolling fight the sortable drop animation.
    requestAnimationFrame(() => {
      draggingRef.current = false;
    });
  };

  const readingControls = (
    <EditorBgmOverlay
      readingToggle={
        allowLargeText &&
        !(compact && welcome) && (
          <ReadingModeToggle large={largeText} onToggle={toggleReadingMode} />
        )
      }
    />
  );
  return (
    <div
      id="preview-container"
      ref={previewContainerRef}
      className={`w-93.75 h-[812px] flex flex-col relative shrink-0`}
    >
      {!inlineCover && readingControls}
      {!playingAdvancedOpening && (
        <AmbientParticles
          key={`ambient-${invitationEffectsReplay}`}
          effects={effects}
          placement="screen"
          contained
        />
      )}
      {playingAdvancedOpening && (
        <EditorCanvasOpeningPreview
          key={`${playingAdvancedOpening}-${invitationEffectsReplay}`}
          effects={effects}
          kind={playingAdvancedOpening}
          contentRef={previewScrollContainerRef}
          blocks={block}
        />
      )}
      {invitationEffectsReplay > 0 && !playingAdvancedOpening && (
        <EditorOpeningPreview
          key={invitationEffectsReplay}
          effects={effects}
          backgroundColor={backgroundColor}
          contentRef={previewScrollContainerRef}
          blocks={block}
        />
      )}
      <div
        className="h-full bg-white overflow-hidden"
        data-invitation-dark={darkCards || undefined}
      >
        <div
          ref={previewScrollContainerRef}
          className="overflow-y-auto h-full w-full box-border scrollbar-hide"
        >
          {welcome && (
            <EmptyCanvasGuide
              onChoosePoster={() => openCover('design')}
              onCreatePoster={compact ? () => openCover('edit') : undefined}
            />
          )}
          <div className="relative isolate flex min-h-full flex-col font-lineseed">
            <InvitationBackgroundTexture
              color={backgroundColor}
              texture={backgroundTexture}
            />
            <div
              className="relative"
              ref={el => {
                blockRefs.current.mainPoster = el;
              }}
            >
              {/* 짧은 가로 화면에서 본문으로 자동 이동해도 안내 글을 가리지 않게 함께 스크롤한다. */}
              {inlineCover && readingControls}
              {inlineCover && (
                <EmptyCanvasGuide
                  invitationType={visibleBlocks[0].type}
                  onChoosePoster={() => openCover('design')}
                  onCreatePoster={() => openCover('edit')}
                />
              )}
              <div
                className={
                  inlineCover
                    ? 'absolute inset-0 invisible overflow-hidden'
                    : 'contents'
                }
                inert={promptForCover}
              >
                <MainPosterPreview onEmptyChange={setPosterEmpty} />
              </div>
              {!compact &&
                posterEmpty &&
                block.length > 0 &&
                selectedId !== 'mainPoster' && (
                  <EmptyPosterGuide
                    onChoosePoster={() => openCover('design')}
                  />
                )}
              {compact && !promptForCover && compact.tool !== 'poster' && (
                <button
                  type="button"
                  aria-label="표지 편집"
                  className="absolute inset-0 z-20 touch-pan-y cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                  onClick={() => openCover('edit')}
                />
              )}
              <AmbientParticles
                key={invitationEffectsReplay}
                effects={effects}
                placement="poster"
              />
            </div>
            <DndContext
              sensors={sensors}
              modifiers={[restrictPreviewDragToVerticalAxis]}
              autoScroll={{
                canScroll: element =>
                  element === previewScrollContainerRef.current,
              }}
              collisionDetection={closestCenter}
              onDragStart={({ active }) => {
                draggingRef.current = true;
                setActiveDragId(String(active.id));
                selectedBlock(String(active.id));
                setIsEdit(false);
              }}
              onDragEnd={finishDrag}
              onDragCancel={() => {
                draggingRef.current = false;
                setActiveDragId(null);
              }}
              accessibility={{
                screenReaderInstructions: {
                  draggable:
                    '스페이스 키로 페이지를 잡고 위아래 방향키로 이동한 뒤, 스페이스 키로 놓으세요. Escape 키로 취소할 수 있어요.',
                },
              }}
            >
              <SortableContext
                items={visibleBlocks.map(item => item.id)}
                strategy={verticalListSortingStrategy}
              >
                <InvitationReadingBody
                  ref={bodyRef}
                  titleData={effective.titleData}
                  bodyData={effective.bodyData}
                  largeText={largeText}
                >
                  {visibleBlocks.map(comp => {
                    const registryItem = blockRegistry[comp.component];
                    const selected = selectedId === comp.id;
                    const animationType =
                      getBlockEntrance(comp.component, comp.props) ??
                      scrollAnimation.animationType;

                    if (!registryItem.viewComponent) return null;

                    const View =
                      registryItem.viewComponent as React.ComponentType<{
                        blockInfo: typeof comp;
                        className: string;
                        titleClassName: string;
                        enablePhoneLink?: boolean;
                      }>;
                    return (
                      <SortablePreviewBlock
                        key={comp.id}
                        id={comp.id}
                        label={blockLabels.get(comp.component) ?? '페이지'}
                        selected={selected}
                        backgroundColor={backgroundColor}
                        registerNode={el => {
                          blockRefs.current[comp.id] = el;
                        }}
                        onSelect={() => {
                          selectedBlock(comp.id);
                          setIsEdit(false);
                          compact?.open('edit');
                        }}
                      >
                        <ScrollFadeIn
                          key={`${invitationEffectsReplay}-${scrollAnimation.animationDurationMs}-${scrollAnimation.animationEasing}-${animationType}-${scrollAnimation.triggerMode}`}
                          {...scrollAnimation}
                          animationType={animationType}
                          paused={activeDragId !== null}
                          className={
                            activeDragId
                              ? 'transition-none'
                              : selected
                                ? styles.selectedBlock
                                : undefined
                          }
                        >
                          <InvitationChapter
                            component={comp.component}
                            collectionStyle={comp.props.collectionStyle}
                            sectionStyle={comp.props.sectionStyle}
                            defaultStyle={sectionStyle}
                            titleColor={getBlockTitleColor(comp.props)}
                          >
                            <View
                              blockInfo={comp}
                              className=""
                              titleClassName={previewTitleVariants({
                                variant: comp.type,
                              })}
                              // 편집기에서는 전화번호가 걸리지 않고 블록 선택만 되게 한다.
                              {...(comp.component === 'place'
                                ? { enablePhoneLink: false }
                                : {})}
                            />
                          </InvitationChapter>
                        </ScrollFadeIn>
                      </SortablePreviewBlock>
                    );
                  })}
                </InvitationReadingBody>
              </SortableContext>
            </DndContext>
          </div>
        </div>
      </div>
      <EditorHelpCallout
        calloutId="preview-panel"
        targetRef={previewContainerRef}
        avoidRef={toolbarRef}
      />
      <EditorHelpCallout
        calloutId="help-button"
        targetRef={helpButtonRef}
        avoidRef={toolbarRef}
      />
      <button
        ref={helpButtonRef}
        type="button"
        aria-label="도움말 보기"
        aria-expanded={isTourActive}
        title="편집기 도움말 (?)"
        className="max-[1340px]:hidden absolute left-[-24px] top-[95%] z-[20000] flex h-8 w-8 -translate-x-full -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/5 bg-white text-[#111827] shadow-[0_8px_24px_0_rgb(0_0_0_/_6%),0_2px_10px_0_rgb(0_0_0_/_8%)] transition-colors enabled:hover:bg-[#FAFAFB] enabled:active:bg-[#F5F8FF]"
        onClick={event => {
          event.stopPropagation();
          toggleTour();
        }}
      >
        <CalloutIcon
          width={18}
          height={18}
          className="-translate-x-px"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
export default Preview;
