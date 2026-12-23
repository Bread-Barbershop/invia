'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import { EditorSwitch } from '@/components/molecules/switch/EditorSwitch';
import {
  INVITATION_PRIVACY_FIELDS,
  resolveInvitationPrivacy,
} from '@/features/invitation/privacy/settings';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { parseStrictDate } from '@/shared/utils/dateValidation';

import { PrivacyEndDatePicker } from './PrivacyEndDatePicker';

function getInitialSettings() {
  const {
    isZoom,
    allowLargeText,
    invitationPrivacy,
    block: blocks,
  } = useEditorStore.getState();
  const privacy = resolveInvitationPrivacy(invitationPrivacy, blocks);
  return {
    isZoom,
    allowLargeText,
    privacy,
    savedEventDate:
      invitationPrivacy?.eventDate === privacy.eventDate
        ? privacy.eventDate
        : '',
  };
}

function InvitationSettingsModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const zoomSwitchRef = useRef<HTMLInputElement>(null);
  const backdropDismiss = useBackdropDismiss<HTMLDialogElement>(
    onClose,
    'outside-dialog'
  );
  const titleId = useId();
  const optionsId = useId();
  const [initial] = useState(getInitialSettings);
  const [draftIsZoom, setDraftIsZoom] = useState(initial.isZoom);
  const [allowLargeText, setAllowLargeText] = useState(initial.allowLargeText);
  const [privacy, setPrivacy] = useState(initial.privacy);
  const [pickedEventDate, setPickedEventDate] = useState<string>();
  const [expanded, setExpanded] = useState(
    initial.privacy.enabled && !initial.privacy.eventDate
  );
  const eventDate = pickedEventDate ?? initial.privacy.eventDate;
  const missingDate =
    privacy.enabled &&
    (!initial.privacy.enabled || Boolean(initial.privacy.eventDate)) &&
    !parseStrictDate(eventDate);
  const missingFields = privacy.enabled && !privacy.fields.length;
  const optionsOpen = privacy.enabled && expanded;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    zoomSwitchRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      {...backdropDismiss}
      className={cn(
        'fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(440px,calc(100vw-32px))] overflow-y-auto rounded-2xl bg-white p-0 text-text-primary shadow-edit backdrop:bg-black/40 backdrop:backdrop-blur-sm',
        'motion-safe:animate-fade-in motion-safe:backdrop:animate-fade-in'
      )}
    >
      <form
        className="flex flex-col gap-5 p-6"
        onSubmit={event => {
          event.preventDefault();
          if (missingDate || missingFields) return;
          const zoomChanged = draftIsZoom !== initial.isZoom;
          const largeTextChanged = allowLargeText !== initial.allowLargeText;
          const savedEventDate = pickedEventDate ?? initial.savedEventDate;
          const privacyChanged =
            privacy.enabled !== initial.privacy.enabled ||
            savedEventDate !== initial.savedEventDate ||
            INVITATION_PRIVACY_FIELDS.some(
              ({ key }) =>
                privacy.fields.includes(key) !==
                initial.privacy.fields.includes(key)
            );
          if (zoomChanged || largeTextChanged || privacyChanged) {
            useEditorStore.setState({
              ...(zoomChanged && { isZoom: draftIsZoom }),
              ...(largeTextChanged && { allowLargeText }),
              ...(privacyChanged && {
                invitationPrivacy: { ...privacy, eventDate: savedEventDate },
              }),
            });
          }
          onClose();
        }}
      >
        <h2 id={titleId} className="text-base font-semibold">
          초대장 설정
        </h2>
        <div className="grid gap-2">
          <EditorSwitch
            inputRef={zoomSwitchRef}
            label="초대장 확대 방지"
            checked={draftIsZoom}
            onChange={setDraftIsZoom}
          />
          <EditorSwitch
            label="큰 글씨 제공"
            checked={allowLargeText}
            onChange={setAllowLargeText}
          />
        </div>
        <div className="border-t border-black/10 pt-4">
          <div className="flex items-center gap-2">
            <EditorSwitch
              label="일정이 끝나면 개인정보 가리기"
              description="일정 다음 날 00:00부터"
              checked={privacy.enabled}
              onChange={enabled => {
                setPrivacy(previous => ({ ...previous, enabled }));
                if (enabled) setExpanded(true);
              }}
            />
            {privacy.enabled && (
              <button
                type="button"
                className="grid size-11 shrink-0 place-items-center rounded-lg border border-black/10 hover:bg-neutral-50"
                aria-label={
                  optionsOpen ? '가릴 정보 옵션 접기' : '가릴 정보 옵션 펼치기'
                }
                aria-expanded={optionsOpen}
                aria-controls={optionsId}
                onClick={() => setExpanded(previous => !previous)}
              >
                <ChevronDown
                  aria-hidden="true"
                  size={18}
                  className={cn(
                    'transition-transform motion-reduce:transition-none',
                    optionsOpen && 'rotate-180'
                  )}
                />
              </button>
            )}
          </div>
          <div
            id={optionsId}
            aria-hidden={!optionsOpen}
            inert={!optionsOpen}
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-(--duration-accordion) motion-reduce:transition-none',
              optionsOpen
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="ml-1.5 mt-3 space-y-4 border-l border-black/10 pl-4">
                <div className="space-y-1">
                  <PrivacyEndDatePicker
                    value={eventDate}
                    onChange={setPickedEventDate}
                  />
                  {!eventDate && !missingDate && (
                    <p className="text-xs text-text-secondary">
                      일정이 끝나는 날을 정하면 다음 날부터 가려져요.
                    </p>
                  )}
                </div>
                <fieldset className="grid min-w-0 gap-2">
                  <legend className="mb-2 text-sm font-medium">
                    가릴 정보
                  </legend>
                  {INVITATION_PRIVACY_FIELDS.map(
                    ({ key, label, description }) => (
                      <EditorSwitch
                        key={key}
                        label={label}
                        description={description}
                        checked={privacy.fields.includes(key)}
                        onChange={checked => {
                          setPrivacy(previous => ({
                            ...previous,
                            fields: checked
                              ? [...previous.fields, key]
                              : previous.fields.filter(field => field !== key),
                          }));
                        }}
                      />
                    )
                  )}
                </fieldset>
                <p className="text-xs leading-relaxed text-text-secondary">
                  사진·영상과 메인 포스터는 선택하면 통째로 숨겨져요. 인사말에
                  직접 적은 연락처는 편집기에서 지워 주세요. 이미 공유한 원본
                  링크는 Google Drive의 공유 설정에서 관리해 주세요.
                </p>
              </div>
            </div>
          </div>
          {missingDate && (
            <p className="mt-2 text-xs text-red-700">
              일정이 끝나는 날을 입력해 주세요.
            </p>
          )}
          {missingFields && (
            <p className="mt-2 text-xs text-red-700">
              가릴 정보를 하나 이상 선택해 주세요.
            </p>
          )}
        </div>
        <div className="sticky bottom-0 z-10 flex justify-end gap-2 bg-white py-2 shadow-[0_-8px_12px_#fff]">
          <button
            type="button"
            className="h-10 rounded-lg border border-black/10 px-4 text-sm font-semibold transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2"
            onClick={onClose}
          >
            취소
          </button>
          <button
            type="submit"
            disabled={missingDate || missingFields}
            className="h-10 rounded-lg bg-black px-4 text-sm font-semibold text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
          >
            적용
          </button>
        </div>
      </form>
    </dialog>,
    document.body
  );
}

export default function InvitationSettingsButton() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="w-full h-11 bg-white rounded-lg shadow-edit flex-center text-sm font-semibold transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        초대장 설정
      </button>
      <EditorHelpCallout calloutId="settings-button" targetRef={triggerRef} />
      {isOpen && <InvitationSettingsModal onClose={() => setIsOpen(false)} />}
    </>
  );
}
