'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronsDown,
  ChevronsUp,
  Ellipsis,
  Layers,
  Move,
  Palette,
  PencilLine,
  X,
} from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';

import MobileEditorShareButton from '@/app/editor/components/MobileEditorShareButton';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import type { useCompactEditor } from '@/features/editor/CompactEditorContext';
import HomeButton from '@/features/session/components/HomeButton';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { getBlockDisplayName } from '@/shared/utils/blockManagement';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';

import BulkEdit from '../leftPanel/components/BulkEdit';
import Edit from '../leftPanel/components/Edit';
import { InvitationReplayButton } from '../leftPanel/components/InvitationReplayButton';
import InvitationSettingsButton from '../preview/components/AdditionalFeaturesButton';
import InvitationAudiencesButton from '../preview/components/InvitationAudiencesButton';
import InvitationPreviewButton from '../preview/components/InvitationPreviewButton';
import { ShareUrlButton } from '../preview/components/ShareUrlButton';
import UploadButton from '../preview/components/UploadButton';
import { useComponentType } from '../rightPanel/hooks/useComponentType';
import RightPanel from '../rightPanel/RightPanel';

import MobileBlockList from './MobileBlockList';
import styles from './mobileEditor.module.css';
import { SheetColorPreview } from './SheetColorPreview';
import { useSheetDrag } from './useSheetDrag';

import type { useInvitationUpload } from '../preview/hooks/useInvitationUpload';

const tabs = [
  { id: 'pages', label: '페이지', Icon: Layers },
  { id: 'edit', label: '편집', Icon: PencilLine },
  { id: 'style', label: '스타일', Icon: Palette },
  { id: 'more', label: '더보기', Icon: Ellipsis },
] as const;

type Props = {
  controls: NonNullable<ReturnType<typeof useCompactEditor>>;
  toolbarRef: RefObject<HTMLDivElement | null>;
  upload: ReturnType<typeof useInvitationUpload>;
  audienceName?: string;
};

export default function MobileEditorTools({
  controls: { tool, open, split },
  toolbarRef,
  upload,
  audienceName,
}: Props) {
  const applying = useEditorStore(state => state.isApplyingPosterTemplate);
  const block = useEditorStore(state => state.block);
  const selectedId = useEditorStore(state => state.selectedId);
  const { typeArray } = useComponentType({ block, selectedId });
  const selected = block.find(item => item.id === selectedId);
  const poster = selectedId === 'mainPoster';
  const share = selectedId === 'shareUrl';
  const hasDesign =
    poster || selected?.component === 'mealMenu' || Boolean(typeArray?.length);
  const activeTab =
    tool === 'details'
      ? 'style'
      : tool === 'transfer'
        ? 'more'
        : tool === 'design' || tool === 'poster'
          ? 'edit'
          : tool;
  const sheetTool = tool === 'poster' ? null : tool;
  const isSheet = Boolean(sheetTool);
  const { sheetRef, backdropRef, expanded, setExpanded, gripProps } =
    useSheetDrag(sheetTool, split, () => open(null));
  const title = useRef<HTMLHeadingElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const back =
    tool === 'details' ? 'style' : tool === 'transfer' ? 'more' : null;
  const label =
    tool === 'edit' || tool === 'design'
      ? poster
        ? '표지'
        : share
          ? '공유 썸네일'
          : selected
            ? getBlockDisplayName(selected.component, selected.type)
            : '편집'
      : tool === 'details'
        ? '전체 스타일'
        : tool === 'transfer'
          ? 'PC에서 이어서 편집'
          : tabs.find(tab => tab.id === tool)?.label;

  const edit = (id: string) => {
    const state = useEditorStore.getState();
    state.selectedBlock(id);
    state.setIsEdit(false);
    open('edit');
  };

  useEffect(() => {
    if (!tool || applying) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector(
          'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"]'
        )
      )
        return;
      open(back);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tool, back, open, applying]);

  useEffect(() => {
    if (!isSheet) return;
    const trigger = document.activeElement;
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, [isSheet]);

  useEffect(() => {
    if (isSheet) title.current?.focus({ preventScroll: true });
  }, [isSheet, tool]);

  const transition = {
    duration: reduceMotion ? 0 : REVEAL_DURATION_SECONDS,
    ease: [0.22, 1, 0.36, 1] as const,
  };
  return (
    <>
      <header className={styles.topbar} inert={applying}>
        <HomeButton className="px-0" />
        <div className={styles.actions}>
          <InvitationPreviewButton />
          <UploadButton upload={upload} compact />
        </div>
      </header>

      {share && (
        <div hidden>
          <ShareUrlButton />
        </div>
      )}
      {applying && (
        <div role="status" className={styles.pending}>
          표지를 적용하고 있어요
        </div>
      )}
      <AnimatePresence>
        {isSheet && (
          <motion.div
            className={styles.overlay}
            inert={applying}
            key="sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
          >
            {!split && (
              <button
                type="button"
                aria-label="초대장으로 돌아가기"
                tabIndex={-1}
                ref={backdropRef}
                className={styles.backdrop}
                onClick={() => open(null)}
              />
            )}{' '}
            <SheetColorPreview enabled={!split}>
              <motion.section
                ref={sheetRef}
                aria-labelledby="mobile-tool-title"
                className={styles.sheet}
                data-canvas={poster && tool === 'edit' ? 'true' : undefined}
                data-expanded={expanded}
                data-short={
                  tool === 'more' ||
                  tool === 'transfer' ||
                  (tool === 'pages' && block.length < 3)
                }
                initial={{ y: reduceMotion ? 0 : split ? 12 : '100%' }}
                animate={{ y: 0 }}
                exit={{
                  y: reduceMotion ? 0 : split ? 12 : '100%',
                  transition: { duration: reduceMotion ? 0 : 0.3 },
                }}
                transition={transition}
              >
                {!split && (
                  <div
                    className={styles.grip}
                    aria-hidden="true"
                    {...gripProps}
                  />
                )}{' '}
                <div className={styles.heading}>
                  {back && (
                    <button
                      type="button"
                      aria-label="이전 메뉴"
                      onClick={() => open(back)}
                    >
                      <ChevronLeft size={21} />
                    </button>
                  )}
                  <h2 id="mobile-tool-title" ref={title} tabIndex={-1}>
                    {label}
                  </h2>
                  {!split && (
                    <button
                      type="button"
                      aria-label={expanded ? '패널 줄이기' : '패널 펼치기'}
                      onClick={() => setExpanded(value => !value)}
                    >
                      {expanded ? (
                        <ChevronsDown size={19} />
                      ) : (
                        <ChevronsUp size={19} />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="패널 닫기"
                    onClick={() => open(null)}
                  >
                    <X size={21} />
                  </button>
                </div>
                {activeTab === 'edit' && hasDesign && (
                  <div className={styles.segments}>
                    <button
                      type="button"
                      aria-pressed={tool === 'edit'}
                      onClick={() => open('edit')}
                    >
                      내용
                    </button>
                    <button
                      type="button"
                      aria-pressed={tool === 'design'}
                      onClick={() => open('design')}
                    >
                      디자인
                    </button>
                  </div>
                )}
                <div key={tool} className={styles.body} data-tool={tool}>
                  <EditorErrorBoundary
                    label="편집 도구"
                    title="편집 도구를 불러오지 못했어요."
                    compact
                  >
                    {tool === 'pages' && <MobileBlockList onEdit={edit} />}
                    {tool === 'edit' && (
                      <>
                        {poster && (
                          <button
                            type="button"
                            className={styles.arrange}
                            onClick={() => open('poster')}
                          >
                            <Move size={16} />
                            표지에서 직접 배치
                          </button>
                        )}
                        <Edit />
                      </>
                    )}
                    {tool === 'style' && (
                      <BulkEdit onSelect={() => open('details')} />
                    )}
                    {(tool === 'details' || tool === 'design') && (
                      <RightPanel />
                    )}
                    {tool === 'more' && (
                      <div className={styles.more}>
                        <InvitationReplayButton onReplay={() => open(null)} />
                        <button type="button" onClick={() => edit('shareUrl')}>
                          공유 썸네일
                        </button>
                        <InvitationSettingsButton />
                        <InvitationAudiencesButton
                          upload={upload}
                          audienceName={audienceName}
                        />
                        <button type="button" onClick={() => open('transfer')}>
                          PC에서 이어서 편집
                        </button>
                      </div>
                    )}
                    {tool === 'transfer' && (
                      <div className={styles.more}>
                        <MobileEditorShareButton />
                      </div>
                    )}
                  </EditorErrorBoundary>
                </div>
              </motion.section>
            </SheetColorPreview>
          </motion.div>
        )}
      </AnimatePresence>
      <div className={styles.dock} ref={toolbarRef} inert={applying}>
        {tool === 'poster' || (share && !tool) ? (
          <div className={styles.done}>
            <button
              type="button"
              data-canvas={share ? undefined : 'true'}
              onClick={() => edit(share ? 'shareUrl' : 'mainPoster')}
            >
              <PencilLine size={17} />
              {share ? '썸네일 편집' : '표지 편집'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (share) useEditorStore.getState().selectedBlock(null);
                open(null);
              }}
            >
              <Check size={18} />
              완료
            </button>
          </div>
        ) : (
          <nav aria-label="초대장 편집">
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-expanded={activeTab === id}
                data-canvas={id === 'edit' && poster ? 'true' : undefined}
                onClick={() => {
                  if (activeTab === id) {
                    open(null);
                    return;
                  }
                  if (id === 'edit') {
                    edit(selectedId ?? 'mainPoster');
                    return;
                  }
                  if (share) useEditorStore.getState().selectedBlock(null);
                  useEditorStore.getState().setIsEdit(id === 'style');
                  open(id);
                }}
              >
                {activeTab === id && (
                  <motion.span
                    className={styles.highlight}
                    layoutId="mobile-editor-highlight"
                    transition={{ duration: reduceMotion ? 0 : 0.3 }}
                  />
                )}
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}
