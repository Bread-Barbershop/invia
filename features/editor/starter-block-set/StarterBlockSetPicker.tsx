'use client';

import { useId } from 'react';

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
   * panel: 블록 추가 패널 위에 넣는 한 줄 칩
   */
  variant?: 'guide' | 'panel';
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
  onApplied,
}: Props) {
  const titleId = useId();
  const helpId = useId();
  const sets = getStarterBlockSets(currentType);
  const { success, info } = useToast();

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

  if (variant === 'panel') {
    return (
      <section
        aria-labelledby={titleId}
        aria-describedby={helpId}
        className="flex flex-col gap-1 px-4"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h3
            id={titleId}
            className="shrink-0 text-[13px] font-semibold leading-5 text-text-plain"
          >
            스타터 세트
          </h3>
          <span className="truncate text-[11px] text-text-tertiary">
            이미 있는 블록은 건너뛰고 채워요
          </span>
        </div>
        <p id={helpId} className="sr-only">
          {HELP_TEXT}
        </p>
        <ul className="popup-custom-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {sets.map(set => (
            <li key={set.id} className="shrink-0">
              <button
                type="button"
                aria-label={`${set.label} 넣기`}
                title={set.description}
                className="flex min-h-11 w-28 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-lg border border-[#E8EAEE] bg-white px-2.5 py-1.5 text-left transition-colors hover:border-neutral-400 hover:bg-[#F7F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                onClick={() => handleApply(set)}
              >
                <span className="flex w-full items-center gap-1">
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
