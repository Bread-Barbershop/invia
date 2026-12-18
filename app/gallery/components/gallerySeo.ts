import 'server-only';

import type { GalleryCategoryValue } from './galleryCategories';

export type GallerySeoContent = {
  title: string;
  heading: string;
  description: string;
  intro: string;
};

export const GALLERY_SEO_CONTENT = {
  wedding: {
    title: '무료 모바일 청첩장 만들기',
    heading: '모바일 청첩장',
    description:
      '무료 모바일 청첩장을 만들 수 있는 결혼식 디자인을 둘러보세요. 예식 분위기에 어울리는 웨딩 초대장을 고르고 인사말, 사진, 일정과 오시는 길을 담아 완성할 수 있어요.',
    intro: '예식 정보와 사진을 담아 무료 모바일 청첩장을 만들어 보세요.',
  },
  birthday: {
    title: '무료 생일 초대장 만들기',
    heading: '생일 초대장',
    description:
      '가족과 친구를 생일 파티에 초대할 모바일 초대장 디자인을 만나보세요. 생일 축하 문구와 날짜, 장소, 사진을 담아 생일 초대장을 간편하게 만들 수 있어요.',
    intro: '생일 날짜와 장소, 축하 문구를 담아 파티 초대장을 만들어 보세요.',
  },
  seminar: {
    title: '무료 세미나 초대장 만들기',
    heading: '세미나 초대장',
    description:
      '세미나와 강연, 기업 행사를 위한 모바일 초대장 디자인을 살펴보세요. 행사명과 일정, 장소, 참석 안내를 정리해 참가자에게 간편하게 공유할 수 있어요.',
    intro: '행사 일정과 장소, 참석 안내를 담은 세미나 초대장을 만들어 보세요.',
  },
  firstBirthday: {
    title: '무료 돌잔치 초대장 만들기',
    heading: '돌잔치 초대장',
    description:
      '아이의 첫 생일을 함께 축하할 가족과 지인을 위한 돌잔치 초대장 디자인입니다. 첫돌 날짜와 장소, 아이 사진과 초대 문구를 담아 모바일로 전해 보세요.',
    intro: '아이의 첫 생일을 함께 기억할 특별한 초대장을 만들어 보세요.',
  },
  bridalShower: {
    title: '무료 브라이덜샤워 초대장 만들기',
    heading: '브라이덜샤워 초대장',
    description:
      '예비 신부와 친구들이 함께하는 브라이덜샤워 파티 초대장을 만들어 보세요. 파티 날짜와 장소, 준비 안내를 담은 모바일 초대장 디자인을 둘러볼 수 있어요.',
    intro: '모임 날짜와 장소를 담아 브라이덜샤워 파티에 친구를 초대해 보세요.',
  },
  homeParty: {
    title: '무료 홈파티 초대장 만들기',
    heading: '홈파티 초대장',
    description:
      '집들이와 친구 모임을 위한 홈파티 초대장 디자인을 확인해 보세요. 모임 날짜와 주소, 찾아오는 방법을 담아 초대할 사람들에게 간편하게 공유할 수 있어요.',
    intro: '모임 날짜와 장소를 담아 집들이와 홈파티에 친구를 초대해 보세요.',
  },
  exhibition: {
    title: '무료 전시·팝업 초대장 만들기',
    heading: '전시·팝업 초대장',
    description:
      '전시회와 팝업스토어 오프닝에 어울리는 행사 초대장을 둘러보세요. 전시 기간과 장소, 관람 안내를 담은 모바일 초대장을 방문객에게 공유할 수 있어요.',
    intro: '전시 일정과 장소, 관람 안내를 담아 관람객을 초대해 보세요.',
  },
  yearEnd: {
    title: '무료 송년회·신년회 초대장 만들기',
    heading: '송년회·신년회 초대장',
    description:
      '연말 송년회와 새해 신년회에 어울리는 모임 초대장 디자인입니다. 모임 날짜와 장소, 참석 안내를 담아 동료와 지인에게 모바일로 공유해 보세요.',
    intro: '모임 일정과 장소를 담아 송년회와 신년회 초대장을 전해 보세요.',
  },
} satisfies Record<GalleryCategoryValue, GallerySeoContent>;
