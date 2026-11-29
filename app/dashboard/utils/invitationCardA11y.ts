const GENERIC_TITLES = [
  '초대장',
  '새 초대장',
  '제목 없는 초대장',
  '이름 없는 초대장',
  'untitled',
  'untitled invitation',
];

// Drive 폴더 기본 이름("초대장 - 2026년 11월 18일 01시 06분")에서 날짜 꼬리표를 떼어낸다.
const FOLDER_NAME_SUFFIX = /\s*[-–—|:]\s+.*$/;
const UNTITLED_CARD_TITLE = '제목 없는 초대장';

function normalizeTitle(title?: string | null) {
  return (title ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * 카드 제목이 사람이 붙인 이름인지, 아니면 비어 있거나 Drive 기본 폴더명인지 판단한다.
 * 비어 있거나 기본 폴더명이면 카드끼리 제목만으로 구분할 수 없다.
 */
export function isGenericInvitationTitle(title?: string | null) {
  const normalized = normalizeTitle(title);
  if (!normalized) return true;
  const base = normalized.replace(FOLDER_NAME_SUFFIX, '').trim();
  const candidates = [normalized.toLowerCase(), base.toLowerCase()];
  return candidates.some(candidate => GENERIC_TITLES.includes(candidate));
}

export type InvitationCardTitleParts = {
  /** 카드에 크게 보이는 제목 */
  title: string;
  /** 제목이 기본값이라 카드끼리 구분되지 않을 때 아래에 덧붙이는 보조 정보 */
  meta?: string;
  isGeneric: boolean;
};

/**
 * 카드 제목과 보조 식별 정보를 만든다. 기본 폴더명은 날짜만 남은 긴 문자열이라
 * "초대장"으로 줄이고 생성일을 아래 줄에 붙여 카드를 서로 구분할 수 있게 한다.
 */
export function getInvitationCardTitleParts(
  rawTitle?: string | null,
  options: { createdLabel?: string } = {}
): InvitationCardTitleParts {
  const normalized = normalizeTitle(rawTitle);
  const isGeneric = isGenericInvitationTitle(normalized);

  if (!isGeneric) {
    return { title: normalized, isGeneric: false };
  }

  const base =
    normalized.replace(FOLDER_NAME_SUFFIX, '').trim() || UNTITLED_CARD_TITLE;

  return {
    title: base,
    meta: options.createdLabel,
    isGeneric: true,
  };
}

/**
 * 스크린리더가 카드를 읽을 때 쓰는 이름. 제목이 기본값이면 생성일과 공개 상태를
 * 함께 읽어 목록 안에서 카드를 구분할 수 있게 한다.
 */
export function buildInvitationCardAccessibleName(params: {
  title: string;
  isGeneric: boolean;
  isPublished?: boolean;
  createdLabel?: string;
}) {
  const title = normalizeTitle(params.title) || UNTITLED_CARD_TITLE;
  if (!params.isGeneric) return title;

  const parts = [title];
  if (typeof params.isPublished === 'boolean') {
    parts.push(params.isPublished ? '공개 중' : '비공개');
  }
  if (params.createdLabel) parts.push(params.createdLabel);

  return parts.join(', ');
}
