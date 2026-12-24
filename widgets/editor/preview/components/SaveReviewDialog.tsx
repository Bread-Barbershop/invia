'use client';

import { ArrowRight, ChevronRight, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useBackdropHandoff } from '@/shared/hooks/useBackdropHandoff';
import { cn } from '@/shared/utils/cn';

import type { SaveReview } from './saveReview';

const linkStyle =
  'inline-flex shrink-0 items-center gap-0.5 rounded-md py-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-primary';
const buttonStyle =
  'min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const primary =
  'bg-black text-white hover:bg-[#202020] active:bg-[#0D0D0D] disabled:bg-btn-disabled disabled:text-text-secondary';

export function SaveReviewDialog({
  review,
  onCancel,
  onEdit,
  onSave,
}: {
  review: SaveReview;
  onCancel: () => void;
  onEdit: (target: string) => void;
  onSave: (changes: SaveReview['changes']) => void;
}) {
  const { changes, manual, notices, hiddenBlocks } = review;
  const [selected, setSelected] = useState(() => new Set(changes));
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const backdrop = useBackdropDismiss<HTMLDialogElement>(
    onCancel,
    'outside-dialog'
  );
  useBackdropHandoff(dialogRef);
  const canApply = changes.length > 0;
  useEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    titleRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        onCancel();
      }}
      {...backdrop}
      className="modal-reveal fixed inset-0 m-auto w-[min(520px,calc(100vw-32px))] max-w-none overflow-hidden rounded-2xl border border-border-neutral bg-bg-base p-0 font-pretendard text-text-primary shadow-edit backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[min(720px,calc(100dvh-36px))] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-2 px-5 pt-5 pb-4 sm:px-6">
          <div>
            <h2
              ref={titleRef}
              id={titleId}
              tabIndex={-1}
              className="text-lg font-semibold focus:outline-none"
            >
              {canApply
                ? '표지와 본문 정보가 달라요'
                : '저장 전에 확인해 주세요'}
            </h2>
            <p className="mt-1 text-sm leading-5 break-keep text-neutral-600">
              {canApply
                ? '선택한 항목만 본문에 맞춰 표지에 적용하고 저장해요.'
                : '수정이 필요 없다면 그대로 저장할 수 있어요.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={onCancel}
            className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-lg hover:bg-btn-hover focus-visible:outline-primary"
          >
            <X size={18} aria-hidden />
          </button>
        </header>
        <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-5 pb-5 text-sm sm:px-6">
          {canApply && (
            <section aria-label="변경할 표지 정보">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold">
                  표지에 적용{' '}
                  <span className="ml-1 text-primary" aria-live="polite">
                    {selected.size}개
                  </span>
                </h3>
                {changes.length > 1 && (
                  <button
                    type="button"
                    className={linkStyle}
                    onClick={() =>
                      setSelected(
                        new Set(selected.size === changes.length ? [] : changes)
                      )
                    }
                  >
                    {selected.size === changes.length
                      ? '전체 해제'
                      : '전체 선택'}
                  </button>
                )}
              </div>
              <div className="divide-y divide-border-neutral overflow-hidden rounded-xl border border-border-neutral">
                <div
                  aria-hidden
                  className="grid grid-cols-[1fr_15px_1fr] gap-2 bg-bg-sub py-2 pr-3.5 pl-[42px] text-xs font-semibold text-neutral-600"
                >
                  <span>현재 표지</span>
                  <span className="col-start-3">본문 정보</span>
                </div>
                {changes.map((change, index) => (
                  <label
                    key={index}
                    className="flex cursor-pointer items-start gap-3 px-3.5 py-3 hover:bg-bg-sub"
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(change)}
                      onChange={event => {
                        const next = new Set(selected);
                        if (event.target.checked) next.add(change);
                        else next.delete(change);
                        setSelected(next);
                      }}
                      className="mt-0.5 size-4 shrink-0 cursor-pointer accent-primary focus-visible:outline-primary"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-neutral-600">
                        {change.label}
                      </span>
                      <span className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2 leading-5 break-keep [overflow-wrap:anywhere]">
                        <span className="min-w-0 text-neutral-600">
                          <span className="sr-only">현재 표지 </span>
                          {change.before}
                        </span>
                        <ArrowRight
                          size={15}
                          aria-hidden
                          className="text-text-secondary"
                        />
                        <span
                          className={cn(
                            'min-w-0 font-semibold',
                            selected.has(change)
                              ? 'text-primary'
                              : 'text-neutral-600'
                          )}
                        >
                          <span className="sr-only">본문 </span>
                          {change.after}
                        </span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          )}
          {manual.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold">
                  직접 확인할 표지 문구{' '}
                  <span className="ml-1 text-text-secondary">
                    {manual.length}개
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => onEdit('mainPoster')}
                  className={linkStyle}
                >
                  표지 수정
                  <ChevronRight size={14} aria-hidden />
                </button>
              </div>
              <div className="rounded-xl bg-bg-sub px-4 py-3">
                <p className="text-xs leading-5 text-neutral-600">
                  아래 문구는 표지에 그대로 남아요.
                </p>
                <ul className="mt-1.5 grid list-disc gap-1 pl-4 leading-5 [overflow-wrap:anywhere] marker:text-text-secondary">
                  {manual.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}
          {hiddenBlocks.length > 0 && (
            <section aria-label="내용이 비어 있는 페이지">
              <h3 className="font-semibold">
                내용이 비어 있는 페이지{' '}
                <span className="ml-1 text-text-secondary">
                  {hiddenBlocks.length}개
                </span>
              </h3>
              <p className="mt-1 mb-2 text-xs leading-5 text-neutral-600">
                그대로 저장하면 아래 페이지는 하객에게 보이지 않아요.
              </p>
              <ul className="divide-y divide-border-neutral rounded-xl border border-border-neutral px-3.5">
                {hiddenBlocks.map(({ label, target, action }) => (
                  <li key={target}>
                    <button
                      type="button"
                      onClick={() => onEdit(target)}
                      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md py-2 text-left hover:underline focus-visible:outline-primary"
                    >
                      <span className="font-medium">{label}</span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-primary">
                        {action}
                        <ChevronRight size={14} aria-hidden />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {notices.length > 0 && (
            <section>
              <h3 className="mb-1 font-semibold">초대장 확인</h3>
              <ul className="divide-y divide-border-neutral">
                {notices.map(({ text, target, action }, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-3 py-2 leading-5 break-keep text-neutral-700 [overflow-wrap:anywhere]"
                  >
                    <span>{text}</span>
                    {target && (
                      <button
                        type="button"
                        onClick={() => onEdit(target)}
                        className={linkStyle}
                      >
                        {action}
                        <ChevronRight size={14} aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <footer className="flex shrink-0 items-center gap-2 border-t border-border-neutral px-3 py-4 sm:px-6 max-[380px]:gap-1 max-[380px]:[&_button]:px-1.5">
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              buttonStyle,
              'mr-auto px-1 text-neutral-600 hover:bg-btn-hover sm:px-3'
            )}
          >
            돌아가기
          </button>
          <button
            type="button"
            onClick={() => onSave([])}
            className={cn(
              buttonStyle,
              canApply
                ? 'border border-border-neutral hover:bg-btn-hover'
                : primary
            )}
          >
            그대로 저장
          </button>
          {canApply && (
            <button
              type="button"
              disabled={!selected.size}
              onClick={() => onSave([...selected])}
              className={cn(buttonStyle, primary)}
            >
              표지에도 적용
            </button>
          )}
        </footer>
      </div>
    </dialog>,
    document.body
  );
}
