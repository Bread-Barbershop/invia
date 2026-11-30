import { MiddlePreviewWrapper } from '@/components/organisms/wrapper/MiddlePreviewWrapper';
import { TITLE_BULK_DATA } from '@/shared/data/sample/bulkData';
import { useTitleFontInfo } from '@/shared/hooks/useTitleFontInfo';
import type { EditorBlock } from '@/shared/types/block';

import { normalizeTimelineItems } from './timelineItems';

import type { HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  blockInfo: EditorBlock<'timeline'>;
  isGuestPage?: boolean;
  titleClassName?: string;
}

export function TimelinePreview({
  blockInfo,
  className = '',
  titleClassName,
  isGuestPage = false,
  ...rest
}: Props) {
  const accentColor =
    useTitleFontInfo().mainStyle.color || TITLE_BULK_DATA.color;
  const items = normalizeTimelineItems(blockInfo.props.items);
  return (
    <MiddlePreviewWrapper
      matchBodyFontSize
      className={className}
      titleClassName={titleClassName}
      mainTitle={blockInfo.props.title}
      mainTitleDefault="행사 일정"
      {...rest}
    >
      {items.length === 0 ? (
        !isGuestPage && (
          <p className="text-xs text-text-tertiary [[data-invitation-dark]_&]:text-white/70">
            식순을 추가해주세요.
          </p>
        )
      ) : (
        <ol className="relative flex w-full flex-col gap-5 border-l border-border-divider px-3 text-left [[data-invitation-dark]_&]:border-white/25">
          {items.map(item => (
            <li key={item.id} className="relative pl-4">
              <span
                aria-hidden="true"
                className="absolute -left-[17px] top-1.5 size-2 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              {item.time && (
                <time
                  className="text-xs font-semibold"
                  style={{ color: accentColor }}
                >
                  {item.time}
                </time>
              )}
              <p className="mt-1 break-words text-sm font-semibold text-text-primary [[data-invitation-dark]_&]:text-white">
                {item.title}
              </p>
              {item.description && (
                <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-text-secondary [[data-invitation-dark]_&]:text-white/85">
                  {item.description}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </MiddlePreviewWrapper>
  );
}
