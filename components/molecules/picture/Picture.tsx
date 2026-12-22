'use client';

import Image from 'next/image';
import React, { useLayoutEffect, useRef, useState } from 'react';

import { Label } from '@/components/atoms/label';
import { PictureInput } from '@/components/atoms/picture/PictureInput';
import { PictureLoadingSkeleton } from '@/components/atoms/picture/PictureLoadingSkeleton';
import { PicturePreview } from '@/components/atoms/picture/PicturePreview';
import SortableItem from '@/features/DndKit/Sort/SortableItem';
import SortableWrapper from '@/features/DndKit/Sort/SortableWrapper';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { useDriveImageResolveContext } from '@/shared/hooks/useDriveImageResolveMode';
import { cn } from '@/shared/utils/cn';
import { prepareReplacementImage } from '@/shared/utils/imageCompression';
import { describeImagePreparationError } from '@/shared/utils/imageUploadPreparation';
import { resolveDriveImageSource } from '@/shared/utils/media/driveImageUtils';
import { registerPendingPhotoReplacement } from '@/shared/utils/pendingPhotoReplacement';

import { croppedPhotoFile } from './photoCrop';
import { PhotoCropDialog } from './PhotoCropDialog';
import { pictureVariants } from './Picture.style';

interface PictureProps {
  value?: (File | string)[];
  label: string;
  labelClassName?: string;
  multiple?: boolean;
  onChange?: (files: (File | string)[]) => void;
  onUpdateFiles?: (files: (File | string)[]) => void;
  onDelete?: (files?: (File | string)[]) => void;
  className?: string;
  previewClassName?: string;
  inputClassName?: string;
  /** 이미지 압축 등 비동기 처리 중인 파일 개수. 개수만큼 스켈레톤을 보여주고 입력을 비활성화한다. */
  loadingCount?: number;
}

export const Picture = ({
  value,
  label = '사진',
  labelClassName,
  multiple,
  onChange,
  onUpdateFiles,
  onDelete,
  className,
  previewClassName,
  inputClassName,
  loadingCount = 0,
}: PictureProps) => {
  const compact = useCompactEditor();
  const mobileGallery = Boolean(
    compact && multiple && onUpdateFiles && onDelete
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{
    file: File | string;
    index: number;
  } | null>(null);
  const [preview, setPreview] = useState<
    { id: string; src: string; file: File | string }[]
  >([]);

  const index = preview.findIndex(item => item.id === selected);
  const active = preview[index];
  const replacementInput = useRef<HTMLInputElement>(null);
  const previewRef = useRef(preview);
  const nextId = useRef(0);
  const pendingReplacement = useRef<{
    id: string;
    controller: AbortController;
    release: () => void;
  } | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [replacementError, setReplacementError] = useState<string | null>(null);
  const [cropId, setCropId] = useState<string | null>(null);
  const cropTarget = preview.find(item => item.id === cropId);
  const updateFiles = onUpdateFiles ?? onChange;
  const { folderId, mode } = useDriveImageResolveContext();

  useLayoutEffect(() => {
    const remaining = [...previewRef.current];
    const newPreview = (value ?? []).map(file => {
      const index = remaining.findIndex(item => item.file === file);
      const existing = index < 0 ? undefined : remaining.splice(index, 1)[0];
      const src =
        typeof file === 'string'
          ? resolveDriveImageSource(file, { folderId, mode })
          : (existing?.src ?? URL.createObjectURL(file));
      return { id: existing?.id ?? String(++nextId.current), file, src };
    });

    remaining.forEach(item => {
      if (typeof item.file !== 'string') URL.revokeObjectURL(item.src);
    });

    const pending = pendingReplacement.current;
    if (pending && !newPreview.some(item => item.id === pending.id)) {
      pendingReplacement.current = null;
      pending.controller.abort();
      pending.release();
      setReplacing(false);
    }

    previewRef.current = newPreview;
    setPreview(newPreview);
  }, [value, folderId, mode]);

  // 컴포넌트 언마운트 시 모든 URL 해제
  useLayoutEffect(() => {
    return () => {
      const pending = pendingReplacement.current;
      pendingReplacement.current = null;
      pending?.controller.abort();
      pending?.release();
      previewRef.current.forEach(item => {
        if (typeof item.file !== 'string') {
          URL.revokeObjectURL(item.src);
        }
      });
      previewRef.current = [];
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (onChange) {
      onChange(files);
    }
    // 인풋값을 초기화하여 의도치 않은 중복 트리거를 방지하고,
    // 동일한 파일을 다시 선택했을 때도 이벤트가 발생하도록 합니다.
    e.target.value = '';
  };

  const handleMove = (
    items: { id: string; src: string; file: File | string }[]
  ) => {
    previewRef.current = items;
    setPreview(items);
    const files = items.map(item => item.file);
    updateFiles?.(files);
  };

  /** 삭제 후 다시 추가하지 않고 같은 자리의 사진만 새 파일로 바꾼다. */
  const handleReplace = async (id: string, file: File) => {
    if (!updateFiles || pendingReplacement.current) return;

    const controller = new AbortController();
    const request = {
      id,
      controller,
      release: registerPendingPhotoReplacement(),
    };
    pendingReplacement.current = request;
    setReplacing(true);
    setReplacementError(null);

    let saving = false;
    try {
      const replacement = await prepareReplacementImage(
        file,
        controller.signal
      );
      const current = previewRef.current;
      if (controller.signal.aborted || !current.some(item => item.id === id)) {
        return;
      }

      saving = true;
      await updateFiles(
        current.map(item => (item.id === id ? replacement : item.file))
      );
    } catch (error) {
      if (controller.signal.aborted) return;
      setReplacementError(
        saving
          ? '사진을 저장하지 못했어요. 다시 시도해주세요.'
          : describeImagePreparationError(error)
      );
    } finally {
      request.release();
      if (pendingReplacement.current === request) {
        pendingReplacement.current = null;
        setReplacing(false);
      }
    }
  };

  const handleRemove = (id: string) => {
    if (!value || !onDelete) return;
    if (pendingReplacement.current?.id === id) {
      const pending = pendingReplacement.current;
      pendingReplacement.current = null;
      pending.controller.abort();
      pending.release();
      setReplacing(false);
    }
    const item = preview.find(entry => entry.id === id);
    if (mobileGallery && item) {
      setRemoved({ file: item.file, index: preview.indexOf(item) });
      setSelected(null);
    }
    const updatedFiles = preview
      .filter(item => item.id !== id)
      .map(item => item.file);
    onDelete(updatedFiles);
  };
  function movePhoto(direction: number) {
    if (!active || index + direction < 0 || index + direction >= preview.length)
      return;
    const items = [...preview];
    items.splice(index, 1);
    items.splice(index + direction, 0, active);
    handleMove(items);
  }
  const busy = replacing || loadingCount > 0;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className={pictureVariants()}>
        <Label className={cn('font-semibold shrink-0', labelClassName)}>
          {label}
        </Label>
        <SortableWrapper
          items={preview}
          onChange={(items, e) => {
            e?.stopPropagation();
            handleMove(items);
          }}
          className="flex-row flex-wrap gap-2"
          suffix={
            <>
              {Array.from({ length: loadingCount }).map((_, index) => (
                <li key={`picture-loading-${index}`}>
                  <PictureLoadingSkeleton className={previewClassName} />
                </li>
              ))}
              {(multiple || preview.length === 0) &&
                loadingCount === 0 &&
                !replacing && (
                  <li>
                    <PictureInput
                      aria-label={`${label} 추가`}
                      multiple={multiple}
                      className={inputClassName}
                      onChange={handleChange}
                    />
                  </li>
                )}
            </>
          }
        >
          {(item, position) =>
            mobileGallery ? (
              <SortableItem
                key={item.id}
                id={item.id}
                className="touch-none rounded-xl"
              >
                <button
                  type="button"
                  aria-label={`${position + 1}번 사진 선택`}
                  aria-pressed={item.id === selected}
                  onClick={() =>
                    setSelected(item.id === selected ? null : item.id)
                  }
                  className="relative size-[60px] touch-none overflow-hidden rounded-xl outline-offset-2 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-1 motion-safe:transition-shadow duration-300"
                >
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    unoptimized
                    draggable={false}
                    className="pointer-events-none object-cover"
                  />
                  <span className="absolute bottom-0 left-0 rounded-tr-lg bg-black/60 px-1.5 py-0.5 text-xs text-white">
                    {position + 1}
                  </span>
                </button>
              </SortableItem>
            ) : (
              <SortableItem id={item.id} key={item.id}>
                <PicturePreview
                  src={item.src}
                  className={previewClassName}
                  onDelete={() => handleRemove(item.id)}
                  onReplace={
                    loadingCount === 0 && !replacing && updateFiles
                      ? (file: File) => void handleReplace(item.id, file)
                      : undefined
                  }
                  onCrop={
                    loadingCount === 0 && !replacing && updateFiles
                      ? () => setCropId(item.id)
                      : undefined
                  }
                />
              </SortableItem>
            )
          }
        </SortableWrapper>
      </div>
      {mobileGallery && active && (
        <div
          role="group"
          aria-label={`${index + 1}번 사진 편집`}
          className="flex w-full items-center gap-1 rounded-xl bg-neutral-50 px-1 text-[13px] text-text-primary motion-safe:animate-fade-in [&>button]:min-h-11 [&>button]:flex-1 [&>button:disabled]:opacity-35"
        >
          <button
            type="button"
            disabled={busy || index === 0}
            onClick={() => movePhoto(-1)}
          >
            앞으로
          </button>
          <button
            type="button"
            disabled={busy || index === preview.length - 1}
            onClick={() => movePhoto(1)}
          >
            뒤로
          </button>
          <input
            ref={replacementInput}
            type="file"
            accept="image/*"
            hidden
            aria-label="사진 바꾸기"
            onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void handleReplace(active.id, file);
            }}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => replacementInput.current?.click()}
          >
            교체
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setCropId(active.id)}
          >
            자르기
          </button>
          <button
            type="button"
            disabled={busy}
            className="text-red-600"
            onClick={() => handleRemove(active.id)}
          >
            삭제
          </button>
        </div>
      )}
      {mobileGallery && removed && (
        <div
          role="status"
          className="flex items-center justify-between gap-1 px-2 text-[13px] motion-safe:animate-fade-in"
        >
          사진을 삭제했어요
          <button
            type="button"
            className="min-h-11 font-semibold text-primary"
            disabled={busy || preview.length >= 30}
            onClick={() => {
              const files = preview.map(item => item.file);
              files.splice(removed.index, 0, removed.file);
              onUpdateFiles?.(files);
              setRemoved(null);
            }}
          >
            실행 취소
          </button>
        </div>
      )}
      {replacing && (
        <p role="status" className="text-xs text-text-secondary">
          새 사진을 처리하고 있어요.
        </p>
      )}
      {replacementError && (
        <p
          role="alert"
          className="break-keep text-balance text-xs leading-relaxed text-status-error"
        >
          {replacementError}
        </p>
      )}
      {cropTarget && (
        <PhotoCropDialog
          key={cropTarget.id}
          src={cropTarget.src}
          onClose={() => setCropId(null)}
          onApply={async (image, rect) => {
            const name =
              cropTarget.file instanceof File ? cropTarget.file.name : 'photo';
            const file = await croppedPhotoFile(image, rect, name);
            const current = previewRef.current;
            if (!current.some(item => item.id === cropTarget.id)) return;
            const files = current.map(item =>
              item.id === cropTarget.id ? file : item.file
            );
            await updateFiles?.(files);
          }}
        />
      )}
    </div>
  );
};
Picture.displayName = 'Picture';
