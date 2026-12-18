import { Copy } from 'lucide-react';
import Image from 'next/image';
import { MouseEvent, useEffect, useId, useState } from 'react';

import type {
  InvitationPreviewTarget,
  InviteListItem,
} from '@/app/dashboard/types';
import type { CardActionFailureMessage } from '@/app/dashboard/utils/cardActionMessage';
import { formatInvitationCreatedDate } from '@/app/dashboard/utils/formatInvitationCreatedDate';
import {
  buildInvitationCardAccessibleName,
  getInvitationCardTitleParts,
  getInvitationLinkPath,
} from '@/app/dashboard/utils/invitationCardA11y';
import KakaoIcon from '@/shared/assets/icons/kakao2.svg';
import LinkIcon from '@/shared/assets/icons/link.svg';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { cn } from '@/shared/utils/cn';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import { dashboardCarouselLayout } from '../carouselLayout';
import {
  CarouselCardItem,
  type ShareAudienceLink,
  type ShareAudienceWithKakao,
} from '../carouselTypes';

import DashboardActionButton from './actions/DashboardActionButton';
import DashboardCardActionAlert from './actions/DashboardCardActionAlert';
import DeleteButton from './actions/DeleteButton';
import InvitationAudienceButton from './actions/InvitationAudienceButton';
import { useAudienceShare } from './actions/useAudienceShare';
import ItemHeader from './ItemHeader';

function getImageKey(image: CarouselCardItem['image']) {
  return typeof image === 'string' ? image : image.src;
}

type CarouselItemProps = {
  item: CarouselCardItem;
  index: number;
  /** 카드 목록 전체 개수. 제목이 같은 카드끼리도 접근성 이름을 구분하는 데 쓴다. */
  cardCount?: number;
  isSelected: boolean;
  showHeader?: boolean;
  showSideActions?: boolean;
  showCenterActions?: boolean;
  selectedLift?: string;
  preloadImage?: boolean;
  showPreviewLabel?: boolean;
  onSelect: (index: number) => void;
  onClone?: (invite: InviteListItem) => void;
  onDelete?: (folderId: string) => void | Promise<void>;
  onPreview?: (target: InvitationPreviewTarget) => void;
  onUpdate?: (folderId: string, uuid?: string) => void;
  onToggleVisibility?: (
    folderId: string,
    nextVisible: boolean
  ) => void | Promise<void>;
  onOpenLinkShare?: ShareAudienceLink;
  onShare?: ShareAudienceWithKakao;
  guestUrl: string | null;
  isDeleting: boolean;
  isSharing: boolean;
  isVisibilityUpdating: boolean;
  visibilityError: CardActionFailureMessage | null;
};

function CarouselItem({
  item,
  index,
  cardCount,
  isSelected,
  showHeader = false,
  showSideActions = false,
  showCenterActions = false,
  selectedLift: selectedLiftProp = dashboardCarouselLayout.selectedLift,
  preloadImage = false,
  showPreviewLabel = false,
  onSelect,
  onClone,
  onDelete,
  onPreview,
  onUpdate,
  onToggleVisibility,
  onOpenLinkShare,
  onShare,
  guestUrl: guestUrlProp,
  isDeleting,
  isSharing,
  isVisibilityUpdating,
  visibilityError,
}: CarouselItemProps) {
  const currentImageKey = getImageKey(item.image);
  const collectionTemplate = showPreviewLabel
    ? INVITATION_TEMPLATES.find(template => template.id === item.id)
    : undefined;
  const cardWidth = collectionTemplate
    ? `${(Number.parseFloat(dashboardCarouselLayout.cardHeight) * collectionTemplate.poster.width) / collectionTemplate.poster.height}px`
    : dashboardCarouselLayout.cardWidth;
  const [hasImageError, setHasImageError] = useState(false);
  const [dismissedVisibilityFailure, setDismissedVisibilityFailure] =
    useState<CardActionFailureMessage | null>(null);
  const [dismissedShareFailure, setDismissedShareFailure] =
    useState<CardActionFailureMessage | null>(null);
  const invite = item.invite;
  const rawTitle = invite?.displayTitle ?? invite?.name ?? item.alt;
  const createdDateId = useId();
  const cardSelectId = useId();
  const createdDate = showHeader
    ? formatInvitationCreatedDate(invite?.createdTime)
    : undefined;
  const guestUrl = invite?.guestUrl ?? guestUrlProp;
  const isPublished = invite?.published ?? Boolean(guestUrlProp);
  const linkPath = getInvitationLinkPath(guestUrl);
  const titleParts = getInvitationCardTitleParts(rawTitle, {
    createdLabel: createdDate,
    linkPath,
  });
  const title = titleParts.title;
  const cardAccessibleName = showPreviewLabel
    ? `${item.alt} 미리보기`
    : buildInvitationCardAccessibleName({
        title,
        isGeneric: titleParts.isGeneric,
        isPublished: showHeader ? isPublished : undefined,
        audienceVisibility: invite?.audienceVisibility,
        createdLabel: showHeader ? createdDate : undefined,
        linkCode: titleParts.isGeneric ? linkPath?.split('/').at(-1) : undefined,
        order:
          showHeader && cardCount && cardCount > 1
            ? { position: index + 1, total: cardCount }
            : undefined,
      });
  // 기본 제목 카드는 공유 링크 코드까지 접근 가능한 이름에 담으므로 설명을 겹쳐
  // 읽지 않게 한다. 사람이 붙인 제목 카드만 생성일을 설명으로 붙인다.
  const describedBy =
    createdDate && !titleParts.isGeneric ? createdDateId : undefined;
  const readiness = invite?.readiness ?? (guestUrl ? 'ready' : 'idle');
  const isPending =
    Boolean(invite?.isPending) ||
    readiness === 'pending' ||
    readiness === 'checking';
  const audienceShare = useAudienceShare({
    invite,
    guestUrl,
    active: isSelected && showCenterActions && !isPending,
    onOpenLinkShare,
    onKakao: onShare,
    isSharing,
  });
  const canToggleVisibility = Boolean(
    invite && !isPending && !isVisibilityUpdating
  );
  // 문구가 같아도 실패한 요청이 다르면 새로 안내한다.
  const visibilityFailure =
    visibilityError === dismissedVisibilityFailure ? null : visibilityError;
  const shareFailure =
    audienceShare.failure === dismissedShareFailure
      ? null
      : audienceShare.failure;
  const showSelectedOverlay =
    showHeader || showSideActions || showCenterActions;
  const hoverLift = showHeader
    ? `calc(${selectedLiftProp} - ${dashboardCarouselLayout.headerHeight})`
    : selectedLiftProp;
  const selectedLift = showHeader
    ? `calc(${selectedLiftProp} + ${dashboardCarouselLayout.headerHeight})`
    : selectedLiftProp;
  const displayImage =
    hasImageError && item.fallbackImage ? item.fallbackImage : item.image;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasImageError(false);
  }, [currentImageKey]);

  const handleActionClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
  };

  const cardRootClassName = cn(
    'group relative shrink-0 overflow-visible cursor-pointer select-none text-left',
    isSelected ? 'z-10' : 'hover:z-10',
    showHeader && 'focus-within:z-10'
  );
  const cardStyle = {
    width: cardWidth,
    height: dashboardCarouselLayout.cardHeight,
    // Embla includes the final slide's margin when measuring a full loop.
    marginInlineEnd: showPreviewLabel
      ? dashboardCarouselLayout.trackGap
      : undefined,
  };
  const hasTitleOverlay = Boolean(showHeader && invite);
  const cardSelectButton = (
    <button
      type="button"
      id={cardSelectId}
      data-card-select
      onClick={() => onSelect(index)}
      aria-label={cardAccessibleName}
      aria-describedby={describedBy}
      aria-pressed={showPreviewLabel ? undefined : isSelected}
      aria-haspopup={showPreviewLabel ? 'dialog' : undefined}
      className={cn(
        'absolute inset-0 block h-full w-full cursor-pointer rounded-xl text-left',
        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#252522]'
      )}
      draggable={false}
    >
      {hasTitleOverlay && (
        <span
          className={cn(
            'absolute inset-x-0 top-0 z-10 flex flex-col bg-white/95 text-text-plain',
            titleParts.meta ? 'px-3 py-1' : 'px-3 py-2'
          )}
        >
          <span
            className="break-words font-pretendard text-[15px] font-semibold leading-5 line-clamp-2"
            title={title}
          >
            {title}
          </span>
          {titleParts.meta && (
            <time
              id={createdDateId}
              dateTime={invite?.createdTime}
              className={cn(
                'break-words text-[11px] leading-[14px] text-text-secondary',
                linkPath?.startsWith('/guest/') && titleParts.isGeneric
                  ? 'line-clamp-2'
                  : 'line-clamp-1'
              )}
            >
              {titleParts.meta}
            </time>
          )}
        </span>
      )}
    </button>
  );

  const cardBody = (
    <div
      className={cn(
        'relative overflow-visible transition-transform motion-reduce:transition-none',
        isSelected
          ? '[transform:translateY(calc(-1*var(--carousel-selected-lift)))]'
          : 'group-hover:[transform:translateY(calc(-1*var(--carousel-hover-lift)))]',
        !isSelected &&
          showHeader &&
          'group-focus-within:[transform:translateY(calc(-1*var(--carousel-hover-lift)))]',
        showPreviewLabel &&
          'group-focus-visible:[transform:translateY(calc(-1*var(--carousel-hover-lift)))]'
      )}
      style={{
        transitionDuration: `${dashboardCarouselLayout.cardLiftDurationMs}ms`,
        ['--carousel-hover-lift' as string]: hoverLift,
        ['--carousel-selected-lift' as string]: selectedLift,
        height:
          isSelected && showHeader
            ? dashboardCarouselLayout.selectedVisualHeight
            : dashboardCarouselLayout.cardHeight,
      }}
    >
      <div
        className={`absolute bottom-0 left-0 z-10 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_10px_rgba(0,0,0,0.08)] ${
          showPreviewLabel
            ? 'transition-shadow duration-300 ease-in-out motion-reduce:transition-none group-hover:shadow-[0_12px_32px_rgba(0,0,0,0.12),0_4px_16px_rgba(0,0,0,0.13)] group-focus-visible:shadow-[0_12px_32px_rgba(0,0,0,0.12),0_4px_16px_rgba(0,0,0,0.13)]'
            : ''
        }`}
        style={{
          width: cardWidth,
          height:
            isSelected && showHeader
              ? dashboardCarouselLayout.selectedVisualHeight
              : dashboardCarouselLayout.cardHeight,
        }}
      >
        {isSelected && showHeader && (
          <div className="absolute top-0 left-0 z-10">
            <ItemHeader
              hasAudienceGroups={invite?.hasAudienceGroups}
              audienceVisibility={invite?.audienceVisibility}
              invitationTitle={title}
              isPublished={isPublished}
              disabled={!canToggleVisibility}
              isBusy={isVisibilityUpdating}
              hasError={Boolean(visibilityError)}
              onToggle={() => {
                if (!invite || !canToggleVisibility) return;
                void onToggleVisibility?.(invite.folderId, !isPublished);
              }}
            />
          </div>
        )}

        {visibilityFailure && isSelected && showHeader && (
          <DashboardCardActionAlert
            title={visibilityFailure.title}
            description={visibilityFailure.description}
            actionLabel="다시 시도"
            onAction={() => {
              if (!invite || !canToggleVisibility) return;
              void onToggleVisibility?.(invite.folderId, !isPublished);
            }}
            onDismiss={() => setDismissedVisibilityFailure(visibilityFailure)}
            className="absolute inset-x-2 z-30"
            style={{
              top: `calc(${dashboardCarouselLayout.headerHeight} + 8px)`,
            }}
          />
        )}

        <div
          className={`absolute bottom-0 left-0 overflow-hidden ${
            isSelected && showHeader ? 'rounded-b-xl' : 'rounded-xl'
          }`}
          style={{
            width: cardWidth,
            height: dashboardCarouselLayout.cardHeight,
          }}
        >
          {collectionTemplate ? (
            <InvitationTemplatePoster
              template={collectionTemplate}
              sizes={cardWidth}
            />
          ) : (
            <Image
              src={displayImage}
              // 대시보드 카드는 카드 제목과 같은 문구를 그림 대체 텍스트로 쓴다.
              // 템플릿 이름(item.alt)은 카드 제목과 어긋나 같은 목록의 카드를 구분하는 데 도움이 되지 않는다.
              alt={showPreviewLabel ? item.alt : title}
              fill
              sizes="260px"
              preload={preloadImage}
              unoptimized={typeof displayImage === 'string'}
              draggable={false}
              className="object-cover"
              onError={() => {
                if (!hasImageError && item.fallbackImage) {
                  setHasImageError(true);
                }
              }}
            />
          )}
          <div
            className={`pointer-events-none absolute inset-0 bg-black/8 transition-opacity duration-300 ${
              isSelected && showSelectedOverlay ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {showPreviewLabel && (
            <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/40 via-transparent to-transparent p-6 opacity-0 transition-opacity duration-300 ease-in-out motion-reduce:transition-none group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/95 px-5 py-3 text-[13px] font-semibold text-[#252522] shadow-lg backdrop-blur-sm">
                미리보기 <span aria-hidden="true">↗</span>
              </span>
            </div>
          )}
          {/*
              카드 전체를 덮는 실제 버튼 하나로 카드를 선택한다. 복사·삭제·공개 범위·
              카카오·링크 같은 액션 버튼은 이 버튼의 자식이 아니라 형제로 두어
              중첩 인터랙티브 요소 없이 키보드·스크린리더에서 모두 닿을 수 있게 한다.
            */}
          {showPreviewLabel ? null : (
            <>
              {showHeader && invite ? (
                <h3 className="absolute inset-0 z-[5] m-0 p-0">
                  {cardSelectButton}
                </h3>
              ) : (
                cardSelectButton
              )}
            </>
          )}
          {isPending && (
            <label
              htmlFor={showPreviewLabel ? undefined : cardSelectId}
              className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center gap-3 bg-white/72 text-text-plain backdrop-blur-[2px]"
            >
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-black/10 border-t-border-plain" />
              <span className="font-pretendard text-[13px] font-semibold leading-[18px]">
                초대장 준비 중
              </span>
            </label>
          )}
          {isSelected && showCenterActions && invite && (
            <div
              className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center"
              style={{
                gap: dashboardCarouselLayout.centerActionGap,
                paddingBottom:
                  dashboardCarouselLayout.centerActionBottomPadding,
              }}
            >
              {shareFailure && (
                <DashboardCardActionAlert
                  title={shareFailure.title}
                  description={shareFailure.description}
                  actionLabel="다시 준비"
                  onAction={audienceShare.retry}
                  onDismiss={() => setDismissedShareFailure(shareFailure)}
                  className="mb-1 w-full"
                />
              )}
              <DashboardActionButton
                icon={KakaoIcon}
                variant="kakao"
                {...audienceShare.kakaoButtonProps}
              >
                {audienceShare.kakaoLabel}
              </DashboardActionButton>
              <span aria-live="polite" className="sr-only">
                {audienceShare.statusLabel}
              </span>
              {audienceShare.picker}
              <DashboardActionButton
                icon={LinkIcon}
                variant="url"
                {...audienceShare.linkButtonProps}
              >
                {audienceShare.linkLabel}
              </DashboardActionButton>
              <InvitationAudienceButton
                invite={invite}
                action="edit"
                onSelect={onUpdate}
              />
            </div>
          )}
        </div>
      </div>

      {isSelected && showSideActions && invite && (
        <div
          className="absolute z-20 flex translate-x-1/2 -translate-y-1/2 flex-col"
          style={{
            top: dashboardCarouselLayout.actionTop,
            right: dashboardCarouselLayout.actionRight,
            gap: dashboardCarouselLayout.sideActionGap,
            minHeight: dashboardCarouselLayout.sideActionSize,
          }}
        >
          {onClone && (
            <button
              type="button"
              onClick={event => {
                handleActionClick(event);
                event.currentTarget.focus();
                onClone(invite);
              }}
              className="flex cursor-pointer items-center justify-center rounded-lg bg-white transition-colors hover:bg-[#E5E7EB]"
              style={{
                width: dashboardCarouselLayout.sideActionSize,
                height: dashboardCarouselLayout.sideActionSize,
                boxShadow: dashboardCarouselLayout.sideActionShadow,
              }}
              aria-label="초대장 복사"
              aria-haspopup="dialog"
            >
              <Copy
                size={dashboardCarouselLayout.sideActionIconSize}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          )}
          <InvitationAudienceButton
            invite={invite}
            action="preview"
            onSelect={onPreview}
          />
          <button
            type="button"
            disabled={isDeleting}
            onClick={event => {
              handleActionClick(event);
              if (isDeleting) return;
              event.currentTarget.focus();
              void onDelete?.(invite.folderId);
            }}
            className={
              isDeleting ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            }
            aria-disabled={isDeleting}
            aria-busy={isDeleting}
            aria-label={isDeleting ? '초대장 삭제 중' : '초대장 삭제'}
            aria-haspopup="dialog"
          >
            <DeleteButton isBusy={isDeleting} />
          </button>
        </div>
      )}
    </div>
  );

  if (showPreviewLabel) {
    // 쇼케이스 카드는 안쪽에 액션 버튼이 없으므로 카드 전체를 그대로 버튼으로 쓴다.
    return (
      <button
        type="button"
        data-carousel-card
        onClick={() => onSelect(index)}
        aria-label={cardAccessibleName}
        aria-haspopup="dialog"
        className={cn(
          cardRootClassName,
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#252522]'
        )}
        style={cardStyle}
        draggable={false}
      >
        {cardBody}
      </button>
    );
  }

  return (
    <div data-carousel-card className={cardRootClassName} style={cardStyle}>
      {cardBody}
    </div>
  );
}
export default CarouselItem;
