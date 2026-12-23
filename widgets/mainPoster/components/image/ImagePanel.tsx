import { FabricImage } from 'fabric';
import { ChangeEvent, useMemo, useRef } from 'react';

import { Button } from '@/components/atoms/button';
import { LeftEditorWrapper } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { useToast } from '@/shared/hooks/useToast';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { useImageUploadPreparation } from '../../hooks/useImageUploadPreparation';
import { getImagePanelMode } from '../../utils/imageSlot';
import { getPreviewExportMultiplier } from '../../utils/previewExport';
import { BackgroundImagePanel } from '../background/BackgroundImagePanel';

import { ImagePreview } from './ImagePreview';
import { ImageUploadStatus } from './ImageUploadStatus';
import { TemplateImagePanel } from './TemplateImagePanel';

export const ImagePanel = () => {
  const { canvas } = useFabricContext();
  const panelMode = getImagePanelMode(canvas?.getActiveObject());
  if (panelMode === 'background-image') {
    return <BackgroundImagePanel />;
  }
  if (panelMode === 'frame-image' || panelMode === 'empty-frame') {
    return <TemplateImagePanel />;
  }
  return <DefaultImagePanel />;
};

const DefaultImagePanel = () => {
  const { canvas, addImage, startCrop, activeInfo, syncActiveObjectInfo } =
    useFabricContext();
  const compact = useCompactEditor();
  const { warning } = useToast();
  const { preparing, error, prepare } = useImageUploadPreparation({
    maxDimension: 1600,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const activeObject = canvas?.getActiveObject();
  const activeUserImage =
    activeObject instanceof FabricImage &&
    getImagePanelMode(activeObject) === 'user-image'
      ? activeObject
      : null;
  const canReplace = Boolean(
    compact && activeUserImage && !activeUserImage.get('isLocked')
  );

  const imageSrc = useMemo(() => {
    if (!activeUserImage) return '';
    const multiplier = getPreviewExportMultiplier(
      activeUserImage.getScaledWidth(),
      activeUserImage.getScaledHeight()
    );
    return activeUserImage.toDataURL({
      format: 'webp',
      quality: 0.8,
      multiplier,
    });

    // Fabric mutates the selected image in place; activeInfo signals an edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUserImage, activeInfo]);

  const handleImageUpload = () => {
    inputRef.current?.click();
  };

  const handleChangeImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !canvas) return;

    const prepared = await prepare(file);
    if (!prepared) return;

    if (!canReplace || !activeUserImage) {
      addImage(prepared.dataUrl, canvas);
      return;
    }

    const image = new Image();
    image.src = prepared.dataUrl;
    try {
      await image.decode();
    } catch {
      warning('사진을 열 수 없어요. 다른 사진을 선택해주세요.');
      return;
    }
    if (
      !inputRef.current ||
      canvas.disposed ||
      canvas.getActiveObject() !== activeUserImage ||
      activeUserImage.get('isLocked')
    )
      return;

    // 기존 사진의 위치·크기·회전은 두고, 같은 비율로 새 사진의 중앙을 자른다.
    const { width, height, scaleX, scaleY } = activeUserImage;
    const ratio = Math.min(
      image.naturalWidth / width,
      image.naturalHeight / height
    );
    activeUserImage.setElement(image, {
      width: width * ratio,
      height: height * ratio,
    });
    activeUserImage.set({
      cropX: (image.naturalWidth - width * ratio) / 2,
      cropY: (image.naturalHeight - height * ratio) / 2,
      scaleX: scaleX / ratio,
      scaleY: scaleY / ratio,
      dirty: true,
    });
    activeUserImage.setCoords();
    canvas.requestRenderAll();
    canvas.fire('object:modified', { target: activeUserImage });
    syncActiveObjectInfo(canvas);
  };

  return (
    <LeftEditorWrapper
      ariaLabel="이미지 편집"
      className="overflow-y-scroll gap-2"
      data-crop-controls="true"
    >
      <ImagePreview
        src={imageSrc}
        alt="이미지 미리보기"
        replaceable={canReplace}
        inputRef={inputRef}
        onUploadClick={handleImageUpload}
        onInputChange={handleChangeImage}
        busy={preparing}
      />
      <ImageUploadStatus preparing={preparing} error={error} />
      {activeUserImage && (
        <Button
          className="w-fit shrink-0 whitespace-nowrap px-3 motion-safe:animate-fade-in"
          disabled={Boolean(activeUserImage.get('isLocked'))}
          onClick={() => startCrop(activeUserImage)}
        >
          사진 편집
        </Button>
      )}
    </LeftEditorWrapper>
  );
};
