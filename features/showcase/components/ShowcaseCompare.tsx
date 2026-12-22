'use client';

import { ArrowRight, ChevronDown, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';

import {
  SHOWCASE_CATEGORY_LABELS,
  type ShowcaseInvitation,
} from '@/shared/data/showcaseInvitations';
import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';

import styles from './ShowcaseCompare.module.css';

type Props = {
  designs: readonly ShowcaseInvitation[];
  index: number;
  lastId?: string;
  onSelect: (id: string) => void;
};

function Cover({ design }: { design: ShowcaseInvitation }) {
  return (
    <Image
      unoptimized
      width={375}
      height={812}
      src={getShowcaseOriginalTemplate(design.id).thumbnailUrl}
      alt=""
      draggable={false}
      style={{ backgroundColor: design.palette[0] }}
    />
  );
}

export default function ShowcaseCompare({
  designs,
  index,
  lastId,
  onSelect,
}: Props) {
  const current = designs[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const name = useId();
  const [pair, setPair] = useState<{
    left: ShowcaseInvitation;
    right: ShowcaseInvitation;
  } | null>(null);
  const [open, setOpen] = useState(false);

  function close() {
    dialog.current?.close();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  const backdrop = useBackdropDismiss<HTMLDialogElement>(
    close,
    'outside-dialog'
  );

  function show() {
    const last = designs.find(
      item => item.id === lastId && item.id !== current.id
    );
    setPair({
      left: current,
      right: last ?? designs[(index + 1) % designs.length],
    });
    setOpen(true);
    dialog.current?.showModal();
  }

  // 회전하면 가로 목록이 세로 그리드가 되므로 선택한 표지로 다시 맞춘다.
  useEffect(() => {
    const row = strip.current;
    if (!open || !row) return;
    const center = () => {
      const label =
        row.querySelector<HTMLInputElement>('input:checked')?.parentElement;
      if (!label) return;
      row.scrollLeft =
        label.offsetLeft - (row.clientWidth - label.offsetWidth) / 2;
      row.scrollTop =
        label.offsetTop - (row.clientHeight - label.offsetHeight) / 2;
    };
    center();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(center);
    observer.observe(row);
    return () => observer.disconnect();
  }, [open]);

  if (designs.length === 1)
    return <span className="min-w-0 truncate text-xs">{current.name}</span>;

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={`표지 비교, ${current.name}, ${index + 1} / ${designs.length}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={styles.trigger}
        onClick={show}
      >
        <span className="min-w-0" aria-live="polite">
          <span className="block truncate font-semibold">{current.name}</span>
          <span className="block whitespace-nowrap text-[11px] tabular-nums text-black/55">
            표지 비교 · {index + 1} / {designs.length}
          </span>
        </span>
        <ChevronDown size={15} className="shrink-0" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-label="표지 비교"
        onCancel={event => {
          event.preventDefault();
          close();
        }}
        {...backdrop}
      >
        <div className={styles.top}>
          <h2 className="text-base font-semibold">표지 비교</h2>
          <button type="button" aria-label="표지 비교 닫기" onClick={close}>
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        {pair && (
          <>
            <div className={styles.pair}>
              {[pair.left, pair.right].map((design, i) => (
                <figure key={i} aria-live={i === 1 ? 'polite' : undefined}>
                  <div className={styles.cover}>
                    <Cover key={design.id} design={design} />
                  </div>
                  <figcaption>
                    <span>
                      {i === 0
                        ? '지금 보는 표지'
                        : SHOWCASE_CATEGORY_LABELS[design.type]}
                    </span>
                    <strong title={design.name}>{design.name}</strong>
                  </figcaption>
                </figure>
              ))}
            </div>
            {designs.length > 2 && (
              <div
                ref={strip}
                className={styles.strip}
                role="radiogroup"
                aria-label="오른쪽에 놓을 표지"
              >
                {designs.map(
                  design =>
                    design.id !== pair.left.id && (
                      <label key={design.id} title={design.name}>
                        <input
                          type="radio"
                          name={name}
                          aria-label={design.name}
                          checked={design.id === pair.right.id}
                          onChange={event => {
                            setPair({ ...pair, right: design });
                            event.currentTarget.scrollIntoView?.({
                              block: 'nearest',
                              inline: 'center',
                              behavior: window.matchMedia?.(
                                '(prefers-reduced-motion: reduce)'
                              ).matches
                                ? 'instant'
                                : 'smooth',
                            });
                          }}
                        />
                        <Cover design={design} />
                      </label>
                    )
                )}
              </div>
            )}
            <button
              type="button"
              className={styles.choose}
              onClick={() => {
                close();
                onSelect(pair.right.id);
              }}
            >
              <span className="truncate">{pair.right.name}</span>
              <span className="shrink-0">보기</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
