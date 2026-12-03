import {
  SHOWCASE_CATEGORY_LABELS,
  getShowcaseInvitation,
} from './showcaseInvitations';

/**
 * 홈 쇼케이스 카드의 이름표(미리보기 버튼의 접근성 이름·이미지 대체 텍스트)를 만든다.
 *
 * 템플릿 이름에는 이미 분류가 들어 있는 경우가 있다("프리즘 광학 세미나", "브릭 시티 웨딩").
 * 분류를 그대로 뒤에 붙이면 "프리즘 광학 세미나 세미나 초대장"처럼 같은 말이 두 번 나오므로,
 * 이름에 분류가 이미 있으면 분류는 빼고 "초대장"만 붙인다.
 */
export function buildShowcaseCardLabel(name: string, categoryLabel: string) {
  const trimmedName = name.trim();

  if (trimmedName.endsWith('초대장')) return trimmedName;

  return trimmedName.includes(categoryLabel)
    ? `${trimmedName} 초대장`
    : `${trimmedName} ${categoryLabel} 초대장`;
}

/** 쇼케이스 ID로 카드 이름표를 만든다. 찾지 못하면 일반 이름을 쓴다. */
export function getShowcaseCardLabel(showcaseId: string) {
  const invitation = getShowcaseInvitation(showcaseId);

  if (!invitation) return '초대장';

  return buildShowcaseCardLabel(
    invitation.name,
    SHOWCASE_CATEGORY_LABELS[invitation.type]
  );
}
