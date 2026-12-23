'use client';

import { Heart, Laptop, Save, Share2, Smartphone } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import { useToast } from '@/shared/hooks/useToast';
import { copyClipboardText } from '@/shared/utils/copyClipboardText';

import styles from './MobileEditorShareButton.module.css';

export const EDITOR_LINK_COPIED_TOAST = '새 편집기 주소 복사 완료';
export const SAVED_EDITOR_LINK_COPIED_TOAST = '저장본 링크를 복사했어요';
export const TEMPLATE_EDITOR_LINK_COPIED_TOAST = '디자인 링크를 복사했어요';
export const EDITOR_LINK_COPY_FAILED_TOAST = '주소를 직접 복사해 주세요';

export const EDITOR_LINK_GUIDE_COPY =
  '이 주소는 새 편집기를 열어요. 이 기기에 보관한 초안은 옮겨지지 않아요.';
export const SAVED_EDITOR_LINK_GUIDE_COPY =
  '나에게 보낸 링크를 PC에서 열고, 저장할 때 쓴 계정으로 로그인해 주세요.';
export const TEMPLATE_EDITOR_LINK_GUIDE_COPY =
  '선택한 디자인만 전해져요. 여기서 바꾼 사진과 글은 저장해야 이어져요.';

const SHARE_TITLE = 'Invia 초대장 편집기';
const COARSE_POINTER_QUERY = '(pointer: coarse)';
const emptySubscribe = () => () => {};

export type EditorLinkShareResult =
  | 'shared'
  | 'copied'
  | 'failed'
  | 'dismissed';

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
      Boolean(
        url.searchParams.get('template')?.trim() ||
        url.searchParams.get('sample')?.trim()
      )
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

interface TransferProps {
  invitationFolderId?: string;
  invitationUuid?: string;
  dirty?: boolean;
  keptOnDevice?: boolean;
  busy?: boolean;
  onSave?: () => void;
}

// 첫 저장 후 주소창에는 /editor 또는 원래 템플릿이 남아 있을 수 있다.
// 편집기에 필요한 식별자만 남기고, 입력 내용이나 부가 쿼리는 전달하지 않는다.
function desktopAddress(href: string, folderId?: string, uuid?: string) {
  if (!href) return '';
  const current = new URL(href);
  const link = new URL('/editor', current);
  if (folderId?.trim() && uuid?.trim()) {
    link.pathname += '/' + encodeURIComponent(folderId);
    link.searchParams.set('uuid', uuid);
  } else {
    const path = current.pathname.replace(/\/+$/, '');
    const params = current.searchParams;
    const saved = params.get('uuid');
    if (/^\/editor\/[^/]+$/.test(path) && saved?.trim()) {
      link.pathname = path;
      link.searchParams.set('uuid', saved);
    } else if (path === '/editor') {
      const key = params.get('template') ? 'template' : 'sample';
      const id = params.get(key);
      if (id?.trim()) link.searchParams.set(key, id);
    }
  }
  return link.href;
}

const headings = {
  draft: 'PC에서 새로 시작해요',
  template: '같은 디자인으로 시작해요',
  saved: '저장한 초대장을 이어서 편집해요',
};
const limitedActions = {
  draft: '새 편집기 주소만 보내기',
  template: '원본 디자인만 보내기',
  saved: '마지막 저장본만 보내기',
};

export default function MobileEditorShareButton({
  invitationFolderId,
  invitationUuid,
  dirty,
  keptOnDevice,
  busy,
  onSave,
}: TransferProps) {
  const toast = useToast();
  const [isSending, setIsSending] = useState(false);
  const [manual, setManual] = useState('');
  const currentHref = useSyncExternalStore(
    emptySubscribe,
    () => window.location.href,
    () => ''
  );
  const link = desktopAddress(currentHref, invitationFolderId, invitationUuid);
  const guide = resolveEditorLinkGuide(link);
  const blocked = isSending || busy || !link;
  const needsSave = Boolean(dirty && onSave);
  const showAddress = manual && manual === link;

  const handleClick = async () => {
    if (blocked) return;
    setIsSending(true);
    setManual('');
    try {
      const result = await sendEditorLinkToSelf(link);
      if (result === 'copied') toast.success(guide.copiedToast);
      if (result === 'failed') {
        setManual(link);
        toast.error(EDITOR_LINK_COPY_FAILED_TOAST);
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={styles.transfer}>
      {!showAddress && (
        <div className={styles.devices} aria-hidden="true">
          <Smartphone size={25} strokeWidth={1.6} />
          <span>
            <Heart size={14} fill="currentColor" />
          </span>
          <Laptop size={33} strokeWidth={1.5} />
        </div>
      )}
      <div role="status">
        <h3>
          {needsSave
            ? keptOnDevice
              ? '지금은 이 기기에만 보관 중이에요'
              : '수정한 내용을 먼저 저장해 주세요'
            : headings[guide.kind]}
        </h3>
        {!showAddress && (
          <p>
            {needsSave
              ? '저장한 뒤 링크를 보내면 PC에서 같은 계정으로 사진과 글을 이어서 편집할 수 있어요.'
              : guide.description}
          </p>
        )}
      </div>
      {showAddress && (
        <label className={styles.manual}>
          편집 주소를 눌러 복사해 주세요
          <input
            readOnly
            value={manual}
            onFocus={event => event.target.select()}
          />
        </label>
      )}
      {needsSave && (
        <button
          type="button"
          disabled={blocked}
          className={styles.primary}
          onClick={onSave}
        >
          <Save size={17} aria-hidden="true" />
          저장하기
        </button>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={blocked}
        className={needsSave ? styles.secondary : styles.primary}
      >
        <Share2 size={16} aria-hidden="true" />
        {needsSave ? limitedActions[guide.kind] : '내게 PC 링크 보내기'}
      </button>
    </div>
  );
}
