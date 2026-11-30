import type { InvitationType } from '@/shared/types/block';
import type { BlockType } from '@/shared/types/editor';

/**
 * 행사 유형별 '스타터 블록 세트'.
 *
 * 블록 추가 패널에는 130개가 넘는 블록이 있어, 처음 초대장을 만드는 사람은
 * 무엇부터 넣어야 할지 알기 어렵다. 유형마다 꼭 필요한 블록만 순서대로 묶어
 * 한 번에 캔버스에 넣을 수 있게 한다.
 */
export type StarterBlockSet = {
  /** 세트 식별자. 되돌리기 안내와 중복 삽입 판단에 쓴다. */
  id: string;
  /** 세트를 넣을 때 블록에 붙는 초대장 유형. */
  type: InvitationType;
  /** 버튼의 접근 가능한 이름과 안내 문구에 쓰는 전체 이름. */
  label: string;
  /** 칩 안에 보이는 짧은 이름. */
  shortLabel: string;
  /** 어떤 블록을 넣는지 한 줄 설명. */
  description: string;
  /** 캔버스에 이 순서대로 들어가는 블록들. */
  components: readonly BlockType[];
};

export const STARTER_BLOCK_SETS: readonly StarterBlockSet[] = [
  {
    id: 'wedding-basic',
    type: 'wedding',
    label: '결혼식 기본 구성',
    shortLabel: '결혼식',
    description: '인사말 · 신랑신부 소개 · 예식 일시 · 장소 · 사진 · 마무리 문구',
    components: [
      'greeting',
      'coupleIntroduction',
      'calendar',
      'place',
      'gallery',
      'closingComment',
    ],
  },
  {
    id: 'first-birthday-basic',
    type: 'firstBirthday',
    label: '돌잔치 기본 구성',
    shortLabel: '돌잔치',
    description: '인사말 · 아기 소개 · 행사 일시 · 장소 · 사진 · 마무리 문구',
    components: [
      'greeting',
      'myChild',
      'calendar',
      'place',
      'gallery',
      'closingComment',
    ],
  },
  {
    id: 'birthday-basic',
    type: 'birthday',
    label: '생일·파티 기본 구성',
    shortLabel: '생일·파티',
    description: '인사말 · 행사 일시 · 장소 · 사진 · 참석 여부 · 마무리 문구',
    components: [
      'greeting',
      'calendar',
      'place',
      'gallery',
      'rsvp',
      'closingComment',
    ],
  },
  {
    id: 'home-party-basic',
    type: 'homeParty',
    label: '홈파티 기본 구성',
    shortLabel: '홈파티',
    description: '인사말 · 모임 일시 · 장소 · 메뉴 · 참석 여부 · 마무리 문구',
    components: [
      'greeting',
      'calendar',
      'place',
      'mealMenu',
      'rsvp',
      'closingComment',
    ],
  },
  {
    id: 'bridal-shower-basic',
    type: 'bridalShower',
    label: '브라이덜샤워 기본 구성',
    shortLabel: '브라이덜샤워',
    description: '인사말 · 일시 · 장소 · 사진 · 드레스 코드 · 참석 여부',
    components: [
      'greeting',
      'calendar',
      'place',
      'gallery',
      'dressCode',
      'rsvp',
    ],
  },
  {
    id: 'seminar-basic',
    type: 'seminar',
    label: '세미나·모임 기본 구성',
    shortLabel: '세미나·모임',
    description: '인사말 · 주최 정보 · 연사 정보 · 일시 · 장소 · 참석 여부',
    components: [
      'greeting',
      'organizerInformation',
      'speakerInformation',
      'calendar',
      'place',
      'rsvp',
    ],
  },
  {
    id: 'exhibition-basic',
    type: 'exhibition',
    label: '전시·팝업 기본 구성',
    shortLabel: '전시·팝업',
    description: '인사말 · 관람 일시 · 장소 · 작품 사진 · 관람 안내 · 마무리 문구',
    components: [
      'greeting',
      'calendar',
      'place',
      'gallery',
      'notice',
      'closingComment',
    ],
  },
];

export function getStarterBlockSet(
  id: string
): StarterBlockSet | undefined {
  return STARTER_BLOCK_SETS.find(set => set.id === id);
}

/**
 * 지금 편집 중인 초대장 유형의 세트를 맨 앞에 두고 나머지는 정의 순서대로 돌려준다.
 * 유형을 아직 모르면(블록이 하나도 없으면) 정의 순서 그대로 보여 준다.
 */
export function getStarterBlockSets(
  currentType?: InvitationType | null
): StarterBlockSet[] {
  if (!currentType) return [...STARTER_BLOCK_SETS];

  const current = STARTER_BLOCK_SETS.find(set => set.type === currentType);
  if (!current) return [...STARTER_BLOCK_SETS];

  return [
    current,
    ...STARTER_BLOCK_SETS.filter(set => set.id !== current.id),
  ];
}
