'use client';

import { Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { SITE_URL } from '@/shared/config/seo';
import { copyClipboardText } from '@/shared/utils/copyClipboardText';

export default function ShowcaseShareButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const [message, setMessage] = useState('');
  const [sharing, setSharing] = useState(false);
  const pending = useRef(false);
  const mounted = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function notify(text: string) {
    if (!mounted.current) return;
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), 3500);
  }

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
        notify('템플릿 링크를 복사했어요.');
      } catch {
        notify('링크를 복사하지 못했어요. 다시 시도해 주세요.');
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
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-[#F9F8F3] text-black/75 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait"
      >
        <Share2 size={19} strokeWidth={1.7} aria-hidden="true" />
      </button>
      <span
        role="status"
        aria-live="polite"
        className={
          message
            ? 'pointer-events-none fixed bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-[#171717] px-4 py-2.5 text-center text-[13px] text-white shadow-lg'
            : 'sr-only'
        }
      >
        {message}
      </span>
    </>
  );
}
