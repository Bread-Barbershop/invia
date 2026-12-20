import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';
import type { BgmItem } from '@/components/organisms/bgm/data/bgmList';
import type { BgmData } from '@/shared/types/invitationSave';

import { SHOWCASE_INVITATIONS } from './showcaseInvitations';

/** 배경음악이 처음 선택되었을 때의 기본 음량 (bgm 블록 기본값과 같다). */
const DEFAULT_VOLUME = 0.2;

/** 템플릿별 배경음악 ID는 디자인 선언에서 관리한다. */
export const SHOWCASE_BGM: Readonly<Record<string, string>> =
  Object.fromEntries(
    SHOWCASE_INVITATIONS.map(({ id, bgmId }) => [id, bgmId] as const)
  );

/** 템플릿 id로 배경음악 id를 찾는다. 배정이 없으면 null. */
export function getShowcaseBgmId(templateId: string): string | null {
  return SHOWCASE_BGM[templateId] ?? null;
}

/** 템플릿 id로 배경음악 항목(제목·길이·경로)을 찾는다. */
export function getShowcaseBgmItem(templateId: string): BgmItem | null {
  const bgmId = getShowcaseBgmId(templateId);
  if (!bgmId) return null;
  return BGM_LIST.find(item => item.id === bgmId) ?? null;
}

/** 템플릿으로 제작을 시작할 때 편집기·저장 데이터에 넣을 bgm 값. */
export function buildShowcaseBgmData(templateId: string): BgmData {
  const item = getShowcaseBgmItem(templateId);

  return {
    selectedBgmId: item?.id ?? null,
    isLoop: item !== null,
    volume: DEFAULT_VOLUME,
    userBgmTitle: null,
    userBgmDuration: null,
    userBgmFileId: null,
  };
}
