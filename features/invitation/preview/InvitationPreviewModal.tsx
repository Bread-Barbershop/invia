'use client';

import { RotateCcw, X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import InviaLogo from '@/shared/assets/logo/invia-logo.svg';
import { componentCls } from '@/shared/data/componentsInfo/componentInfo';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useBackdropHandoff } from '@/shared/hooks/useBackdropHandoff';
import { getBlockDisplayName } from '@/shared/utils/blockManagement';

import styles from './InvitationPreviewModal.module.css';
import {
  INVITATION_PREVIEW_PATH,
  PREVIEW_MESSAGE,
  type PreviewSnapshot,
} from './previewSnapshot';
import { trackPreviewSection } from './trackPreviewSection';

type PreviewLoadError = {
  message: string;
  description?: string;
  onRetry: () => void;
};

/** 준비가 늦어질 때 안내 문구를 바꾸는 시점. */
const SLOW_RENDER_MS = 12_000;
/** 첫 호출이 콜드 스타트로 늦어지는 경우가 있어 넉넉히 기다린다. */
const RENDER_TIMEOUT_MS = 45_000;

type InvitationPreviewModalProps = {
  snapshot: PreviewSnapshot | null;
  source: 'draft' | 'saved';
  audienceContext?: { eventTitle: string; audienceName: string };
  loadError?: PreviewLoadError;
  onClose: () => void;
  onEdit?: (id: string) => void;
};

function editLabel(snapshot: PreviewSnapshot, id: string) {
  if (id === 'mainPoster') return '표지';
  const block = snapshot.payload.blocks.find(item => item.id === id);
  if (!block) return;
  const props = block.props;
  if (
    props &&
    typeof props === 'object' &&
    'title' in props &&
    typeof props.title === 'string' &&
    props.title.trim()
  ) {
    return props.title.trim();
  }
  const type = componentCls.find(item => item.english === block.type)?.english;
  return getBlockDisplayName(
    block.component,
    type === 'layout' ? undefined : type
  );
}

export default function InvitationPreviewModal({
  snapshot,
  source,
  audienceContext,
  loadError,
  onClose,
  onEdit,
}: InvitationPreviewModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const contextId = useId();
  const backdropDismiss = useBackdropDismiss<HTMLDialogElement>(onClose);
  useBackdropHandoff(dialogRef);
  const [session, setSession] = useState(0);
  const [target, setTarget] = useState<string | null>(null);
  const edit = source === 'draft' ? onEdit : undefined;
  const label =
    snapshot && target && edit ? editLabel(snapshot, target) : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      focus?.focus({ preventScroll: true });
    };
  }, []);

  const restart = () => setSession(value => value + 1);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={audienceContext ? contextId : undefined}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      {...backdropDismiss}
      className={`${styles.dialog} modal-reveal fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-[#252522] backdrop:bg-black/50 backdrop:backdrop-blur-sm open:flex open:items-center open:justify-center sm:p-6`}
    >
      <section
        className={`${styles.shell} flex h-full w-full max-w-[1040px] flex-col overflow-hidden bg-[#F5F4F0] sm:max-h-[940px] sm:rounded-[24px] sm:shadow-2xl`}
      >
        <header
          className={`${styles.header} flex shrink-0 items-center justify-between gap-3 border-b border-black/8 px-6 py-4`}
        >
          <div
            className={
              audienceContext
                ? 'flex min-w-0 items-center gap-3'
                : 'flex shrink-0 items-center gap-3'
            }
          >
            <span className={styles.brand}>
              <InviaLogo
                className="block h-[13px] w-auto shrink-0"
                aria-label="Invia"
                role="img"
              />
            </span>
            <span
              className={`${styles.brand} h-4 w-px bg-black/15`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 id={titleId} className="text-sm text-black/60">
                초대장 미리보기
              </h2>
              {!audienceContext && (
                <p className={`${styles.status} hidden`}>
                  {source === 'draft' ? '저장 전 내용 포함' : '저장된 초대장'}
                </p>
              )}
              {audienceContext && (
                <p
                  id={contextId}
                  className="flex items-baseline gap-1 text-sm font-semibold"
                >
                  <span className="truncate" title={audienceContext.eventTitle}>
                    {audienceContext.eventTitle}
                  </span>
                  <span>{' · '}</span>
                  <span
                    className="max-w-[60%] shrink-0 truncate"
                    title={audienceContext.audienceName}
                  >
                    {audienceContext.audienceName}
                  </span>
                </p>
              )}
            </div>
          </div>
          <div className={`${styles.actions} flex min-w-0 items-center gap-3`}>
            {label && edit && target && (
              <button
                type="button"
                className={styles.edit}
                aria-label={`${label} 편집`}
                title={`${label} 편집`}
                onClick={() => edit(target)}
              >
                <span key={target} className="truncate">
                  {label}
                </span>
                <span className="shrink-0">편집</span>
              </button>
            )}
            <button
              type="button"
              disabled={!snapshot}
              onClick={restart}
              aria-label="처음부터 보기"
              title="처음부터 보기"
              className={`${styles.reset} inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3 text-xs text-black/65 enabled:hover:bg-black/5 disabled:opacity-40`}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>처음부터 보기</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="미리보기 닫기"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/5 transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>
        </header>
        <div
          className={`${styles.stage} flex min-h-0 flex-1 flex-col items-center gap-4 overflow-hidden px-4 py-5 sm:px-8`}
        >
          <p
            className={`${styles.caption} text-center text-xs leading-relaxed text-black/50`}
          >
            {source === 'saved'
              ? '저장된 초대장의 하객 화면이에요.'
              : '저장 전 변경사항까지 반영한 하객 화면이에요.'}
          </p>
          <div
            className={`${styles.paper} relative min-h-0 w-full max-w-[390px] flex-1 overflow-hidden rounded-[22px] border border-black/10 bg-white shadow-[0_12px_40px_#0000000d]`}
          >
            {snapshot ? (
              <InvitationPreviewFrame
                key={session}
                snapshot={snapshot}
                onClose={onClose}
                onRetry={restart}
                onTargetChange={edit ? setTarget : undefined}
              />
            ) : (
              <PreviewFeedback
                title={loadError?.message ?? '초대장을 준비하고 있어요.'}
                description={loadError?.description}
                onRetry={loadError?.onRetry}
                isError={Boolean(loadError)}
              />
            )}
          </div>
        </div>
      </section>
    </dialog>,
    document.body
  );
}

function InvitationPreviewFrame({
  snapshot,
  onClose,
  onRetry,
  onTargetChange,
}: {
  onTargetChange?: (id: string | null) => void;
  snapshot: PreviewSnapshot;
  onClose: () => void;
  onRetry: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<'loading' | 'slow' | 'ready' | 'error'>(
    'loading'
  );
  useEffect(() => {
    if (status !== 'ready' || !onTargetChange) return;
    const doc = iframeRef.current?.contentDocument;
    if (doc) return trackPreviewSection(doc, onTargetChange);
  }, [status, onTargetChange, snapshot]);

  // 같은 snapshot을 다시 보낼 때는 같은 번호를 써서 iframe이 중복으로 그리지 않게 한다.
  const snapshotSeqRef = useRef(0);

  useLayoutEffect(() => {
    const frameWindow = iframeRef.current?.contentWindow;
    const origin = window.location.origin;
    const seq = (snapshotSeqRef.current += 1);
    const sendSnapshot = () => {
      if (!frameWindow) return;
      frameWindow.postMessage(
        { type: PREVIEW_MESSAGE.snapshot, snapshot, seq },
        origin
      );
    };
    // iframe이 부모의 리스너보다 먼저 ready를 보낸 경우에도 snapshot을 받도록
    // 등록 직후 한 번 보내고, iframe이 다시 알릴 때마다 같은 snapshot을 다시 보낸다.
    sendSnapshot();
    // 처음 여는 화면은 서버·네트워크 때문에 오래 걸릴 수 있다.
    // 15초에 바로 실패로 끝내지 않고, 느려지면 안내를 바꾸고 끝까지 기다린다.
    const slowTimer = window.setTimeout(() => {
      setStatus(current => (current === 'loading' ? 'slow' : current));
    }, SLOW_RENDER_MS);
    const timeout = window.setTimeout(() => {
      setStatus(current => (current === 'ready' ? current : 'error'));
    }, RENDER_TIMEOUT_MS);
    const receive = (event: MessageEvent) => {
      if (
        !frameWindow ||
        event.origin !== origin ||
        event.source !== frameWindow
      )
        return;

      if (event.data?.type === PREVIEW_MESSAGE.ready) sendSnapshot();
      if (event.data?.type === PREVIEW_MESSAGE.rendered) {
        window.clearTimeout(slowTimer);
        window.clearTimeout(timeout);
        setStatus('ready');
      }
      if (event.data?.type === PREVIEW_MESSAGE.close) onClose();
    };
    window.addEventListener('message', receive);
    return () => {
      window.clearTimeout(slowTimer);
      window.clearTimeout(timeout);
      window.removeEventListener('message', receive);
    };
  }, [onClose, snapshot]);

  return (
    <>
      <iframe
        ref={iframeRef}
        src={INVITATION_PREVIEW_PATH}
        title="초대장 미리보기"
        // 준비 전에는 비워 둔 화면이 겹쳐 보이지 않게 감춘다.
        className={
          status === 'ready'
            ? 'h-full w-full border-0'
            : 'invisible h-full w-full border-0'
        }
        aria-hidden={status !== 'ready'}
        tabIndex={status === 'ready' ? undefined : -1}
        allow="autoplay; clipboard-write; fullscreen"
      />
      {status !== 'ready' &&
        (status === 'error' ? (
          <PreviewFeedback
            title="미리보기를 불러오지 못했어요."
            description="네트워크가 느리거나 처음 여는 화면이라 시간이 걸렸어요. 잠시 뒤 다시 불러와 주세요."
            onRetry={onRetry}
            isError
          />
        ) : (
          <PreviewFeedback
            title="초대장을 준비하고 있어요."
            description={
              status === 'slow'
                ? '처음 여는 화면이라 조금 오래 걸리고 있어요. 곧 표시돼요.'
                : undefined
            }
            onRetry={status === 'slow' ? onRetry : undefined}
          />
        ))}
    </>
  );
}

function PreviewFeedback({
  title,
  description,
  onRetry,
  isError = false,
}: {
  title: string;
  description?: string;
  onRetry?: () => void;
  isError?: boolean;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center-safe gap-2 overflow-y-auto bg-[#faf9f6] px-6 py-4 text-center">
      <p
        role={isError ? 'alert' : 'status'}
        className="text-sm font-semibold text-text-primary"
      >
        {title}
      </p>
      {description && (
        <p className="break-keep text-[13px] leading-5 text-text-secondary">
          {description}
        </p>
      )}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-lg border border-neutral-200 bg-white px-5 py-2 text-sm text-text-primary"
        >
          다시 불러오기
        </button>
      )}
    </div>
  );
}
