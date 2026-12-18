'use client';

import { Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { ToastContainer } from '@/components/molecules/toast/ToastContainer';
import { SITE_URL } from '@/shared/config/seo';
import { useToast } from '@/shared/hooks/useToast';
import { createToastStore } from '@/shared/store/useToastStore';
import { copyClipboardText } from '@/shared/utils/copyClipboardText';

export default function ShowcaseShareButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  // showModal의 최상위 레이어 안에서 공통 토스트를 렌더하기 위한 저장소입니다.
  const [store] = useState(createToastStore);
  const { success, error, hideToast } = useToast(store);
  const [sharing, setSharing] = useState(false);
  const pending = useRef(false);
  const mounted = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      hideToast();
    };
  }, [hideToast]);

  async function share() {
    if (pending.current) return;
    pending.current = true;
    setSharing(true);
    const url = `${SITE_URL}/showcase/${encodeURIComponent(id)}`;

    try {
      const preferNativeShare =
        typeof window.matchMedia !== 'function' ||
        window.matchMedia('(pointer: coarse)').matches;
      if (preferNativeShare && typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: name, url });
          return;
        } catch (error) {
          if (
            typeof error === 'object' &&
            error !== null &&
            'name' in error &&
            error.name === 'AbortError'
          ) {
            return;
          }
        }
      }

      const dialog = buttonRef.current?.closest('dialog');
      if (!mounted.current || (dialog && !dialog.open)) return;

      try {
        await copyClipboardText(url, dialog ?? undefined);
        if (mounted.current && (!dialog || dialog.open)) {
          success('템플릿 링크를 복사했어요.');
        }
      } catch {
        if (mounted.current && (!dialog || dialog.open)) {
          error('링크 복사에 실패했어요.');
        }
      }
    } finally {
      pending.current = false;
      if (mounted.current) setSharing(false);
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={share}
        disabled={sharing}
        aria-label="템플릿 공유"
        title="템플릿 공유"
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait"
      >
        <Share2 size={19} strokeWidth={1.7} aria-hidden="true" />
      </button>
      <ToastContainer store={store} />
    </>
  );
}
