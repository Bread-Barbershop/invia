'use client';

import { ChevronRight } from 'lucide-react';
import { useId, useState } from 'react';

import { CollapsiblePanel } from '@/components/atoms/collapsible-panel/CollapsiblePanel';
import { MiddlePreviewWrapper } from '@/components/organisms/wrapper/MiddlePreviewWrapper';
import type { EditorBlock } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';

import type { HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  blockInfo: EditorBlock<'faq'>;
  titleClassName?: string;
  isGuestPage?: boolean;
}

function FaqPreviewItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const answerId = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-lg border border-border-divider p-4 [[data-invitation-dark]_&]:border-white/20">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={() => setOpen(previous => !previous)}
        className="flex w-full cursor-pointer items-start gap-1 text-left text-sm font-medium text-text-primary focus-visible:outline-2 focus-visible:outline-offset-4 [[data-invitation-dark]_&]:text-white"
      >
        <ChevronRight
          aria-hidden="true"
          className={cn(
            'mt-[0.2em] size-[1em] shrink-0 transition-transform duration-(--duration-accordion) ease-(--ease-accordion) motion-reduce:transition-none',
            open && 'rotate-90'
          )}
        />
        <span className="min-w-0 wrap-break-word">{question}</span>
      </button>
      <CollapsiblePanel id={answerId} open={open}>
        <p className="pt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-text-secondary [[data-invitation-dark]_&]:text-white/85">
          {answer || '답변을 작성해 주세요.'}
        </p>
      </CollapsiblePanel>
    </div>
  );
}

export function FaqPreview({
  blockInfo,
  titleClassName,
  className = '',
  isGuestPage = false,
  ...rest
}: Props) {
  const { title, items } = blockInfo.props;
  const visible = (Array.isArray(items) ? items : []).filter(
    item =>
      item &&
      typeof item.question === 'string' &&
      typeof item.answer === 'string' &&
      item.question.trim() &&
      (!isGuestPage || item.answer.trim())
  );
  return (
    <MiddlePreviewWrapper
      matchBodyFontSize
      className={className}
      titleClassName={titleClassName}
      mainTitle={title}
      mainTitleDefault="자주 묻는 질문"
      {...rest}
    >
      <div className="flex w-full flex-col gap-2 text-left">
        {visible.map((item, index) => (
          <FaqPreviewItem
            key={index}
            question={item.question}
            answer={item.answer}
          />
        ))}
        {visible.length === 0 && !isGuestPage && (
          <p className="text-xs text-text-tertiary [[data-invitation-dark]_&]:text-white/70">
            질문과 답변을 작성해 주세요.
          </p>
        )}
      </div>
    </MiddlePreviewWrapper>
  );
}
