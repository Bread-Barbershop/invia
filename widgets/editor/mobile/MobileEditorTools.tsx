'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Laptop,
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
import { MobilePosterDock } from '@/widgets/mainPoster/components/MobilePosterDock';
import { useOptionalFabricViewContext } from '@/widgets/mainPoster/context/FabricContext';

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
import { useMobileDraft } from './useMobileDraft';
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
  controls: { tool, open, split, batch, setBatch },
  toolbarRef,
  upload,
  audienceName,
}: Props) {
  const draft = useMobileDraft(upload);
  const saveTrigger = useRef<HTMLButtonElement>(null);
  const folderId = useEditorStore(state => state.invitationFolderId);
  const uuid = useEditorStore(state => state.invitationUuid);
  const fabric = useOptionalFabricViewContext();
  const dirty = useEditorStore(state => state.isDirty);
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
    useSheetDrag(sheetTool, split, dismiss);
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

  function dismiss() {
    if (share) {
      useEditorStore.getState().selectedBlock(null);
      open('more');
    } else open(null);
  }
  const edit = (id: string) => {
    const state = useEditorStore.getState();
    state.selectedBlock(id);
    state.setIsEdit(false);
    open('edit');
  };

  useEffect(() => {
    function onBack(event: Event) {
      const native = document.querySelector<HTMLDialogElement>('dialog[open]');
      const popup = document.querySelector('[data-editor-popup-surface]');
      const dialog = document.querySelector(
        '[role="dialog"][aria-modal="true"],[role="alertdialog"]'
      );
      if (!tool && !native && !dialog && !popup && !applying) return;
      event.preventDefault();
      if (applying) return;
      if (native) {
        native.dispatchEvent(new Event('cancel', { cancelable: true }));
      } else if (popup || dialog) {
        document.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Escape',
            bubbles: true,
            cancelable: true,
          })
        );
      } else if (share) {
        useEditorStore.getState().selectedBlock(null);
        open('more');
      } else open(tool === 'poster' || tool === 'design' ? 'edit' : back);
    }
    window.addEventListener('invia:editor-back', onBack);
    return () => window.removeEventListener('invia:editor-back', onBack);
  }, [tool, applying, open, back, share]);

  useEffect(() => {
    if (!tool || applying) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector(
          'dialog[open], [data-editor-popup-surface], [role="dialog"][aria-modal="true"], [role="alertdialog"]'
        )
      )
        return;
      if (share) useEditorStore.getState().selectedBlock(null);
      open(share ? 'more' : back);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tool, back, open, applying, share]);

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
        <span role="status" className={styles.saveState}>
          {upload.isLoading
            ? '저장 중'
            : dirty
              ? draft.status === 'saved'
                ? '기기 보관'
                : draft.status === 'failed'
                  ? '보관 실패'
                  : '저장 전'
              : upload.pendingInvitation
                ? '저장됨'
                : ''}
        </span>
        <div className={styles.actions}>
          <InvitationPreviewButton />
          <UploadButton upload={upload} compact triggerRef={saveTrigger} />
        </div>
      </header>

      {Boolean(batch?.length) && batch && (
        <div className={styles.batch} role="status">
          {batch.length}개 추가됨
          <button
            type="button"
            onClick={() => {
              const state = useEditorStore.getState();
              if (state.selectedId && batch.includes(state.selectedId))
                state.selectedBlock('mainPoster');
              for (const id of batch) state.deleteBlock(id);
              setBatch?.([]);
              open('pages');
            }}
          >
            실행 취소
          </button>
        </div>
      )}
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
                onClick={dismiss}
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
                    onClick={dismiss}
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
                        <button
                          type="button"
                          className={styles.continueOnDesktop}
                          onClick={() => open('transfer')}
                        >
                          <Laptop size={21} aria-hidden="true" />
                          PC에서 이어서 편집
                          <ChevronRight size={18} aria-hidden="true" />
                        </button>
                        {draft.available && (
                          <label className="col-span-full flex cursor-pointer items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                            <input
                              type="checkbox"
                              className="size-5 shrink-0 accent-blue-600"
                              aria-label="이 기기에 초안 자동 보관"
                              checked={draft.enabled}
                              onChange={event =>
                                draft.setEnabled(event.target.checked)
                              }
                            />
                            <span className="text-sm font-semibold">
                              이 기기에 초안 자동 보관
                              <span className="mt-1 block text-xs font-normal leading-5 text-slate-600">
                                이번에 쓴 글과 사진을 이 브라우저에 7일간
                                보관해요. 공용 기기에서는 꺼 두세요.
                              </span>
                              {draft.status === 'failed' && (
                                <span
                                  role="alert"
                                  className="block text-xs text-red-700"
                                >
                                  보관하지 못했어요. 상단 저장을 눌러 주세요.
                                </span>
                              )}
                            </span>
                          </label>
                        )}
                        <InvitationReplayButton onReplay={() => open(null)} />
                        <button type="button" onClick={() => edit('shareUrl')}>
                          공유 썸네일
                        </button>
                        <InvitationSettingsButton />
                        <InvitationAudiencesButton
                          upload={upload}
                          audienceName={audienceName}
                        />
                      </div>
                    )}
                    {tool === 'transfer' && (
                      <MobileEditorShareButton
                        invitationFolderId={folderId}
                        invitationUuid={uuid}
                        dirty={dirty || upload.hasUnsavedChanges}
                        keptOnDevice={draft.status === 'saved'}
                        busy={upload.isLoading || upload.isCleaningUp}
                        onSave={() => saveTrigger.current?.click()}
                      />
                    )}
                  </EditorErrorBoundary>
                </div>
              </motion.section>
            </SheetColorPreview>
          </motion.div>
        )}
      </AnimatePresence>
      <div className={styles.dock} ref={toolbarRef} inert={applying}>
        {tool === 'poster' && fabric ? (
          <MobilePosterDock edit={() => edit('mainPoster')} finish={dismiss} />
        ) : tool === 'poster' || (share && !tool) ? (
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
                    dismiss();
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
