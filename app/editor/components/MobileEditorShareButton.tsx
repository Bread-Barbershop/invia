'use client';

import { Share2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import { useToast } from '@/shared/hooks/useToast';
import { copyClipboardText } from '@/shared/utils/copyClipboardText';

export const EDITOR_LINK_COPIED_TOAST =
  '편집기 링크가 복사됐어요. 저장된 초대장·템플릿 외 미저장 초안은 PC로 옮겨지지 않아요.';
export const SAVED_EDITOR_LINK_COPIED_TOAST =
  '저장된 초대장 편집 링크가 복사됐어요. PC에서 열어 이어서 편집해 보세요.';
export const TEMPLATE_EDITOR_LINK_COPIED_TOAST =
  '선택한 템플릿 편집기 링크가 복사됐어요. PC에서 열어 시작해 보세요.';
export const EDITOR_LINK_COPY_FAILED_TOAST =
  '링크를 복사하지 못했어요. 주소창의 주소를 복사해 PC에서 열어 주세요.';

export const EDITOR_LINK_GUIDE_COPY =
  '편집기 주소나 저장된 초대장 링크를 PC로 보낼 수 있어요. 저장 전 임시 초안은 이 브라우저에만 남아 기기 간에는 이어지지 않아요.';
export const SAVED_EDITOR_LINK_GUIDE_COPY =
  '저장된 초대장 편집 링크를 메시지로 보내 두면, PC에서 열어 이어서 편집할 수 있어요. (저장 전 임시 수정은 이 기기에만 남아요.)';
export const TEMPLATE_EDITOR_LINK_GUIDE_COPY =
  '선택한 템플릿 편집기 링크를 보내 PC에서 바로 열어볼 수 있어요. (이 기기의 미저장 초안은 옮겨지지 않아요.)';

const SHARE_TITLE = 'Invia 초대장 편집기';
const COARSE_POINTER_QUERY = '(pointer: coarse)';
const emptySubscribe = () => () => {};

export type EditorLinkShareResult = 'shared' | 'copied' | 'failed' | 'dismissed';

export type EditorLinkKind = 'saved' | 'template' | 'draft';

export function resolveEditorLinkGuide(href: string): {
  kind: EditorLinkKind;
  description: string;
  copiedToast: string;
} {
  try {
    const url = new URL(href, 'https://invia.local');
    const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';
    if (
      /^\/editor\/[^/]+$/.test(normalizedPath) &&
      Boolean(url.searchParams.get('uuid')?.trim())
    ) {
      return {
        kind: 'saved',
        description: SAVED_EDITOR_LINK_GUIDE_COPY,
        copiedToast: SAVED_EDITOR_LINK_COPIED_TOAST,
      };
    }
    if (
      normalizedPath === '/editor' &&
      Boolean(url.searchParams.get('template')?.trim())
    ) {
      return {
        kind: 'template',
        description: TEMPLATE_EDITOR_LINK_GUIDE_COPY,
        copiedToast: TEMPLATE_EDITOR_LINK_COPIED_TOAST,
      };
    }
  } catch {
    // URL 파싱에 실패해도 보수적인 기본 안내로 폴백한다.
  }

  return {
    kind: 'draft',
    description: EDITOR_LINK_GUIDE_COPY,
    copiedToast: EDITOR_LINK_COPIED_TOAST,
  };
}

/**
 * 터치 중심(모바일) 포인터 기기인지 확인합니다.
 *
 * 데스크톱에서 창 폭만 1340px 미만으로 줄인 경우(`pointer: fine`)에는
 * 모바일이 아니므로 공유 시트를 띄우지 않고 바로 복사 안내로 보냅니다.
 * `matchMedia`를 지원하지 않는 환경은 데스크톱으로 봅니다.
 */
export function isCoarsePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.(COARSE_POINTER_QUERY)?.matches === true;
}

/** 공유 시트를 사용자가 닫은 경우(AbortError)인지 확인합니다. */
export function isShareAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

/**
 * 지금 편집기 URL을 사용자 자신에게 보냅니다.
 *
 * - 모바일(`pointer: coarse`)에서 Web Share를 쓸 수 있으면 공유 시트를 띄운다
 *   (카카오톡·메시지로 나에게 보내기).
 * - 공유 시트를 취소하면 아무 안내 없이 조용히 끝낸다.
 * - 데스크톱(좁은 창)이거나 Web Share가 없거나 시트를 띄우지 못한 환경이면
 *   클립보드 복사로 대체한다.
 */
export async function sendEditorLinkToSelf(
  url: string
): Promise<EditorLinkShareResult> {
  if (!url) return 'failed';

  const canShare =
    isCoarsePointer() &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function';

  if (canShare) {
    try {
      await navigator.share({ title: SHARE_TITLE, url });
      return 'shared';
    } catch (error) {
      if (isShareAbortError(error)) return 'dismissed';
      // 권한·보안 컨텍스트 등으로 시트를 띄우지 못한 경우에는 복사로 대체한다.
    }
  }

  try {
    await copyClipboardText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/**
 * 모바일 `/editor` 차단 화면에서 현재 편집 링크를 PC로 보내는 버튼.
 *
 * 1340px 미만 안내 화면 안에서만 렌더되며, 안내 문구와 버튼을 함께 그려
 * `EditorViewportGuard` 수정을 import·렌더 한 줄로 줄인다.
 */
export default function MobileEditorShareButton() {
  const toast = useToast();
  const [isSending, setIsSending] = useState(false);
  const currentHref = useSyncExternalStore(
    emptySubscribe,
    () => window.location.href,
    () => ''
  );
  const guide = resolveEditorLinkGuide(currentHref);

  const handleClick = async () => {
    if (isSending) return;
    setIsSending(true);
    try {
      const href = window.location.href;
      const clickGuide = resolveEditorLinkGuide(href);
      const result = await sendEditorLinkToSelf(href);
      if (result === 'copied') toast.success(clickGuide.copiedToast);
      if (result === 'failed') toast.error(EDITOR_LINK_COPY_FAILED_TOAST);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="mt-8 border-t border-black/15 pt-6">
      <p className="text-xs font-bold tracking-[0.16em] text-black/40">
        CONTINUE ON DESKTOP
      </p>
      <p className="mt-3 max-w-md break-keep text-sm leading-6 text-black/55">
        {guide.description}
      </p>
      <button
        type="button"
        onClick={handleClick}
        disabled={isSending}
        className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-black px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:py-2.5"
      >
        내게 PC 링크 보내기
        <Share2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
