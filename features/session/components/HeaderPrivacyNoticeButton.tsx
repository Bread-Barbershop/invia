'use client';

import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';

const PrivacyNoticeModal = dynamic(() => import('./PrivacyNoticeModal'), {
  ssr: false,
  loading: () => null,
});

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
        onClick={() => {
          setHasOpened(true);
          setIsOpen(true);
        }}
        className={HEADER_PRIVACY_BUTTON_CLASS}
      >
        개인정보 걱정 없어요
      </button>
      {hasOpened && <PrivacyNoticeModal open={isOpen} onClose={handleClose} />}
    </>
  );
}

export default HeaderPrivacyNoticeButton;
