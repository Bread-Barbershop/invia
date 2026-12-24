'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ReactCrop, { type PercentCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

import {
  INVITATION_STAMP_PHOTO_ASPECT as STAMP_ASPECT,
  normalizeOpeningPosterCrop,
  type OpeningPosterCrop,
} from '@/shared/utils/invitationOpenings';

const STAMP_PREVIEW_HEIGHT = 204;
const MAX_ZOOM = 4;
const FULL_POSTER = { x: 0, y: 0, width: 1, height: 1 };

const button =
  'rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50';

type PosterSize = { width: number; height: number };

function centeredStampCrop(poster: PosterSize, region: OpeningPosterCrop) {
  const ratio = (poster.height / poster.width) * STAMP_ASPECT;
  const width = Math.min(region.width, region.height * ratio);
  const height = width / ratio;
  return {
    x: region.x + (region.width - width) / 2,
    y: region.y + (region.height - height) / 2,
    width,
    height,
  };
}

function zoomedStampCrop(
  poster: PosterSize,
  zoom: number,
  centerX: number,
  centerY: number
) {
  const full = centeredStampCrop(poster, FULL_POSTER);
  const width = full.width / zoom;
  const height = full.height / zoom;
  return {
    x: Math.max(0, Math.min(centerX - width / 2, 1 - width)),
    y: Math.max(0, Math.min(centerY - height / 2, 1 - height)),
    width,
    height,
  };
}

const cropLabels = {
  cropArea: '우표에 넣을 사진 영역',
  nwDragHandle: '왼쪽 위 모서리 크기 조절',
  nDragHandle: '위쪽 가장자리 크기 조절',
  neDragHandle: '오른쪽 위 모서리 크기 조절',
  eDragHandle: '오른쪽 가장자리 크기 조절',
  seDragHandle: '오른쪽 아래 모서리 크기 조절',
  sDragHandle: '아래쪽 가장자리 크기 조절',
  swDragHandle: '왼쪽 아래 모서리 크기 조절',
  wDragHandle: '왼쪽 가장자리 크기 조절',
};

export function OpeningStampCropDialog({
  mode = 'stamp',
  src,
  initialCrop,
  photoArea,
  onApply,
  onClose,
}: {
  mode?: 'stamp' | 'photo';
  src?: string;
  initialCrop?: OpeningPosterCrop;
  photoArea?: OpeningPosterCrop;
  onApply: (crop?: OpeningPosterCrop) => void;
  onClose: () => void;
}) {
  const stamp = mode === 'stamp';
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [poster, setPoster] = useState<PosterSize>();
  const [photoFailed, setPhotoFailed] = useState(false);
  const [crop, setCrop] = useState<OpeningPosterCrop>();
  const [automatic, setAutomatic] = useState(!initialCrop);

  const fullCrop = poster && centeredStampCrop(poster, FULL_POSTER);
  const autoCrop = poster && photoArea && centeredStampCrop(poster, photoArea);
  const visible = automatic ? autoCrop : crop;
  const zoom = fullCrop && crop ? fullCrop.width / crop.width : 1;
  const maxZoom = Math.max(MAX_ZOOM, Math.ceil(zoom));
  const percentCrop: PercentCrop | undefined = crop && {
    unit: '%',
    x: crop.x * 100,
    y: crop.y * 100,
    width: crop.width * 100,
    height: crop.height * 100,
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const canvas = previewRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !visible || !poster) return;
    const paint = canvas.getContext('2d');
    if (!paint) return;
    paint.clearRect(0, 0, canvas.width, canvas.height);
    paint.imageSmoothingQuality = 'high';
    paint.drawImage(
      image,
      visible.x * poster.width,
      visible.y * poster.height,
      visible.width * poster.width,
      visible.height * poster.height,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }, [poster, visible]);

  function changeCrop(next: PercentCrop) {
    if (!poster || !fullCrop || !next.width || !next.height) return;
    setAutomatic(false);
    setCrop(
      zoomedStampCrop(
        poster,
        Math.min(maxZoom, Math.max(1, (fullCrop.width * 100) / next.width)),
        (next.x + next.width / 2) / 100,
        (next.y + next.height / 2) / 100
      )
    );
  }

  function changeZoom(next: number) {
    if (!poster || !crop) return;
    setAutomatic(false);
    setCrop(
      zoomedStampCrop(
        poster,
        next,
        crop.x + crop.width / 2,
        crop.y + crop.height / 2
      )
    );
  }

  function reset() {
    setCrop(autoCrop ?? fullCrop);
    setAutomatic(true);
  }

  function dismiss() {
    dialogRef.current?.close();
    onClose();
  }

  const selection = automatic ? undefined : normalizeOpeningPosterCrop(crop);
  const canApply = Boolean(selection || (automatic && (initialCrop || poster)));

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-crop-controls="true"
      className="modal-reveal fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,520px)] overflow-auto rounded-2xl bg-white p-4 text-left text-text-primary shadow-xl backdrop:bg-black/40 backdrop:backdrop-blur-sm sm:p-6"
      onClick={event => event.stopPropagation()}
      onKeyDown={event => event.stopPropagation()}
      onCancel={event => {
        event.preventDefault();
        dismiss();
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-lg font-semibold">
            {stamp ? '우표 사진 영역' : '대표 사진 영역'}
          </h2>
          <p id={descriptionId} className="mt-1 text-sm text-text-secondary">
            {stamp
              ? '공개 표지에서 우표에 담을 부분을 선택하세요.'
              : '오프닝에 보여 줄 부분을 선택하세요.'}
          </p>
        </div>
        <button
          type="button"
          aria-label="닫기"
          onClick={dismiss}
          className={`${button} -mr-1 flex size-10 shrink-0 items-center justify-center p-0 hover:bg-bg-sub`}
        >
          <X size={19} aria-hidden />
        </button>
      </div>

      {src && !photoFailed ? (
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-3 rounded-xl bg-bg-sub p-3 sm:grid-cols-[minmax(0,1fr)_8rem] sm:gap-4">
          <div className="flex min-w-0 justify-center">
            <ReactCrop
              aspect={STAMP_ASPECT}
              crop={percentCrop}
              onChange={(_, percent) => changeCrop(percent)}
              keepSelection
              disabled={!poster}
              ariaLabels={
                stamp
                  ? cropLabels
                  : { ...cropLabels, cropArea: '대표 사진 영역' }
              }
            >
              {/* Coordinates come from this decoded preview of the public cover. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imageRef}
                src={src}
                alt={stamp ? '현재 표지' : '현재 대표 사진'}
                draggable={false}
                className="block max-w-full select-none"
                style={{
                  maxHeight: 'min(44dvh, 340px)',
                  width: 'auto',
                  height: 'auto',
                }}
                onLoad={({ currentTarget }) => {
                  const size = {
                    width: currentTarget.naturalWidth,
                    height: currentTarget.naturalHeight,
                  };
                  if (!size.width || !size.height) return;
                  setPoster(size);
                  setCrop(
                    centeredStampCrop(
                      size,
                      initialCrop ?? photoArea ?? FULL_POSTER
                    )
                  );
                }}
                onError={() => setPhotoFailed(true)}
              />
            </ReactCrop>
          </div>
          <figure className="min-w-0 text-center">
            <div className="rounded-sm border border-[#e2d2bd] bg-[#fbf4e8] p-1 shadow-sm">
              {visible ? (
                <canvas
                  ref={previewRef}
                  width={Math.round(STAMP_PREVIEW_HEIGHT * STAMP_ASPECT)}
                  height={STAMP_PREVIEW_HEIGHT}
                  className="block w-full bg-white"
                  aria-label={stamp ? '선택한 우표 사진' : '선택한 대표 사진'}
                  role="img"
                />
              ) : (
                <div
                  aria-hidden
                  className="grid place-items-center bg-[#f3e7d4] text-lg text-[#a84736]"
                  style={{ aspectRatio: STAMP_ASPECT }}
                >
                  {automatic ? '✦' : ''}
                </div>
              )}
            </div>
            <figcaption className="mt-2 text-xs text-text-secondary">
              {!stamp
                ? '사진 미리보기'
                : automatic
                  ? autoCrop
                    ? '자동 우표'
                    : '자동 장식'
                  : '우표 미리보기'}
            </figcaption>
          </figure>
        </div>
      ) : (
        <p role="alert" className="mt-4 rounded-lg bg-bg-sub p-4 text-sm">
          표지를 불러오지 못했어요. 표지를 확인하고 다시 열어 주세요.
        </p>
      )}

      {crop && !photoFailed && (
        <div className="mt-4">
          <label className="flex flex-col gap-2 text-sm font-medium">
            <span className="flex justify-between">
              사진 확대
              <span aria-hidden className="text-text-secondary tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
            </span>
            <input
              type="range"
              min={100}
              max={maxZoom * 100}
              step={1}
              value={Math.round(zoom * 100)}
              aria-valuetext={`${Math.round(zoom * 100)}%`}
              className="h-7 w-full accent-text-primary"
              onChange={event =>
                changeZoom(event.currentTarget.valueAsNumber / 100)
              }
            />
          </label>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
            <p className="text-xs text-text-secondary">
              영역을 끌거나 선택한 뒤 방향키로 옮길 수 있어요.
            </p>
            {automatic && !autoCrop && (
              <button
                type="button"
                className="rounded px-1 py-2 text-xs font-semibold text-text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                onClick={() => setAutomatic(false)}
              >
                이 영역 사용
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          className={`${button} px-1 text-text-secondary hover:text-text-primary`}
          disabled={automatic || (!crop && !initialCrop)}
          onClick={reset}
        >
          자동으로 되돌리기
        </button>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            className={`${button} border border-border-divider`}
            onClick={dismiss}
          >
            취소
          </button>
          <button
            type="button"
            className={`${button} bg-text-primary text-white`}
            disabled={!canApply}
            onClick={() => {
              if (!canApply) return;
              dialogRef.current?.close();
              onApply(selection);
            }}
          >
            적용
          </button>
        </div>
      </div>
    </dialog>,
    document.body
  );
}
