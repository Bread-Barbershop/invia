/**
 * 편집기 `?` 도움말(콜아웃) 안내 목록.
 *
 * - `id`는 `useEditorCalloutStore`의 콜아웃 키와 같고, 배열 순서가 `?` 투어의 진행 순서다.
 * - `arrowSide`/`targetAnchor`/`offset`은 말풍선을 대상 UI의 어느 쪽에 붙일지 정한다.
 *   (말풍선이 화면 밖으로 나가지 않도록 위치는 `EditorCallout`이 뷰포트 기준으로 보정한다.)
 * - 문구는 실제 편집기 UI의 버튼 이름·단축키와 맞춰 두었다. UI가 바뀌면 여기만 고치면 된다.
 */

export type EditorHelpStepId =
  | 'left-panel'
  | 'preview-panel'
  | 'order-panel'
  | 'add-page-button'
  | 'share-url-button'
  | 'settings-button'
  | 'audiences-button'
  | 'preview-button'
  | 'upload-button'
  | 'right-panel'
  | 'help-button';

export type EditorHelpArrowSide = 'top' | 'right' | 'bottom' | 'left';

export type EditorHelpStep = {
  id: EditorHelpStepId;
  /** 말풍선 상단에 표시할 영역 이름 */
  area: string;
  /** 도움말 목록·보고서에서 쓰는 짧은 제목 */
  title: string;
  text: string;
  arrowSide: EditorHelpArrowSide;
  targetAnchor: { x: number; y: number };
  offset?: number;
};

/** 편집기에서 실제로 쓰는 순서(왼쪽 패널 → 미리보기 → 오른쪽 도구 → 오른쪽 패널 → ?)대로 나열한다. */
export const EDITOR_HELP_STEPS: EditorHelpStep[] = [
  {
    id: 'left-panel',
    area: '왼쪽 패널',
    title: '전체 스타일 / 페이지 편집',
    text: '‘전체 스타일’을 펼치면 분위기 프리셋·글꼴·배경 편집·카드 스타일·초대장 연출·배경 효과·배경 음악·스크롤 애니메이션을 초대장 전체에 한 번에 적용할 수 있어요. 페이지를 고르면 이 자리가 그 페이지 편집으로 바뀝니다.',
    arrowSide: 'right',
    targetAnchor: { x: 1, y: 0.22 },
    offset: 0,
  },
  {
    id: 'preview-panel',
    area: '가운데 미리보기',
    title: '페이지 선택·편집',
    text: '페이지를 클릭하면 내용을 편집할 수 있어요. 지금 보이는 화면이 하객에게 보이는 그대로예요.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.8 },
    offset: 0,
  },
  {
    id: 'order-panel',
    area: '페이지 목록',
    title: '순서 변경·복제·삭제',
    text: '페이지를 꾹 누른 채로 끌거나 Alt+↑/↓ 로 순서를 바꿀 수 있어요. 우클릭하면 순서·복제·삭제 메뉴가 열리고, Delete 키로 삭제를 확인하거나 Ctrl+D(⌘+D)로 복제할 수 있어요.',
    arrowSide: 'bottom',
    targetAnchor: { x: 0.5, y: 0 },
    offset: 0,
  },
  {
    id: 'add-page-button',
    area: '오른쪽 도구',
    title: '페이지 추가',
    text: '‘+페이지 추가’를 누르면 페이지를 검색할 수 있어요. 입력 중이 아닐 때 / 키를 눌러 바로 열 수도 있어요.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
  {
    id: 'share-url-button',
    area: '오른쪽 도구',
    title: '공유 썸네일',
    text: '카카오톡·문자로 초대장을 보낼 때 보이는 제목과 썸네일을 여기서 확인할 수 있어요. 표지를 고치면 썸네일도 함께 바뀝니다.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
  {
    id: 'settings-button',
    area: '오른쪽 도구',
    title: '초대장 설정',
    text: '초대장 확대 방지, 큰 글씨 제공, 일정이 끝난 뒤 개인정보 가리기를 설정해요. 가릴 정보는 항목별로 고를 수 있고, 설정은 저장할 때 초대장에 함께 적용돼요.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
  {
    id: 'audiences-button',
    area: '오른쪽 도구',
    title: '하객별 구분',
    text: '같은 초대장을 하객 그룹별로 나눠서 보낼 수 있어요. 그룹마다 다른 링크로 열리고 인사말·사진을 그룹에 맞게 따로 편집할 수 있어요.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
  {
    id: 'preview-button',
    area: '오른쪽 도구',
    title: '미리보기',
    text: '저장하기 전에 실제 초대장처럼 넘겨 볼 수 있어요. 표지 연출과 본문 스크롤이 그대로 재생되고, Ctrl+Enter(⌘+Enter)로도 열려요.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
  {
    id: 'upload-button',
    area: '오른쪽 도구',
    title: '모두 저장하기',
    text: '편집한 내용을 저장하고 초대장 링크를 발행해요. Ctrl+S(⌘+S)로도 저장되며, 표지에 예시 문구가 남아 있으면 먼저 확인을 물어봐요.',
    arrowSide: 'left',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
  {
    id: 'right-panel',
    area: '오른쪽 패널',
    title: '세부 디자인',
    text: '선택한 페이지의 세부 디자인이 여기 나와요. 표지를 고르면 표지 설정이, 페이지를 고르면 그 페이지의 디자인 카드가 보여요.',
    arrowSide: 'left',
    targetAnchor: { x: 0, y: 0.18 },
    offset: 0,
  },
  {
    id: 'help-button',
    area: '도움말',
    title: '? 도움말 다시 보기',
    text: '? 를 누르면 이 안내를 처음부터 다시 볼 수 있어요. ← → 로 넘기고 Esc 로 닫아요.',
    arrowSide: 'right',
    targetAnchor: { x: 1, y: 0.5 },
    offset: 0,
  },
];

export const EDITOR_HELP_STEP_IDS: EditorHelpStepId[] = EDITOR_HELP_STEPS.map(
  ({ id }) => id
);

/** 편집기에 처음 들어왔을 때 잠깐 보여 주는 핵심 안내(기존 3종). */
export const CORE_ENTRY_CALLOUT_IDS: EditorHelpStepId[] = [
  'preview-panel',
  'order-panel',
  'add-page-button',
];

const STEP_BY_ID = new Map(EDITOR_HELP_STEPS.map(step => [step.id, step]));

export const getEditorHelpStep = (id: EditorHelpStepId): EditorHelpStep => {
  const step = STEP_BY_ID.get(id);

  if (!step) {
    throw new Error(`Unknown editor help step: ${id}`);
  }

  return step;
};
