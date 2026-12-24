import { tiptapJsonToHtmlUniversal } from '@/components/molecules/text-editor/utils/tiptapJsonToHtml';
import type { EditorBlock, InvitationType } from '@/shared/types/block';

const TODAY_MESSAGES: Record<InvitationType, string> = {
  wedding: '오늘, 저희 결혼합니다',
  firstBirthday: '오늘, 우리 아이의 첫 생일이에요',
  birthday: '오늘은 특별한 생일이에요',
  bridalShower: '오늘, 설레는 축하가 시작돼요',
  homeParty: '오늘, 우리 만나요',
  yearEnd: '오늘, 함께 한 해를 마무리해요',
  exhibition: '오늘, 전시가 시작됩니다',
  seminar: '오늘, 세미나가 열립니다',
  etc: '기다려온 오늘이 왔어요',
};

export function getCalendarTodayMessage(type: string) {
  return Object.hasOwn(TODAY_MESSAGES, type)
    ? TODAY_MESSAGES[type as InvitationType]
    : '기다려온 오늘이 왔어요';
}

export function getCalendarAfterMessage(type: string) {
  // 전시는 여러 날 열릴 수 있어 첫날이 지나도 어색하지 않은 문구를 쓴다.
  return type === 'exhibition'
    ? '보내 주신 관심에 감사드립니다'
    : '함께해 주셔서 감사합니다';
}

export function getCalendarMessageHtml({
  type,
  props,
}: EditorBlock<'calendar'>) {
  if (props.messageHtml) return props.messageHtml;
  if (props.messageJson) return tiptapJsonToHtmlUniversal(props.messageJson);

  return (
    props.messageHtml ??
    (type === 'wedding'
      ? '<p style="text-align: center;">신랑과 신부의 특별한 약속이 이루어지기까지<br>(D-Day)일이 남았습니다.</p>'
      : '<p style="text-align: center;">(D-Day)일 남았습니다.</p>')
  );
}
