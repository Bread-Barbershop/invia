'use client';

import { Copy, Search, Trash2 } from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import { usePosterStickers } from '../../hooks/usePosterStickers';
import {
  STICKERS,
  STICKER_CATEGORIES,
  STICKER_GRID_SIZE,
  STICKER_MAX_SIZE,
  STICKER_MIN_SIZE,
} from '../../stickers/catalog';

import styles from './StickerPanel.module.css';

type Sticker = (typeof STICKERS)[number];
type Category = (typeof STICKER_CATEGORIES)[number];

const RANGE_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

const actionClass =
  'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border-divider px-2 text-[11px] font-medium text-text-secondary hover:bg-bg-sub focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-45';

function StickerSprite({
  sticker,
  className,
}: {
  sticker: Sticker;
  className: string;
}) {
  const step = 100 / (STICKER_GRID_SIZE - 1);
  const dimension = STICKER_GRID_SIZE * 100;
  return (
    <span
      aria-hidden="true"
      className={cn('aspect-square shrink-0 bg-no-repeat', className)}
      style={{
        backgroundImage: `url(${sticker.imageUrl})`,
        backgroundPosition: `${sticker.column * step}% ${sticker.row * step}%`,
        backgroundSize: `${dimension}% ${dimension}%`,
      }}
    />
  );
}

function StickerRange({
  label,
  unit,
  value,
  defaultValue,
  min,
  max,
  disabled,
  onChange,
  onCommit,
}: {
  label: string;
  unit: string;
  value?: number;
  defaultValue: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
  onCommit: () => void;
}) {
  const changed = useRef(false);
  const current = value ?? defaultValue;
  const valueText = value === undefined ? '—' : `${value}${unit}`;
  const progress = ((current - min) / (max - min)) * 100;

  function finish() {
    if (!changed.current) return;
    changed.current = false;
    onCommit();
  }

  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="flex justify-between gap-1 text-[11px] font-medium text-text-secondary">
        <span>{label}</span>
        <span aria-hidden="true" className="tabular-nums">
          {valueText}
        </span>
      </span>
      <input
        aria-valuetext={value === undefined ? undefined : valueText}
        className={styles.range}
        style={{ '--sticker-range-progress': `${progress}%` } as CSSProperties}
        type="range"
        min={min}
        max={max}
        value={current}
        disabled={disabled}
        onChange={event => {
          changed.current = true;
          onChange(event.currentTarget.valueAsNumber);
        }}
        onPointerDown={event => {
          if (event.button === 0) {
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onBlur={finish}
        onKeyUp={event => {
          if (RANGE_KEYS.has(event.key)) finish();
        }}
      />
    </label>
  );
}

export function StickerPanel() {
  const searchRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('전체');
  const {
    selected,
    add,
    duplicate,
    remove,
    changeSize,
    changeRotation,
    commitTransform,
    clearSelection,
  } = usePosterStickers();
  const selectedSticker = STICKERS.find(sticker => sticker.id === selected?.id);
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visibleStickers = STICKERS.filter(sticker => {
    if (category !== '전체' && !sticker.groups.includes(category)) return false;
    const searchable = [sticker.name, sticker.keywords, ...sticker.groups].join(
      ' '
    );
    return words.every(word => searchable.includes(word));
  });
  const canTransform = Boolean(selected && !selected.locked);

  return (
    <section
      aria-label="포스터 스티커"
      data-canvas="true"
      className="mx-5 flex h-[530px] min-w-0 flex-col px-1 pt-3"
      onKeyDown={event => {
        if (
          event.key !== 'Escape' ||
          event.nativeEvent.isComposing ||
          !selected
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        clearSelection();
        searchRef.current?.focus({ preventScroll: true });
      }}
    >
      <label className="relative shrink-0">
        <span className="sr-only">스티커 검색</span>
        <Search
          aria-hidden="true"
          size={13}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-secondary"
        />
        <input
          ref={searchRef}
          type="search"
          value={query}
          placeholder="스티커 검색 (예: 리본, 꽃)"
          autoComplete="off"
          className="h-9 w-full rounded-md border border-border-divider bg-[#f8f9fa] pr-2.5 pl-8 text-xs text-text-primary placeholder:text-text-secondary focus:outline-2 focus:outline-primary"
          onChange={event => setQuery(event.currentTarget.value)}
        />
      </label>

      <div
        role="group"
        aria-label="스티커 분류"
        className={cn(styles.categories, 'mt-2.5 mb-3')}
      >
        {STICKER_CATEGORIES.map(item => (
          <button
            key={item}
            type="button"
            aria-pressed={item === category}
            onClick={() => setCategory(item)}
            className={cn(
              'min-h-6 shrink-0 cursor-pointer rounded-full border px-2.5 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-primary',
              item === category
                ? 'border-primary/15 bg-primary/10 text-primary'
                : 'border-border-divider bg-white text-text-secondary hover:border-primary/40'
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <div
        ref={galleryRef}
        role="group"
        aria-label="추가할 스티커"
        tabIndex={-1}
        className="-mx-0.5 grid min-h-0 flex-1 auto-rows-[76px] grid-cols-4 content-start gap-1.5 overflow-y-auto px-0.5 pb-0.5 [scrollbar-width:thin]"
      >
        {visibleStickers.map(sticker => (
          <button
            key={sticker.id}
            type="button"
            aria-label={`${sticker.name} 추가`}
            onClick={() => add(sticker.id)}
            className={cn(
              'flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-lg border px-1 pb-1 text-[11px] leading-tight font-medium transition-colors hover:border-primary/45 hover:bg-primary/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
              selectedSticker?.id === sticker.id
                ? 'border-primary/50 bg-primary/5 text-primary'
                : 'border-black/5 bg-[#faf9f9] text-[#4f5763]'
            )}
          >
            <StickerSprite sticker={sticker} className="w-[57px] max-w-full" />
            <span className="max-w-full truncate">{sticker.name}</span>
          </button>
        ))}
        {!visibleStickers.length && (
          <p
            role="status"
            className="col-span-4 self-center text-center text-xs text-text-secondary"
          >
            일치하는 스티커가 없어요.
          </p>
        )}
      </div>

      <div
        role="group"
        aria-label="선택한 스티커 편집"
        className="mt-2.5 shrink-0 border-t border-border-divider pt-2.5"
      >
        <div className="flex min-h-7 items-center gap-2">
          {selectedSticker && (
            <StickerSprite
              sticker={selectedSticker}
              className="w-6 rounded border border-primary/10 bg-primary/5"
            />
          )}
          <span
            className="min-w-0 flex-1 truncate text-xs font-semibold"
            aria-live="polite"
          >
            {selectedSticker?.name ?? '스티커를 선택해 주세요'}
          </span>
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              disabled={!selected}
              onClick={duplicate}
              className={actionClass}
            >
              <Copy aria-hidden="true" size={12} />
              복제
            </button>
            <button
              type="button"
              disabled={!selected}
              onClick={() => {
                remove();
                galleryRef.current?.focus({ preventScroll: true });
              }}
              className={cn(actionClass, 'text-red-700 hover:bg-red-50')}
            >
              <Trash2 aria-hidden="true" size={12} />
              삭제
            </button>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-4">
          <StickerRange
            label="크기"
            unit="%"
            value={selected?.size}
            defaultValue={100}
            min={STICKER_MIN_SIZE}
            max={STICKER_MAX_SIZE}
            disabled={!canTransform}
            onChange={changeSize}
            onCommit={commitTransform}
          />
          <StickerRange
            label="회전"
            unit="°"
            value={selected?.rotation}
            defaultValue={0}
            min={-180}
            max={180}
            disabled={!canTransform}
            onChange={changeRotation}
            onCommit={commitTransform}
          />
        </div>
      </div>
    </section>
  );
}
