'use client';

import { Check, Copy, Plus, X } from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { FormSelector } from '@/components/molecules/selector/FormSelector';
import {
  type AudienceGroup,
  type AudienceGroupList,
  buildAudienceGuestUrl,
  MAX_AUDIENCE_NAME_LENGTH,
  MAX_AUDIENCE_SLUG_LENGTH,
  normalizeAudienceNameForComparison,
  validateAudienceName,
  validateAudienceSlug,
} from '@/features/invitation/audiences/model';
import LoadingSpinner from '@/shared/assets/icons/loadingSpinner.svg';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { useOptionalFabricViewContext } from '@/widgets/mainPoster/context/FabricContext';

import { useSaveReview } from '../hooks/useSaveReview';

import type { useInvitationUpload } from '../hooks/useInvitationUpload';

type Upload = Pick<
  ReturnType<typeof useInvitationUpload>,
  | 'handleUpload'
  | 'isLoading'
  | 'isCleaningUp'
  | 'loadingMessage'
  | 'photoProgress'
>;

type Props = {
  upload: Upload;
  onClose: () => void;
  onOpenEditor: (group: AudienceGroup) => void;
};

type GroupDraft = { sourceFolderId: string; name: string; slug: string };
type Action =
  | { type: 'firstSave' }
  | { type: 'switch'; group: AudienceGroup }
  | { type: 'create'; draft: GroupDraft };
type ListResult =
  | { key: string; groups: AudienceGroupList }
  | { key: string; error: string };

const AUDIENCES_API = '/api/drive/invitationAudiences';
const LOAD_ERROR = '하객 그룹을 불러오지 못했어요.';
const CREATE_ERROR = '하객 그룹을 추가하지 못했어요. 다시 시도해 주세요.';
const DELETE_ERROR = '하객 그룹을 삭제하지 못했어요. 다시 시도해 주세요.';
const SAVE_ERROR = '현재 초대장을 저장하지 못했어요. 다시 시도해 주세요.';
const RESAVE_REQUIRED_ERROR =
  '저장하는 동안 내용이 바뀌었어요. 최신 내용으로 다시 저장해 주세요.';

const FIELD_CLASS =
  'block h-10 w-full rounded-lg border border-border-neutral bg-bg-base px-3 text-sm text-text-primary placeholder:text-neutral-500 transition-colors focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary aria-invalid:border-status-error aria-invalid:focus-visible:border-status-error aria-invalid:focus-visible:outline-status-error disabled:cursor-not-allowed disabled:bg-bg-sub disabled:text-text-secondary';
const PRIMARY_BUTTON =
  'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-black px-4 text-sm font-semibold text-white transition-colors hover:bg-[#202020] active:bg-[#0D0D0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-btn-disabled disabled:text-text-secondary';
const SECONDARY_BUTTON =
  'inline-flex min-h-10 items-center justify-center rounded-lg border border-border-neutral bg-bg-base px-3 text-sm font-semibold text-text-primary transition-colors hover:bg-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-bg-sub disabled:text-text-secondary';
const DESTRUCTIVE_BUTTON = cn(
  SECONDARY_BUTTON,
  'shrink-0 border-status-error/30 text-red-700 hover:bg-status-error-bg focus-visible:outline-status-error disabled:border-border-neutral'
);

async function readAudienceResponse<T>(
  url: string,
  fallback: string,
  init: RequestInit
): Promise<T> {
  const response = await fetch(url, init).catch(() => null);
  const payload = await response?.json().catch(() => null);

  if (!response?.ok || !payload) {
    throw new Error(
      typeof payload?.message === 'string' ? payload.message : fallback
    );
  }
  return payload as T;
}

export default function InvitationAudiencesDialog({
  upload,
  onClose,
  onOpenEditor,
}: Props) {
  const folderId = useEditorStore(state => state.invitationFolderId);
  const { reviewBeforeSave, reviewDialog } = useSaveReview(
    useOptionalFabricViewContext()?.canvas,
    onClose
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const confirmationCancelRef = useRef<HTMLButtonElement>(null);
  const actionTriggerRef = useRef<HTMLElement | null>(null);
  const busyRef = useRef(false);
  const createRequestIds = useRef(new Map<string, string>());
  const titleId = useId();
  const listId = useId();
  const newGroupId = useId();
  const slugHelpId = useId();
  const errorId = useId();

  const [listResult, setListResult] = useState<ListResult | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sourceFolderId, setSourceFolderId] = useState('');
  const [pendingAction, setPendingAction] = useState<Action | null>(null);
  const [deleteGroup, setDeleteGroup] = useState<AudienceGroup | null>(null);
  const [operation, setOperation] = useState<
    'saving' | 'creating' | 'deleting' | 'opening' | null
  >(null);
  const [error, setError] = useState<{
    message: string;
    field?: 'name' | 'slug';
  } | null>(null);
  const [copiedFolderId, setCopiedFolderId] = useState('');
  const [unverifiedFolderIds, setUnverifiedFolderIds] = useState<string[]>([]);

  const listKey = `${folderId}:${loadAttempt}`;
  const currentList = listResult?.key === listKey ? listResult : null;
  const list =
    currentList && 'groups' in currentList ? currentList.groups : null;
  const groupOptions = list?.groups ?? [];
  const source =
    groupOptions.find(group => group.folderId === sourceFolderId) ??
    groupOptions[0];
  const busy = operation !== null || upload.isLoading || upload.isCleaningUp;
  const photoProgress =
    operation === 'saving' ? upload.photoProgress : undefined;
  const operationMessage =
    operation === 'saving'
      ? upload.isCleaningUp
        ? '사용하지 않는 파일을 정리하고 있어요.'
        : upload.loadingMessage
      : operation === 'creating'
        ? '초대장을 복제하고 있어요.'
        : operation === 'deleting'
          ? '하객 그룹을 삭제하고 있어요.'
          : operation === 'opening'
            ? '초대장 편집기를 열고 있어요.'
            : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    titleRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    if (!folderId) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ folderId });

    void readAudienceResponse<AudienceGroupList>(
      `${AUDIENCES_API}?${params}`,
      LOAD_ERROR,
      {
        cache: 'no-store',
        signal: controller.signal,
      }
    ).then(
      groups => {
        if (controller.signal.aborted) return;
        if (
          !Array.isArray(groups.groups) ||
          !groups.groups.length ||
          !groups.rootGuestUrl
        ) {
          setListResult({ key: listKey, error: LOAD_ERROR });
          return;
        }
        setListResult({ key: listKey, groups });
        setUnverifiedFolderIds([]);
      },
      err => {
        if (!controller.signal.aborted) {
          setListResult({
            key: listKey,
            error: err instanceof Error ? err.message : LOAD_ERROR,
          });
        }
      }
    );

    return () => controller.abort();
  }, [folderId, listKey]);

  useEffect(() => {
    if (pendingAction || deleteGroup) {
      confirmationCancelRef.current?.focus();
    } else {
      actionTriggerRef.current?.focus();
      actionTriggerRef.current = null;
    }
  }, [deleteGroup, pendingAction]);

  function closeDialog() {
    if (!busyRef.current && !busy) onClose();
  }

  const backdropDismiss = useBackdropDismiss<HTMLDialogElement>(
    closeDialog,
    'outside-dialog'
  );

  async function continueAction(action: Action) {
    if (busyRef.current || busy) return;
    busyRef.current = true;
    setError(null);

    let opening = false;
    let fallback = CREATE_ERROR;
    try {
      const editor = useEditorStore.getState();
      if (action.type === 'firstSave' || editor.isDirty) {
        if (!(await reviewBeforeSave())) return;
        fallback = SAVE_ERROR;
        setOperation('saving');
        const saved = await upload.handleUpload({
          preserveVisibility: Boolean(editor.invitationFolderId),
        });
        if (!saved) throw new Error(SAVE_ERROR);
        if (saved.hasUnsavedChanges) throw new Error(RESAVE_REQUIRED_ERROR);
      }

      setPendingAction(null);
      if (action.type === 'firstSave') return;

      let group: AudienceGroup;
      if (action.type === 'create') {
        fallback = CREATE_ERROR;
        setOperation('creating');
        const key = JSON.stringify([
          folderId,
          action.draft.sourceFolderId,
          action.draft.name,
          action.draft.slug,
        ]);
        const requestId =
          createRequestIds.current.get(key) ?? crypto.randomUUID();
        createRequestIds.current.set(key, requestId);
        const result = await readAudienceResponse<{
          group: AudienceGroup;
          rootGuestUrl: string;
        }>(AUDIENCES_API, CREATE_ERROR, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folderId, ...action.draft, requestId }),
        });
        if (!result.group?.folderId || !result.group.invitationUuid)
          throw new Error(CREATE_ERROR);
        createRequestIds.current.delete(key);
        group = result.group;
      } else {
        group = action.group;
      }

      setOperation('opening');
      onOpenEditor(group);
      opening = true;
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : fallback });
    } finally {
      if (!opening) {
        setOperation(null);
        busyRef.current = false;
      }
    }
  }

  function requestAction(action: Action) {
    if (busyRef.current || busy || deleteGroup) return;
    setError(null);
    if (useEditorStore.getState().isDirty) {
      actionTriggerRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setPendingAction(action);
    } else {
      void continueAction(action);
    }
  }

  function requestGroupDelete(group: AudienceGroup) {
    if (busyRef.current || busy || pendingAction || !group.slug) return;
    setError(null);
    actionTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setDeleteGroup(group);
  }

  async function confirmGroupDelete() {
    if (!deleteGroup || !list || busyRef.current || busy) return;
    const root = groupOptions.find(group => group.slug === '');
    if (!root) {
      setError({ message: DELETE_ERROR });
      return;
    }

    const target = deleteGroup;
    busyRef.current = true;
    setError(null);
    setOperation('deleting');
    let opening = false;
    try {
      const result = await readAudienceResponse<{ success?: boolean }>(
        AUDIENCES_API,
        DELETE_ERROR,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rootFolderId: root.folderId,
            groupFolderId: target.folderId,
          }),
        }
      );
      if (result.success !== true) throw new Error(DELETE_ERROR);

      const remaining = list.groups.filter(
        group => group.folderId !== target.folderId
      );
      setListResult({
        key: listKey,
        groups: {
          ...list,
          groups: remaining,
          activeSlug: list.activeSlug === target.slug ? '' : list.activeSlug,
        },
      });
      setSourceFolderId(current =>
        current === target.folderId ? root.folderId : current
      );
      setCopiedFolderId(current =>
        current === target.folderId ? '' : current
      );
      actionTriggerRef.current = titleRef.current;
      setDeleteGroup(null);
      setError(null);

      if (list.activeSlug === target.slug) {
        setOperation('opening');
        useEditorStore.setState({ isDirty: false });
        onOpenEditor(root);
        opening = true;
      }
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : DELETE_ERROR });
      setCopiedFolderId(current =>
        current === target.folderId ? '' : current
      );
      if (folderId) {
        try {
          const params = new URLSearchParams({ folderId });
          const refreshed = await readAudienceResponse<AudienceGroupList>(
            `${AUDIENCES_API}?${params}`,
            LOAD_ERROR,
            { cache: 'no-store' }
          );
          if (
            Array.isArray(refreshed.groups) &&
            refreshed.groups.length &&
            refreshed.rootGuestUrl
          ) {
            setListResult({ key: listKey, groups: refreshed });
            setUnverifiedFolderIds(current =>
              current.filter(id => id !== target.folderId)
            );
            setCopiedFolderId(current => {
              const copiedGroup = refreshed.groups.find(
                group => group.folderId === current
              );
              return copiedGroup?.linkRetired ? '' : current;
            });
            return;
          }
        } catch {
          // 목록 재조회 실패 시 원래 삭제 에러 상태 유지
        }
      }
      setUnverifiedFolderIds(current =>
        current.includes(target.folderId)
          ? current
          : [...current, target.folderId]
      );
    } finally {
      if (!opening) {
        setOperation(null);
        busyRef.current = false;
      }
    }
  }

  function submitGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!source || pendingAction || busy) return;

    const trimmedName = name.trim();
    const trimmedSlug = slug.trim();
    const nameKey = normalizeAudienceNameForComparison(trimmedName);
    const nameError =
      validateAudienceName(trimmedName) ??
      (groupOptions.some(
        group => normalizeAudienceNameForComparison(group.name) === nameKey
      )
        ? '이미 사용 중인 대상 이름이에요.'
        : null);
    const slugError =
      validateAudienceSlug(trimmedSlug) ??
      (groupOptions.some(group => group.slug === trimmedSlug)
        ? '이미 사용 중인 링크 영문명이에요.'
        : null);
    if (nameError) {
      setError({ field: 'name', message: nameError });
      nameRef.current?.focus();
      return;
    }
    if (slugError) {
      setError({ field: 'slug', message: slugError });
      slugRef.current?.focus();
      return;
    }

    requestAction({
      type: 'create',
      draft: {
        sourceFolderId: source.folderId,
        name: trimmedName,
        slug: trimmedSlug,
      },
    });
  }

  async function copyGroupLink(group: AudienceGroup) {
    if (
      !list ||
      group.linkRetired ||
      unverifiedFolderIds.includes(group.folderId)
    ) {
      return;
    }
    try {
      const path = buildAudienceGuestUrl(list.rootGuestUrl, group.slug);
      await navigator.clipboard.writeText(
        new URL(path, window.location.origin).href
      );
      setError(null);
      setCopiedFolderId(group.folderId);
    } catch {
      setError({ message: '링크를 복사하지 못했어요. 다시 시도해 주세요.' });
    }
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        if (deleteGroup) {
          setDeleteGroup(null);
          setError(null);
        } else if (pendingAction) {
          setPendingAction(null);
          setError(null);
        } else {
          closeDialog();
        }
      }}
      {...backdropDismiss}
      className={cn(
        'modal-reveal fixed inset-0 m-auto max-h-[calc(100dvh-32px)] overflow-y-auto rounded-2xl border border-border-neutral bg-bg-base p-0 font-pretendard text-text-primary shadow-edit backdrop:bg-black/40 backdrop:backdrop-blur-sm',
        folderId
          ? 'w-[min(560px,calc(100vw-32px))]'
          : 'w-[min(420px,calc(100vw-32px))]'
      )}
    >
      <section className="grid gap-5 p-5 sm:p-6">
        <header className="flex items-center justify-between gap-3">
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={-1}
            className="text-lg font-semibold break-keep focus:outline-none"
          >
            {folderId ? '하객별 구분' : '먼저 초대장을 저장해 주세요'}
          </h2>
          <button
            type="button"
            aria-label="닫기"
            onClick={closeDialog}
            disabled={busy}
            className="grid size-9 place-items-center rounded-lg transition-colors hover:bg-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {!folderId && (
          <div className="-mt-3 text-sm leading-6 break-keep">
            <p className="text-neutral-600">
              저장해야 하객 그룹을 추가할 수 있어요.
            </p>
            <p className="font-medium">저장하면 기본 초대장이 공개돼요.</p>
          </div>
        )}

        {folderId && !currentList && (
          <p role="status" className="text-sm text-text-secondary">
            하객 그룹을 불러오는 중이에요.
          </p>
        )}
        {currentList && 'error' in currentList && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="alert" className="text-sm text-red-700">
              {currentList.error}
            </p>
            <button
              type="button"
              className={SECONDARY_BUTTON}
              disabled={busy}
              onClick={() => setLoadAttempt(attempt => attempt + 1)}
            >
              다시 불러오기
            </button>
          </div>
        )}

        {list && (
          <>
            <section aria-labelledby={listId} className="grid gap-2.5">
              <h3 id={listId} className="text-sm font-semibold">
                편집 대상
              </h3>
              <ul className="grid max-h-56 gap-2 overflow-y-auto">
                {groupOptions.map(group => {
                  const active = group.slug === (list.activeSlug ?? '');
                  return (
                    <li
                      key={group.folderId}
                      className={cn(
                        'flex items-center gap-2 rounded-lg border border-border-neutral px-2 py-1.5 transition-colors',
                        active && 'border-primary/30 bg-bg-sub'
                      )}
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        disabled={
                          busy || Boolean(pendingAction) || Boolean(deleteGroup)
                        }
                        onClick={() => {
                          if (!active) requestAction({ type: 'switch', group });
                        }}
                        className="min-w-0 flex-1 rounded px-2 py-1.5 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:text-text-secondary"
                      >
                        <span
                          className={cn(
                            'flex items-center gap-2 text-sm font-semibold',
                            active && 'text-blue-700'
                          )}
                        >
                          {active && <Check size={14} aria-hidden="true" />}
                          <span className="truncate">{group.name}</span>
                          {active && (
                            <span className="shrink-0 text-xs font-medium">
                              편집 중
                            </span>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`${group.name} 링크 복사`}
                        className={cn(SECONDARY_BUTTON, 'shrink-0 gap-1.5')}
                        disabled={
                          busy ||
                          Boolean(pendingAction) ||
                          Boolean(deleteGroup) ||
                          Boolean(group.linkRetired) ||
                          unverifiedFolderIds.includes(group.folderId)
                        }
                        onClick={() => void copyGroupLink(group)}
                      >
                        {group.linkRetired ? (
                          <X size={16} aria-hidden="true" />
                        ) : copiedFolderId === group.folderId ? (
                          <Check size={16} aria-hidden="true" />
                        ) : (
                          <Copy size={16} aria-hidden="true" />
                        )}
                        {group.linkRetired ? '링크 비활성' : '링크 복사'}
                      </button>
                      {group.slug && (
                        <button
                          type="button"
                          aria-label={`${group.name} 삭제`}
                          className={DESTRUCTIVE_BUTTON}
                          disabled={
                            busy ||
                            Boolean(pendingAction) ||
                            Boolean(deleteGroup)
                          }
                          onClick={() => requestGroupDelete(group)}
                        >
                          삭제
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="sr-only" role="status">
                {copiedFolderId &&
                  `${groupOptions.find(group => group.folderId === copiedFolderId)?.name ?? ''} 링크를 복사했어요.`}
              </p>
            </section>

            <form
              noValidate
              onSubmit={submitGroup}
              onKeyDown={event => {
                if (event.key === 'Enter' && event.nativeEvent.isComposing) {
                  event.preventDefault();
                }
              }}
              aria-labelledby={newGroupId}
              className="grid gap-3 rounded-xl border border-border-neutral bg-bg-sub p-4"
            >
              <div>
                <h3 id={newGroupId} className="text-sm font-semibold">
                  새 하객 그룹
                </h3>
                <p className="mt-1 text-xs text-neutral-600">
                  초대장의 디자인과 모든 내용을 복제해요.
                </p>
              </div>
              <fieldset
                disabled={
                  busy || Boolean(pendingAction) || Boolean(deleteGroup)
                }
                className="grid min-w-0 gap-3"
              >
                {groupOptions.length > 1 && (
                  <FormSelector
                    label="복제할 초대장"
                    className="grid gap-1.5 text-xs font-semibold"
                    options={groupOptions.map(group => ({
                      value: group.folderId,
                      label: group.name,
                    }))}
                    value={source?.folderId ?? ''}
                    onChange={setSourceFolderId}
                    disabled={
                      busy || Boolean(pendingAction) || Boolean(deleteGroup)
                    }
                  />
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-semibold">
                    대상 이름
                    <input
                      ref={nameRef}
                      value={name}
                      onChange={event => {
                        setName(event.target.value);
                        setError(null);
                      }}
                      className={FIELD_CLASS}
                      placeholder="가족"
                      autoComplete="off"
                      maxLength={MAX_AUDIENCE_NAME_LENGTH}
                      required
                      aria-invalid={error?.field === 'name' || undefined}
                      aria-describedby={
                        error?.field === 'name' ? errorId : undefined
                      }
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-semibold">
                    링크 영문명
                    <input
                      ref={slugRef}
                      value={slug}
                      onChange={event => {
                        setSlug(event.target.value);
                        setError(null);
                      }}
                      className={FIELD_CLASS}
                      placeholder="family"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={MAX_AUDIENCE_SLUG_LENGTH}
                      required
                      aria-invalid={error?.field === 'slug' || undefined}
                      aria-describedby={
                        error?.field === 'slug'
                          ? `${slugHelpId} ${errorId}`
                          : slugHelpId
                      }
                    />
                  </label>
                </div>
                <p id={slugHelpId} className="text-xs text-neutral-600">
                  영문 소문자로 시작하고 숫자와 하이픈도 쓸 수 있어요.
                </p>
                <div className="flex justify-end">
                  <button className={PRIMARY_BUTTON} type="submit">
                    <Plus size={16} aria-hidden="true" />
                    추가
                  </button>
                </div>
              </fieldset>
            </form>
          </>
        )}

        {deleteGroup && (
          <section
            aria-label={`${deleteGroup.name} 그룹 삭제 확인`}
            className="grid gap-3 rounded-xl border border-status-error/30 bg-bg-base p-4"
          >
            <div className="grid gap-1">
              <h3 className="text-sm font-semibold">
                ‘{deleteGroup.name}’ 그룹을 삭제할까요?
              </h3>
              <p className="text-sm leading-6 text-text-secondary">
                이미 보낸 ‘{deleteGroup.name}’ 링크로는 초대장을 열 수 없어요.
              </p>
              {list?.activeSlug === deleteGroup.slug &&
                useEditorStore.getState().isDirty && (
                  <p className="text-sm leading-6 text-red-700">
                    저장하지 않은 변경 사항도 함께 삭제돼요.
                  </p>
                )}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                ref={confirmationCancelRef}
                type="button"
                className={SECONDARY_BUTTON}
                disabled={busy}
                onClick={() => {
                  setDeleteGroup(null);
                  setError(null);
                }}
              >
                취소
              </button>
              <button
                type="button"
                className={DESTRUCTIVE_BUTTON}
                disabled={busy}
                onClick={() => void confirmGroupDelete()}
              >
                삭제
              </button>
            </div>
          </section>
        )}

        {pendingAction && (
          <section
            aria-label="변경 사항 저장"
            className="grid gap-3 rounded-xl border border-border-neutral bg-bg-base p-4"
          >
            <p className="text-sm leading-6">
              저장하지 않은 변경 사항이 있어요. 현재 초대장을 저장한 뒤
              계속할까요?
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                ref={confirmationCancelRef}
                type="button"
                className={SECONDARY_BUTTON}
                disabled={busy}
                onClick={() => {
                  setPendingAction(null);
                  setError(null);
                }}
              >
                취소
              </button>
              <button
                type="button"
                className={PRIMARY_BUTTON}
                disabled={busy}
                onClick={() => void continueAction(pendingAction)}
              >
                저장 후 계속
              </button>
            </div>
          </section>
        )}
        {operationMessage && (
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-text-secondary"
          >
            <LoadingSpinner
              aria-hidden="true"
              className="size-4 shrink-0 motion-safe:animate-spin"
            />
            <span>
              {operationMessage}
              {photoProgress && (
                <span className="block tabular-nums">
                  {photoProgress.total}장 중 {photoProgress.completed}장 완료
                </span>
              )}
            </span>
          </p>
        )}
        {error && (
          <p id={errorId} role="alert" className="text-sm text-red-700">
            {error.message}
          </p>
        )}
        {!folderId && (
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={SECONDARY_BUTTON}
              disabled={busy}
              onClick={closeDialog}
            >
              취소
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              disabled={busy}
              onClick={() => void continueAction({ type: 'firstSave' })}
            >
              저장 후 계속
            </button>
          </div>
        )}
      </section>
      {reviewDialog}
    </dialog>,
    document.body
  );
}
