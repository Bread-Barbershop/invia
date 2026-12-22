'use client';

import {
  ArrowLeft,
  Check,
  ChevronLeft,
  Image as ImageIcon,
  Monitor,
  PencilLine,
  Share2,
} from 'lucide-react';
import Link from 'next/link';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import type { InvitationTemplate } from '@/shared/data/invitationTemplates/types';
import type { EditorBlock } from '@/shared/types/block';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import {
  sendEditorLinkToSelf,
  type EditorLinkShareResult,
} from './MobileEditorShareButton';
import styles from './TemplateWelcome.module.css';

import type { SavedData } from '../[id]/types/savedata';

const GreetingSample = lazy(() => import('./GreetingSample'));

function SendDesign({
  templateId,
  hasChanges,
}: {
  templateId: string;
  hasChanges: boolean;
}) {
  const [result, setResult] = useState<EditorLinkShareResult>();
  const [busy, setBusy] = useState(false);
  function address() {
    const url = new URL('/editor', window.location.origin);
    url.searchParams.set('template', templateId);
    return url.href;
  }
  async function send() {
    if (busy) return;
    setBusy(true);
    try {
      setResult(await sendEditorLinkToSelf(address()));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={styles.send}>
      <Monitor size={28} strokeWidth={1.5} aria-hidden="true" />
      <h2>PC에서 이 디자인 열기</h2>
      <p>
        링크를 나에게 보낸 뒤 PC에서 열면
        <br />
        같은 템플릿으로 시작할 수 있어요.
      </p>
      <button
        type="button"
        className={styles.main}
        onClick={send}
        disabled={busy}
      >
        {result === 'copied' ? (
          <Check aria-hidden="true" size={17} />
        ) : (
          <Share2 aria-hidden="true" size={17} />
        )}
        {result === 'copied' ? '링크 복사됨' : '디자인 링크 보내기'}
      </button>
      <p aria-live="polite">
        {result === 'failed'
          ? '아래 주소를 길게 눌러 복사해 주세요.'
          : result === 'copied'
            ? '메시지에 붙여 넣어 나에게 보내세요.'
            : ''}
      </p>
      {result === 'failed' && (
        <input
          aria-label="디자인 주소"
          readOnly
          value={address()}
          onFocus={event => event.currentTarget.select()}
        />
      )}
      <p className={styles.note}>
        {hasChanges
          ? '이 기기에서 쓴 문구와 초안은 전송되지 않아요.'
          : '선택한 디자인만 공유돼요.'}
      </p>
    </div>
  );
}

type WelcomeProps = {
  template: InvitationTemplate;
  greeting?: EditorBlock<'greeting'>;
  bulkData: SavedData['bulkData'];
  line: string;
  onLine: (text: string) => void;
  login: () => void;
  disabled: boolean;
  resumed: boolean;
};

export default function TemplateWelcome({
  template,
  greeting,
  bulkData,
  line,
  onLine,
  login,
  disabled,
  resumed,
}: WelcomeProps) {
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);
  const active = editing && greeting;
  const changed = !!line.trim();
  return (
    <section className={styles.welcome} aria-label="선택한 템플릿으로 제작하기">
      <div className={styles.page}>
        <nav className={styles.nav} aria-label="디자인 선택">
          {sending ? (
            <button type="button" onClick={() => setSending(false)}>
              <ArrowLeft size={17} aria-hidden="true" />
              돌아가기
            </button>
          ) : active ? (
            <button type="button" onClick={() => setEditing(false)}>
              <ImageIcon size={16} aria-hidden="true" />
              표지 보기
            </button>
          ) : (
            <Link href="/gallery">
              <ChevronLeft size={18} aria-hidden="true" />
              다른 디자인 살펴보기
            </Link>
          )}
          {!sending && (
            <button type="button" onClick={() => setSending(true)}>
              <Monitor size={16} aria-hidden="true" />
              PC에서 열기
            </button>
          )}
        </nav>
        <div
          className={styles.body}
          key={sending ? 'send' : active ? 'try' : 'poster'}
        >
          {active && !sending ? (
            <div
              className={styles.sample}
              style={{ backgroundColor: bulkData.backgroundColor }}
              data-clarity-mask="true"
            >
              <Suspense
                fallback={<p role="status">인사말을 준비하고 있어요.</p>}
              >
                <GreetingSample
                  block={active}
                  line={line}
                  bulkData={bulkData}
                />
              </Suspense>
            </div>
          ) : (
            <div className={styles.poster}>
              <InvitationTemplatePoster template={template} sizes="240px" />
            </div>
          )}
          <div className={styles.details}>
            <h1>{template.name}</h1>
            {sending ? (
              <SendDesign
                templateId={template.id}
                hasChanges={changed || resumed}
              />
            ) : (
              <>
                {active ? (
                  <div className={styles.field} data-clarity-mask="true">
                    <label htmlFor="first-greeting">인사말 제목</label>
                    <button
                      type="button"
                      disabled={!line}
                      onClick={() => {
                        onLine('');
                        input.current?.focus();
                      }}
                    >
                      원래대로
                    </button>
                    <input
                      id="first-greeting"
                      ref={input}
                      value={line}
                      placeholder={active.props.title}
                      onChange={event => onLine(event.target.value)}
                      autoComplete="off"
                      maxLength={60}
                      enterKeyHint="done"
                      onKeyDown={event => {
                        if (
                          event.key === 'Enter' &&
                          !event.nativeEvent.isComposing
                        )
                          event.currentTarget.blur();
                      }}
                    />
                  </div>
                ) : (
                  greeting && (
                    <button
                      type="button"
                      className={styles.try}
                      onClick={() => setEditing(true)}
                    >
                      <PencilLine size={16} aria-hidden="true" />
                      {changed ? '내 인사말 다시 보기' : '인사말 제목 바꿔보기'}
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={login}
                  className={styles.main}
                >
                  로그인하고 시작하기
                </button>
                <p className={styles.note}>
                  {resumed
                    ? '이 기기에 저장한 초안에서 이어서 편집해요.'
                    : changed
                      ? '이 화면에서 로그인하면 작성한 제목으로 시작해요. 새로고침하면 입력한 제목은 사라져요.'
                      : '로그인하면 사진과 문구를 바꿀 수 있어요.'}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
