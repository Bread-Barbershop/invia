'use client';

import { Copy, Share2, Trash2, TriangleAlert } from 'lucide-react';
import Image from 'next/image';
import { useId, useState } from 'react';

import { formatInvitationCreatedDate } from '@/app/dashboard/utils/formatInvitationCreatedDate';
import {
  getInvitationCardTitleParts,
  getInvitationLinkPath,
} from '@/app/dashboard/utils/invitationCardA11y';
import { CollapsiblePanel } from '@/components/atoms/collapsible-panel/CollapsiblePanel';
import KakaoIcon from '@/shared/assets/icons/kakao2.svg';
import LinkIcon from '@/shared/assets/icons/link.svg';
import { cn } from '@/shared/utils/cn';

import InvitationAudienceButton from '../carousel/item/actions/InvitationAudienceButton';
import { useAudienceShare } from '../carousel/item/actions/useAudienceShare';
import VisibilityToggle from '../carousel/item/VisibilityToggle';

import type { DashboardInvitationActions } from './mobileInvitationTypes';
import type { CarouselCardItem } from '../carousel/carouselTypes';

type DashboardMobileInvitationItemProps = DashboardInvitationActions & {
  item: CarouselCardItem;
};

function getImageKey(image: CarouselCardItem['image']) {
  return typeof image === 'string' ? image : image.src;
}

const ACTION_BUTTON_CLASS =
  'flex min-h-13 flex-col items-center justify-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-1 font-pretendard text-[11px] font-semibold leading-[13px] text-text-plain transition-colors hover:bg-[#F7F7F7] disabled:cursor-not-allowed disabled:opacity-50';

/**
 * 폰에서 저장한 초대장을 확인·공유·재편집·삭제할 수 있는 목록 한 줄.
 * 데스크톱 카드가 제공하는 동작(복사·공개 범위·미리보기·재편집·공유·삭제)을
 * 같은 핸들러로 그대로 제공한다.
 */
function DashboardMobileInvitationItem({
  item,
  onClone,
  onDelete,
  onPreview,
  onUpdate,
  onToggleVisibility,
  onOpenLinkShare,
  onShare,
  getGuestUrl,
  isDeleting,
  isSharing,
  isVisibilityUpdating,
  getVisibilityError,
}: DashboardMobileInvitationItemProps) {
  const invite = item.invite;
  const titleId = useId();
  const metaId = useId();
  const rawTitle = invite?.displayTitle ?? invite?.name ?? item.alt;
  const createdDate = formatInvitationCreatedDate(invite?.createdTime);
  const guestUrl =
    invite?.guestUrl ??
    (invite ? (getGuestUrl?.(invite.folderId) ?? null) : null);
  const titleParts = getInvitationCardTitleParts(rawTitle, {
    createdLabel: createdDate,
    linkPath: getInvitationLinkPath(guestUrl),
  });
  const title = titleParts.title;
  const isPublished = invite?.published ?? Boolean(guestUrl);
  const isPending =
    Boolean(invite?.isPending) ||
    invite?.readiness === 'pending' ||
    invite?.readiness === 'checking';
  const isBusyDeleting = invite
    ? Boolean(isDeleting?.(invite.folderId))
    : false;
  const isBusySharing = invite ? Boolean(isSharing?.(invite.folderId)) : false;
  const isBusyVisibility = invite
    ? Boolean(isVisibilityUpdating?.(invite.folderId))
    : false;
  const visibilityError = invite ? getVisibilityError?.(invite.folderId) : null;
  const [hasImageError, setHasImageError] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [dismissedShareFailure, setDismissedShareFailure] = useState<
    string | null
  >(null);

  const audienceShare = useAudienceShare({
    invite,
    guestUrl,
    active: shareOpen && Boolean(invite) && !isPending,
    onOpenLinkShare,
    onKakao: onShare,
    isSharing: isBusySharing,
  });
  const shareFailureKey = audienceShare.failure?.title ?? null;
  const shareFailure =
    shareFailureKey && shareFailureKey !== dismissedShareFailure
      ? audienceShare.failure
      : null;

  const displayImage =
    hasImageError && item.fallbackImage ? item.fallbackImage : item.image;
  const imageKey = getImageKey(displayImage);
  return (
    <li
      data-mobile-invitation-card
      className="overflow-hidden rounded-2xl border border-black/6 bg-white/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)] backdrop-blur-sm"
    >
      <div className="flex gap-3 p-3">
        <div className="relative h-21 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F1F1EF]">
          <Image
            key={imageKey}
            src={displayImage}
            alt=""
            fill
            sizes="64px"
            unoptimized={typeof displayImage === 'string'}
            draggable={false}
            className="object-cover"
            onError={() => {
              if (!hasImageError && item.fallbackImage) setHasImageError(true);
            }}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              id={titleId}
              className="min-w-0 break-words font-pretendard text-[15px] font-semibold leading-5 text-text-plain line-clamp-2"
              title={title}
            >
              {title}
            </h3>
            {invite && (
              <div className="shrink-0">
                <VisibilityToggle
                  hasAudienceGroups={invite.hasAudienceGroups}
                  audienceVisibility={invite.audienceVisibility}
                  invitationTitle={title}
                  isPublished={isPublished}
                  disabled={isPending || isBusyVisibility}
                  isBusy={isBusyVisibility}
                  hasError={Boolean(visibilityError)}
                  onToggle={() => {
                    if (!invite) return;
                    void onToggleVisibility?.(invite.folderId, !isPublished);
                  }}
                />
              </div>
            )}
          </div>

          {titleParts.meta && (
            <p
              id={metaId}
              className="break-words font-pretendard text-[12px] leading-4 text-text-secondary"
            >
              {titleParts.meta}
            </p>
          )}

          {isPending && (
            <p className="inline-flex w-fit items-center gap-1 rounded-full bg-[#F1F1EF] px-2 py-0.5 font-pretendard text-[11px] font-semibold text-text-secondary">
              <span
                aria-hidden="true"
                className="size-3 animate-spin rounded-full border-2 border-black/10 border-t-border-plain"
              />
              초대장 준비 중
            </p>
          )}

          {visibilityError && (
            <p
              role="alert"
              className="flex items-start gap-1 font-pretendard text-[12px] leading-4 text-[#B42318]"
            >
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0"
              />
              <span className="min-w-0 break-words">
                {visibilityError.description}
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5 border-t border-black/6 px-2 py-2">
        {invite && (
          <InvitationAudienceButton
            invite={invite}
            action="preview"
            onSelect={onPreview}
            compact
            contextLabel={title}
          />
        )}
        {invite && (
          <InvitationAudienceButton
            invite={invite}
            action="edit"
            onSelect={onUpdate}
            compact
            contextLabel={title}
          />
        )}

        <button
          type="button"
          aria-expanded={shareOpen}
          aria-controls={`${titleId}-share`}
          aria-label={`${title} 공유`}
          disabled={!invite || isPending}
          onClick={() => setShareOpen(open => !open)}
          className={cn(
            ACTION_BUTTON_CLASS,
            shareOpen && 'border-[#121212] bg-[#F2F2F2]'
          )}
        >
          <Share2 className="size-4" aria-hidden="true" />
          공유
        </button>

        <button
          type="button"
          aria-label={`${title} 복사`}
          disabled={!invite || isPending}
          onClick={() => {
            if (invite) onClone?.(invite);
          }}
          className={ACTION_BUTTON_CLASS}
        >
          <Copy className="size-4" aria-hidden="true" />
          복사
        </button>

        <button
          type="button"
          aria-label={`${title} 삭제`}
          aria-haspopup="dialog"
          aria-busy={isBusyDeleting}
          disabled={!invite || isBusyDeleting}
          onClick={() => {
            if (invite) void onDelete?.(invite.folderId);
          }}
          className={cn(ACTION_BUTTON_CLASS, 'text-[#B42318]')}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          {isBusyDeleting ? '삭제 중' : '삭제'}
        </button>
      </div>

      {invite && (
        <CollapsiblePanel id={`${titleId}-share`} open={shareOpen}>
          <div className="grid gap-2 border-t border-black/6 bg-[#FAFAFA] px-3 py-3">
            <button
              type="button"
              {...audienceShare.kakaoButtonProps}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FAE100] font-pretendard text-[14px] font-semibold text-[#3C1E1E] transition-colors hover:bg-[#F5DC00] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <KakaoIcon className="size-5" aria-hidden="true" />
              {audienceShare.kakaoLabel}
            </button>
            <button
              type="button"
              {...audienceShare.linkButtonProps}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-bg-plain font-pretendard text-[14px] font-semibold text-white transition-colors hover:bg-[#202020] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LinkIcon className="size-5" aria-hidden="true" />
              {audienceShare.linkLabel}
            </button>
            <span aria-live="polite" className="sr-only">
              {audienceShare.statusLabel}
            </span>
            {shareFailure && (
              <p
                role="alert"
                className="flex items-start justify-between gap-2 font-pretendard text-[12px] leading-4 text-[#B42318]"
              >
                <span className="min-w-0">
                  {shareFailure.title} {shareFailure.description}
                </span>
                <button
                  type="button"
                  onClick={() => setDismissedShareFailure(shareFailureKey)}
                  className="shrink-0 font-semibold underline"
                >
                  닫기
                </button>
              </p>
            )}
          </div>
        </CollapsiblePanel>
      )}

      {audienceShare.picker}
    </li>
  );
}

export default DashboardMobileInvitationItem;
