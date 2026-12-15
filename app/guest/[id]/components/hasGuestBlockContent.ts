import { tiptapJsonToHtmlUniversal } from '@/components/molecules/text-editor/utils/tiptapJsonToHtml';
import { normalizeChecklistItems } from '@/components/organisms/checklist/checklistItems';
import { normalizeEventGuideItems } from '@/components/organisms/eventGuide/eventGuideItems';
import { getInterviewCard } from '@/components/organisms/interview/interviewContent';
import { safeRsvpFormUrl } from '@/components/organisms/rsvp/rsvpFormUrl';
import type { EditorBlock } from '@/shared/types/block';

import type { GuestBlock } from '../types/guestTypes';

type Profile = Pick<
  EditorBlock<'myChild'>['props'],
  'messageHtml' | 'messageJson' | 'image'
>;

const hasText = (value: unknown) =>
  typeof value === 'string' && value.trim().length > 0;

const hasMedia = (value: unknown) =>
  Array.isArray(value) &&
  value.some(item => (typeof item === 'string' ? hasText(item) : Boolean(item)));

function hasProfileContent(profile: Profile) {
  if (profile.image?.[0]) return true;
  const html =
    profile.messageHtml ?? tiptapJsonToHtmlUniversal(profile.messageJson);
  return Boolean(html.replace(/<[^>]*>|&(?:nbsp|#160|#xa0);/gi, '').trim());
}

export function hasGuestBlockContent(block: GuestBlock) {
  if (block.privacyPlaceholder || block.privacyMediaHidden) return true;
  switch (block.component) {
    case 'organizerInformation': {
      const props = block.props as EditorBlock<'organizerInformation'>['props'];
      return Boolean(props.organizer?.trim() || hasProfileContent(props));
    }
    case 'speakerInformation': {
      const props = block.props as EditorBlock<'speakerInformation'>['props'];
      return Boolean(
        props.speakers?.some(
          speaker =>
            speaker && (speaker.name?.trim() || hasProfileContent(speaker))
        )
      );
    }
    case 'myChild': {
      const props = block.props as EditorBlock<'myChild'>['props'];
      return Boolean(
        props.name?.trim() ||
        props.nickname?.trim() ||
        props.birthday?.trim() ||
        hasProfileContent(props)
      );
    }
    case 'rsvp': {
      const props = block.props as EditorBlock<'rsvp'>['props'];
      return Boolean(safeRsvpFormUrl(props.formUrl));
    }
    case 'interview': {
      const props = block.props as EditorBlock<'interview'>['props'];
      return Boolean(props.questions?.some(getInterviewCard));
    }
    case 'eventGuide': {
      const props = block.props as EditorBlock<'eventGuide'>['props'];
      return Boolean(
        normalizeEventGuideItems(props.items).some(item => item.title.trim())
      );
    }
    case 'checklist': {
      const props = block.props as EditorBlock<'checklist'>['props'];
      return Boolean(
        normalizeChecklistItems(props.items).some(item => item.label.trim())
      );
    }
    case 'gallery': {
      const props = block.props as EditorBlock<'gallery'>['props'];
      return hasMedia(props.images);
    }
    case 'video': {
      const props = block.props as EditorBlock<'video'>['props'];
      return hasText(props.videoUrl) || hasMedia(props.image);
    }
    case 'faq': {
      // 하객 화면은 답변까지 있는 질문만 그린다(FaqPreview). 기본 질문만
      // 있고 답변이 비면 제목만 남으므로 빈 블록으로 본다.
      const props = block.props as EditorBlock<'faq'>['props'];
      return Boolean(
        props.items?.some(
          item => item && hasText(item.question) && hasText(item.answer)
        )
      );
    }
    case 'afterParty': {
      const props = block.props as EditorBlock<'afterParty'>['props'];
      return [
        props.description,
        props.venue,
        props.address,
        props.dateTime,
        props.mapUrl,
        props.feeInfo,
        props.attendanceNote,
      ].some(hasText);
    }
    case 'transportation': {
      const props = block.props as EditorBlock<'transportation'>['props'];
      return [
        props.subwayLine,
        props.subwayStation,
        props.subwayExit,
        props.subwayWalk,
        props.busRoutes,
        props.shuttleStop,
        props.shuttleInterval,
        props.parkingHours,
        props.alternativeParking,
        props.navigationUrl,
      ].some(hasText);
    }
    case 'myFamilyWedding': {
      const props = block.props as EditorBlock<'myFamilyWedding'>['props'];
      return Boolean(
        [...(props.groomFamily ?? []), ...(props.brideFamily ?? [])].some(
          member => member && hasText(member.name)
        )
      );
    }
    default:
      return true;
  }
}
