'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import PreviewFrame from '@/features/showcase/components/PreviewFrame';
import type { InvitationTemplate } from '@/shared/data/invitationTemplates/types';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useBackdropHandoff } from '@/shared/hooks/useBackdropHandoff';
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

function PosterPreview({
  template,
  onMove,
}: {
  template: InvitationTemplate;
  onMove?: (offset: number) => void;
}) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const reset = (node: HTMLDivElement) => {
    drag.current = null;
    node.style.removeProperty('--drag');
    delete node.dataset.dragging;
  };
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  return (
    <div
      className={styles.poster}
      data-swipe={onMove ? '' : undefined}
      onPointerDown={event => {
        if (!onMove || event.button !== 0) return;
        if (!event.isPrimary) {
          reset(event.currentTarget);
          return;
        }
        event.currentTarget.setPointerCapture?.(event.pointerId);
        drag.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (
          Math.max(Math.abs(dx), Math.abs(dy)) < 6 &&
          !event.currentTarget.hasAttribute('data-dragging')
        )
          return;
        if (Math.abs(dy) > Math.abs(dx)) {
          reset(event.currentTarget);
          return;
        }
        event.currentTarget.dataset.dragging = '';
        event.currentTarget.style.setProperty('--drag', `${dx * 0.6}px`);
      }}
      onPointerUp={event => {
        const start = drag.current;
        if (!start || start.id !== event.pointerId) return;
        reset(event.currentTarget);
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        const threshold = Math.max(40, event.currentTarget.clientWidth * 0.15);
        if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.5) {
          onMove?.(dx < 0 ? 1 : -1);
        }
      }}
      onPointerCancel={event => reset(event.currentTarget)}
      onLostPointerCapture={event => reset(event.currentTarget)}
    >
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
  useBackdropHandoff(dialog);
  const index = templates.findIndex(item => item.id === selectedId);
  const template = templates[index];
  const kind = posterOnly ? '표지' : '템플릿';
  const [direction, setDirection] = useState(0);
  const move = (offset: number) => {
    if (templates.length < 2) return;
    if (posterOnly) setDirection(offset);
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
      className={`${styles.dialog} modal-reveal`}
      aria-labelledby={title}
      aria-modal="true"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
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
      <div className={styles.stage} key={selectedId} data-direction={direction}>
        {posterOnly ? (
          <PosterPreview
            template={template}
            onMove={templates.length > 1 ? move : undefined}
          />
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
