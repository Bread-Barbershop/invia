import { titleFromSavedInvitation } from '@/shared/utils/invitationTitle';

import type { EditorDraftSnapshot } from './editorDraft';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// 날짜 차이는 시간이 아니라 달력 날짜(자정 기준)로 센다. 오늘 밤 11시에 저장하고
// 새벽 1시에 돌아와도 사용자에게는 '어제' 저장한 초안이다.
function calendarDayIndex(time: number): number {
  const date = new Date(time);
  return Math.floor(
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() /
      DAY_MS
  );
}

function formatClock(time: number): string {
  const date = new Date(time);
  const hours = date.getHours();
  const meridiem = hours >= 12 ? '오후' : '오전';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${meridiem} ${displayHours}:${minutes}`;
}

/**
 * 초안을 언제 저장했는지 사람이 바로 읽을 수 있는 문장으로 만든다.
 * 시계 오차로 저장 시각이 미래로 보이면 '방금 전'으로 다룬다.
 */
export function describeEditorDraftSavedAt(
  savedAt: number,
  now: number = Date.now()
): string {
  const age = now - savedAt;

  if (age < MINUTE_MS) return '방금 전 저장';
  if (age < HOUR_MS) return `${Math.floor(age / MINUTE_MS)}분 전 저장`;

  const dayDiff = calendarDayIndex(now) - calendarDayIndex(savedAt);
  if (dayDiff <= 0) return `오늘 ${formatClock(savedAt)} 저장`;
  if (dayDiff === 1) return `어제 ${formatClock(savedAt)} 저장`;

  const savedDate = new Date(savedAt);
  const monthDay = `${savedDate.getMonth() + 1}월 ${savedDate.getDate()}일`;
  const yearPrefix =
    savedDate.getFullYear() === new Date(now).getFullYear()
      ? ''
      : `${savedDate.getFullYear()}년 `;

  return `${yearPrefix}${monthDay} ${formatClock(savedAt)} 저장`;
}

const WHITE_HEX = '#ffffff';

/**
 * 초안에 실제로 보이는 표지가 남아 있는지 본다. 표지를 고르지 않은 초대장은
 * 흰 375×812 캔버스만 남으므로 '표지 없음'으로 판단한다.
 */
function posterHasContent(
  mainPoster: EditorDraftSnapshot['mainPoster']
): boolean {
  if (!mainPoster) return false;
  if (Array.isArray(mainPoster.objects) && mainPoster.objects.length > 0) {
    return true;
  }

  const background =
    typeof mainPoster.background === 'string'
      ? mainPoster.background.trim().toLowerCase()
      : '';

  return Boolean(background && background !== WHITE_HEX);
}

export type EditorDraftSummary = {
  /** 공유 제목이나 본문 블록에서 읽은 초대장 이름. 비어 있으면 제목이 없는 초안이다. */
  title: string;
  /** 표지를 골라 첫 화면이 채워져 있는지. */
  hasPoster: boolean;
  photoCount: number;
  blockCount: number;
  savedAtLabel: string;
};

/**
 * 이어서 작성할지 판단하는 데 필요한 초안 정보.
 * 개수만으로는 알 수 없는 제목·표지 상태를 함께 알려 실수로 초안을 지우거나
 * 빈 표지인 채로 이어가는 일을 줄인다.
 */
export function describeEditorDraft(
  draft: EditorDraftSnapshot,
  now: number = Date.now()
): EditorDraftSummary {
  return {
    title: titleFromSavedInvitation({
      shareUrl: draft.shareUrl,
      blocks: draft.blocks,
    }).trim(),
    hasPoster: posterHasContent(draft.mainPoster),
    photoCount: Array.isArray(draft.images) ? draft.images.length : 0,
    blockCount: Array.isArray(draft.blocks) ? draft.blocks.length : 0,
    savedAtLabel: describeEditorDraftSavedAt(draft.savedAt, now),
  };
}
