'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import MessageIcon from '@/shared/assets/icons/message.svg';
import PhoneActionIcon from '@/shared/assets/icons/phone.svg';
import PhoneIcon from '@/shared/assets/icons/phoneIcon.svg';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useBodyFontInfo } from '@/shared/hooks/useBodyFontInfo';
import { useTitleFontInfo } from '@/shared/hooks/useTitleFontInfo';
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
  const closePopup = () => {
    setIsPopupOpen(false);
    triggerRef.current?.focus();
  };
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
    if (!dialog || dialog.open) return;

    dialog.showModal();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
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
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            onCancel={event => {
              event.preventDefault();
              closePopup();
            }}
            {...backdropDismiss}
          >
            <motion.section
              className={`w-[min(320px,calc(100dvw-32px))] rounded-lg bg-white shadow-edit ${
                isEmpty ? '' : 'pb-[14px]'
              }`}
              style={{ fontFamily, color }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              onClick={event => event.stopPropagation()}
            >
              <div className="flex items-center justify-between pl-5 pr-1 pt-1">
                <p className="text-sm font-bold text-text-secondary">연락처</p>
                <button
                  type="button"
                  aria-label="연락처 닫기"
                  onClick={closePopup}
                  className="flex size-11 items-center justify-center rounded-full text-text-secondary hover:bg-black/5 active:bg-black/10"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <ul
                className={`max-h-120 overflow-y-auto flex flex-col gap-1.5 pr-1 ${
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
                      className="min-h-11 flex items-center justify-center px-3 py-1.5 text-sm font-normal leading-[1.4] text-text-secondary text-center"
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
                          <div className="min-w-0 flex flex-col justify-center gap-1.5 text-left">
                            <p className="truncate text-[13px] font-normal leading-[1.4] text-black">
                              {contact.label || `연락처 ${contactIndex + 1}`}
                            </p>
                            <p className="truncate text-xs font-normal leading-[1.4] text-black">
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
