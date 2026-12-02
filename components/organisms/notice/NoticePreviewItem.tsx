import { Image } from '@/components/atoms/image';
import { PreviewBody } from '@/components/atoms/preview-body/PreviewBody';
import { tiptapJsonToHtmlUniversal } from '@/components/molecules/text-editor/utils/tiptapJsonToHtml';
import { useBodyFontInfo } from '@/shared/hooks/useBodyFontInfo';
import { useResolvedImageSource } from '@/shared/hooks/useResolvedImageSource';
import { cn } from '@/shared/utils/cn';

import styles from './noticeBody.module.css';

import type { NoticeListItem } from './noticeList';
import type { StaticImageData } from 'next/image';

export const NoticePreviewItem = ({
  notice,
  defaultImage,
  className,
}: {
  notice: NoticeListItem;
  defaultImage?: StaticImageData;
  className?: string;
}) => {
  const html =
    notice.content.messageHtml ??
    tiptapJsonToHtmlUniversal(notice.content.messageJson);
  const paragraphs = notice.content.messageJson?.content ?? [];
  const isLabeledNotice =
    paragraphs.length > 1 &&
    paragraphs.every(
      paragraph =>
        paragraph.type === 'paragraph' &&
        paragraph.content?.[0]?.marks?.some(mark => mark.type === 'bold') &&
        paragraph.content?.[1]?.type === 'hardBreak'
    );
  const customPreview = useResolvedImageSource(notice.image?.[0]);
  const preview = customPreview ?? defaultImage;
  const { fontFamily, fontSize } = useBodyFontInfo();

  return (
    <div className={cn('flex flex-col gap-6 overflow-hidden', className)}>
      {preview && (
        <div className="relative h-25 w-full overflow-hidden rounded-3xl">
          <Image
            src={preview}
            alt="공지사항 이미지"
            fill
            sizes="260px"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-col gap-6">
        <p
          className="text-sm text-center font-semibold select-none text-text-primary [[data-invitation-dark]_&]:text-white"
          style={{ fontFamily, fontSize }}
        >
          {notice.notice}
        </p>
        <PreviewBody
          html={html}
          className={cn(
            styles.noticeBody,
            isLabeledNotice && styles.labeledNoticeBody
          )}
        />
      </div>
    </div>
  );
};
