import { PickerHsva } from '@/components/molecules/color-picker/components/colorPicker.types';
import type {
  BlockEntrance,
  ScrollAnimationSettings,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import type { InvitationPrivacy } from '@/features/invitation/privacy/settings';
import type { BackgroundTextureSettings } from '@/shared/data/backgroundTextures';
import type { blockRegistry } from '@/shared/data/registry/registry';
import type { SectionStyle } from '@/shared/data/sectionStyles';
import type { StylePresetId } from '@/shared/data/stylePresets';

import { blockSchema } from '../data/registry/block.schema';

import { BlockType, PropsFromFields } from './editor';

import type { InvitationEffectsSettings } from '../utils/invitationEffects';

export type InvitationType =
  | 'wedding'
  | 'firstBirthday'
  | 'birthday'
  | 'bridalShower'
  | 'homeParty'
  | 'yearEnd'
  | 'exhibition'
  | 'seminar'
  | 'etc';

export type EditorBlock<T extends BlockType = BlockType> = {
  id: string;
  type: InvitationType;
  component: T;
  props: PropsFromFields<(typeof blockSchema)[T]['fields']> & {
    /** Bundled collection styling, persisted with native editable block props. */
    collectionStyle?: string;
    sectionStyle?: SectionStyle;
    titleColor?: string;
    entranceEffect?: BlockEntrance;
  };
};

export type PersistedBlockType = Exclude<BlockType, 'shareUrl'>;
export type PersistedEditorBlock = EditorBlock<PersistedBlockType>;

export type ImageArray = {
  id: string;
  file: (File | string)[];
};

export interface FontOption {
  label: string;
  value: string;
}
export interface BulkData {
  font: string;
  fontSize: string;
  fontWeight: string;
  color: string;
  colorMode?: 'automatic' | 'custom';
  isDefault: boolean;
}

export interface BlockSlice {
  block: EditorBlock[];
  addBlock: <T extends BlockType>(
    type: InvitationType,
    component: T,
    id: string,
    initialProps?: Partial<EditorBlock<NoInfer<T>>['props']>
  ) => void;
  updateBlock: <T extends BlockType>(
    id: string,
    props: Partial<PropsFromFields<(typeof blockRegistry)[T]['fields']>>
  ) => void;
  updateBlockAppearance: (
    id: string,
    appearance: Pick<
      EditorBlock['props'],
      'sectionStyle' | 'entranceEffect' | 'titleColor'
    >
  ) => void;
  deleteBlock: (id: string) => void;
  /**
   * 블록을 같은 자리 뒤에 복제하고 새 블록 id를 돌려준다.
   * 복제할 블록이 없으면 null.
   */
  duplicateBlock: (id: string) => string | null;
  moveBlock: (from: number, to: number) => void;
  addAllBlock: (type: InvitationType) => void;
  setBlock: (block: EditorBlock[]) => void;
}

export interface ImageSlice {
  images: ImageArray[];
  updateImage: (id: string, image: (File | string)[]) => void;
  updateImageId: (id: string, imageId: string) => void;
}

export interface DrawingConfig {
  width: number;
  color: PickerHsva;
}

export interface ShapeConfig {
  strokeWidth: number;
  strokeColor: PickerHsva;
  fillColor: PickerHsva;
}

export type GlobalStyleCategory =
  | 'preset'
  | 'font'
  | 'background'
  | 'cardStyle'
  | 'opening'
  | 'ambient'
  | 'music'
  | 'scroll';

export interface UISlice {
  isEdit: boolean;
  setIsEdit: (isEdit: boolean) => void;
  globalStyleCategory: GlobalStyleCategory;
  setGlobalStyleCategory: (category: GlobalStyleCategory) => void;
  selectedId: string | null;
  selectedBlock: (id: string | null) => void;
  activeTab:
    | 'text'
    | 'image'
    | 'template'
    | 'slot'
    | 'graphic'
    | 'background'
    | 'shape'
    | 'sticker'
    | null;
  setActiveTab: (tab: UISlice['activeTab']) => void;
  drawingConfig: DrawingConfig;
  setDrawingConfig: (config: Partial<DrawingConfig>) => void;
  shapeConfig: ShapeConfig;
  setShapeConfig: (config: Partial<ShapeConfig>) => void;
  isDirty: boolean;
  /** 편집이 일어날 때마다 1씩 증가하는 변경 버전. 저장 중 추가 편집 여부를 판단한다. */
  editRevision: number;
  setIsDirty: (isDirty: boolean) => void;
  /** 표지 템플릿 적용 중 여부 — 중앙 캔버스 로딩 표시에 쓴다. */
  isLoadingPoster: boolean;
  isApplyingPosterTemplate: boolean;
}

export interface DriveSlice {
  invitationFolderId: string;
  invitationUuid: string;
  audioFolderId: string;
  imageFolderId: string;
  hashFiles: string[];
  cleanUpFiles: string[];
  setHashFiles: (hash: string) => void;
  setCleanUpFiles: (fileId: string) => void;
  clearHashFiles: () => void;
  clearCleanUpFiles: () => void;
  setInvitationFolderId: (id: string) => void;
  setInvitationUuid: (uuid: string) => void;
  setAudioFolderId: (id: string) => void;
  setImageFolderId: (id: string) => void;
}
export interface BulkSlice {
  stylePresetId?: StylePresetId;
  setStylePresetId: (id: StylePresetId | undefined) => void;
  sectionStyle?: SectionStyle;
  setSectionStyle: (style: SectionStyle | undefined) => void;
  titleData: BulkData;
  bodyData: BulkData;
  backgroundColor: string;
  backgroundTexture: BackgroundTextureSettings;
  setBackgroundTexture: (settings?: BackgroundTextureSettings) => void;
  isZoom: boolean;
  allowLargeText: boolean;
  invitationPrivacy?: InvitationPrivacy;
  scrollAnimation: ScrollAnimationSettings;
  invitationEffects?: InvitationEffectsSettings;
  setInvitationEffects: (
    settings: InvitationEffectsSettings | undefined
  ) => void;
  updateInvitationEffects: (settings: InvitationEffectsSettings) => void;
  invitationEffectsReplay: number;
  hasUnreplayedChanges: boolean;
  replayInvitationEffects: () => void;
  setBackgroundColor: (color: string) => void;
  selectBackgroundColor: (color: string) => void;
  setTitleData: (data: BulkData) => void;
  setBodyData: (data: BulkData) => void;
  setIsZoom: (isZoom: boolean) => void;
  setAllowLargeText: (allowLargeText: boolean) => void;
  setInvitationPrivacy: (settings: InvitationPrivacy | undefined) => void;
  setScrollAnimation: (settings: ScrollAnimationSettings) => void;
  updateScrollAnimation: (settings: Partial<ScrollAnimationSettings>) => void;
}

export interface ShareUrlState {
  titleFormat?: 'raw';
  title: string;
  description: string;
  images: (File | string)[];
  urlTitle: string;
  urlDescription: string;
  urlImage: (File | string)[];
  showLocationButton: boolean;
  locationInfo?: {
    lat: number;
    lng: number;
    placeName: string;
  };
}

export interface ShareUrlSlice {
  shareUrl: ShareUrlState;
  shareUrlTab: 'url' | 'kakao';
  updateShareUrl: (data: Partial<ShareUrlState>) => void;
  setShareUrl: (data: ShareUrlState) => void;
  setShareUrlTab: (tab: 'url' | 'kakao') => void;
}

export type EditorState = BlockSlice &
  ImageSlice &
  UISlice &
  DriveSlice &
  ShareUrlSlice &
  BulkSlice & {
    reset: () => void;
  };
