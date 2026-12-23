export const FAQ_CATEGORIES = [
  { id: 'all', label: '전체', shortLabel: '전체' },
  { id: 'getting-started', label: '시작하기', shortLabel: '시작' },
  { id: 'editing', label: '초대장 편집', shortLabel: '편집' },
  { id: 'publishing', label: '공개 및 공유', shortLabel: '공유' },
  { id: 'account', label: '계정 및 데이터', shortLabel: '계정' },
] as const;

export type FaqCategoryId = (typeof FAQ_CATEGORIES)[number]['id'];
export type FaqItemCategoryId = Exclude<FaqCategoryId, 'all'>;

export type FaqItem = {
  id: string;
  category: FaqItemCategoryId;
  question: string;
  steps?: string[];
  answer: string;
  next?: { href: '/gallery' | '/editor'; label: string };
  /**
   * 본문에 없는 동의어·별칭 검색어. 예) 본문은 '나의 저장소'로 통일되어 있어도
   * 사용자는 '드라이브'로 찾는다.
   */
  keywords?: string[];
};

// 화면에서 번호 목록으로 보이는 단계도 검색과 구조화 데이터에 함께 포함한다.
export function faqAnswerText(item: FaqItem) {
  return [...(item.steps ?? []), item.answer].join('\n');
}

export const FEATURED_FAQ: FaqItem[] = [
  {
    id: 'google-login',
    category: 'account',
    question: '로그인 없이 어디까지 할 수 있나요?',
    next: { href: '/gallery', label: '디자인 둘러보기' },
    keywords: [
      '비회원',
      '회원가입',
      '템플릿',
      '구글',
      '드라이브',
      '구글드라이브',
      'GoogleDrive',
      'Drive',
    ],
    answer:
      '로그인 없이 Invia의 디자인을 둘러보고 빈 초대장에서 편집을 시작할 수 있어요. 하객도 공개 링크로 초대장을 바로 볼 수 있어요.\n\n갤러리에서 고른 디자인으로 편집을 시작하거나 나의 저장소에 초대장을 저장하려면 Google 로그인이 필요해요.',
  },
  {
    id: 'continue-on-computer',
    category: 'getting-started',
    question: '휴대폰에서 만들던 초대장을 PC에서 이어서 편집할 수 있나요?',
    keywords: [
      'pc',
      '피시',
      '컴퓨터',
      '노트북',
      '데스크톱',
      '모바일',
      '기기 변경',
      '이어하기',
      '이어서',
      '이어쓰기',
      '연동',
      '동기화',
    ],
    steps: [
      '휴대폰에서 ‘저장’을 누르고 저장이 완료될 때까지 기다려 주세요.',
      '‘더보기’ → ‘PC에서 이어서 편집’ → ‘내게 PC 링크 보내기’를 눌러 나에게 링크를 보내세요.',
      'PC에서 링크를 열고 저장할 때 쓴 Google 계정으로 로그인하세요. 같은 계정의 ‘My Page’에서도 저장한 초대장을 열 수 있어요.',
    ],
    answer:
      '‘기기 보관’ 상태의 초안과 마지막 저장 이후의 변경사항은 PC로 옮겨지지 않아요.',
  },
  {
    id: 'free-service',
    category: 'getting-started',
    question: 'Invia는 무료로 사용할 수 있나요?',
    next: { href: '/gallery', label: '디자인 둘러보기' },
    keywords: ['무료', '가격', '비용', '유료', '결제'],
    answer: '네. 현재 초대장 제작부터 저장, 공개, 공유까지 모두 무료예요.',
  },
  {
    id: 'save-progress',
    category: 'editing',
    question: '‘기기 보관’과 ‘저장’은 어떻게 다른가요?',
    keywords: [
      '임시저장',
      '자동저장',
      '드라이브',
      '구글드라이브',
      'GoogleDrive',
      'Drive',
    ],
    answer:
      '‘기기 보관’은 초안을 이 브라우저에만 보관해요. 다른 기기에서는 열 수 없어요.\n\n휴대폰에서 ‘저장’을 누르거나 PC에서 ‘모두 저장하기’를 누르면 Google 계정에 연결된 나의 저장소에 저장돼요. 편집기를 닫기 전에 저장이 완료됐는지 확인해 주세요.',
  },
  {
    id: 'share-link',
    category: 'publishing',
    question: '초대장 링크나 QR 코드는 어떻게 공유하나요?',
    keywords: ['링크', 'QR', '큐알', '카톡', '카카오톡', '문자', '공유'],
    answer:
      '마이페이지에서 ‘링크·QR 공유하기’를 열거나, 저장 완료 화면에서 ‘링크 공유하기’를 누르세요. ‘링크 복사하기’로 주소를 복사할 수 있고, QR 이미지는 PNG 파일로 저장할 수 있어요. 비공개 또는 공개 준비 중에는 카카오톡·문자 전송을 사용할 수 없고, 받은 링크와 QR로도 초대장을 열 수 없어요. 공개 준비가 끝나면 기기와 브라우저에 따라 전송할 수 있어요.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  ...FEATURED_FAQ,
  {
    id: 'supported-devices',
    category: 'getting-started',
    next: { href: '/editor', label: '편집기 열기' },
    question: '모바일에서도 초대장을 만들거나 볼 수 있나요?',
    keywords: [
      '모바일',
      '핸드폰',
      '휴대폰',
      '아이폰',
      '갤럭시',
      '태블릿',
      'PC',
      '컴퓨터',
      '데스크톱',
    ],
    answer:
      '네, 모바일과 PC 모두 초대장을 만들고 볼 수 있어요. 모바일에서는 편집 화면 아래의 페이지·편집·스타일·더보기 메뉴로 초대장을 꾸밀 수 있어요.',
  },
  {
    id: 'start-with-template',
    category: 'getting-started',
    next: { href: '/gallery', label: '디자인 둘러보기' },
    question: '템플릿으로 어떻게 시작하고 표지는 어떻게 바꾸나요?',
    keywords: ['템플릿', '표지', '포스터', '디자인', '페이지 구성'],
    answer:
      '새 초대장에서 ‘표지 고르기’(PC에서는 ‘포스터 선택하기’)를 누르세요. 원하는 디자인을 미리 보고 ‘이 표지 선택’과 ‘적용하기’를 누르면 본문은 그대로 두고 표지만 바뀌어요. 표지 사진을 선택한 뒤 ‘사진 편집’에서 사진을 자를 수 있어요.\n\n페이지 구성까지 바꾸려면 ‘+페이지 추가’에서 ‘템플릿 사용하기’를 여세요. 미리 보고 ‘이 템플릿 선택’을 누른 뒤 적용하면 기존 표지와 본문이 교체돼요.',
  },
  {
    id: 'organize-pages',
    category: 'editing',
    question: '초대장에 항목을 추가하거나 순서를 바꿀 수 있나요?',
    keywords: ['블록', '항목', '페이지', '순서', '추가', '삭제'],
    answer:
      '휴대폰에서는 아래 ‘페이지’를 열고 ‘+페이지 추가’에서 공지사항, 사진, 행사 장소 등 필요한 항목을 찾아 넣으세요. 목록에서 항목을 드래그해 순서를 바꿀 수 있어요. PC에서는 ‘순서’ 목록에서 끌어 옮기세요.',
  },
  {
    id: 'customize-page-style',
    category: 'editing',
    question: '항목마다 카드 모양이나 등장 효과를 다르게 설정할 수 있나요?',
    answer:
      '공지사항처럼 설정을 지원하는 항목을 선택하면 편집 화면 제목 바로 아래에서 블록 카드 스타일과 블록 등장 효과를 바꿀 수 있어요. ‘전체 스타일’에서는 초대장에 공통으로 적용할 카드 스타일과 스크롤 애니메이션을 설정할 수 있어요.',
  },
  {
    id: 'preview-unsaved-invitation',
    category: 'editing',
    question: '저장하거나 공개하기 전에 하객 화면을 볼 수 있나요?',
    answer:
      '편집기의 ‘미리보기’에서는 저장 전 변경사항까지 반영한 하객 화면을 확인할 수 있어요. 미리보기를 열어도 저장하거나 공개하지 않아요. 마이페이지에서 미리보면 마지막으로 저장한 내용이 보여요.',
  },
  {
    id: 'edit-after-public',
    category: 'editing',
    question: '공개한 뒤에도 내용을 수정할 수 있나요?',
    answer:
      '네. 마이페이지에서 초대장의 편집 화면을 열고 ‘저장’(PC에서는 ‘모두 저장하기’)을 누르면 같은 링크에 변경한 내용이 반영돼요. 하객 그룹이 있는 초대장은 편집할 대상을 먼저 선택하세요.',
  },
  {
    id: 'duplicate-invitation',
    category: 'editing',
    question: '만들어 둔 초대장을 복사해서 쓸 수 있나요?',
    answer:
      '마이페이지의 초대장 카드에서 ‘초대장 복사’를 선택하세요. 복사본은 비공개로 만들어지고 원본과 별도로 편집할 수 있어요.',
  },
  {
    id: 'visibility-toggle',
    category: 'publishing',
    question: '초대장을 공개 또는 비공개로 바꿀 수 있나요?',
    answer:
      '네. 마이페이지의 초대장 카드에서 공개 상태를 바꿀 수 있어요. 하객 그룹이 있다면 ‘공개 범위 설정’을 열어 주세요. 맨 위 스위치를 끄고 ‘적용’을 누르면 모든 하객 링크가 닫혀요. 다시 켜고 적용하면 이전 그룹별 설정이 복원돼요. 일부만 공개하려면 원하는 그룹만 켜고 ‘적용’을 누르세요.',
  },
  {
    id: 'audience-invitations',
    category: 'publishing',
    question: '가족과 직장 동료에게 다른 초대장을 보낼 수 있나요?',
    answer:
      '기본 초대장을 먼저 저장하세요. 편집기의 ‘하객별 구분’에서 복사할 초대장을 고르고 대상 이름과 링크 영문명을 입력해 그룹을 추가할 수 있어요. 그룹별로 내용을 편집하고 저장한 뒤, 공개한 그룹의 ‘링크 복사’를 눌러 전용 주소를 보내세요.',
  },
  {
    id: 'scheduled-privacy',
    category: 'publishing',
    question: '행사가 끝나면 연락처나 계좌번호를 자동으로 가릴 수 있나요?',
    answer:
      '새 초대장에는 ‘일정이 끝나면 개인정보 가리기’와 가릴 항목이 모두 켜져 있어요. 편집기의 ‘초대장 설정’에서 일정이 끝나는 날을 확인하고, 비어 있으면 날짜를 선택하세요. 가릴 항목을 조정한 뒤 ‘적용’하고 저장하면 선택한 정보가 일정 다음 날 00:00부터 하객 화면에서 가려져요.',
  },
  {
    id: 'drive-access-range',
    category: 'account',
    question: 'Invia가 나의 저장소에 있는 모든 파일에 접근하나요?',
    keywords: [
      '드라이브',
      '구글드라이브',
      'GoogleDrive',
      'Drive',
      '권한',
      '접근',
      '개인정보',
    ],
    answer:
      'Invia는 나의 저장소 전체에 접근하지 않아요. Invia에서 만든 파일과 폴더 또는 사용자가 Invia에 공유해 접근을 허용한 파일에 한해 제한된 권한을 사용해요.',
  },
  {
    id: 'drive-storage',
    category: 'account',
    question: '초대장 데이터는 어디에 저장되나요?',
    keywords: [
      '드라이브',
      '구글드라이브',
      'GoogleDrive',
      'Drive',
      '저장',
      '위치',
    ],
    answer:
      '편집 내용과 업로드한 사진·음원 같은 파일은 저장할 때 로그인한 Google 계정에 연결된 나의 저장소에 저장돼요. 마이페이지에서도 해당 계정으로 로그인해 저장한 초대장을 열 수 있어요.',
  },
  {
    id: 'drive-data-safety',
    category: 'account',
    question: '나의 저장소에서 Invia가 만든 파일을 직접 수정해도 되나요?',
    keywords: [
      '드라이브',
      '구글드라이브',
      'GoogleDrive',
      'Drive',
      '파일',
      '폴더',
      '삭제',
    ],
    answer:
      'Invia가 나의 저장소에 만든 폴더나 파일을 직접 수정·이동·삭제하면 공유 링크나 편집 기능이 제대로 작동하지 않을 수 있어요. 내용 변경은 편집기에서, 초대장 삭제는 마이페이지에서 해 주세요.',
  },
  {
    id: 'drive-storage-capacity',
    category: 'account',
    question: '나의 저장소 공간이 부족하면 어떻게 되나요?',
    keywords: [
      '드라이브',
      '구글드라이브',
      'GoogleDrive',
      'Drive',
      '용량',
      '공간',
      '저장공간',
    ],
    answer:
      '나의 저장소 공간이 부족하면 새 초대장이나 사진·음원을 저장하지 못할 수 있어요. 로그인한 Google 계정의 저장 공간을 확보한 뒤 편집기에서 다시 저장해 주세요.',
  },
  {
    id: 'delete-invitation',
    category: 'account',
    question: '만든 초대장을 삭제할 수 있나요?',
    keywords: ['삭제', '지우기'],
    answer:
      '마이페이지에서 삭제할 초대장 카드의 삭제 버튼을 누르세요. 기본 초대장과 모든 하객 그룹이 함께 삭제되며, 이미 보낸 링크로도 초대장을 열 수 없어요. 잠시 열람을 막으려면 비공개로 전환하세요.',
  },
];
