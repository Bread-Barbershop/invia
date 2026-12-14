import { useCallback, useEffect, useRef, useState } from 'react';

import { DEFAULT_SCROLL_ANIMATION } from '@/components/molecules/scroll-fade-in/animationConfig';
import { DEFAULT_BACKGROUND_TEXTURE } from '@/shared/data/backgroundTextures';
import {
  createInvitationTemplate,
  INVITATION_TEMPLATES,
} from '@/shared/data/invitationTemplates';
import type { PreparedInvitationTemplate } from '@/shared/data/invitationTemplates';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { useToast } from '@/shared/hooks/useToast';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useConfirmStore } from '@/shared/store/useConfirmStore';
import { replacePosterExampleDates } from '@/widgets/editor/preview/components/posterExampleText';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';
import {
  preloadFonts,
  stabilizeCanvasAfterLoad,
} from '@/widgets/mainPoster/hooks/useTemplate';

const CANVAS_OBJECT_PROPERTIES = [
  'filters',
  'id',
  'name',
  'stickerId',
  'isLocked',
  'lockMovementX',
  'lockMovementY',
  'lockScalingX',
  'lockScalingY',
  'lockRotation',
  'hasControls',
  'editable',
  'selectable',
  'evented',
  'fontSize',
  'fontFamily',
  'fontWeight',
  'fontStyle',
  'textAlign',
  'lineHeight',
  'charSpacing',
  'underline',
  'linethrough',
  'fill',
  'stroke',
  'strokeWidth',
  'strokeUniform',
  'shadow',
  'paintFirst',
  'slot',
  'imageBaseScale',
  'imageSliderX',
  'imageSliderY',
  'imageSliderScale',
  'slotBaseCropWidth',
  'slotBaseCropHeight',
  'slotZoomScale',
  'slotFrameWidth',
  'slotFrameHeight',
  'slotFrameLeft',
  'slotFrameTop',
  'slotFrameAngle',
  'slotImageBaseScale',
  'slotImageOffsetX',
  'slotImageOffsetY',
  'photoSlot',
  'openingTemplateType',
  'templatePhotoSlot',
  'templatePhotoSlotLabel',
];

const isFileOrBlob = (value: unknown): boolean => {
  if (typeof Blob !== 'undefined' && value instanceof Blob) return true;
  if (typeof File !== 'undefined' && value instanceof File) return true;
  return false;
};

const IMAGE_DATA_KEYS = new Set(['image', 'images']);

const collectBlockImageIds = (
  value: unknown,
  ids: Set<string>,
  seen = new WeakSet<object>()
) => {
  if (!value || typeof value !== 'object' || isFileOrBlob(value)) return;
  if (seen.has(value)) return;
  seen.add(value);

  if (Array.isArray(value)) {
    value.forEach(item => collectBlockImageIds(item, ids, seen));
    return;
  }

  const record = value as Record<string, unknown>;
  const hasImageData = Object.keys(record).some(key =>
    IMAGE_DATA_KEYS.has(key)
  );
  if (
    hasImageData &&
    typeof record.id === 'string' &&
    record.id &&
    record.id !== 'shareUrl'
  ) {
    ids.add(record.id);
  }

  Object.entries(record).forEach(([key, item]) => {
    if (/^imageIds?$/i.test(key)) {
      const imageIds = Array.isArray(item) ? item : [item];
      imageIds.forEach(imageId => {
        if (
          typeof imageId === 'string' &&
          imageId.trim() &&
          imageId !== 'shareUrl'
        ) {
          ids.add(imageId);
        }
      });
      return;
    }
    collectBlockImageIds(item, ids, seen);
  });
};

/** 본문에 입력한 행사일(예식일시)을 찾는다. 표지 예시 날짜를 실제 날짜로 맞추는 데 쓴다. */
const getInvitationEventDate = (): string | undefined => {
  const blocks = useEditorStore.getState().block;
  // 블록 순서와 무관하게 캘린더 date를 우선하고, 없을 때만 카운트다운을 쓴다.
  for (const component of ['calendar', 'countdown'] as const) {
    for (const block of blocks) {
      if (block.component !== component) continue;
      const props = block.props as unknown as Record<string, unknown>;
      const candidate =
        component === 'calendar'
          ? props.date
          : typeof props.eventDateTime === 'string'
            ? props.eventDateTime.slice(0, 10)
            : undefined;
      if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate))
        return candidate;
    }
  }
  return undefined;
};

const cloneCanvasJson = (json: Record<string, unknown>) =>
  JSON.parse(JSON.stringify(json)) as Record<string, unknown>;

const waitForFontPreparation = async (
  template: PreparedInvitationTemplate,
  posterOnly = false
) => {
  const objects = Array.isArray(template.posterJson.objects)
    ? [...template.posterJson.objects]
    : [];
  if (!posterOnly) {
    for (const style of [template.titleData, template.bodyData]) {
      objects.push({
        type: 'textbox',
        fontFamily: style.font,
        fontWeight: style.fontWeight,
      });
    }
  }
  const fontWork = preloadFonts({ objects }, { waitForDocumentFonts: false });

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Template fonts were not ready before timeout.')),
      5000
    );
    fontWork.then(
      () => {
        clearTimeout(timer);
        resolve();
      },
      fontError => {
        clearTimeout(timer);
        reject(fontError);
      }
    );
  });
};

interface UseInvitationTemplateOptions {
  onApplied?: () => void;
}

export function useInvitationTemplate({
  onApplied,
}: UseInvitationTemplateOptions = {}) {
  const { canvas, runHistoryTransaction } = useFabricContext();
  const { confirm } = useConfirm();
  const { success, error: showError } = useToast();
  const isApplyingRef = useRef(false);
  const [isApplying, setIsApplying] = useState(false);
  const mountedRef = useRef(true);
  const latestRequestIdRef = useRef(0);
  const activeConfirmMessageRef = useRef<string | null>(null);
  const currentCanvasRef = useRef(canvas);
  currentCanvasRef.current = canvas;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      latestRequestIdRef.current += 1;
      const activeConfirmMessage = activeConfirmMessageRef.current;
      const confirmState = useConfirmStore.getState();
      if (
        activeConfirmMessage &&
        confirmState.isOpen &&
        confirmState.message === activeConfirmMessage
      ) {
        confirmState.handleCancel();
      }
    };
  }, []);

  const applyTemplate = useCallback(
    async (templateId: string, options: { posterOnly?: boolean } = {}) => {
      if (
        isApplyingRef.current || useEditorStore.getState().isApplyingPosterTemplate
      ) return false;
      isApplyingRef.current = true;
      const requestId = ++latestRequestIdRef.current;
      const isCurrentRequest = () =>
        mountedRef.current &&
        latestRequestIdRef.current === requestId &&
        currentCanvasRef.current === canvas;
      const isCanvasUsable = () =>
        Boolean(
          canvas &&
          !canvas.disposed &&
          !canvas.destroyed &&
          currentCanvasRef.current === canvas
        );
      setIsApplying(true);
      let ownsPosterPreparation = false;

      try {
        const template = INVITATION_TEMPLATES.find(
          item => item.id === templateId
        );
        if (!template)
          throw new Error(`Unknown invitation template: ${templateId}`);

        const confirmMessage = options.posterOnly
          ? `“${template.name}” 표지를 적용할까요?\n현재 표지만 교체되며 본문과 입력한 내용은 유지됩니다.`
          : `“${template.name}” 템플릿을 사용하시겠습니까?\n현재 포스터와 페이지, 입력한 내용이 템플릿 기본값으로 교체됩니다.`;
        activeConfirmMessageRef.current = confirmMessage;
        const isConfirmed = await confirm({
          message: confirmMessage,
          confirmText: '적용하기',
          cancelText: '취소',
          variant: 'white',
          yPosition: 'center',
        });
        if (activeConfirmMessageRef.current === confirmMessage) {
          activeConfirmMessageRef.current = null;
        }
        if (!isCurrentRequest()) return false;
        if (!isConfirmed || useEditorStore.getState().isApplyingPosterTemplate)
          return false;
        if (!canvas) throw new Error('The poster canvas is not ready.');
        // 적용이 끝날 때까지 중앙 캔버스가 빈 흰 영역으로 보이지 않도록
        // 미리보기 쪽에 적용 중 상태를 알려 로딩 표시를 띄운다.
        ownsPosterPreparation = true;
        useEditorStore.setState({ isApplyingPosterTemplate: true });

        const prepared = await createInvitationTemplate(templateId);
        await waitForFontPreparation(prepared, options.posterOnly);
        if (!isCurrentRequest()) return false;
        if (!isCanvasUsable()) {
          throw new Error('The poster canvas is no longer available.');
        }

        const currentPoster = canvas.toObject(CANVAS_OBJECT_PROPERTIES);
        const canvasSnapshot = cloneCanvasJson({
          ...currentPoster,
          openingTemplateType: currentPoster.openingTemplateType ?? null,
        });

        const posterJson = cloneCanvasJson(prepared.posterJson);
        if (options.posterOnly) {
          // 표지만 교체할 때는 본문의 예식일을 유지하므로, 템플릿 예시 날짜가
          // 실제 예식일과 어긋나지 않도록 적용 전에 날짜만 맞춰 넣는다.
          const eventDate = getInvitationEventDate();
          if (eventDate) replacePosterExampleDates(posterJson, eventDate);
        }

        try {
          await runHistoryTransaction(
            async () => {
              await canvas.loadFromJSON(posterJson);
              await stabilizeCanvasAfterLoad(canvas);
            },
            { save: true }
          );
        } catch (applyError) {
          if (isCanvasUsable()) {
            try {
              await runHistoryTransaction(
                async () => {
                  await canvas.loadFromJSON(canvasSnapshot);
                },
                { save: false }
              );
            } catch (rollbackError) {
              console.error(
                '템플릿 적용 후 캔버스 복구에 실패했습니다.',
                rollbackError
              );
            }
          }
          throw applyError;
        }

        if (!isCurrentRequest()) {
          if (isCanvasUsable()) {
            await runHistoryTransaction(
              async () => {
                await canvas.loadFromJSON(canvasSnapshot);
              },
              { save: false }
            );
          }
          return false;
        }

        if (options.posterOnly) {
          useEditorStore.setState(state => {
            const configuration = state.invitationEffects?.openingCustomization;
            const resetPhotoCrop =
              configuration?.photoCrop &&
              configuration.photoSource !== 'gallery';
            return {
              ...((state.invitationEffects?.openingStampCrop ||
                resetPhotoCrop) && {
                invitationEffects: {
                  ...state.invitationEffects,
                  openingStampCrop: undefined,
                  ...(resetPhotoCrop && {
                    openingCustomization: {
                      ...configuration,
                      photoCrop: undefined,
                    },
                  }),
                },
              }),
              selectedId: 'mainPoster',
              activeTab: null,
              isEdit: false,
              isDirty: true,
              hasUnreplayedChanges: true,
            };
          });
          success(`${template.name} 표지를 적용했습니다.`);
          onApplied?.();
          return true;
        }

        const removedImageIds = new Set<string>();
        const previousBlocks = useEditorStore.getState().block;
        previousBlocks.forEach(block => {
          if (block.id !== 'shareUrl') removedImageIds.add(block.id);
          collectBlockImageIds(block.props, removedImageIds);
        });

        useEditorStore.setState(state => ({
          block: prepared.blocks,
          backgroundColor: prepared.backgroundColor,
          backgroundTexture: DEFAULT_BACKGROUND_TEXTURE,
          sectionStyle: prepared.sectionStyle,
          titleData: prepared.titleData,
          bodyData: prepared.bodyData,
          scrollAnimation: prepared.scrollAnimation ?? DEFAULT_SCROLL_ANIMATION,
          invitationEffects: prepared.invitationEffects,
          invitationEffectsReplay: 0,
          hasUnreplayedChanges: true,
          images: state.images.filter(image => !removedImageIds.has(image.id)),
          selectedId: 'mainPoster',
          activeTab: null,
          isEdit: false,
          isDirty: true,
        }));

        success(`${template.name} 템플릿을 적용했습니다.`);
        onApplied?.();
        return true;
      } catch (applyError) {
        if (!isCurrentRequest()) return false;
        console.error('초대장 템플릿 적용 중 오류가 발생했습니다.', applyError);
        showError('템플릿을 적용하지 못했습니다. 다시 시도해 주세요.');
        return false;
      } finally {
        if (ownsPosterPreparation) {
          useEditorStore.setState({ isApplyingPosterTemplate: false });
        }
        isApplyingRef.current = false;
        activeConfirmMessageRef.current = null;
        if (mountedRef.current) setIsApplying(false);
      }
    },
    [canvas, confirm, onApplied, runHistoryTransaction, showError, success]
  );

  return { applyTemplate, isApplying };
}

export const collectInvitationTemplateImageIds = (blocks: unknown[]) => {
  const ids = new Set<string>();
  blocks.forEach(block => {
    if (!block || typeof block !== 'object') return;
    const maybeBlock = block as { id?: unknown; props?: unknown };
    if (
      typeof maybeBlock.id === 'string' &&
      maybeBlock.id &&
      maybeBlock.id !== 'shareUrl'
    ) {
      ids.add(maybeBlock.id);
    }
    collectBlockImageIds(maybeBlock.props, ids);
  });
  return ids;
};
