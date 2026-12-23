import { arrayMove, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft,
  ArrowRight,
  ArrowLeftToLine,
  Crop,
  Images,
  Plus,
  Replace,
  Trash2,
} from 'lucide-react';
import Image from 'next/image';
import { useLayoutEffect, useRef, type ChangeEventHandler } from 'react';

import { PictureLoadingSkeleton } from '@/components/atoms/picture/PictureLoadingSkeleton';
import SortableWrapper from '@/features/DndKit/Sort/SortableWrapper';

import styles from './MobilePictureGrid.module.css';

type Photo = { id: string; src: string; file: File | string };

function PhotoTile({
  item,
  number,
  selected,
  disabled,
  onSelect,
}: {
  item: Photo;
  number: number;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const { setNodeRef, listeners, transform, transition, isDragging } =
    useSortable({
      id: item.id,
      disabled,
      transition: { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' },
    });

  useLayoutEffect(() => {
    if (!selected) return;
    button.current?.scrollIntoView?.({
      block: 'nearest',
      inline: 'nearest',
      behavior: window.matchMedia?.('(prefers-reduced-motion: no-preference)')
        .matches
        ? 'smooth'
        : 'instant',
    });
  }, [selected, number]);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-dragging={isDragging || undefined}
    >
      <button
        ref={button}
        className={styles.tile}
        type="button"
        {...listeners}
        aria-label={`${number}번 사진 선택`}
        aria-pressed={selected}
        disabled={disabled}
        onContextMenu={event => event.preventDefault()}
        onClick={onSelect}
      >
        <Image
          src={item.src}
          alt=""
          fill
          unoptimized
          draggable={false}
          className="pointer-events-none object-cover"
        />
        <span key={number}>{number}</span>
      </button>
    </li>
  );
}

interface Props {
  label: string;
  photos: Photo[];
  limit: number;
  index: number;
  loadingCount: number;
  busy: boolean;
  onAdd: ChangeEventHandler<HTMLInputElement>;
  onMove: (items: Photo[]) => void;
  onSelect: (id: string | null) => void;
  onReplace: (file: File) => void;
  onCrop: () => void;
  onDelete: () => void;
  onUndo?: () => void;
}

export function MobilePictureGrid({
  label,
  photos,
  limit,
  index,
  loadingCount,
  busy,
  onAdd,
  onMove,
  onSelect,
  onReplace,
  onCrop,
  onDelete,
  onUndo,
}: Props) {
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const count = photos.length;
  const full = count >= limit;
  const empty = !count && !busy;
  function move(to: number) {
    onMove(arrayMove(photos, index, to));
  }

  return (
    <div className={styles.photos}>
      <span className="sr-only" role="status">
        {index >= 0 ? `${count}장 중 ${index + 1}번 사진 선택됨` : ''}
      </span>
      <input
        hidden
        ref={addInput}
        type="file"
        accept="image/*"
        multiple
        aria-label={label + ' 추가'}
        disabled={busy || full}
        onChange={onAdd}
      />
      <input
        hidden
        ref={replaceInput}
        type="file"
        accept="image/*"
        aria-label="사진 바꾸기"
        disabled={busy || index < 0}
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onReplace(file);
        }}
      />
      {(!empty || onUndo) && (
        <div className={styles.header}>
          {index >= 0 ? (
            <div
              className={styles.tools}
              role="group"
              aria-label={`${index + 1}번 사진 편집`}
            >
              <button
                type="button"
                disabled={busy || index === 0}
                onClick={() => move(0)}
              >
                <ArrowLeftToLine size={17} aria-hidden="true" />맨 앞
              </button>
              <button
                type="button"
                disabled={busy || index === 0}
                onClick={() => move(index - 1)}
              >
                <ArrowLeft size={17} aria-hidden="true" />
                앞으로
              </button>
              <button
                type="button"
                disabled={busy || index === count - 1}
                onClick={() => move(index + 1)}
              >
                <ArrowRight size={17} aria-hidden="true" />
                뒤로
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => replaceInput.current?.click()}
              >
                <Replace size={17} aria-hidden="true" />
                교체
              </button>
              <button type="button" disabled={busy} onClick={onCrop}>
                <Crop size={17} aria-hidden="true" />
                자르기
              </button>
              <button type="button" disabled={busy} onClick={onDelete}>
                <Trash2 size={17} aria-hidden="true" />
                삭제
              </button>
            </div>
          ) : (
            <div className={styles.summary}>
              {onUndo && !full ? (
                <div role="status">
                  사진을 삭제했어요
                  <button type="button" disabled={busy} onClick={onUndo}>
                    실행 취소
                  </button>
                </div>
              ) : (
                <div>
                  <strong>
                    {label} {count}
                    <span> / {limit}</span>
                  </strong>
                  {count > 0 && (
                    <span>
                      {count > 1 ? '눌러 편집 · 길게 눌러 이동' : '눌러 편집'}
                    </span>
                  )}
                </div>
              )}
              {!empty && !full && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => addInput.current?.click()}
                >
                  <Plus size={16} aria-hidden="true" />
                  추가
                </button>
              )}
            </div>
          )}
        </div>
      )}
      {empty ? (
        <button
          type="button"
          className={styles.empty}
          onClick={() => addInput.current?.click()}
        >
          <Images size={24} strokeWidth={1.6} aria-hidden="true" />
          <span>
            {label} 추가
            <small>여러 장을 한 번에 고를 수 있어요 · 최대 {limit}장</small>
          </span>
        </button>
      ) : (
        <SortableWrapper
          items={photos}
          holdToDrag
          className={styles.grid}
          onChange={items => {
            if (!busy) onMove(items);
          }}
          suffix={Array.from({ length: loadingCount }, (_, i) => (
            <li key={'loading-' + i}>
              <PictureLoadingSkeleton className="size-full rounded-xl" />
            </li>
          ))}
        >
          {(item, position) => (
            <PhotoTile
              key={item.id}
              item={item}
              number={position + 1}
              disabled={busy}
              selected={position === index}
              onSelect={() => onSelect(position === index ? null : item.id)}
            />
          )}
        </SortableWrapper>
      )}
    </div>
  );
}
