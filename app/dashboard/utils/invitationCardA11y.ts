import type { AudienceVisibilityStatus } from '@/features/invitation/audiences/visibility';

const GENERIC_TITLES = [
  '초대장',
  '새 초대장',
  '제목 없는 초대장',
  '이름 없는 초대장',
  'untitled',
  'untitled invitation',
];

// Drive 폴더 기본 이름("초대장 - 2026년 11월 18일 01시 06분")에서 날짜 꼬리표를 떼어낸다.
const FOLDER_NAME_SUFFIX = / - \d{4}년 \d{2}월 \d{2}일 \d{2}시 \d{2}분$/;
// 복사한 초대장 폴더 이름에 붙는 꼬리표. 여러 번 복사하면 반복해서 붙는다.
const COPY_SUFFIX = /(?:\s*\(복사본\))+$/;
const UNTITLED_CARD_TITLE = '제목 없는 초대장';

function normalizeTitle(title?: string | null) {
  return (title ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * "(복사본)" 꼬리표를 떼고, 남은 이름에서 Drive 폴더명 날짜 꼬리표까지 뗀다.
 * "초대장 - 2026년 11월 18일 21시 18분 (복사본)" → { core: "초대장", copySuffix: "(복사본)" }
 */
function splitGeneratedName(normalized: string) {
  const copyMatch = normalized.match(COPY_SUFFIX);
  const copySuffix = copyMatch ? copyMatch[0].trim() : '';
  const withoutCopy = copyMatch
    ? normalized.slice(0, copyMatch.index).trim()
    : normalized;
  const core = withoutCopy.replace(FOLDER_NAME_SUFFIX, '').trim();

  return { core, copySuffix };
}

/**
 * 카드 제목이 사람이 붙인 이름인지, 아니면 비어 있거나 Drive 기본 폴더명인지 판단한다.
 * 비어 있거나 기본 폴더명이면 카드끼리 제목만으로 구분할 수 없다.
 */
export function isGenericInvitationTitle(title?: string | null) {
  const normalized = normalizeTitle(title);
  if (!normalized) return true;
  const { core } = splitGeneratedName(normalized);
  const candidates = [normalized.toLowerCase(), core.toLowerCase()];
  return candidates.some(candidate => GENERIC_TITLES.includes(candidate));
}

export type InvitationCardTitleParts = {
  /** 카드에 크게 보이는 제목 */
  title: string;
  /** 제목 아래에 표시하는 생성일·공유 링크 보조 정보 */
  meta?: string;
  isGeneric: boolean;
};

/**
 * 카드와 삭제 확인창에 표시할 초대장 공유 경로를 뽑는다.
 * 짧은 공유 링크와 이전 형식의 하객 링크를 함께 지원한다.
 */
export function getInvitationLinkPath(guestUrl?: string | null) {
  if (!guestUrl) return undefined;

  try {
    const { pathname } = new URL(guestUrl, 'https://invia.co.kr');
    return /^(\/(?:i|guest)\/[A-Za-z0-9_-]+)\/?$/.exec(pathname)?.[1];
  } catch {
    return undefined;
  }
}

function buildTitleMeta(
  options: { createdLabel?: string; linkPath?: string },
  isGeneric: boolean
) {
  const parts: string[] = [];
  if (options.createdLabel) parts.push(options.createdLabel);
  // 제목이 기본값(초대장)이면 제목만으로 카드를 구분할 수 없으므로 공유 링크 코드를 붙인다.
  if (isGeneric && options.linkPath) parts.push(options.linkPath);

  return parts.length ? parts.join(' · ') : undefined;
}

/**
 * 기본 폴더명은 "초대장"으로 줄이고, 모든 제목 아래에 생성일을 표시한다.
 * 복사본은 "(복사본)" 표시를 남기되 24시간제 폴더명 대신 짧은 제목으로 보여 준다.
 */
export function getInvitationCardTitleParts(
  rawTitle?: string | null,
  options: { createdLabel?: string; linkPath?: string } = {}
): InvitationCardTitleParts {
  const normalized = normalizeTitle(rawTitle);
  const isGeneric = isGenericInvitationTitle(normalized);

  if (!isGeneric) {
    return {
      title: normalized,
      meta: buildTitleMeta(options, false),
      isGeneric: false,
    };
  }

  const { core, copySuffix } = splitGeneratedName(normalized);
  const base = core || UNTITLED_CARD_TITLE;

  return {
    title: copySuffix ? `${base} ${copySuffix}` : base,
    meta: buildTitleMeta(options, true),
    isGeneric: true,
  };
}

export type InvitationCardOrder = {
  /** 카드 목록 안에서의 순번 (1부터 시작) */
  position: number;
  /** 카드 목록 전체 개수 */
  total: number;
};

/**
 * 스크린리더가 카드를 읽을 때 쓰는 이름. 제목이 기본값이면 공유 링크 코드·생성일·
 * 공개 상태를 함께 읽어 목록 안에서 카드를 구분할 수 있게 한다. 같은 시각에 만든
 * 카드처럼 그래도 이름이 겹치면 목록 안 순번까지 붙여 서로 다른 이름을 갖게 한다.
 */
export function buildInvitationCardAccessibleName(params: {
  title: string;
  isGeneric: boolean;
  isPublished?: boolean;
  audienceVisibility?: AudienceVisibilityStatus;
  createdLabel?: string;
  /** 카드 메타에 보이는 공유 링크 경로의 마지막 부분. 기본 제목일 때만 읽는다. */
  linkCode?: string;
  order?: InvitationCardOrder;
}) {
  const title = normalizeTitle(params.title) || UNTITLED_CARD_TITLE;
  if (!params.isGeneric) return title;

  const parts = [title];
  if (params.order && params.order.total > 1) {
    parts.push(
      `전체 ${params.order.total}개 중 ${params.order.position}번째`
    );
  }
  if (typeof params.isPublished === 'boolean') {
    parts.push(
      getInvitationVisibilityLabel(
        params.isPublished,
        params.audienceVisibility
      )
    );
  }
  if (params.createdLabel) parts.push(params.createdLabel);
  // 카드 메타의 공유 링크 코드는 버튼의 aria-label에 가려 스크린리더에 전달되지
  // 않으므로, 시각 정보와 같은 값을 접근 가능한 이름 끝에 붙여 준다.
  if (params.linkCode) parts.push(`공유 링크 코드 ${params.linkCode}`);

  return parts.join(', ');
}

export function getInvitationVisibilityLabel(
  isPublished: boolean,
  audienceVisibility?: AudienceVisibilityStatus
) {
  return audienceVisibility === 'pending'
    ? '설정 확인'
    : audienceVisibility === 'partial'
      ? '일부 공개'
      : isPublished
        ? '공개'
        : '비공개';
}
