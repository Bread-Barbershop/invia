'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import PreviewFrame from '@/features/showcase/components/PreviewFrame';
import type { InvitationTemplate } from '@/shared/data/invitationTemplates/types';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { disableBodyScroll } from '@/shared/utils/focusTrap';

import InvitationTemplatePoster from './InvitationTemplatePoster';
import styles from './TemplatePreviewDialog.module.css';

type Props = {
  templates: InvitationTemplate[];
  selectedId: string;
  posterOnly?: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
  onChoose: () => void;
};

function PosterPreview({ template }: { template: InvitationTemplate }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  return (
    <div className={styles.poster}>
      {status !== 'ready' && (
        <p role="status">
          {status === 'error'
            ? '표지를 불러오지 못했어요.'
            : '표지를 불러오고 있어요'}
        </p>
      )}
      <InvitationTemplatePoster
        template={template}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
    </div>
  );
}

export default function TemplatePreviewDialog({
  templates,
  selectedId,
  posterOnly = false,
  onSelect,
  onClose,
  onChoose,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const title = useId();
  const backdrop = useBackdropDismiss<HTMLDialogElement>(
    onClose,
    'outside-dialog'
  );
  const index = templates.findIndex(item => item.id === selectedId);
  const template = templates[index];
  const kind = posterOnly ? '표지' : '템플릿';
  const move = (offset: number) => {
    const next = (index + offset + templates.length) % templates.length;
    onSelect(templates[next].id);
  };

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const restore = disableBodyScroll();
    node.showModal();
    return () => {
      node.close();
      restore();
    };
  }, []);

  if (!template) return null;

  return createPortal(
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={title}
      aria-modal="true"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
      {...backdrop}
    >
      <header>
        <div aria-live="polite">
          <p>
            {kind} 미리보기 · {index + 1} / {templates.length}
          </p>
          <h2 id={title}>{template.name}</h2>
        </div>
        <button type="button" aria-label="미리보기 닫기" onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      <div className={styles.stage} key={selectedId}>
        {posterOnly ? (
          <PosterPreview template={template} />
        ) : (
          <PreviewFrame
            id={template.id}
            name={template.name}
            iframeRef={frame}
          />
        )}
      </div>
      <footer>
        {templates.length > 1 && (
          <button
            type="button"
            aria-label={'이전 ' + kind}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <button type="button" className={styles.choose} onClick={onChoose}>
          이 {posterOnly ? '표지' : '템플릿'} 선택
        </button>
        {templates.length > 1 && (
          <button
            type="button"
            aria-label={'다음 ' + kind}
            onClick={() => move(1)}
          >
            <ChevronRight size={20} />
          </button>
        )}
      </footer>
    </dialog>,
    document.body
  );
}
