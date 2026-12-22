'use client';

import {
  Canvas,
  FabricObject,
  FabricImage,
  Point,
  // Rect,
  // Circle,
  // Triangle,
  TPointerEventInfo,
  Textbox,
  IText,
} from 'fabric';
// import { useSearchParams } from 'next/navigation';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import LoadingSpinner from '@/shared/assets/icons/loadingSpinner.svg';
import {
  POSTER_CANVAS_HEIGHT,
  POSTER_CANVAS_WIDTH,
} from '@/shared/constants/posterCanvas';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { normalizeOpeningEventType } from '@/shared/utils/invitationOpenings';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { useImageUploadPreparation } from '../hooks/useImageUploadPreparation';
import { useKeyboardEvents } from '../hooks/useKeyboardEvents';
import { useSetFabricControls } from '../hooks/useSetFabricControls';
import { preloadFonts, stabilizeCanvasAfterLoad } from '../hooks/useTemplate';
import { initAligningGuidelines } from '../libs/aligning-guidelines';
import { findPrimarySlotTargetBySlotId, getSlotId } from '../slot/queries';
import {
  claimSlotUploadRequest,
  isSlotUploadRequestCurrent,
} from '../slot/slotUploadRequest';
import {
  configurePosterSticker,
  isPosterSticker,
  stickerScale,
  stickerSize,
} from '../stickers/fabricSticker';
import { FabricObjectWithLock } from '../types/fabric';
import {
  getImagePanelMode,
  isFilledSlotImage,
  isFrameTarget,
  isPointInsideSlotFrame,
  isReplaceableSlotImage,
  isReplaceableSlotTarget,
  SlotTargetObject,
} from '../utils/imageSlot';
import { restoreLegacyPosterBackground } from '../utils/legacyPosterBackground';
import { canvasHasPosterContent } from '../utils/posterContent';

import { ContextMenu } from './context-menu/ContextMenu';
import EmptyPosterGuide from './EmptyPosterGuide';
import { ImageUploadStatus } from './image/ImageUploadStatus';
import { PosterPhotoCropDialog } from './image/PosterPhotoCropDialog';
import Toolbar from './Toolbar';

export const MainPosterPreview = () => {
  // const searchParams = useSearchParams();
  // const isAdmin = searchParams.get('type') === 'admin';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isMouseInCanvasRef = useRef(false);
  const isInitialLoadDoneRef = useRef(false);
  const mountedRef = useRef(true);
  const slotInputRef = useRef<HTMLInputElement>(null);
  const pendingSlotRef = useRef<string | null>(null);
  const suppressSelectionClearedRef = useRef(false);
  const suppressOutsideClickRef = useRef(false);
  // 캔버스에서 빈 사진 슬롯을 눌러 바로 올리는 경로도 같은 준비 파이프라인을 쓴다.
  const {
    preparing: isPreparingPhoto,
    error: photoPreparationError,
    prepare: preparePhoto,
  } = useImageUploadPreparation({ maxDimension: 1600 });

  const compact = useCompactEditor();
  const {
    activeTab,
    block,
    isApplyingPosterTemplate,
    isCanvasLoading,
    selectedId,
    selectedBlock,
    setActiveTab,
    setIsEdit,
  } = useEditorStore(
    useShallow(state => ({
      activeTab: state.activeTab,
      block: state.block,
      isApplyingPosterTemplate: state.isApplyingPosterTemplate,
      isCanvasLoading: state.isLoadingPoster,
      selectedId: state.selectedId,
      selectedBlock: state.selectedBlock,
      setActiveTab: state.setActiveTab,
      setIsEdit: state.setIsEdit,
    }))
  );

  const {
    canvas,
    setCanvas,
    handleDeleteEmptyShape,
    setupEventListeners,
    startCrop,
    cropTarget,
    initialData,
    toggleDrawingMode,
    replaceSlotImageBySlot,
  } = useFabricContext();
  const currentCanvasRef = useRef(canvas);
  // 저장된 포스터가 있으면 처음부터 채워진 상태로 본다(불러오는 동안 안내가 번쩍이지 않도록).
  const [hasPosterContent, setHasPosterContent] = useState(() =>
    Boolean(initialData)
  );

  useEffect(() => {
    currentCanvasRef.current = canvas;
  }, [canvas]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useSetFabricControls();
  useKeyboardEvents(canvas, isMouseInCanvasRef);

  const openSlotFilePicker = (target: SlotTargetObject) => {
    const slotId = getSlotId(target);
    if (!slotId) {
      return;
    }

    suppressSelectionClearedRef.current = true;
    suppressOutsideClickRef.current = true;
    pendingSlotRef.current = slotId;
    slotInputRef.current?.click();
  };

  const resetPendingSlot = () => {
    pendingSlotRef.current = null;
    suppressSelectionClearedRef.current = false;
    suppressOutsideClickRef.current = false;
  };

  const handleSlotPhotoChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!event.target.files?.length) {
      resetPendingSlot();
      return;
    }

    const pendingSlotId = pendingSlotRef.current;
    event.target.value = '';

    const startCanvas = canvas;
    if (!file || !startCanvas || !pendingSlotId) {
      resetPendingSlot();
      return;
    }

    const slotTarget = findPrimarySlotTargetBySlotId(
      startCanvas,
      pendingSlotId
    );
    if (!slotTarget || isFilledSlotImage(slotTarget)) {
      resetPendingSlot();
      return;
    }

    const uploadToken = claimSlotUploadRequest(startCanvas, pendingSlotId);

    // 40MB 초과·15초 지연·브라우저가 읽지 못하는 형식은 공용 준비 유틸이 걸러낸다.
    // 준비에 실패하면 캔버스는 그대로 두고 안내 문구·토스트로 이유를 알린다.
    const prepared = await preparePhoto(file);
    if (!prepared) {
      resetPendingSlot();
      return;
    }

    const currentCanvas = currentCanvasRef.current;
    if (
      !mountedRef.current ||
      currentCanvas !== startCanvas ||
      currentCanvas.disposed ||
      currentCanvas.destroyed ||
      !isSlotUploadRequestCurrent(startCanvas, pendingSlotId, uploadToken)
    ) {
      resetPendingSlot();
      return;
    }

    // 준비하는 동안 오른쪽 패널 등으로 같은 슬롯이 이미 채워졌거나 교체됐다면 덮어쓰지 않는다.
    const currentTarget = findPrimarySlotTargetBySlotId(
      startCanvas,
      pendingSlotId
    );
    if (
      !currentTarget ||
      currentTarget !== slotTarget ||
      isFilledSlotImage(currentTarget)
    ) {
      resetPendingSlot();
      return;
    }

    suppressSelectionClearedRef.current = true;
    try {
      const replacedImage = await replaceSlotImageBySlot(
        pendingSlotId,
        prepared.dataUrl
      );
      if (replacedImage) {
        setActiveTab('image');
      } else {
        suppressSelectionClearedRef.current = false;
        suppressOutsideClickRef.current = false;
      }
    } finally {
      pendingSlotRef.current = null;
      suppressOutsideClickRef.current = false;
    }
  };

  useEffect(() => {
    isInitialLoadDoneRef.current = false;
    if (!canvas) return;

    if (!initialData) {
      isInitialLoadDoneRef.current = true;
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const loadData = async () => {
      try {
        useEditorStore.setState({ isLoadingPoster: true });
        const savedPoster =
          typeof initialData === 'string'
            ? JSON.parse(initialData)
            : initialData;
        const jsonData = restoreLegacyPosterBackground({
          ...savedPoster,
          openingTemplateType:
            normalizeOpeningEventType(savedPoster?.openingTemplateType) ?? null,
        });

        await preloadFonts(jsonData);
        if (signal.aborted) return;
        await canvas.loadFromJSON(jsonData, undefined, { signal });
        if (signal.aborted) return;

        canvas.getObjects().forEach(obj => {
          if (isPosterSticker(obj)) configurePosterSticker(obj);
          if ((obj as FabricObjectWithLock).isLocked) {
            obj.set({
              lockMovementX: true,
              lockMovementY: true,
              lockScalingX: true,
              lockScalingY: true,
              lockRotation: true,
              hasControls: false,
              editable: false,
            });
          }

          if (
            obj.isType('textbox') ||
            obj.isType('itext') ||
            obj.isType('text')
          ) {
            const textObj = obj as Textbox | IText;
            textObj.set({
              dirty: true,
              objectCaching: false,
            });
            if ('_initDimensions' in textObj) {
              (textObj as any)._initDimensions();
            } else if ('initDimensions' in textObj) {
              (textObj as any).initDimensions();
            }
            textObj.setCoords();
          }
        });

        await stabilizeCanvasAfterLoad(canvas);
      } catch (error) {
        if (!signal.aborted) console.error('Fabric load Error:', error);
      } finally {
        if (!signal.aborted) {
          isInitialLoadDoneRef.current = true;
          useEditorStore.setState({ isLoadingPoster: false });
        }
      }
    };

    void loadData();
    return () => {
      controller.abort();
      useEditorStore.setState({ isLoadingPoster: false });
    };
  }, [canvas, initialData]);

  useEffect(() => {
    if (!canvas) return;

    const syncPosterContent = () => {
      // 저장된 포스터를 아직 불러오는 중이면 빈 캔버스를 근거로 판단하지 않는다.
      if (initialData && !isInitialLoadDoneRef.current) return;

      setHasPosterContent(
        canvasHasPosterContent({
          objectCount: canvas.getObjects().length,
          hasBackgroundImage: Boolean(canvas.backgroundImage),
          backgroundColor: canvas.backgroundColor,
        })
      );
    };

    syncPosterContent();
    canvas.on('object:added', syncPosterContent);
    canvas.on('object:removed', syncPosterContent);

    return () => {
      canvas.off('object:added', syncPosterContent);
      canvas.off('object:removed', syncPosterContent);
    };
  }, [canvas, initialData, selectedId]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const fabricCanvas = new Canvas(canvasRef.current, {
      width: POSTER_CANVAS_WIDTH,
      height: POSTER_CANVAS_HEIGHT,
      backgroundColor: '#ffffff',
      fireRightClick: true,
      stopContextMenu: true,
    });

    setCanvas(fabricCanvas);
    initAligningGuidelines(fabricCanvas);

    const selectBackground = () => {
      if (
        !fabricCanvas.isDrawingMode &&
        useEditorStore.getState().activeTab !== 'sticker'
      ) {
        setActiveTab('background');
      }
    };

    const handleSelection = () => {
      const activeObj = fabricCanvas.getActiveObject();
      if (!activeObj) {
        selectBackground();
        return;
      }

      if (isPosterSticker(activeObj)) {
        setActiveTab('sticker');
        return;
      }

      // 탭 전환 등의 기존 로직 수행
      const isActiveText =
        activeObj instanceof Textbox || activeObj instanceof IText;
      const imagePanelMode = getImagePanelMode(activeObj);
      // const isActiveShape =
      //   activeObj instanceof Rect ||
      //   activeObj instanceof Circle ||
      //   activeObj instanceof Triangle ||
      //   activeObj.isType('line');

      if (isActiveText) {
        setActiveTab('text');
      } else if (
        imagePanelMode === 'user-image' ||
        imagePanelMode === 'background-image' ||
        imagePanelMode === 'frame-image'
      ) {
        setActiveTab('image');
      } else if (imagePanelMode === 'empty-frame') {
        setActiveTab('image');
      }
      // else if (isActiveShape && isAdmin) {
      //   setActiveTab('shape');
      // }
      else {
        setActiveTab('background');
      }
    };

    const handleSelectionCleared = () => {
      if (suppressSelectionClearedRef.current) {
        suppressSelectionClearedRef.current = false;
        suppressOutsideClickRef.current = false;
        return;
      }

      selectBackground();
    };

    fabricCanvas.on('selection:created', handleSelection);
    fabricCanvas.on('selection:updated', handleSelection);
    fabricCanvas.on('selection:cleared', handleSelectionCleared);

    return () => {
      fabricCanvas.off('selection:created', handleSelection);
      fabricCanvas.off('selection:updated', handleSelection);
      fabricCanvas.off('selection:cleared', handleSelectionCleared);
      fabricCanvas.dispose();
    };
    // }, [isAdmin, setCanvas, setActiveTab]);
  }, [setCanvas, setActiveTab]);

  useEffect(() => {
    if (!canvas) return;

    if (activeTab !== 'graphic') {
      if (canvas.isDrawingMode) {
        toggleDrawingMode(canvas, { enable: false });
        if (activeTab !== 'sticker') setActiveTab('background');
      }
    }
  }, [canvas, activeTab, toggleDrawingMode, setActiveTab]);

  useEffect(() => {
    const fabricCanvas = canvas;
    if (!fabricCanvas) return;

    const markDirty = () => {
      if (isInitialLoadDoneRef.current) {
        useEditorStore.getState().setIsDirty(true);
      }
    };

    const events = [
      'object:added',
      'object:modified',
      'object:removed',
    ] as const;
    events.forEach(event => fabricCanvas.on(event, markDirty));

    return () => {
      events.forEach(event => fabricCanvas.off(event, markDirty));
    };
  }, [canvas]);

  useEffect(() => {
    const fabricCanvas = canvas;
    if (!fabricCanvas) return;
    setupEventListeners(fabricCanvas);

    const cleanupEmpty = handleDeleteEmptyShape(fabricCanvas);

    const handleDoubleClick = (options: TPointerEventInfo) => {
      if (
        options.target instanceof FabricImage &&
        !isPosterSticker(options.target)
      ) {
        startCrop(options.target);
      }
    };

    const handleStickerScaling = ({ target }: { target: FabricObject }) => {
      if (!isPosterSticker(target)) return;
      const scale = stickerScale(target, stickerSize(target));
      if (scale !== target.scaleX || scale !== target.scaleY) {
        target.set({ scaleX: scale, scaleY: scale });
        target.setCoords();
      }
    };

    const isSelectableAtPointer = (
      object: FabricObject | undefined,
      pointer: Point
    ) => {
      if (!object) return false;
      if (isReplaceableSlotImage(object)) {
        return isPointInsideSlotFrame(object, pointer);
      }
      return object.containsPoint(pointer);
    };
    // 마우스 드래그해 그룹으로 영역 선택시 잠금 객체 제외하고 선택될수있게
    const handleMouseDown = (options: TPointerEventInfo) => {
      const e = options.e as MouseEvent;
      if (e.button === 2) return; // 우클릭(Right Click)은 무시

      const pointer = options.scenePoint || fabricCanvas.getScenePoint(e);
      let target = options.target;

      if (target && !isSelectableAtPointer(target, pointer)) {
        target = undefined;
      }

      const targetId = target?.get('id');
      const isBackground = targetId === 'background-layer';
      const isLocked = (target as FabricObjectWithLock | undefined)?.isLocked;
      const isFrame = isFrameTarget(target);
      // 잠긴 객체가 잡혔을 때, 그 위치에 있는 다른 (잠기지 않은) 객체를 찾아서 선택해줌
      if (
        target &&
        (isLocked || isFrame) &&
        !isBackground &&
        !isPosterSticker(target)
      ) {
        const objects = fabricCanvas.getObjects();

        // 역순(맨 위 객체부터)으로 탐색하여 잠기지 않은 객체가 있는지 확인
        for (let i = objects.length - 1; i >= 0; i--) {
          const obj = objects[i];
          if (
            obj !== target &&
            !(obj as FabricObjectWithLock).isLocked &&
            !isFrameTarget(obj) &&
            isSelectableAtPointer(obj, pointer)
          ) {
            fabricCanvas.setActiveObject(obj);
            target = obj;
            break;
          }
        }
      }

      // 빈 공간 클릭(드래그 선택 시작) 또는 배경 클릭 시 잠긴 객체의 selectable 해제
      if (!target || isBackground) {
        fabricCanvas.getObjects().forEach(obj => {
          const t = obj as FabricObjectWithLock;
          if (
            (t.isLocked ||
              t.get('id') === 'background-layer' ||
              isFrameTarget(t)) &&
            t !== target
          ) {
            t.set({ selectable: false });
          }
        });

        if (!target) {
          if (
            !fabricCanvas.isDrawingMode &&
            useEditorStore.getState().activeTab !== 'sticker'
          ) {
            setActiveTab('background');
          }
        }
      }
    };

    /** 잠긴 객체·배경·프레임의 선택 가능 상태를 되돌린다. */
    const restoreLockedSelection = () => {
      fabricCanvas.getObjects().forEach(obj => {
        const target = obj as FabricObjectWithLock;
        if (
          target.isLocked ||
          target.get('id') === 'background-layer' ||
          isFrameTarget(target)
        ) {
          if (!target.selectable) target.set({ selectable: true });
        }
      });
    };

    const handleMouseUp = (options: TPointerEventInfo) => {
      // 드래그 종료 시 (또는 클릭 종료 시) 잠긴 객체와 배경 레이어의 selectable 다시 복구
      restoreLockedSelection();

      const pointer =
        options.scenePoint || fabricCanvas.getScenePoint(options.e);
      const slotTarget =
        isReplaceableSlotTarget(options.target) &&
        isSelectableAtPointer(options.target, pointer)
          ? options.target
          : null;

      if (slotTarget) {
        fabricCanvas.setActiveObject(slotTarget);
        setActiveTab('image');

        // if (!isAdmin && !isFilledSlotImage(slotTarget)) {
        if (!isFilledSlotImage(slotTarget)) {
          openSlotFilePicker(slotTarget);
        }
      }
    };

    fabricCanvas.on('mouse:dblclick', handleDoubleClick);
    fabricCanvas.on('object:scaling', handleStickerScaling);
    fabricCanvas.on('mouse:down', handleMouseDown);
    fabricCanvas.on('mouse:up', handleMouseUp);

    // 캔버스 밖에서 손을 떼거나 창을 벗어나면 mouse:up이 오지 않는다.
    // 그때 selectable:false가 남으면 템플릿의 장식 Path·프레임을 다시는 고를 수 없다.
    window.addEventListener('pointerup', restoreLockedSelection);
    window.addEventListener('blur', restoreLockedSelection);

    return () => {
      cleanupEmpty();
      fabricCanvas.off('mouse:dblclick', handleDoubleClick);
      fabricCanvas.off('object:scaling', handleStickerScaling);
      fabricCanvas.off('mouse:down', handleMouseDown);
      fabricCanvas.off('mouse:up', handleMouseUp);
      window.removeEventListener('pointerup', restoreLockedSelection);
      window.removeEventListener('blur', restoreLockedSelection);
    };
  }, [
    canvas,
    handleDeleteEmptyShape,
    replaceSlotImageBySlot,
    setActiveTab,
    setupEventListeners,
    startCrop,
    // isAdmin,
  ]);

  // 마우스가 캔버스에 들어왔는지 나갔는지 확인
  useEffect(() => {
    if (!canvas) return;
    const el = canvas.upperCanvasEl;
    const onEnter = () => (isMouseInCanvasRef.current = true);
    const onLeave = () => (isMouseInCanvasRef.current = false);

    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);

    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [canvas]);

  // 외부클릭시 액티브 해제
  useEffect(() => {
    if (!canvas) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (suppressOutsideClickRef.current) {
        suppressOutsideClickRef.current = false;
        return;
      }

      if (
        target.classList.contains('upper-canvas') ||
        e
          .composedPath()
          .some(
            node =>
              node instanceof HTMLElement &&
              (node.dataset.canvas === 'true' ||
                node.dataset.cropControls === 'true')
          )
      ) {
        return;
      }

      canvas.discardActiveObject();
      canvas.renderAll();
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [canvas]);

  return (
    <>
      <input
        ref={slotInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={isPreparingPhoto}
        onChange={handleSlotPhotoChange}
      />
      <div
        onClick={() => {
          setIsEdit(false);
          selectedBlock('mainPoster');
        }}
        aria-busy={isPreparingPhoto || isApplyingPosterTemplate || undefined}
        className={cn('relative w-[375px] h-[812px] shrink-0')}
      >
        {selectedId === 'mainPoster' && (
          <div
            data-canvas="true"
            className={cn(
              'absolute inset-0 z-10 w-full h-full ring-1 ring-inset ring-primary pointer-events-none'
            )}
          />
        )}

        {canvas &&
          !isCanvasLoading &&
          !hasPosterContent &&
          block.length > 0 &&
          selectedId !== 'mainPoster' && (
            <EmptyPosterGuide
              onChoosePoster={() => {
                setIsEdit(false);
                selectedBlock('mainPoster');
              }}
            />
          )}

        {canvas && !isCanvasLoading && <ContextMenu />}
        <div
          className={cn(
            'overflow-hidden',
            (isCanvasLoading || isApplyingPosterTemplate) &&
              'pointer-events-none cursor-progress'
          )}
        >
          <canvas
            ref={canvasRef}
            data-opening-poster
            className="w-full h-full"
          />
        </div>
        {(isPreparingPhoto || photoPreparationError) && (
          <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex justify-center">
            <div className="rounded-lg border border-black/5 bg-white/95 px-3 py-2 shadow-md">
              <ImageUploadStatus
                preparing={isPreparingPhoto}
                error={photoPreparationError}
              />
            </div>
          </div>
        )}
        {(isCanvasLoading || isApplyingPosterTemplate) && (
          <div
            role="status"
            className="absolute inset-0 z-20 flex cursor-progress flex-col items-center justify-center gap-3 bg-white/82 backdrop-blur-[1px]"
          >
            <LoadingSpinner className="h-7 w-7 animate-spin text-text-primary" />
            <p className="text-sm text-text-primary">
              {isCanvasLoading
                ? '저장된 포스터를 불러오는 중...'
                : '표지를 적용하는 중...'}
            </p>
          </div>
        )}
      </div>
      {!compact && selectedId === 'mainPoster' && <Toolbar />}
      {canvas && cropTarget && (
        <PosterPhotoCropDialog canvas={canvas} target={cropTarget} />
      )}
    </>
  );
};
