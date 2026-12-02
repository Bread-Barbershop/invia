import type {
  InvitationPreviewTarget,
  InviteListItem,
} from '@/app/dashboard/types';
import type { CardActionFailureMessage } from '@/app/dashboard/utils/cardActionMessage';

import type {
  CarouselCardItem,
  ShareAudienceLink,
  ShareAudienceWithKakao,
} from '../carousel/carouselTypes';

/**
 * 모바일·태블릿 목록이 데스크톱 캐러셀과 똑같은 관리 동작을 쓰도록
 * CarouselBase/CarouselWrapper와 같은 시그니처를 그대로 받는다.
 */
export type DashboardInvitationActions = {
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
  getGuestUrl?: (folderId: string) => string | null;
  isDeleting?: (folderId: string) => boolean;
  isSharing?: (folderId: string) => boolean;
  isVisibilityUpdating?: (folderId: string) => boolean;
  getVisibilityError?: (folderId: string) => CardActionFailureMessage | null;
};

export type DashboardMobileInvitationsProps = DashboardInvitationActions & {
  items: CarouselCardItem[];
};
