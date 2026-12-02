import { PreviewBody } from '@/components/atoms/preview-body/PreviewBody';
import { tiptapJsonToHtmlUniversal } from '@/components/molecules/text-editor/utils/tiptapJsonToHtml';
import { MiddlePreviewWrapper } from '@/components/organisms/wrapper/MiddlePreviewWrapper';
import { EditorBlock } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';

import styles from './greetingBody.module.css';

import type { HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  blockInfo: EditorBlock<'greeting'>;
  className: string;
  titleClassName?: string;
}

function GreetingPreview({
  blockInfo,
  className,
  titleClassName,
  ...rest
}: Props) {
  const {
    title,
    checkedSubTitle = true,
    subTitle = '',
    messageJson,
    messageHtml,
  } = blockInfo.props;
  const html =
    messageHtml ?? tiptapJsonToHtmlUniversal(messageJson);
  const paragraphCount =
    messageJson?.content?.filter(node => node.type === 'paragraph').length ?? 0;

  return (
    <MiddlePreviewWrapper
      className={className}
      checkedSubTitle={checkedSubTitle}
      subTitle={subTitle}
      subTitleDefault="INVITATION"
      mainTitle={title}
      mainTitleDefault="인사말"
      titleClassName={titleClassName}
      {...rest}
    >
      <PreviewBody
        html={html}
        className={cn(
          styles.greetingBody,
          paragraphCount > 1 && styles.multiParagraphBody
        )}
      />
    </MiddlePreviewWrapper>
  );
}

export default GreetingPreview;
