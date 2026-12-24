export const SECTION_STYLE_OPTIONS = [
  {
    value: 'plain',
    label: '기본',
    description: '카드 테두리 없이 배경 위에 깔끔하게 놓여요.',
  },
  {
    value: 'paper',
    label: '종이 카드',
    description: '종이를 얹은 듯 은은한 오프셋 그림자가 더해져요.',
  },
  {
    value: 'rounded',
    label: '라운드 카드',
    description: '부드러운 둥근 모서리와 포근한 그림자 카드예요.',
  },
  {
    value: 'outlined',
    label: '테두리 카드',
    description: '얇고 단정한 실선 프레임으로 구역을 나눠요.',
  },
  {
    value: 'arch',
    label: '아치 카드',
    description: '상단이 둥근 아치형 카드예요.',
  },
  {
    value: 'classic',
    label: '클래식 프레임',
    description: '격식 있는 이중선 테두리 카드예요.',
  },
  {
    value: 'dashed',
    label: '스티치 카드',
    description: '따뜻한 엽서·다이어리 감성의 점선 카드예요.',
  },
  {
    value: 'ticket',
    label: '티켓 카드',
    description: '양옆이 둥글게 파인 티켓 모양의 카드예요.',
  },
  {
    value: 'fold',
    label: '접힌 모서리',
    description: '오른쪽 위 종이 모서리가 접힌 카드예요.',
  },
] as const;

const LEGACY_STYLE_OPTION = {
  value: undefined,
  label: '현재 스타일',
  description: '저장된 페이지의 카드 모양을 유지해요.',
} as const;

export type SectionStyle = (typeof SECTION_STYLE_OPTIONS)[number]['value'];

export function resolveSectionStyle(value: unknown): SectionStyle | undefined {
  return SECTION_STYLE_OPTIONS.find(option => option.value === value)?.value;
}

export function supportsSectionStyle(component: string) {
  return !['bgm', 'visualEffects', 'shareUrl'].includes(component);
}

export function inheritsSectionStyle(component: string) {
  return component !== 'spacer' && component !== 'divider';
}

export function isLegacyCollectionStyle(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^showcase-(?:[0-9]|1[0-9]|2[0-4])$/.test(value)
  );
}

export function getGlobalSectionStyleOption(
  style: SectionStyle | undefined,
  blocks: readonly {
    component: string;
    props: { collectionStyle?: unknown; sectionStyle?: unknown };
  }[]
) {
  const option = SECTION_STYLE_OPTIONS.find(({ value }) => value === style);
  if (option) return option;
  const usesLegacyCards = blocks.some(
    ({ component, props }) =>
      inheritsSectionStyle(component) &&
      isLegacyCollectionStyle(props.collectionStyle) &&
      !resolveSectionStyle(props.sectionStyle)
  );
  return usesLegacyCards ? LEGACY_STYLE_OPTION : SECTION_STYLE_OPTIONS[0];
}
