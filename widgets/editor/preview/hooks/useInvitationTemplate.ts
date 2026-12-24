import { useCallback, useEffect, useRef, useState } from 'react';

import { DEFAULT_SCROLL_ANIMATION } from '@/components/molecules/scroll-fade-in/animationConfig';
import { DEFAULT_BACKGROUND_TEXTURE } from '@/shared/data/backgroundTextures';
import {
  createInvitationTemplate,
  INVITATION_TEMPLATES,
} from '@/shared/data/invitationTemplates';
import type { PreparedInvitationTemplate } from '@/shared/data/invitationTemplates';
import {
  BODY_BULK_DATA,
  DEFAULT_BACKGROUND_COLOR,
  TITLE_BULK_DATA,
} from '@/shared/data/sample/bulkData';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { useToast } from '@/shared/hooks/useToast';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useConfirmStore } from '@/shared/store/useConfirmStore';
import type { BulkData } from '@/shared/types/block';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';
import {
  preloadFonts,
  stabilizeCanvasAfterLoad,
} from '@/widgets/mainPoster/hooks/useTemplate';

const CANVAS_OBJECT_PROPERTIES = [
  'filters',
  'id',
  'name',
  'posterReviewField',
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


const cloneCanvasJson = (json: Record<string, unknown>) =>
  JSON.parse(JSON.stringify(json)) as Record<string, unknown>;

const usesBaseTextStyle = (data: BulkData, base: BulkData) =>
  data.color.trim().toLowerCase() === base.color.toLowerCase() &&
  (data.isDefault ||
    (data.font === base.font &&
      data.fontSize === base.fontSize &&
      data.fontWeight === base.fontWeight));

type CoverStyleState = Pick<
  ReturnType<typeof useEditorStore.getState>,
  | 'block'
  | 'stylePresetId'
  | 'sectionStyle'
  | 'backgroundColor'
  | 'backgroundTexture'
  | 'titleData'
  | 'bodyData'
>;

/**
 * 표지를 고를 때 본문 기본 스타일(글꼴·글자색·배경·카드)도 표지에 맞출지 정한다.
 *
 * 페이지를 아직 하나도 추가하지 않았고 전체 스타일도 처음 그대로일 때만 맞춘다.
 * 이때는 바뀌는 내용이 없고, 이후에 추가하는 페이지가 표지와 같은 분위기로 시작한다.
 * 페이지가 있거나 스타일을 직접 고른 초대장은 표지만 바꾼다.
 */
export const canMatchBodyStyleToCover = (state: CoverStyleState) =>
  state.block.length === 0 &&
  !state.stylePresetId &&
  !state.sectionStyle &&
  state.backgroundColor.trim().toLowerCase() ===
    DEFAULT_BACKGROUND_COLOR.toLowerCase() &&
  state.backgroundTexture.material === DEFAULT_BACKGROUND_TEXTURE.material &&
  usesBaseTextStyle(state.titleData, TITLE_BULK_DATA) &&
  usesBaseTextStyle(state.bodyData, BODY_BULK_DATA);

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

        // 아직 페이지가 없는 새 초대장이면 본문 기본 스타일도 표지에 맞춘다.
        const matchesBodyStyle =
          options.posterOnly === true &&
          canMatchBodyStyleToCover(useEditorStore.getState());

        const prepared = await createInvitationTemplate(templateId);
        await waitForFontPreparation(
          prepared,
          options.posterOnly && !matchesBodyStyle
        );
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
          // 글꼴을 준비하는 사이에 페이지나 스타일이 바뀌었으면 표지만 바꾼다.
          const appliesBodyStyle =
            matchesBodyStyle &&
            canMatchBodyStyleToCover(useEditorStore.getState());
          useEditorStore.setState(state => {
            const configuration = state.invitationEffects?.openingCustomization;
            const resetPhotoCrop =
              configuration?.photoCrop &&
              configuration.photoSource !== 'gallery';
            return {
              ...(appliesBodyStyle && {
                backgroundColor: prepared.backgroundColor,
                sectionStyle: prepared.sectionStyle,
                titleData: prepared.titleData,
                bodyData: prepared.bodyData,
              }),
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
          success(
            appliesBodyStyle
              ? `${template.name} 표지를 적용하고 본문 글꼴과 색을 표지에 맞췄습니다.`
              : `${template.name} 표지를 적용했습니다.`
          );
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
