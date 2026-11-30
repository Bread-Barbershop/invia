import type { BackgroundTextureSettings } from '@/shared/data/backgroundTextures';
import type { SectionStyle } from '@/shared/data/sectionStyles';
import type { BulkData } from '@/shared/types/block';

/**
 * 초대장 '분위기 프리셋'.
 *
 * 제목·본문 글꼴, 글자색, 배경색, 배경 질감, 카드 스타일을 한 번에 맞춰
 * 초보자도 다섯 개의 패널을 오가지 않고 초대장 전체 톤을 바꿀 수 있게 한다.
 * 모든 글꼴은 shared/fonts/fonts.ts·providerFonts.ts에 실제로 등록된
 * 패밀리/굵기만 사용한다(stylePresets.test.ts에서 검증).
 */
export type StylePresetId =
  | 'ivory'
  | 'modern'
  | 'rose'
  | 'midnight'
  | 'kids'
  | 'forest'
  | 'ocean'
  | 'plum';

export type StylePresetText = Omit<BulkData, 'isDefault'> & {
  /**
   * 'automatic'이면 배경 밝기에 맞춰 글자색과 카드 색을 앱이 정한다.
   * (어두운 배경에서 카드가 어두워지는 기존 규칙과 같은 경로)
   */
  colorMode: 'automatic' | 'custom';
};

export type StylePreset = {
  id: StylePresetId;
  label: string;
  /** 무엇이 어떻게 바뀌는지 한 줄 설명 */
  description: string;
  titleData: StylePresetText;
  bodyData: StylePresetText;
  backgroundColor: string;
  backgroundTexture: BackgroundTextureSettings;
  sectionStyle?: SectionStyle;
};

export const STYLE_PRESETS: readonly StylePreset[] = [
  {
    id: 'ivory',
    label: '아이보리 세리프',
    description: '아이보리 배경 + 린넨 질감, 명조 제목',
    titleData: {
      font: 'MaruBuri',
      fontSize: '22px',
      fontWeight: '600',
      color: '#4A3B2E',
      colorMode: 'custom',
    },
    bodyData: {
      font: 'Noto Serif KR',
      fontSize: '14px',
      fontWeight: '400',
      color: '#5C4F45',
      colorMode: 'custom',
    },
    backgroundColor: '#F7F1E7',
    backgroundTexture: { material: 'linen', strength: 35 },
    sectionStyle: 'paper',
  },
  {
    id: 'modern',
    label: '모던 화이트',
    description: '흰 배경 그대로, 군더더기 없는 고딕',
    titleData: {
      font: 'Pretendard',
      fontSize: '22px',
      fontWeight: '700',
      color: '#141414',
      colorMode: 'custom',
    },
    bodyData: {
      font: 'Pretendard',
      fontSize: '14px',
      fontWeight: '400',
      color: '#3A3A3A',
      colorMode: 'custom',
    },
    backgroundColor: '#FFFFFF',
    backgroundTexture: { material: 'none', strength: 0 },
    sectionStyle: undefined,
  },
  {
    id: 'rose',
    label: '로즈 가든',
    description: '연분홍 배경 + 꽃 엠보싱, 세리프 제목',
    titleData: {
      font: 'Cormorant Garamond',
      fontSize: '26px',
      fontWeight: '600',
      color: '#A85B52',
      colorMode: 'custom',
    },
    bodyData: {
      font: 'Noto Sans KR',
      fontSize: '14px',
      fontWeight: '400',
      color: '#5A4A46',
      colorMode: 'custom',
    },
    backgroundColor: '#FBEDEA',
    backgroundTexture: { material: 'floral', strength: 25 },
    sectionStyle: 'rounded',
  },
  {
    id: 'midnight',
    label: '미드나잇',
    description: '어두운 배경 + 밝은 글자, 차분한 저녁 초대',
    titleData: {
      font: 'Cormorant Garamond',
      fontSize: '26px',
      fontWeight: '600',
      color: '#FFFAF2',
      colorMode: 'automatic',
    },
    bodyData: {
      font: 'Noto Sans KR',
      fontSize: '14px',
      fontWeight: '400',
      color: '#E2E6ED',
      colorMode: 'automatic',
    },
    backgroundColor: '#15171C',
    backgroundTexture: { material: 'plaster', strength: 20 },
    sectionStyle: 'outlined',
  },
  {
    id: 'kids',
    label: '키즈 팝',
    description: '크림 배경 + 동글동글 손글씨, 돌잔치·생일',
    titleData: {
      font: 'BM Dohyeon',
      fontSize: '24px',
      fontWeight: '400',
      color: '#D9502F',
      colorMode: 'custom',
    },
    bodyData: {
      font: 'G마켓 산스',
      fontSize: '14px',
      fontWeight: '500',
      color: '#3B3B3B',
      colorMode: 'custom',
    },
    backgroundColor: '#FFF4E2',
    backgroundTexture: { material: 'none', strength: 0 },
    sectionStyle: 'rounded',
  },
  {
    id: 'forest',
    label: '포레스트',
    description: '옅은 올리브 배경 + 한지 질감, 차분한 초록',
    titleData: {
      font: 'Hahmlet',
      fontSize: '22px',
      fontWeight: '600',
      color: '#3A4A3A',
      colorMode: 'custom',
    },
    bodyData: {
      font: 'Noto Sans KR',
      fontSize: '14px',
      fontWeight: '400',
      color: '#4C4C44',
      colorMode: 'custom',
    },
    backgroundColor: '#EEF1E7',
    backgroundTexture: { material: 'hanji', strength: 30 },
    sectionStyle: 'outlined',
  },
  {
    id: 'ocean',
    label: '오션 블루',
    description: '맑은 블루 배경과 차분한 세리프',
    titleData: {
      font: 'Hahmlet',
      fontSize: '22px',
      fontWeight: '600',
      color: '#24465E',
      colorMode: 'custom',
    },
    bodyData: {
      font: 'Noto Sans KR',
      fontSize: '14px',
      fontWeight: '400',
      color: '#304D5C',
      colorMode: 'custom',
    },
    backgroundColor: '#E4F3F5',
    backgroundTexture: { material: 'none', strength: 0 },
    sectionStyle: 'rounded',
  },
  {
    id: 'plum',
    label: '딥 플럼',
    description: '깊은 자두색 배경과 밝은 글자',
    titleData: {
      font: 'Cormorant Garamond',
      fontSize: '26px',
      fontWeight: '600',
      color: '#FFF4FA',
      colorMode: 'automatic',
    },
    bodyData: {
      font: 'Noto Sans KR',
      fontSize: '14px',
      fontWeight: '400',
      color: '#F4E8F1',
      colorMode: 'automatic',
    },
    backgroundColor: '#251426',
    backgroundTexture: { material: 'none', strength: 0 },
    sectionStyle: 'outlined',
  },
];

export function getStylePreset(id: string): StylePreset | undefined {
  return STYLE_PRESETS.find(preset => preset.id === id);
}

export function resolveStylePresetId(
  value: unknown
): StylePresetId | undefined {
  return typeof value === 'string' ? getStylePreset(value)?.id : undefined;
}

export type StylePresetState = {
  titleData: BulkData;
  bodyData: BulkData;
  backgroundColor: string;
  backgroundTexture?: BackgroundTextureSettings;
  sectionStyle?: SectionStyle;
};
