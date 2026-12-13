import type { ScrollAnimationSettings } from '@/components/molecules/scroll-fade-in/animationConfig';
import type { SectionStyle } from '@/shared/data/sectionStyles';
import type {
  BulkData,
  EditorBlock,
  InvitationType,
} from '@/shared/types/block';
import type { BlockType } from '@/shared/types/editor';
import type { BgmData } from '@/shared/types/invitationSave';
import type { InvitationEffectsSettings } from '@/shared/utils/invitationEffects';

export type InvitationTemplateType = Exclude<InvitationType, 'etc'>;

export type PosterTextElement = {
  kind: 'text';
  x: number;
  y: number;
  width: number;
  height?: number;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
};

export type PosterRectElement = {
  kind: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  photoSlot?: boolean;
};

export type PosterCircleElement = {
  kind: 'circle';
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
};

export type PosterLineElement = {
  kind: 'line';
  x: number;
  y: number;
  width: number;
  height: number;
  stroke: string;
  strokeWidth?: number;
};

export type PosterImageElement = {
  kind: 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  sourceWidth: number;
  sourceHeight: number;
};

export type PosterElement =
  | PosterTextElement
  | PosterRectElement
  | PosterCircleElement
  | PosterLineElement
  | PosterImageElement;

export type PosterDesign = {
  width: 375;
  height: 812;
};

export type InvitationTemplate = {
  id: string;
  type: InvitationTemplateType;
  name: string;
  eyebrow: string;
  description: string;
  tags: string[];
  /** 이름·설명·분류 밖에서 검색에 함께 걸리는 말. (예: 장소 이름) */
  searchKeywords?: readonly string[];
  colors: {
    background: string;
    accent: string;
    text: string;
  };
  poster: PosterDesign;
  posterImage: string;
  posterJsonUrl: string;
  fontFamilies: readonly string[];
  blockTypes: BlockType[];
};

export type PreparedInvitationTemplate = {
  sectionStyle?: SectionStyle;
  blocks: EditorBlock[];
  backgroundColor: string;
  titleData: BulkData;
  bodyData: BulkData;
  posterJson: Record<string, unknown>;
  /** 템플릿 무드에 맞춘 등장 모션. 편집기에서 그대로 이어받는다. */
  scrollAnimation: ScrollAnimationSettings;
  invitationEffects?: InvitationEffectsSettings;
  /** 템플릿 분위기에 맞춰 미리 선택해 두는 배경음악. */
  bgm: BgmData;
};
