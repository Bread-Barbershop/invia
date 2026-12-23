import { PreviewBody } from '@/components/atoms/preview-body/PreviewBody';
import { tiptapJsonToHtmlUniversal } from '@/components/molecules/text-editor/utils/tiptapJsonToHtml';
import { EditorBlock } from '@/shared/types/block';

import { MiddlePreviewWrapper } from '../wrapper/MiddlePreviewWrapper';

import { AccountsPerGroupPreview } from './preview/AccountsPerGroupPreview';
import { GroupPreview } from './preview/GroupPreview';

interface Props {
  blockInfo: EditorBlock<'account'>;
  titleClassName?: string;
  className?: string;
  hideActions?: boolean;
}

export const AccountPreview = ({
  blockInfo,
  className,
  titleClassName,
  hideActions,
  ...rest
}: Props) => {
  const {
    messageHtml,
    messageJson,
    groupList,
    accountList,
    title,
    checkedSubTitle,
    subTitle,
  } = blockInfo.props;
  const html = messageHtml ?? tiptapJsonToHtmlUniversal(messageJson);

  return (
    <MiddlePreviewWrapper
      className={`${className} relative`}
      titleClassName={titleClassName}
      checkedSubTitle={checkedSubTitle}
      subTitle={subTitle}
      subTitleDefault="ACCOUNT"
      mainTitle={title}
      mainTitleDefault="마음 보내실 곳"
      {...rest}
    >
      <PreviewBody html={html} />

      <div className="w-full max-w-70 flex flex-col items-center gap-6">
        {groupList.map((group, i) => (
          <GroupPreview key={i} group={group}>
            {({ isOpenAccount, panelId, headerId }) => (
              <AccountsPerGroupPreview
                isOpenAccount={isOpenAccount}
                accountList={accountList[i] ?? []}
                hideActions={hideActions}
                panelId={panelId}
                headerId={headerId}
              />
            )}
          </GroupPreview>
        ))}
      </div>
    </MiddlePreviewWrapper>
  );
};
