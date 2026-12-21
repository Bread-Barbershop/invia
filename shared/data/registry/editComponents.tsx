'use client';

import dynamic from 'next/dynamic';

import { EditorDynamicLoading } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import type { EditorBlock } from '@/shared/types/block';

import type { ComponentType } from 'react';

export type BlockEditComponentProps = {
  blockInfo: EditorBlock;
  id: string;
};

type BlockEditComponent = ComponentType<BlockEditComponentProps>;

export function BlockEditLoading({
  error,
  retry,
}: {
  error?: Error | null;
  retry?: () => void;
}) {
  return (
    <EditorDynamicLoading
      error={error}
      retry={retry}
      label="편집 도구"
      compact={false}
      loading={
        <div
          className="h-203 flex-center px-6 text-center text-sm text-text-secondary"
          role="status"
          aria-live="polite"
        >
          편집 도구를 불러오는 중이에요.
        </div>
      }
    />
  );
}

/**
 * 블록별 편집 패널을 선택 시점에 내려받도록 분리한다.
 * 블록 편집기에는 리치텍스트 에디터와 색상·폰트 도구가 함께 들어 있어
 * 편집기 첫 화면 번들에서 빼면 초기 로딩이 크게 줄어든다.
 */
export const blockEditComponents: Record<string, BlockEditComponent> = {
  account: dynamic(
    () =>
      import('@/components/organisms/account/Account').then(
        module => module.Account
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  afterParty: dynamic(
    () =>
      import('@/components/organisms/afterParty/AfterPartyBlock').then(
        module => module.AfterPartyBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  bgm: dynamic(
    () =>
      import('@/components/organisms/bgm/Bgm').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  calendar: dynamic(
    () =>
      import('@/components/organisms/calendar/Calendar').then(
        module => module.Calendar
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  checklist: dynamic(
    () =>
      import('@/components/organisms/checklist/ChecklistBlock').then(
        module => module.ChecklistBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  closingComment: dynamic(
    () =>
      import('@/components/organisms/closingComment/ClosingComment').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  countdown: dynamic(
    () =>
      import('@/components/organisms/countdown/CountdownBlock').then(
        module => module.CountdownBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  coupleIntroduction: dynamic(
    () =>
      import('@/components/organisms/couple-introduction/CoupleIntroduction').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  divider: dynamic(
    () =>
      import('@/components/organisms/divider/DividerBlock').then(
        module => module.DividerBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  dressCode: dynamic(
    () =>
      import('@/components/organisms/dressCode/DressCodeBlock').then(
        module => module.DressCodeBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  eventGuide: dynamic(
    () =>
      import('@/components/organisms/eventGuide/EventGuideBlock').then(
        module => module.EventGuideBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  faq: dynamic(
    () =>
      import('@/components/organisms/faq/FaqBlock').then(
        module => module.FaqBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  gallery: dynamic(
    () =>
      import('@/components/organisms/gallery/Gallery').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  greeting: dynamic(
    () =>
      import('@/components/organisms/greeting/Greeting').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  guestbook: dynamic(
    () =>
      import('@/components/organisms/guestbook/GuestbookBlock').then(
        module => module.GuestbookBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  interview: dynamic(
    () =>
      import('@/components/organisms/interview/Interview').then(
        module => module.Interview
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  mealMenu: dynamic(
    () =>
      import('@/components/organisms/mealMenu/MealMenuBlock').then(
        module => module.MealMenuBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  myChild: dynamic(
    () =>
      import('@/components/organisms/myChild/MyChild').then(
        module => module.MyChild
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  myFamily: dynamic(
    () =>
      import('@/components/organisms/myFamily/MyFamily').then(
        module => module.MyFamily
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  myFamilyWedding: dynamic(
    () =>
      import('@/components/organisms/myFamilyWedding/MyFamilyWedding').then(
        module => module.MyFamilyWedding
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  notice: dynamic(
    () =>
      import('@/components/organisms/notice/Notice').then(
        module => module.Notice
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  organizerInformation: dynamic(
    () =>
      import('@/components/organisms/organizerInfo/OrganizerInformation').then(
        module => module.OrganizerInformation
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  phone: dynamic(
    () =>
      import('@/components/organisms/phone/Phone').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  picture: dynamic(
    () =>
      import('@/components/organisms/picture/PictureBlock').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  place: dynamic(
    () =>
      import('@/components/organisms/place/Place').then(
        module => module.Place
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  rsvp: dynamic(
    () =>
      import('@/components/organisms/rsvp/RsvpBlock').then(
        module => module.RsvpBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  spacer: dynamic(
    () =>
      import('@/components/organisms/spacer/Spacer').then(
        module => module.Spacer
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  speakerInformation: dynamic(
    () =>
      import('@/components/organisms/speakerInformation/SpeakerInformation').then(
        module => module.SpeakerInformation
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  sponsorshipInfomation: dynamic(
    () =>
      import('@/components/organisms/sponsorshipInfomation/SposorshipInfomation').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  timeline: dynamic(
    () =>
      import('@/components/organisms/timeline/TimelineBlock').then(
        module => module.TimelineBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  transportation: dynamic(
    () =>
      import('@/components/organisms/transportation/TransportationBlock').then(
        module => module.TransportationBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  video: dynamic(
    () =>
      import('@/components/organisms/video/Video').then(
        module => module.Video
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
  wreath: dynamic(
    () =>
      import('@/components/organisms/wreath/WreathBlock').then(
        module => module.WreathBlock
      ) as Promise<BlockEditComponent>,
    {
      ssr: false,
      loading: BlockEditLoading,
    }
  ),
};
