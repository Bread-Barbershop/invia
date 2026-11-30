import { FabricImage } from 'fabric';
import { ChangeEvent, useMemo, useRef } from 'react';

import { Button } from '@/components/atoms/button';
import { LeftEditorWrapper } from '@/components/organisms/wrapper/LeftEditorWrapper';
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
  const { canvas, addImage, startCrop, activeInfo } = useFabricContext();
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

    addImage(prepared.dataUrl, canvas);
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
        inputRef={inputRef}
        onUploadClick={handleImageUpload}
        onInputChange={handleChangeImage}
        busy={preparing}
      />
      <ImageUploadStatus preparing={preparing} error={error} />
      {activeUserImage && (
        <Button
          className="w-fit shrink-0 whitespace-nowrap px-3 motion-safe:animate-[fade-in_180ms_ease-out]"
          disabled={Boolean(activeUserImage.get('isLocked'))}
          onClick={() => startCrop(activeUserImage)}
        >
          사진 편집
        </Button>
      )}
    </LeftEditorWrapper>
  );
};
