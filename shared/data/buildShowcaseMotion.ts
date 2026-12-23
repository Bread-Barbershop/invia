import type {
  BlockEntrance,
  ScrollAnimationSettings,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import type {
  AmbientEffect,
  InvitationEffectsSettings,
} from '@/shared/utils/invitationEffects';

import type { SectionStyle } from './sectionStyles';
import type { ShowcaseInvitation } from './showcaseInvitations';

// 템플릿 자체가 가진 성격(행사 종류·카드 스타일·계절·블록 구성)에서
// 등장 모션과 배경 효과를 정한다. 쇼케이스 목록에 이름을 하나씩 적는 대신
// 규칙으로 배정하므로, 앞으로 추가되는 템플릿도 같은 기준으로 자동 적용된다.
export type ShowcaseMotion = {
  scrollAnimation: ScrollAnimationSettings;
  invitationEffects?: InvitationEffectsSettings;
  /** 블록 컴포넌트별 포인트 등장 효과. 섹션 순서가 아니라 종류로 정한다. */
  blockEntrances: Partial<Record<string, BlockEntrance>>;
};

type Season = 'spring' | 'summer' | 'autumn' | 'winter';

const SEASON_BY_MONTH: Record<number, Season> = {
  1: 'winter',
  2: 'winter',
  3: 'spring',
  4: 'spring',
  5: 'spring',
  6: 'summer',
  7: 'summer',
  8: 'summer',
  9: 'autumn',
  10: 'autumn',
  11: 'autumn',
  12: 'winter',
};

function seasonOf(date: string): Season {
  const month = Number(date.slice(5, 7));
  return SEASON_BY_MONTH[month] ?? 'summer';
}

// 행사 종류 × 카드 스타일. 같은 종류라도 종이 카드는 천천히 잦아들고,
// 라운드·아웃라인 카드는 조금 더 또렷하게 열리도록 결을 나눈다.
// 표에 없는 행사 종류와 카드 스타일은
// 아래 기본값으로 부드럽게 올라오게 한다.
const SHOWCASE_SCROLL_STYLES = [
  'plain',
  'paper',
  'rounded',
  'outlined',
] as const satisfies readonly SectionStyle[];

const SCROLL_BY_TYPE_AND_STYLE: Partial<
  Record<
    ShowcaseInvitation['type'],
    Record<
      (typeof SHOWCASE_SCROLL_STYLES)[number],
      Omit<ScrollAnimationSettings, 'triggerMode'>
    >
  >
> = {
  wedding: {
    paper: {
      animationType: 'focus-in',
      animationDurationMs: 1000,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade',
      animationDurationMs: 800,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'fade-up',
      animationDurationMs: 850,
      animationEasing: 'natural',
    },
    outlined: {
      animationType: 'focus-in',
      animationDurationMs: 900,
      animationEasing: 'soft',
    },
  },
  // 정보 전달이 먼저인 세미나는 짧고 담백하게, 화면이 흔들리지 않게 한다.
  seminar: {
    paper: {
      animationType: 'fade',
      animationDurationMs: 750,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade',
      animationDurationMs: 600,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'fade-up',
      animationDurationMs: 650,
      animationEasing: 'natural',
    },
    outlined: {
      animationType: 'fade',
      animationDurationMs: 650,
      animationEasing: 'natural',
    },
  },
  birthday: {
    paper: {
      animationType: 'fade',
      animationDurationMs: 800,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade-up',
      animationDurationMs: 650,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'zoom-in',
      animationDurationMs: 700,
      animationEasing: 'soft',
    },
    outlined: {
      animationType: 'fade-up',
      animationDurationMs: 700,
      animationEasing: 'natural',
    },
  },
  // 첫돌은 사진과 이름이 주인공이라 조금 더 통통 튀는 확대·상승을 쓴다.
  firstBirthday: {
    paper: {
      animationType: 'fade',
      animationDurationMs: 850,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade-up',
      animationDurationMs: 750,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'zoom-in',
      animationDurationMs: 750,
      animationEasing: 'soft',
    },
    outlined: {
      animationType: 'zoom-in',
      animationDurationMs: 700,
      animationEasing: 'natural',
    },
  },
  bridalShower: {
    paper: {
      animationType: 'fade-up',
      animationDurationMs: 900,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade-up',
      animationDurationMs: 750,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'zoom-in',
      animationDurationMs: 800,
      animationEasing: 'soft',
    },
    outlined: {
      animationType: 'fade-up',
      animationDurationMs: 850,
      animationEasing: 'soft',
    },
  },
  homeParty: {
    paper: {
      animationType: 'fade',
      animationDurationMs: 750,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade-up',
      animationDurationMs: 700,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'zoom-in',
      animationDurationMs: 700,
      animationEasing: 'natural',
    },
    outlined: {
      animationType: 'fade-up',
      animationDurationMs: 700,
      animationEasing: 'natural',
    },
  },
  // 전시·팝업은 작품을 보는 화면이라 초점이 서서히 잡히는 결이 어울린다.
  exhibition: {
    paper: {
      animationType: 'focus-in',
      animationDurationMs: 1000,
      animationEasing: 'soft',
    },
    plain: {
      animationType: 'fade',
      animationDurationMs: 850,
      animationEasing: 'natural',
    },
    rounded: {
      animationType: 'fade-up',
      animationDurationMs: 900,
      animationEasing: 'natural',
    },
    outlined: {
      animationType: 'focus-in',
      animationDurationMs: 950,
      animationEasing: 'natural',
    },
  },
};

// 표에 아직 없는 새 행사 종류가 들어와도 모션이 꺼지지 않게 하는 기본값.
const FALLBACK_MOTION: Omit<ScrollAnimationSettings, 'triggerMode'> = {
  animationType: 'fade-up',
  animationDurationMs: 800,
  animationEasing: 'natural',
};

// 다시 올라갔다 내려와도 등장을 반복하는 편이 어울리는, 음악과 건배가 있는 밤 파티.
const REPEAT_ENTRANCE_IDS = new Set(['showcase-19', 'showcase-20', 'showcase-53']);

// 계절과 행사 종류로 정한 기본 배경 효과.
function defaultAmbientEffect(
  type: ShowcaseInvitation['type'],
  season: Season
): AmbientEffect | 'none' {
  // 세미나는 안내문을 읽는 자리라 배경 효과를 두지 않는다.
  if (type === 'seminar') return 'none';
  if (type === 'exhibition') return 'bokeh';
  if (season === 'winter') return 'snow';
  if (season === 'spring') return 'petals';
  return 'bokeh';
}

// 규칙만으로는 결이 어긋나는 템플릿의 예외. (미니멀·전통·어르신용은 비우고,
// 이름과 소재가 분명한 파티는 컨페티로 올린다.)
const AMBIENT_OVERRIDES: Record<string, AmbientEffect | 'none'> = {
  // 흑백·에디토리얼·도시 사진처럼 여백이 곧 디자인인 웨딩.
  'showcase-1': 'none',
  'showcase-5': 'none',
  'showcase-6': 'none',
  'showcase-24': 'none',
  // 감성 세미나·전시는 빛망울만 남기고, 도자 전시는 정적인 그대로 둔다.
  'showcase-37': 'bokeh',
  'showcase-51': 'bokeh',
  'showcase-56': 'none',
  // 건배·케이크·정면 파티: 컨페티.
  'showcase-17': 'confetti',
  'showcase-19': 'confetti',
  'showcase-20': 'confetti',
  'showcase-32': 'confetti',
  'showcase-21': 'confetti',
  'showcase-22': 'confetti',
  'showcase-30': 'confetti',
  // 겨울 실내 모임·전통 첫돌·연말 식탁은 눈 대신 조명 빛망울.
  'showcase-46': 'bokeh',
  'showcase-50': 'bokeh',
  'showcase-53': 'bokeh',
  'showcase-49': 'bokeh',
  'showcase-80': 'bokeh',
  'showcase-25': 'none',
  // 샴페인과 비눗방울은 사진 속 빛을 살리고, 정원 예식에만 꽃잎을 얹는다.
  'showcase-77': 'none',
  'showcase-78': 'none',
  'showcase-79': 'petals',
  // 필름과 인쇄 질감이 있는 표지는 원화 위로 효과가 겹치지 않게 둔다.
  'showcase-81': 'none',
  'showcase-82': 'confetti',
  'showcase-83': 'none',
  'showcase-84': 'none',
  'showcase-85': 'none',
  'showcase-86': 'none',
  'showcase-87': 'none',
  'showcase-88': 'none',
  'showcase-89': 'none',
  'showcase-90': 'none',
  'showcase-91': 'none',
  'showcase-92': 'none',
  'showcase-93': 'none',
  'showcase-94': 'none',
};

// 카드 스타일이 종이·테두리인 템플릿은 사진과 인터뷰를 양옆에서 모으는
// 'paired' 등장이 잘 어울린다.
const PAIRED_SECTION_STYLES: readonly SectionStyle[] = ['paper', 'outlined'];

function blockEntranceFor(
  design: ShowcaseInvitation,
  component: string
): BlockEntrance | undefined {
  switch (component) {
    case 'countdown':
      return 'zoom-in';
    case 'picture':
      return 'focus-in';
    case 'gallery':
      if (design.type === 'seminar' || design.type === 'exhibition')
        return 'focus-in';
      return PAIRED_SECTION_STYLES.includes(design.sectionStyle) ||
        design.type === 'bridalShower'
        ? 'paired'
        : 'fade-up';
    case 'interview':
      if (design.type === 'seminar' || design.type === 'exhibition')
        return 'fade-up';
      return PAIRED_SECTION_STYLES.includes(design.sectionStyle)
        ? 'paired'
        : 'fade-up';
    case 'coupleIntroduction':
      return design.type === 'wedding' ? 'paired' : 'fade-up';
    case 'dressCode':
      if (design.type === 'birthday' || design.type === 'homeParty')
        return 'from-right';
      return PAIRED_SECTION_STYLES.includes(design.sectionStyle)
        ? 'paired'
        : 'fade-up';
    default:
      return undefined;
  }
}

/**
 * 템플릿 하나에 어울리는 모션·효과 묶음을 만든다.
 * 같은 템플릿에는 언제나 같은 결과가 나오고, 저장 데이터에는 쓰지 않는다.
 */
export function buildShowcaseMotion(
  design: ShowcaseInvitation
): ShowcaseMotion {
  const scrollStyle = SHOWCASE_SCROLL_STYLES.find(
    style => style === design.sectionStyle
  );
  const base =
    scrollStyle && SCROLL_BY_TYPE_AND_STYLE[design.type]?.[scrollStyle];
  const scrollAnimation: ScrollAnimationSettings = {
    ...(base ?? FALLBACK_MOTION),
    triggerMode: REPEAT_ENTRANCE_IDS.has(design.id)
      ? 'down-repeat'
      : 'down-only',
  };

  const ambient =
    AMBIENT_OVERRIDES[design.id] ??
    defaultAmbientEffect(design.type, seasonOf(design.date));

  const blockEntrances: Partial<Record<string, BlockEntrance>> = {};
  for (const component of new Set(
    design.sections.map(section => section.component)
  )) {
    const entrance = blockEntranceFor(design, component);
    if (entrance) blockEntrances[component] = entrance;
  }

  return {
    scrollAnimation,
    // 봉투 오프닝은 하객이 직접 여는 초대장에서만 쓰고, 쇼케이스 미리보기는
    // 표지와 본문을 바로 보여준다.
    ...(ambient !== 'none' && {
      invitationEffects: {
        opening: 'direct',
        ambientEffect: ambient,
        ambientScope: 'screen',
      },
    }),
    blockEntrances,
  };
}
