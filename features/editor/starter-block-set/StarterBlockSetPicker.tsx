'use client';

import { useId, useRef, useState } from 'react';

import {
  getStarterBlockSets,
  type StarterBlockSet,
} from '@/shared/data/starterBlockSets';
import { useToast } from '@/shared/hooks/useToast';
import type { InvitationType } from '@/shared/types/block';

import { applyStarterBlockSet } from './applyStarterBlockSet';

interface Props {
  /** 지금 편집 중인 초대장 유형. 있으면 그 유형의 세트를 맨 앞에 보여 준다. */
  currentType?: InvitationType | null;
  /**
   * guide: 빈 캔버스 안내 안에 넣는 2열 카드
   * compact: 블록 카테고리에서 추가 방식을 고르는 인라인 disclosure
   */
  variant?: 'guide' | 'compact';
  /** compact 모드에서 추가할 카테고리 기본 구성. */
  set?: StarterBlockSet;
  /** compact 모드에서 전체 카테고리를 추가할 동작. */
  onAddAll?: () => void;
  /** 세트를 실제로 넣은 뒤 할 일(패널 닫기 등). */
  onApplied?: () => void;
}

const HELP_TEXT =
  '인사말·일시·장소처럼 꼭 필요한 블록을 한 번에 넣어요. 이미 있는 블록은 겹치지 않게 건너뛰고, 넣은 뒤에는 되돌릴 수 있어요.';

/**
 * 행사 유형별 스타터 블록 세트를 골라 한 번에 캔버스에 넣는 버튼 묶음.
 * 이미 있는 블록은 채우지 않고 넘어가므로 같은 세트를 다시 눌러도 겹쳐 들어가지 않는다.
 */
export default function StarterBlockSetPicker({
  currentType = null,
  variant = 'guide',
  set,
  onAddAll,
  onApplied,
}: Props) {
  const titleId = useId();
  const helpId = useId();
  const optionsId = useId();
  const optionsButtonRef = useRef<HTMLButtonElement>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const sets = getStarterBlockSets(currentType);
  const { success, info } = useToast();

  const closeOptions = () => {
    setOptionsOpen(false);
    optionsButtonRef.current?.focus();
  };

  const handleApply = (set: StarterBlockSet) => {
    const result = applyStarterBlockSet(set);

    if (result.added.length === 0) {
      info(`이미 ${set.label}의 블록이 모두 들어 있어요.`);
      return;
    }

    if (result.skipped.length > 0) {
      success(
        `이미 있던 ${result.skipped.length}개는 그대로 두고, ${result.added.length}개 블록을 넣었어요.`
      );
    } else {
      success(`${set.label} ${result.added.length}개 블록을 넣었어요.`);
    }

    onApplied?.();
  };

  if (variant === 'compact') {
    if (!set) return null;

    return (
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <button
          ref={optionsButtonRef}
          type="button"
          aria-label={`${set.shortLabel} 블록 추가 옵션`}
          aria-expanded={optionsOpen}
          aria-controls={optionsId}
          className="min-h-11 cursor-pointer list-none rounded px-2 text-[13px] font-medium text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={() => setOptionsOpen(open => !open)}
        >
          블록 추가 옵션
        </button>
        <div
          id={optionsId}
          hidden={!optionsOpen}
          className="flex items-center gap-1.5"
        >
          <button
            type="button"
            aria-label={`${set.shortLabel} 기본 구성 추가`}
            title={`${set.description}. 이미 있는 블록은 건너뛰고, 추가한 블록은 되돌릴 수 있어요.`}
            className="min-h-11 rounded px-2 text-[13px] font-medium text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => {
              closeOptions();
              handleApply(set);
            }}
          >
            기본 구성 추가
          </button>
          <button
            type="button"
            aria-label={`${set.shortLabel} 모두 추가하기`}
            className="min-h-11 rounded px-2 text-[13px] font-medium text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => {
              closeOptions();
              onAddAll?.();
            }}
          >
            모두 추가하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-labelledby={titleId}
      aria-describedby={helpId}
      className="flex w-full flex-col gap-2 text-left"
    >
      <h3
        id={titleId}
        className="break-keep text-[13px] font-semibold leading-5 text-text-plain"
      >
        기본 구성으로 한 번에 시작하기
      </h3>
      <p
        id={helpId}
        className="break-keep text-[11px] leading-4 text-text-secondary"
      >
        {HELP_TEXT}
      </p>
      <ul className="grid grid-cols-2 gap-1.5">
        {sets.map(set => (
          <li key={set.id} className="min-w-0">
            <button
              type="button"
              aria-label={`${set.label} 넣기`}
              title={set.description}
              className="flex min-h-11 w-full cursor-pointer flex-col items-start justify-center gap-0.5 rounded-lg border border-[#E8EAEE] bg-white px-2.5 py-1.5 text-left transition-colors hover:border-neutral-400 hover:bg-[#F7F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              onClick={() => handleApply(set)}
            >
              <span className="flex w-full min-w-0 items-center gap-1">
                <span className="truncate text-[12px] font-semibold text-text-plain">
                  {set.shortLabel}
                </span>
                {currentType === set.type && (
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-primary"
                  />
                )}
              </span>
              <span className="text-[11px] leading-4 text-text-tertiary">
                {set.components.length}개 블록
                {currentType === set.type && (
                  <span className="sr-only"> · 현재 초대장 유형</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
