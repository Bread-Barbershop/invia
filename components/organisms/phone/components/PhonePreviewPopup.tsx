'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

import { AccessibleCloseButton } from '@/components/atoms/accessible-close-button/AccessibleCloseButton';
import MessageIcon from '@/shared/assets/icons/message.svg';
import PhoneActionIcon from '@/shared/assets/icons/phone.svg';
import PhoneIcon from '@/shared/assets/icons/phoneIcon.svg';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useBodyFontInfo } from '@/shared/hooks/useBodyFontInfo';
import { useTitleFontInfo } from '@/shared/hooks/useTitleFontInfo';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';
import {
  formatPhoneNumber,
  toPhoneHrefNumber,
} from '@/shared/utils/phoneNumber';

import { PhoneGroup } from '../utils/phone.types';

interface Props {
  groups?: PhoneGroup[];
  hideActions?: boolean;
}

function PhonePreviewPopup({ groups = [], hideActions = false }: Props) {
  const titleColor = useTitleFontInfo().mainStyle.color;
  const { fontFamily, color } = useBodyFontInfo();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const closePopup = () => setIsPopupOpen(false);
  const backdropDismiss = useBackdropDismiss<HTMLDialogElement>(closePopup);
  const visibleGroups = groups
    .map(group => ({
      ...group,
      contacts: group.contacts.filter(
        contact =>
          contact.label.trim().length > 0 || contact.number.trim().length > 0
      ),
    }))
    .filter(group => group.name.trim().length > 0 || group.contacts.length > 0);
  const isEmpty = visibleGroups.length === 0;

  useEffect(() => {
    if (!isPopupOpen) return;

    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    if (!dialog || dialog.open) return;

    dialog.showModal();
    dialog.focus();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
      trigger?.focus();
    };
  }, [isPopupOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="flex justify-center items-center py-2 px-10 rounded-lg border border-[#e5e5e8] bg-[#FFFFFF] hover:bg-gray-50 hover:border-gray-300 cursor-pointer"
        onClick={() => setIsPopupOpen(true)}
      >
        <PhoneIcon className="size-5.5 text-text-secondary" />
        <p className="text-sm font-bold text-text-secondary">연락처</p>
      </button>

      <AnimatePresence>
        {isPopupOpen && (
          <motion.dialog
            ref={dialogRef}
            aria-label="연락처"
            className="m-0 h-dvh max-h-none w-dvw max-w-none border-0 bg-black/50 p-0 backdrop:bg-transparent open:flex open:items-center open:justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeInOut' }}
            onCancel={event => {
              event.preventDefault();
              closePopup();
            }}
            {...backdropDismiss}
          >
            <motion.section
              className={`flex max-h-[calc(100dvh-32px)] w-[min(320px,calc(100dvw-32px))] flex-col overflow-hidden rounded-lg bg-white shadow-edit ${
                isEmpty ? '' : 'pb-[14px]'
              }`}
              style={{ fontFamily, color }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeInOut' }}
              onClick={event => event.stopPropagation()}
            >
              <AccessibleCloseButton
                aria-label="연락처 닫기"
                onClick={closePopup}
                className="focus-visible:absolute focus-visible:right-2 focus-visible:top-2 focus-visible:z-10 focus-visible:bg-white focus-visible:text-black focus-visible:shadow focus-visible:outline-text-secondary"
              />
              <ul
                className={`max-h-120 min-h-0 overflow-y-auto flex flex-col gap-1.5 pr-1 ${
                  isEmpty ? 'min-h-[72px] justify-center pr-0 py-3' : ''
                }`}
              >
                {isEmpty && (
                  <li className="flex items-center justify-center px-2 text-sm text-text-secondary text-center">
                    표시할 연락처가 없습니다.
                    <br />
                    연락처를 추가해주세요.
                  </li>
                )}

                {visibleGroups.map((group, groupIndex) => (
                  <li key={group.id} className="flex flex-col gap-1.5">
                    <p
                      className="min-h-11 flex items-center justify-center px-3 py-1.5 text-sm font-normal leading-[1.4] text-text-secondary text-center whitespace-normal break-keep [overflow-wrap:anywhere]"
                      style={{ color: titleColor, fontFamily }}
                    >
                      {group.name.trim() || `그룹${groupIndex + 1}`}
                    </p>

                    <ul className="flex flex-col gap-1.5">
                      {group.contacts.length === 0 && (
                        <li className="min-h-11 flex items-center justify-center px-3 py-1.5 text-sm leading-[1.4] text-text-secondary text-center">
                          표시할 연락처가 없습니다.
                        </li>
                      )}

                      {group.contacts.map((contact, contactIndex) => (
                        <li
                          key={contact.id}
                          className="min-h-11 flex items-center justify-between gap-3 py-1.5 pl-5 pr-[7px]"
                        >
                          <div className="min-w-0 flex-1 flex flex-col justify-center gap-1.5 text-left">
                            <p className="whitespace-normal break-keep text-[13px] font-normal leading-[1.4] text-black [overflow-wrap:anywhere]">
                              {contact.label || `연락처 ${contactIndex + 1}`}
                            </p>
                            <p className="whitespace-normal text-xs font-normal leading-[1.4] text-black [overflow-wrap:anywhere]">
                              {hideActions
                                ? contact.number
                                : formatPhoneNumber(contact.number)}
                            </p>
                          </div>

                          {!hideActions && /\d/.test(contact.number) && (
                            <div className="flex shrink-0 items-center">
                              <a
                                href={`sms:${toPhoneHrefNumber(contact.number)}`}
                                aria-label="문자 보내기"
                                className="flex items-center justify-center size-11 rounded-full hover:bg-black/5 active:bg-black/10 transition-colors outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                              >
                                <MessageIcon className="text-text-tertiary" />
                              </a>
                              <a
                                href={`tel:${toPhoneHrefNumber(contact.number)}`}
                                aria-label="전화 걸기"
                                className="flex items-center justify-center size-11 rounded-full hover:bg-black/5 active:bg-black/10 transition-colors outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                              >
                                <PhoneActionIcon className="text-text-tertiary" />
                              </a>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </motion.section>
          </motion.dialog>
        )}
      </AnimatePresence>
    </>
  );
}

export default PhonePreviewPopup;
