'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import NoticeConfirmButton from '@/components/atoms/button/NoticeConfirmButton';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import {
  disableBodyScroll,
  getHiddenRoot,
  removeHiddenRoot,
  trapFocus,
} from '@/shared/utils/focusTrap';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';

type PrivacyNoticeModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  variant?: 'default' | 'mobileHome';
};

const emptySubscribe = () => () => {};

function PrivacyNoticeModal({
  open,
  onClose,
  onConfirm = onClose,
  variant = 'default',
}: PrivacyNoticeModalProps) {
  const isMobileHome = variant === 'mobileHome';
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);
  const backdropDismiss = useBackdropDismiss<HTMLDivElement>(handleClose);
  const onEscape = useEffectEvent(handleClose);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !mounted || !dialog) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const enableRestore = disableBodyScroll();
    // 안내가 열린 동안 뒤 화면은 스크린리더와 키보드 탐색에서 제외한다.
    getHiddenRoot();

    // 열자마자 제목과 설명이 읽히도록 대화상자 자체로 포커스를 옮긴다.
    dialog.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onEscape();
        return;
      }

      trapFocus(event, dialog);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      enableRestore();
      removeHiddenRoot();
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [mounted, open]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[50000] flex items-center justify-center overflow-y-auto bg-black/40 px-5 py-5 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
          {...backdropDismiss}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
            className="max-h-[calc(100dvh-40px)] max-w-[calc(100vw-40px)] rounded-xl text-left outline-none shadow-[0_24px_60px_-20px_rgb(0_0_0_/_12%),0_8px_24px_-8px_rgb(0_0_0_/_18%)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
            onClick={event => event.stopPropagation()}
          >
            <div
              className={`flex max-h-[calc(100dvh-40px)] w-[min(460px,calc(100vw-40px))] flex-col gap-5 overflow-hidden rounded-xl border border-black/5 bg-white ${
                isMobileHome ? 'px-5 pb-5 pt-6' : 'p-6 sm:p-7'
              }`}
            >
              <div
                role="region"
                aria-label="개인정보 안내 내용"
                tabIndex={0}
                className={`min-h-0 flex-1 overflow-y-auto overscroll-contain break-keep font-pretendard font-medium text-text-plain focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isMobileHome
                    ? 'text-[13px] leading-[20px]'
                    : 'text-[14px] leading-[22px]'
                }`}
              >
                <h2
                  id={titleId}
                  className={
                    isMobileHome
                      ? 'mb-3 text-center text-[20px] font-bold leading-7'
                      : 'mb-3 text-[20px] font-bold leading-7 sm:text-[24px] sm:leading-8'
                  }
                >
                  {isMobileHome
                    ? '안심하고 이용하세요.'
                    : '안심하고 이용하세요'}
                </h2>
                {/* 강조 구간 경계의 띄어쓰기가 공백 전용 노드로 들어가면
                    화면 낭독기·접근성 트리에서 사라져 "있도록무료로" 로 붙어
                    읽힌다. 화면 문구는 그대로 두고 숨긴 사본 대신 완전한
                    문장을 따로 준다. (PR #734 D-6·D-7 과 같은 방식) */}
                <p id={descriptionId} className="mb-4 text-text-secondary">
                  <span aria-hidden="true">
                    Invia는 누구나 쉽게 쓸 수 있도록{' '}
                    <span className="text-primary">무료로 제공</span>되고
                    있어요.
                  </span>
                  <span className="sr-only select-none">
                    {'Invia는 누구나 쉽게 쓸 수 있도록 무료로 제공되고 있어요.'}
                  </span>
                </p>
                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    초대장을 보려고 회원가입을 하거나 개인정보를 입력할 필요가
                    없어요.
                  </li>
                  <li>
                    <span aria-hidden="true">
                      이름, 연락처, 이메일 등의{' '}
                      <span className="text-primary">
                        개인정보를 별도로 수집하거나 저장하지 않아요.
                      </span>
                    </span>
                    <span className="sr-only select-none">
                      {
                        '이름, 연락처, 이메일 등의 개인정보를 별도로 수집하거나 저장하지 않아요.'
                      }
                    </span>
                  </li>
                  <li>
                    <span aria-hidden="true">
                      사진과 자료는 이용자님의{' '}
                      <span className="text-primary">
                        Google Drive 계정에 직접 업로드
                      </span>
                      되며, 직접 보관하고 관리할 수 있어요.
                    </span>
                    <span className="sr-only select-none">
                      {
                        '사진과 자료는 이용자님의 Google Drive 계정에 직접 업로드되며, 직접 보관하고 관리할 수 있어요.'
                      }
                    </span>
                    <div className="mt-2.5 rounded-lg border border-black/5 bg-[#F8F9FA] p-3 text-[12px] leading-[18px] text-[#4B5563] sm:text-[13px] sm:leading-[19px]">
                      <div className="flex-1 space-y-1.5">
                        <p>
                          <span aria-hidden="true">
                            현재 로그인된 Google Drive의{' '}
                            <strong className="font-semibold text-text-primary">
                              ‘모바일 초대장 invia’
                            </strong>{' '}
                            폴더에 초대장이 안전하게 저장돼요.
                          </span>
                          <span className="sr-only select-none">
                            {
                              '현재 로그인된 Google Drive의 ‘모바일 초대장 invia’ 폴더에 초대장이 안전하게 저장돼요.'
                            }
                          </span>
                        </p>
                        <a
                          href="https://drive.google.com/drive/my-drive"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-primary underline underline-offset-2 transition-colors hover:text-[#185bc0]"
                        >
                          <span>Google Drive(내 드라이브) 바로가기</span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  </li>
                </ol>
              </div>
              {/* 누를 곳이 한눈에 보이도록 면이 있는 버튼으로 둔다. */}
              <NoticeConfirmButton
                className="h-11 w-full bg-bg-plain py-0 text-white enabled:hover:bg-black enabled:active:bg-black"
                onClick={onConfirm}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default PrivacyNoticeModal;
