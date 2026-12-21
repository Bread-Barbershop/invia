'use client';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import type { EditorBlock } from '@/shared/types/block';

import type { ComponentType } from 'react';

export type BlockEditComponentProps = {
  blockInfo: EditorBlock;
  id: string;
};

type BlockEditComponent = ComponentType<BlockEditComponentProps>;

export function BlockEditLoading() {
  return (
    <div
      className="h-203 flex-center px-6 text-center text-sm text-text-secondary"
      role="status"
      aria-live="polite"
    >
      편집 도구를 불러오는 중이에요.
    </div>
  );
}

const blockEditLoading = <BlockEditLoading />;

/**
 * 블록별 편집 패널을 선택 시점에 내려받도록 분리한다.
 * 블록 편집기에는 리치텍스트 에디터와 색상·폰트 도구가 함께 들어 있어
 * 편집기 첫 화면 번들에서 빼면 초기 로딩이 크게 줄어든다.
 */
export const blockEditComponents: Record<string, BlockEditComponent> = {
  account: createEditorDynamic(
    () =>
      import('@/components/organisms/account/Account').then(
        module => module.Account
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  afterParty: createEditorDynamic(
    () =>
      import('@/components/organisms/afterParty/AfterPartyBlock').then(
        module => module.AfterPartyBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  bgm: createEditorDynamic(
    () =>
      import('@/components/organisms/bgm/Bgm').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  calendar: createEditorDynamic(
    () =>
      import('@/components/organisms/calendar/Calendar').then(
        module => module.Calendar
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  checklist: createEditorDynamic(
    () =>
      import('@/components/organisms/checklist/ChecklistBlock').then(
        module => module.ChecklistBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  closingComment: createEditorDynamic(
    () =>
      import('@/components/organisms/closingComment/ClosingComment').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  countdown: createEditorDynamic(
    () =>
      import('@/components/organisms/countdown/CountdownBlock').then(
        module => module.CountdownBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  coupleIntroduction: createEditorDynamic(
    () =>
      import('@/components/organisms/couple-introduction/CoupleIntroduction').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  divider: createEditorDynamic(
    () =>
      import('@/components/organisms/divider/DividerBlock').then(
        module => module.DividerBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  dressCode: createEditorDynamic(
    () =>
      import('@/components/organisms/dressCode/DressCodeBlock').then(
        module => module.DressCodeBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  eventGuide: createEditorDynamic(
    () =>
      import('@/components/organisms/eventGuide/EventGuideBlock').then(
        module => module.EventGuideBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  faq: createEditorDynamic(
    () =>
      import('@/components/organisms/faq/FaqBlock').then(
        module => module.FaqBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  gallery: createEditorDynamic(
    () =>
      import('@/components/organisms/gallery/Gallery').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  greeting: createEditorDynamic(
    () =>
      import('@/components/organisms/greeting/Greeting').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  guestbook: createEditorDynamic(
    () =>
      import('@/components/organisms/guestbook/GuestbookBlock').then(
        module => module.GuestbookBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  interview: createEditorDynamic(
    () =>
      import('@/components/organisms/interview/Interview').then(
        module => module.Interview
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  mealMenu: createEditorDynamic(
    () =>
      import('@/components/organisms/mealMenu/MealMenuBlock').then(
        module => module.MealMenuBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  myChild: createEditorDynamic(
    () =>
      import('@/components/organisms/myChild/MyChild').then(
        module => module.MyChild
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  myFamily: createEditorDynamic(
    () =>
      import('@/components/organisms/myFamily/MyFamily').then(
        module => module.MyFamily
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  myFamilyWedding: createEditorDynamic(
    () =>
      import('@/components/organisms/myFamilyWedding/MyFamilyWedding').then(
        module => module.MyFamilyWedding
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  notice: createEditorDynamic(
    () =>
      import('@/components/organisms/notice/Notice').then(
        module => module.Notice
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  organizerInformation: createEditorDynamic(
    () =>
      import('@/components/organisms/organizerInfo/OrganizerInformation').then(
        module => module.OrganizerInformation
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  phone: createEditorDynamic(
    () =>
      import('@/components/organisms/phone/Phone').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  picture: createEditorDynamic(
    () =>
      import('@/components/organisms/picture/PictureBlock').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  place: createEditorDynamic(
    () =>
      import('@/components/organisms/place/Place').then(
        module => module.Place
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  rsvp: createEditorDynamic(
    () =>
      import('@/components/organisms/rsvp/RsvpBlock').then(
        module => module.RsvpBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  spacer: createEditorDynamic(
    () =>
      import('@/components/organisms/spacer/Spacer').then(
        module => module.Spacer
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  speakerInformation: createEditorDynamic(
    () =>
      import('@/components/organisms/speakerInformation/SpeakerInformation').then(
        module => module.SpeakerInformation
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  sponsorshipInfomation: createEditorDynamic(
    () =>
      import('@/components/organisms/sponsorshipInfomation/SposorshipInfomation').then(
        module => module.default
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  timeline: createEditorDynamic(
    () =>
      import('@/components/organisms/timeline/TimelineBlock').then(
        module => module.TimelineBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  transportation: createEditorDynamic(
    () =>
      import('@/components/organisms/transportation/TransportationBlock').then(
        module => module.TransportationBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  video: createEditorDynamic(
    () =>
      import('@/components/organisms/video/Video').then(
        module => module.Video
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
  wreath: createEditorDynamic(
    () =>
      import('@/components/organisms/wreath/WreathBlock').then(
        module => module.WreathBlock
      ) as Promise<BlockEditComponent>,
    { label: '편집 도구', loading: blockEditLoading }
  ),
};
