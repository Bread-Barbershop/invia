'use client';
import { autoUpdate } from '@floating-ui/dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import type { MealMenuStyle } from '@/components/organisms/mealMenu/mealMenuContent';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import {
  getInvitationTemplates,
  type InvitationTemplateType,
} from '@/shared/data/invitationTemplates';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useConfirmStore } from '@/shared/store/useConfirmStore';
import type { InvitationType } from '@/shared/types/block';
import { clampFloatingValue } from '@/shared/utils/floatingPosition';
import { trapFocus } from '@/shared/utils/focusTrap';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';
import { useInvitationTemplate } from '@/widgets/editor/preview/hooks/useInvitationTemplate';

import ContentsArea from './ContentsArea';
import InvitationTemplatePicker from './InvitationTemplatePicker';
import MealMenuTemplatePicker from './MealMenuTemplatePicker';
import TabArea from './TabArea';

interface Props {
  open?: boolean;
  anchorRef: RefObject<HTMLButtonElement | null>;
  onPopClose: () => void;
}

const emptySubscribe = () => () => {};

function ComponentsPopup({ open = true, anchorRef, onPopClose }: Props) {
  const compact = useCompactEditor();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const currentType = useEditorStore(state => state.block[0]?.type ?? null);
  const active = activeTab ?? 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) {
      setActiveTab(null);
      setSearchQuery('');
    }
  }
  const [templatePickerType, setTemplatePickerType] =
    useState<InvitationTemplateType | null>(null);
  const [mealMenuPickerType, setMealMenuPickerType] =
    useState<InvitationType | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const { applyTemplate, isApplying } = useInvitationTemplate();
  const isPickerOpen =
    templatePickerType !== null || mealMenuPickerType !== null;
  const dialogLabel = mealMenuPickerType
    ? '식사 메뉴 디자인 선택'
    : templatePickerType
      ? '초대장 템플릿 선택'
      : '페이지 추가';

  const dialogRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  }>();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    if (isApplying) return;
    setSearchQuery('');
    setTemplatePickerType(null);
    setMealMenuPickerType(null);
    setActiveTab(null);
    onPopClose();
  }, [isApplying, onPopClose]);

  useLayoutEffect(() => {
    const button = anchorRef.current;
    const dialog = dialogRef.current;
    if (compact || !open || isPickerOpen || !button || !dialog) return;

    return autoUpdate(button, dialog, () => {
      const { bottom, right } = button.getBoundingClientRect();
      const width = dialog.offsetWidth;
      const left = clampFloatingValue(
        right - width,
        12,
        window.innerWidth - width - 12
      );
      const top = clampFloatingValue(
        bottom + 8,
        12,
        window.innerHeight - dialog.offsetHeight - 12
      );
      setMenuPosition({ top, left });
    });
  }, [compact, open, mounted, isPickerOpen, anchorRef]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || document.querySelector('dialog[open]'))
        return;
      if (event.key === 'Tab' && !useConfirmStore.getState().isOpen) {
        const dialog = dialogRef.current;
        if (dialog) trapFocus(event, dialog);
      }

      if (event.key === 'Escape') {
        if (isApplying || useConfirmStore.getState().isOpen) return;
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, handleClose, isApplying]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    return () => {
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [open]);

  const handleTabClick = (english: string) => {
    setSearchQuery('');
    setActiveTab(english);
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
  };

  const handleOpenTemplatePicker = (type: InvitationTemplateType) => {
    setTemplatePickerType(type);
    setSelectedTemplateId(getInvitationTemplates(type)[0]?.id ?? null);
  };

  const handleTemplateTypeChange = (type: InvitationTemplateType) => {
    setTemplatePickerType(type);
    setSelectedTemplateId(getInvitationTemplates(type)[0]?.id ?? null);
  };

  const handleApplyTemplate = async () => {
    if (!selectedTemplateId) return;
    const didApply = await applyTemplate(selectedTemplateId);
    if (didApply) {
      setSearchQuery('');
      setTemplatePickerType(null);
      onPopClose();
      compact?.open(null);
    }
  };

  const handleAddMealMenu = (style: MealMenuStyle) => {
    if (!mealMenuPickerType) return;
    const { addBlock, selectedBlock, setIsEdit } = useEditorStore.getState();
    const id = crypto.randomUUID();
    addBlock(mealMenuPickerType, 'mealMenu', id, { menuStyle: style });
    selectedBlock(id);
    setIsEdit(false);
    compact?.open('edit');
    handleClose();
  };

  const backdropDismiss = useBackdropDismiss<HTMLDivElement>(handleClose);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-[30000] pointer-events-none transition-[background-color,backdrop-filter] duration-(--duration-fade) ease-out motion-reduce:transition-none ${isPickerOpen ? 'bg-black/40 backdrop-blur-sm' : 'max-[1340px]:bg-black/20'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
        >
          <div
            className="absolute inset-0 pointer-events-auto"
            {...backdropDismiss}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={dialogLabel}
            ref={dialogRef}
            style={compact || isPickerOpen ? undefined : menuPosition}
            className={`absolute flex flex-col gap-3 overflow-hidden bg-white shadow-edit pointer-events-auto ${compact ? 'bottom-0 left-1/2 -translate-x-1/2 h-[90dvh] w-full rounded-t-3xl pb-[env(safe-area-inset-bottom)] min-[680px]:bottom-1/2 min-[680px]:translate-y-1/2 min-[680px]:w-[min(780px,calc(100vw-44px))] min-[680px]:max-h-[780px] min-[680px]:rounded-3xl' : isPickerOpen ? 'motion-safe:animate-fade-in left-1/2 top-1/2 h-[min(820px,calc(100dvh-64px))] min-h-[min(580px,calc(100dvh-64px))] w-[min(1040px,calc(100vw-48px))] -translate-x-1/2 -translate-y-1/2 rounded-2xl' : 'max-h-[min(398px,calc(100dvh-24px))] w-164 rounded-md'}`}
          >
            {mealMenuPickerType ? (
              <MealMenuTemplatePicker
                onBack={() => setMealMenuPickerType(null)}
                onClose={handleClose}
                onAdd={handleAddMealMenu}
              />
            ) : templatePickerType ? (
              <InvitationTemplatePicker
                type={templatePickerType}
                selectedId={selectedTemplateId}
                isApplying={isApplying}
                onSelect={setSelectedTemplateId}
                onTypeChange={handleTemplateTypeChange}
                onBack={() => setTemplatePickerType(null)}
                onClose={handleClose}
                onApply={handleApplyTemplate}
              />
            ) : (
              <>
                {/*
                 * 패널이 편집 화면과 우측 액션(미리보기·저장)을 덮으므로, ESC·바깥 클릭을
                 * 모르는 사용자도 바로 닫을 수 있게 헤더에 닫기 버튼을 둔다. (BUG-11)
                 */}
                <div className="flex items-center justify-between gap-2 pl-4 pr-2 pt-2">
                  <p className="select-none text-sm font-semibold text-text-primary">
                    페이지 추가
                  </p>
                  <button
                    type="button"
                    autoFocus={Boolean(compact)}
                    aria-label="페이지 추가 닫기"
                    title="닫기 (Esc)"
                    onClick={handleClose}
                    disabled={isApplying}
                    className="grid size-7 max-[1340px]:size-11 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
                <div>
                  <TabArea
                    active={active}
                    tabClick={english => handleTabClick(english)}
                    searchQuery={searchQuery}
                    onSearchChange={query => {
                      setSearchQuery(query);
                      setActiveTab('all');
                      if (scrollContainerRef.current)
                        scrollContainerRef.current.scrollTop = 0;
                    }}
                    currentType={currentType}
                  />
                </div>
                <ContentsArea
                  scrollContainerRef={scrollContainerRef}
                  searchQuery={searchQuery}
                  activeCategory={active}
                  currentType={currentType}
                  onOpenTemplatePicker={handleOpenTemplatePicker}
                  onOpenMealMenuPicker={setMealMenuPickerType}
                  onAdded={
                    compact
                      ? ids => {
                          if (ids?.length) compact.setBatch?.(ids);
                          handleClose();
                          compact.open('edit');
                        }
                      : undefined
                  }
                />
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default ComponentsPopup;
