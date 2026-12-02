import { ChangeEvent, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/atoms/button';
import { EditorNoticeList } from '@/components/molecules/editor-notice';
import { RangeControl } from '@/components/molecules/range-control/RangeControl';
import { LeftEditorWrapper } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { useImageUploadPreparation } from '../../hooks/useImageUploadPreparation';
import {
  claimSlotUploadRequest,
  isSlotUploadRequestCurrent,
} from '../../slot/slotUploadRequest';
import { isFilledSlotImage } from '../../utils/imageSlot';

import { ImagePreview } from './ImagePreview';
import { ImageUploadStatus } from './ImageUploadStatus';

const POSITION_MIN = -50;
const POSITION_MAX = 50;
const SCALE_MIN = 100;
const SCALE_MAX = 400;
const SCALE_OFFSET_MIN = 0;
const SCALE_OFFSET_MAX = SCALE_MAX - SCALE_MIN;

const clampPosition = (value: number) =>
  Math.min(POSITION_MAX, Math.max(POSITION_MIN, value));
const clampScale = (value: number) =>
  Math.min(SCALE_MAX, Math.max(SCALE_MIN, value));
const clampScaleOffset = (value: number) =>
  Math.min(SCALE_OFFSET_MAX, Math.max(SCALE_OFFSET_MIN, value));
const scaleToOffset = (value: number) => clampScale(value) - SCALE_MIN;

export const TemplateImagePanel = () => {
  const {
    canvas,
    activeInfo,
    replaceSlotImageBySlot,
    getSlotImagePositionBySlot,
    updateSlotImagePositionBySlot,
    getSlotImageScaleBySlot,
    updateSlotImageScaleBySlot,
    exportSlotImagePreviewBySlot,
    startCrop,
    getActiveSlotEntity,
  } = useFabricContext();
  const { preparing, error, prepare } = useImageUploadPreparation({
    maxDimension: 1600,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const currentCanvasRef = useRef(canvas);
  const [imageSrc, setImageSrc] = useState('');

  useEffect(() => {
    currentCanvasRef.current = canvas;
  }, [canvas]);
  const [displayValue, setDisplayValue] = useState({
    x: '0',
    y: '0',
    scale: '0',
  });
  const activeSlotEntity = getActiveSlotEntity();
  const activeSlotKey = activeSlotEntity?.slotId ?? null;
  const position = activeSlotKey
    ? (getSlotImagePositionBySlot(activeSlotKey) ?? { x: 0, y: 0 })
    : { x: 0, y: 0 };
  const scale = activeSlotKey
    ? (getSlotImageScaleBySlot(activeSlotKey) ?? SCALE_MIN)
    : SCALE_MIN;

  const selectedImage = canvas?.getActiveObject();
  const filledImage = isFilledSlotImage(selectedImage) ? selectedImage : null;
  const canAdjustPhoto = Boolean(activeSlotKey && filledImage);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setDisplayValue({
      x: String(clampPosition(position.x)),
      y: String(clampPosition(position.y)),
      scale: String(scaleToOffset(scale)),
    });
  }, [activeSlotKey, position.x, position.y, scale]);

  useEffect(() => {
    if (!activeSlotKey) {
      setImageSrc('');
      return;
    }
    setImageSrc(exportSlotImagePreviewBySlot(activeSlotKey));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, activeInfo, activeSlotKey]);

  const handleUploadClick = () => {
    inputRef.current?.click();
  };

  const handleChangeImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    const startCanvas = canvas;
    const startSlotKey = activeSlotKey;
    if (!file || !startCanvas || !startSlotKey) return;

    const uploadToken = claimSlotUploadRequest(startCanvas, startSlotKey);
    const prepared = await prepare(file);
    if (!prepared) return;

    const currentCanvas = currentCanvasRef.current;
    if (
      !mountedRef.current ||
      currentCanvas !== startCanvas ||
      currentCanvas.disposed ||
      currentCanvas.destroyed ||
      !isSlotUploadRequestCurrent(startCanvas, startSlotKey, uploadToken)
    ) {
      return;
    }

    await replaceSlotImageBySlot(startSlotKey, prepared.dataUrl);
  };

  const handleSlotPositionChange = (axis: 'x' | 'y', value: number) => {
    const nextValue = clampPosition(value);
    setDisplayValue(current => ({
      ...current,
      [axis]: String(nextValue),
    }));

    if (canvas && activeSlotKey) {
      updateSlotImagePositionBySlot(activeSlotKey, axis, nextValue);
    }
  };

  const handleSlotPositionCommit = (axis: 'x' | 'y', value: number) => {
    const nextValue = clampPosition(value);
    setDisplayValue(current => ({
      ...current,
      [axis]: String(nextValue),
    }));

    if (canvas && activeSlotKey) {
      updateSlotImagePositionBySlot(activeSlotKey, axis, nextValue, {
        saveHistory: true,
        syncActiveObjectInfo: true,
      });
      setImageSrc(exportSlotImagePreviewBySlot(activeSlotKey));
    }
  };

  const handleSlotScaleChange = (value: number) => {
    const nextScale = clampScale(value);
    setDisplayValue(current => ({
      ...current,
      scale: String(scaleToOffset(nextScale)),
    }));

    if (canvas && activeSlotKey) {
      updateSlotImageScaleBySlot(activeSlotKey, nextScale);
    }
  };

  const handleSlotScaleCommit = (value: number) => {
    const nextScale = clampScale(value);
    setDisplayValue(current => ({
      ...current,
      scale: String(scaleToOffset(nextScale)),
    }));

    if (canvas && activeSlotKey) {
      updateSlotImageScaleBySlot(activeSlotKey, nextScale, {
        saveHistory: true,
        syncActiveObjectInfo: true,
      });
      setImageSrc(exportSlotImagePreviewBySlot(activeSlotKey));
    }
  };

  return (
    <LeftEditorWrapper
      ariaLabel="프레임 이미지 편집"
      className="overflow-y-scroll gap-2"
      data-crop-controls="true"
    >
      <ImagePreview
        src={imageSrc}
        alt="프레임 이미지 미리보기"
        inputRef={inputRef}
        onUploadClick={handleUploadClick}
        onInputChange={handleChangeImage}
        allowPreviewClick={true}
        busy={preparing}
        emptyStateContent={
          <p className="text-base font-medium text-black">
            이미지를 추가해주세요
          </p>
        }
      />
      <ImageUploadStatus preparing={preparing} error={error} />
      {filledImage && (
        <Button
          className="w-fit shrink-0 whitespace-nowrap px-3 motion-safe:animate-[fade-in_180ms_ease-out]"
          onClick={() => startCrop(filledImage)}
        >
          사진 편집
        </Button>
      )}
      <RangeControl
        label="X축"
        min={POSITION_MIN}
        max={POSITION_MAX}
        step={1}
        value={position.x}
        displayValue={displayValue.x}
        allowNegative
        disabled={!canAdjustPhoto}
        onDisplayValueChange={value => {
          setDisplayValue(current => ({
            ...current,
            x: value,
          }));
        }}
        onChange={value => {
          handleSlotPositionChange('x', value);
        }}
        onCommit={value => {
          handleSlotPositionCommit('x', value);
        }}
      />
      <RangeControl
        label="Y축"
        min={POSITION_MIN}
        max={POSITION_MAX}
        step={1}
        value={position.y}
        displayValue={displayValue.y}
        allowNegative
        disabled={!canAdjustPhoto}
        onDisplayValueChange={value => {
          setDisplayValue(current => ({
            ...current,
            y: value,
          }));
        }}
        onChange={value => {
          handleSlotPositionChange('y', value);
        }}
        onCommit={value => {
          handleSlotPositionCommit('y', value);
        }}
      />
      <RangeControl
        label="배율"
        min={SCALE_OFFSET_MIN}
        max={SCALE_OFFSET_MAX}
        step={5}
        value={scaleToOffset(scale)}
        displayValue={displayValue.scale}
        disabled={!canAdjustPhoto}
        onDisplayValueChange={value => {
          setDisplayValue(current => ({
            ...current,
            scale: value,
          }));
        }}
        onChange={value => {
          handleSlotScaleChange(SCALE_MIN + clampScaleOffset(value));
        }}
        onCommit={value => {
          handleSlotScaleCommit(SCALE_MIN + clampScaleOffset(value));
        }}
      />
      <EditorNoticeList
        className="pl-1"
        notices={[
          {
            id: 'image-position',
            text: 'X축, Y축 조정을 통해 이미지가 보이는 위치를 변경할 수 있습니다.',
          },
        ]}
      />
    </LeftEditorWrapper>
  );
};
