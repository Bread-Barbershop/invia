'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useDashboardInvitationPreview } from '@/app/dashboard/hooks/useDashboardInvitationPreview';
import useDashboardInvitations from '@/app/dashboard/hooks/useDashboardInvitations';
import { InviteListItem } from '@/app/dashboard/types';
import { getInvitationShowcaseItem } from '@/app/dashboard/utils/getInvitationShowcaseItem';
import Confirm from '@/components/molecules/confirm/Confirm';
import { LinkShareModal } from '@/components/molecules/link-share/LinkShareModal';
import type { GroupShareVisibility } from '@/features/invitation/audiences/visibility';

import DashboardMobileInvitationsPanel from '../mobile/DashboardMobileInvitationsPanel';
import { useDashboardDesktopLayout } from '../mobile/useDashboardDesktopLayout';
import DashboardInvitationPreviewModal from '../preview/DashboardInvitationPreviewModal';

import AudienceVisibilityDialog from './AudienceVisibilityDialog';
import CarouselBase from './CarouselBase';
import { dashboardCarouselLayout } from './carouselLayout';
import { CarouselCardItem, type ShareOption } from './carouselTypes';
import CopyInvitationDialog from './CopyInvitationDialog';
import DashboardCarouselSkeleton from './DashboardCarouselSkeleton';
import DashboardErrorCard from './DashboardErrorCard';
import DashboardRefreshErrorNotice from './DashboardRefreshErrorNotice';
import DeleteInvitationDialog from './DeleteInvitationDialog';
import EmptyInvitationCard from './EmptyInvitationCard';

type CarouselWrapperProps = {
  initialInvites?: InviteListItem[];
  loadOnMount?: boolean;
};

const INITIAL_IMAGE_PRELOAD_COUNT = 5;
const IMAGE_PRELOAD_TIMEOUT_MS = 1800;

type ResolvedImageMap = Record<string, CarouselCardItem['image']>;

function getImageSrc(image: CarouselCardItem['image']) {
  return typeof image === 'string' ? image : image.src;
}

function getImageKey(image: CarouselCardItem['image'] | undefined) {
  return image ? getImageSrc(image) : '';
}

function getPreloadKey(items: CarouselCardItem[]) {
  return items
    .map(
      item =>
        `${item.id}:${getImageKey(item.image)}:${getImageKey(
          item.fallbackImage
        )}`
    )
    .join('|');
}

function preloadImage(image: CarouselCardItem['image']) {
  if (typeof window === 'undefined') {
    return Promise.resolve(true);
  }

  const src = getImageSrc(image);
  if (!src) {
    return Promise.resolve(false);
  }

  return new Promise<boolean>(resolve => {
    const imageLoader = new window.Image();
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      resolve(ok);
    };

    const timeoutId = window.setTimeout(
      () => finish(false),
      IMAGE_PRELOAD_TIMEOUT_MS
    );

    imageLoader.onload = () => finish(true);
    imageLoader.onerror = () => finish(false);
    imageLoader.src = src;
  });
}

async function resolvePreloadedImage(item: CarouselCardItem) {
  if (await preloadImage(item.image)) {
    return item.image;
  }

  const hasDedicatedThumbnail =
    typeof item.image === 'string' &&
    Boolean(item.fallbackImage) &&
    getImageKey(item.image) !== getImageKey(item.fallbackImage);

  if (hasDedicatedThumbnail) {
    return item.image;
  }

  if (item.fallbackImage) {
    await preloadImage(item.fallbackImage);
    return item.fallbackImage;
  }

  return item.image;
}

function getInitialImagePreloadItems(
  items: CarouselCardItem[],
  startIndex: number
) {
  const endIndex = Math.min(Math.max(startIndex, 0), items.length - 1);
  const startSliceIndex = Math.max(
    0,
    endIndex - INITIAL_IMAGE_PRELOAD_COUNT + 1
  );

  return items.slice(startSliceIndex, endIndex + 1);
}

function CarouselWrapper({
  initialInvites = [],
  loadOnMount,
}: CarouselWrapperProps) {
  const {
    invites,
    loading,
    refreshing,
    error,
    handleClone,
    handleDelete,
    handleDeleteAudience,
    refreshInvitation,
    handleUpdate,
    handleToggleVisibility,
    loadInvitations,
    handleShare,
    getGuestUrl,
    isDeleting,
    isSharing,
    isVisibilityUpdating,
    getVisibilityError,
  } = useDashboardInvitations(initialInvites, { loadOnMount });
  const preview = useDashboardInvitationPreview();
  const [linkShare, setLinkShare] = useState<{
    url: string;
    recipient: string;
    downloadName: string;
    shareFolderId: string;
    canShareKakao: boolean;
    visibility: GroupShareVisibility;
  } | null>(null);
  const closeLinkShare = useCallback(() => setLinkShare(null), []);
  const orderedInvites = useMemo(() => [...invites].reverse(), [invites]);
  const startIndex = Math.max(orderedInvites.length - 1, 0);
  const [resolvedImages, setResolvedImages] = useState<ResolvedImageMap>({});
  const [readyInitialPreloadKey, setReadyInitialPreloadKey] = useState<
    string | null
  >(null);
  const backgroundPreloadedKeysRef = useRef<Set<string>>(new Set());

  const [cloneTarget, setCloneTarget] = useState<InviteListItem | null>(null);
  const [visibilityTarget, setVisibilityTarget] =
    useState<InviteListItem | null>(null);
  const closeVisibility = useCallback(() => setVisibilityTarget(null), []);
  const [blockedShare, setBlockedShare] = useState<{
    invite: InviteListItem;
    name: string;
    visibility: 'private' | 'pending';
  } | null>(null);
  const blockedDialog = useRef<HTMLDivElement>(null);
  const closeBlockedShare = useCallback(() => setBlockedShare(null), []);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const deleteTarget =
    deleteTargetId &&
    invites.find(invite => invite.folderId === deleteTargetId);
  const closeDeleteDialog = useCallback(() => setDeleteTargetId(null), []);
  const [focusCardId, setFocusCardId] = useState<string | null>(null);
  const closeCloneDialog = useCallback(() => {
    setCloneTarget(null);
  }, []);
  const [dismissedRefreshError, setDismissedRefreshError] = useState<
    string | null
  >(null);
  const dismissRefreshError = useCallback(
    () => setDismissedRefreshError(error),
    [error]
  );
  // 새로 불러오기를 시작하면 닫아 둔 안내를 초기화해, 같은 오류가 다시 나도 알린다.
  const refreshInvitations = useCallback(() => {
    setDismissedRefreshError(null);
    void loadInvitations();
  }, [loadInvitations]);

  const items: CarouselCardItem[] = useMemo(
    () =>
      orderedInvites.map(invite => {
        const showcaseItem = getInvitationShowcaseItem(invite.folderId);
        const thumbnailUrl = invite.thumbnailUrl?.trim();

        return {
          id: invite.folderId,
          image: thumbnailUrl || showcaseItem.image,
          fallbackImage: showcaseItem.image,
          alt: showcaseItem.alt,
          invite,
        };
      }),
    [orderedInvites]
  );
  const initialPreloadItems = useMemo(
    () => getInitialImagePreloadItems(items, startIndex),
    [items, startIndex]
  );
  const initialPreloadIds = useMemo(
    () => new Set(initialPreloadItems.map(item => item.id)),
    [initialPreloadItems]
  );
  const initialPreloadKey = useMemo(
    () => getPreloadKey(initialPreloadItems),
    [initialPreloadItems]
  );
  const initialImagesReady =
    items.length === 0 || readyInitialPreloadKey === initialPreloadKey;
  const displayItems = useMemo(
    () =>
      items.map(item => ({
        ...item,
        image: resolvedImages[item.id] ?? item.image,
      })),
    [items, resolvedImages]
  );

  useEffect(() => {
    if (loading || items.length === 0) {
      return;
    }

    let cancelled = false;

    void Promise.all(
      initialPreloadItems.map(
        async item => [item.id, await resolvePreloadedImage(item)] as const
      )
    ).then(entries => {
      if (cancelled) return;

      setResolvedImages(prev => ({
        ...prev,
        ...Object.fromEntries(entries),
      }));
      setReadyInitialPreloadKey(initialPreloadKey);
    });

    return () => {
      cancelled = true;
    };
  }, [initialPreloadItems, initialPreloadKey, items.length, loading]);

  useEffect(() => {
    if (!initialImagesReady) {
      return;
    }

    let cancelled = false;

    items
      .filter(item => {
        if (initialPreloadIds.has(item.id)) {
          return false;
        }

        const preloadKey = getPreloadKey([item]);
        if (backgroundPreloadedKeysRef.current.has(preloadKey)) {
          return false;
        }

        backgroundPreloadedKeysRef.current.add(preloadKey);
        return true;
      })
      .forEach(item => {
        void resolvePreloadedImage(item).then(image => {
          if (cancelled) return;

          setResolvedImages(prev => ({
            ...prev,
            [item.id]: image,
          }));
        });
      });

    return () => {
      cancelled = true;
    };
  }, [initialImagesReady, initialPreloadIds, items]);

  // 목록을 처음 불러오는 중인지(보여 줄 카드가 없이 기다리는지)를 한 값으로 모은다.
  const isDesktopLayout = useDashboardDesktopLayout();
  const isInitialLoading =
    loading || (items.length > 0 && readyInitialPreloadKey === null);
  const showRefreshError = Boolean(error) && error !== dismissedRefreshError;

  // 데스크톱 캐러셀과 모바일 목록이 같은 핸들러를 쓰도록 한 번만 만들어 넘긴다.
  const invitationActions = {
    onClone: setCloneTarget,
    onDelete: (folderId: string) => setDeleteTargetId(folderId),
    onPreview: preview.openPreview,
    onUpdate: handleUpdate,
    onToggleVisibility: (folderId: string, nextVisible: boolean) => {
      const invite = invites.find(item => item.folderId === folderId);
      if (invite?.hasAudienceGroups) setVisibilityTarget(invite);
      else void handleToggleVisibility(folderId, nextVisible);
    },
    onOpenLinkShare: (folderId: string, option: ShareOption) => {
      const invite = invites.find(item => item.folderId === folderId);
      if (!invite) return;

      setLinkShare({
        url: option.url,
        recipient: `${invite.displayTitle ?? invite.name} · ${option.name}`,
        downloadName: option.downloadName,
        shareFolderId: option.folderId,
        canShareKakao:
          option.folderId !== folderId || Boolean(invite.hasKakaoShareData),
        visibility: option.visibility,
      });
    },
    onShare: async (
      folderId: string,
      option: ShareOption,
      signal: AbortSignal
    ) => {
      const invite = invites.find(item => item.folderId === folderId);
      if (!invite) return;
      const blocked =
        option.visibility === 'public'
          ? await handleShare(folderId, option.folderId, signal)
          : option.visibility;
      if (blocked && !signal.aborted)
        setBlockedShare({ invite, name: option.name, visibility: blocked });
    },
    getGuestUrl,
    isDeleting,
    isSharing,
    isVisibilityUpdating,
    getVisibilityError,
  };

  // 1340px 이상: 지금의 캐러셀 스테이지. 세로가 짧은 데스크톱에서도 카드가 잘리지 않도록
  // 스테이지가 화면보다 커지면 이 영역만 세로로 스크롤된다.
  const desktopContent = isInitialLoading ? (
    <DashboardCarouselSkeleton />
  ) : items.length === 0 ? (
    error ? (
      <DashboardErrorCard
        message={error}
        retrying={refreshing}
        onRetry={refreshInvitations}
      />
    ) : (
      <EmptyInvitationCard />
    )
  ) : (
    <>
      {showRefreshError && (
        <DashboardRefreshErrorNotice
          retrying={refreshing}
          onRetry={refreshInvitations}
          onDismiss={dismissRefreshError}
        />
      )}
      <CarouselBase
        items={displayItems}
        startIndex={startIndex}
        stageHeight={dashboardCarouselLayout.dashboardStageHeight}
        selectedLift={dashboardCarouselLayout.dashboardSelectedLift}
        showHeader
        showSideActions
        showCenterActions
        focusCardId={focusCardId}
        {...invitationActions}
      />
    </>
  );

  // 두 레이아웃은 한 번에 하나만 그린다(같은 관리 버튼이 두 번 노출되지 않도록).
  const mobileContent = (
    <div
      data-dashboard-mobile-view
      className="flex w-full flex-1 flex-col min-[1340px]:hidden"
    >
      <DashboardMobileInvitationsPanel
        items={displayItems}
        loading={isInitialLoading}
        refreshing={refreshing}
        error={error}
        showRefreshError={showRefreshError}
        onRetry={refreshInvitations}
        onDismissRefreshError={dismissRefreshError}
        {...invitationActions}
      />
    </div>
  );

  return (
    <>
      {isDesktopLayout ? (
        <div
          data-dashboard-desktop-view
          className="hidden w-full min-[1340px]:block min-[1340px]:max-h-[calc(100dvh-6rem)] min-[1340px]:overflow-x-clip min-[1340px]:overflow-y-auto"
        >
          {desktopContent}
        </div>
      ) : (
        mobileContent
      )}
      {blockedShare && (
        <Confirm
          ref={blockedDialog}
          variant="white"
          yPosition="center"
          confirmTone="neutral"
          initialFocus="cancel"
          actionButtonClassName="w-auto min-w-[66px] whitespace-nowrap px-3"
          message={
            blockedShare.visibility === 'private'
              ? '지금 보내면 하객이 열 수 없어요'
              : '공개 범위를 확인해 주세요'
          }
          description={
            blockedShare.visibility === 'private'
              ? `‘${blockedShare.name}’ 링크는 비공개예요. 공개로 변경한 뒤 카카오톡으로 보낼 수 있어요.`
              : `‘${blockedShare.name}’ 링크의 공개 설정을 확인한 뒤 보내 주세요.`
          }
          confirmText="공개 범위 설정"
          cancelText="닫기"
          onCancel={closeBlockedShare}
          onClose={closeBlockedShare}
          onConfirm={() => {
            setVisibilityTarget(blockedShare.invite);
            closeBlockedShare();
          }}
        />
      )}
      {visibilityTarget && (
        <AudienceVisibilityDialog
          invite={visibilityTarget}
          onClose={closeVisibility}
          onSaved={() => {
            closeVisibility();
            refreshInvitations();
          }}
        />
      )}
      {deleteTarget && (
        <DeleteInvitationDialog
          key={deleteTarget.folderId}
          invite={deleteTarget}
          onClose={closeDeleteDialog}
          onDeleteAll={() => handleDelete(deleteTarget.folderId)}
          onDeleteAudience={groupFolderId =>
            handleDeleteAudience(deleteTarget.folderId, groupFolderId)
          }
          onScopeChanged={() => {
            void refreshInvitation(deleteTarget.folderId);
          }}
        />
      )}
      {cloneTarget && (
        <CopyInvitationDialog
          key={cloneTarget.folderId}
          invite={cloneTarget}
          onClone={handleClone}
          onCloned={folderId => {
            closeCloneDialog();
            setFocusCardId(folderId);
          }}
          onClose={closeCloneDialog}
        />
      )}
      {linkShare && (
        <LinkShareModal
          url={linkShare.url}
          recipient={linkShare.recipient}
          downloadName={linkShare.downloadName}
          shareFolderId={linkShare.shareFolderId}
          canShareKakao={linkShare.canShareKakao}
          visibility={linkShare.visibility}
          pendingNotice="공개 설정을 확인해 주세요. 링크와 QR은 미리 저장할 수 있어요."
          onClose={closeLinkShare}
        />
      )}
      <DashboardInvitationPreviewModal
        errorMessage={preview.errorMessage}
        target={preview.target}
        isOpen={preview.isOpen}
        onClose={preview.closePreview}
        onRetry={preview.openPreview}
        payload={preview.payload}
        requestId={preview.requestId}
        status={preview.status}
      />
    </>
  );
}
export default CarouselWrapper;
