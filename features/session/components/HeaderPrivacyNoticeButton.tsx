'use client';

import { useCallback, useState } from 'react';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';

const PrivacyNoticeModal = createEditorDynamic(
  () => import('./PrivacyNoticeModal'),
  {
    label: '개인정보 안내',
    title: '개인정보 안내를 불러오지 못했어요.',
    presentation: 'modal',
    className: 'w-[335px] max-w-[calc(100vw-32px)]',
    loading: null,
  }
);

const HEADER_PRIVACY_BUTTON_CLASS =
  'h-full px-2 flex shrink-0 items-center whitespace-nowrap text-[14px] font-semibold text-text-plain cursor-pointer';

function HeaderPrivacyNoticeButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          setHasOpened(true);
          setIsOpen(true);
        }}
        className={HEADER_PRIVACY_BUTTON_CLASS}
      >
        개인정보 걱정 없어요
      </button>
      {hasOpened && (
        <PrivacyNoticeModal
          open={isOpen}
          onClose={handleClose}
          onErrorDismiss={handleClose}
          errorDismissLabel="닫기"
          errorResetKey={isOpen}
        />
      )}
    </>
  );
}

export default HeaderPrivacyNoticeButton;
