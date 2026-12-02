'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';

import { useToast } from '@/shared/hooks/useToast';
import { useStarterBlockSetStore } from '@/shared/store/useStarterBlockSetStore';

import { undoStarterBlockSet } from './applyStarterBlockSet';

/** 안내를 띄워 두는 시간. 이 시간이 지나면 실행 취소 없이 사라진다. */
export const STARTER_BLOCK_SET_NOTICE_MS = 8000;

/**
 * 스타터 세트를 넣은 직후 캔버스 아래에 잠깐 뜨는 안내.
 * 한 번에 여러 블록이 들어가므로, 잘못 눌렀을 때 한 번에 되돌릴 수 있게 한다.
 */
export default function StarterBlockSetSnackbar() {
  const insertion = useStarterBlockSetStore(state => state.lastInsertion);
  const clearInsertion = useStarterBlockSetStore(
    state => state.clearInsertion
  );
  const { success, info } = useToast();

  useEffect(() => {
    if (!insertion) return;

    const timer = setTimeout(clearInsertion, STARTER_BLOCK_SET_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [insertion, clearInsertion]);

  // 다른 초대장이나 화면으로 이동하면 이전 초대장의 실행 취소 안내를 남기지 않는다.
  useEffect(() => () => clearInsertion(), [clearInsertion]);

  if (!insertion) return null;

  const handleUndo = () => {
    const removed = undoStarterBlockSet(insertion.blockIds);

    if (removed === 0) {
      info('이미 지워진 블록이라 되돌릴 것이 없어요.');
      return;
    }

    success(`${removed}개 블록을 되돌렸어요.`);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-6 left-1/2 z-[40000] flex w-fit max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-3 rounded-xl bg-[#1F2023] py-2.5 pl-4 pr-2 text-white shadow-xl"
    >
      <p className="break-keep text-[13px] leading-5">
        {insertion.label} {insertion.blockIds.length}개 블록을 넣었어요.
      </p>
      <button
        type="button"
        className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-[13px] font-semibold text-[#B7E4FF] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={handleUndo}
      >
        실행 취소
      </button>
      <button
        type="button"
        aria-label="안내 닫기"
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={clearInsertion}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
