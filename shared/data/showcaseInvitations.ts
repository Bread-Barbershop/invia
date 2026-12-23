import type { InvitationType } from '@/shared/types/block';

import { templateImageUrl } from '../utils/media/templateMedia';

import { birthdayCollection } from './showcaseBirthdayCollection';
import { bookLaunchCollection } from './showcaseBookLaunchCollection';
import { bridalShowerCollection } from './showcaseBridalShowerCollection';
import { exhibitionCollection } from './showcaseExhibitionCollection';
import { familyCelebrationCollection } from './showcaseFamilyCelebrationCollection';
import { firstBirthdayCollection } from './showcaseFirstBirthdayCollection';
import { homePartyCollection } from './showcaseHomePartyCollection';
import { SHOWCASE_PHOTOS } from './showcaseImages';
import { kitchenExhibitionCollection } from './showcaseKitchenExhibitionCollection';
import { newTemplateCollection } from './showcaseNewTemplateCollection';
import { partyCollection } from './showcasePartyCollection';
import { petBirthdayCollection } from './showcasePetBirthdayCollection';
import { printCollection } from './showcasePrintCollection';
import { seminarCollection } from './showcaseSeminarCollection';
import { studioCollection } from './showcaseStudioCollection';
import { weddingLetterCollection } from './showcaseWeddingLetterCollection';
import { wreathClassCollection } from './showcaseWreathClassCollection';
import { yearEndCollection } from './showcaseYearEndCollection';

import type { SectionStyle } from './sectionStyles';
import type { ShowcaseSection } from './showcaseSections';

export type ShowcaseInvitation = {
  id: string;
  type: Exclude<InvitationType, 'etc'>;
  name: string;
  description: string;
  tags?: string[];
  palette: [background: string, accent: string, text: string];
  font: string;
  bodyFont?: string;
  bodyFontSize?: `${number}px`;
  automaticBodyColor?: boolean;
  eyebrow: string;
  heading: string;
  message: string[];
  date: string;
  time: string;
  venue: string;
  // 예식장 위치를 지도 블록에 그대로 연결하기 위한 실제 주소와 좌표.
  venueAddress?: string;
  venueLat?: number;
  venueLng?: number;
  venueTel?: string;
  poster: {
    filename: string;
    fontFamilies: readonly string[];
  };
  bgmId: string;
  sections: ShowcaseSection[];
  sectionStyle: SectionStyle;
};

const wedding = {
  type: 'wedding',
  date: '2026-08-11',
  time: '15:00',
  venue: '인비아 웨딩홀 · 8층 그랜드홀',
  font: 'Hahmlet',
} as const;
const seminar = {
  type: 'seminar',
  date: '2026-08-11',
  time: '15:00',
  venue: '인비아 컨퍼런스 · 메인 오디토리움',
  font: 'SUIT',
} as const;
const birthday = {
  type: 'birthday',
  date: '2026-08-11',
  time: '15:00',
  venue: '인비아 라운지 · 프라이빗 다이닝룸',
  font: 'SUIT',
} as const;
const firstBirthday = {
  type: 'firstBirthday',
  date: '2026-08-11',
  time: '15:00',
  venue: '인비아 패밀리룸 · 8층',
  font: '고운 바탕',
} as const;

export const SHOWCASE_CATEGORY_LABELS = {
  wedding: '웨딩',
  seminar: '세미나',
  birthday: '생일',
  firstBirthday: '돌잔치',
  bridalShower: '브라이덜샤워',
  homeParty: '홈파티',
  exhibition: '전시·팝업',
  yearEnd: '송년·신년',
} as const;

// 표지에 담긴 날짜·이름·분위기를 본문에서도 이어가는, 공개용 완성 샘플이다.
export const SHOWCASE_INVITATIONS: ShowcaseInvitation[] = [
  {
    ...wedding,
    id: 'showcase-0',
    poster: {
      filename: 'wedding_10',
      fontFamilies: [
        'Pretendard',
        'Cormorant SC',
        'Old Standard TT',
      ],
    },
    bgmId: 'quiet-step-to-forever',
    name: '클래식 모먼트',
    date: '2026-08-08',
    venue: '그랜드 하얏트 서울 · 그랜드볼룸',
    venueAddress: '서울 용산구 소월로 322',
    venueLat: 37.5394318,
    venueLng: 126.997519,
    description: '한 장의 신문처럼, 오래 간직하고 싶은 우리의 첫 소식.',
    palette: ['#F8F5EF', '#705039', '#423A34'],
    eyebrow: 'THE BEGINNING OF FOREVER',
    heading: '민성과 아현, 결혼합니다',
    message: [
      '매일 저녁 서로의 하루를 묻던 두 사람이 이제 한집에서 아침을 맞습니다. 저희의 첫 소식을 전합니다.',
    ],
    sectionStyle: 'paper',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'interview',
        title: '두 사람을 만나다',
        question: '두 분의 첫 대화는 기억나나요?',
        answer:
          '비가 오던 날, 버스 정류장에서 우산을 같이 썼어요. 버스가 한 대 더 지나갈 때까지 이야기했지요.',
        image: SHOWCASE_PHOTOS.cityCouple,
      },
      {
        component: 'picture',
        title: '사진으로 전하는 한 컷',
        image: SHOWCASE_PHOTOS.classicNewspaper,
        caption:
          '촬영을 마치려던 참에 해가 났습니다. 그날 가장 좋아하게 된 사진이에요.',
      },
      { component: 'calendar', title: '예식 일시', template: 'calendarType6' },
      {
        component: 'timeline',
        title: '그날의 식순',
        items: [
          { time: '14:30', title: '하객 맞이' },
          { time: '15:00', title: '혼인 서약' },
          { time: '16:00', title: '축하 식사' },
        ],
      },
      {
        component: 'mealMenu',
        title: '축하 오찬 메뉴',
        subtitle: 'Wedding Lunch',
        style: 'classic',
        courses: [
          { name: '따뜻한 요리', dishes: ['양송이 수프', '허브 치킨'] },
          { name: '후식', dishes: ['복숭아 셔벗'] },
        ],
      },
      { component: 'place', title: '예식장 안내', detail: '호텔 본관 2층' },
      {
        component: 'transportation',
        title: '호텔로 오시는 길',
        subwayStation: '한강진역',
        subwayExit: '3번 출구',
        subwayWalk:
          '한강진역 3번 출구에서 남산 순환로를 따라 도보 약 20분입니다. 언덕길이니 택시를 이용하셔도 좋습니다.',
        parkingHours:
          '예식 참석 차량은 호텔 지하 주차장에 두시고, 접수대에서 차량 번호를 등록해 주세요.',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '멀리서 축하해 주시는 분들을 위해 마음을 전하실 곳을 함께 적어 두었습니다. 오시는 길에 편한 마음으로 봐 주세요.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              {
                name: '박민성',
                bank: '신한은행',
                account: '110-000-000000',
              },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              {
                name: '김아현',
                bank: '국민은행',
                account: '000-00-0000-000',
              },
            ],
          },
        ],
      },
      {
        component: 'notice',
        title: '오늘의 신문을 드립니다',
        heading: '로비에서 한 부씩 가져가세요',
        message:
          '두 사람의 인터뷰와 웨딩 촬영 사진을 실은 작은 신문을 접수대에 두었습니다. 집에 가는 길에 펼쳐 보세요.',
        preset: 'time',
        image: SHOWCASE_PHOTOS.classicEnvelope,
      },
      {
        component: 'closingComment',
        message:
          '오늘 소식의 마지막 줄에는 이 자리에 와 주신 분들의 이름을 담고 싶습니다. 민성·아현 올림',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-1',
    poster: {
      filename: 'wedding_01',
      fontFamilies: [
        'Pretendard',
        'SUIT',
      ],
    },
    bgmId: 'in-the-arms-of-a-violin',
    name: '어반 모노크롬',
    date: '2026-03-17',
    venue: '문화역서울 284 · 대합실 홀',
    venueAddress: '서울 중구 통일로 1',
    venueLat: 37.5558824,
    venueLng: 126.9715573,
    font: 'SUIT',
    description: '흑백 사진과 담백한 여백으로 전하는 단단한 약속.',
    palette: ['#FFFFFF', '#222222', '#454545'],
    eyebrow: 'MIN SUNG & AH HYUN',
    heading: '같은 보폭으로',
    message: [
      '신호가 바뀔 때마다 걸음을 맞추던 우리가 부부가 됩니다. 가까이에서 축하해 주시면 기쁘겠습니다.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'picture',
        title: '우리의 반지',
        image: SHOWCASE_PHOTOS.monoRings,
        caption: '두 사람이 고른, 장식 없는 한 쌍.',
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'coupleIntroduction',
        title: '나란히 걷는 사람들',
        story:
          '민성은 골목을 기억하고 아현은 가게 이름을 기억합니다. 낯선 동네에서도 둘이면 길을 잘 찾아요.',
      },
      { component: 'calendar', title: '예식 일시', template: 'calendarType3' },
      {
        component: 'dressCode',
        title: '흑백사진에 담길 옷차림',
        colors: ['#262626', '#757575', '#E5E1DB'],
        guidelines: [
          '가족사진은 흑백으로도 한 장 남겨요. 평소 좋아하는 편한 옷으로 와 주세요.',
        ],
      },
      {
        component: 'gallery',
        title: '도시의 아침, 두 장',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.monoCouple,
          SHOWCASE_PHOTOS.monoCrosswalk,
          SHOWCASE_PHOTOS.monoWindow,
        ],
      },
      { component: 'place', title: '만나는 곳', detail: '구 서울역사 1층' },
      {
        component: 'transportation',
        title: '서울역에서 걸어오시면',
        subwayStation: '서울역',
        subwayExit: '15번 출구',
        subwayWalk:
          '서울역 15번 출구에서 구 역사 방향으로 도보 약 13분입니다. 1층 안내 데스크에서 대합실 홀로 안내해 드립니다.',
        parkingHours:
          '서울역 서부 주차장을 이용하시고, 예식 참석 차량은 접수대에서 등록해 주세요.',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '흑백 사진 한 장으로 인사드리는 예식이라, 축의금도 조용히 전하실 수 있게 계좌만 남겨 둡니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'notice',
        title: '흑백 촬영 안내',
        heading: '필름 카메라도 환영합니다',
        message:
          '홀 안에서는 플래시 없이 찍어 주세요. 흑백으로 인화하고 싶은 사진이 있으면 식이 끝난 뒤 알려 주시면 함께 고르겠습니다.',
        preset: 'shooting',
      },
      {
        component: 'faq',
        title: '흑백 사진에 대해',
        items: [
          {
            question: '사진은 언제 찍나요?',
            answer:
              '서약이 끝나면 홀 앞에서 한 장씩 찍어요. 흑백으로 인화해 신혼집 벽에 걸어 두겠습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '사진 속 빈자리에는 그날의 여러분을 모시고 싶습니다. 민성 · 아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-2',
    poster: {
      filename: 'wedding_02_kor',
      fontFamilies: [
        'Pretendard',
        'Allura',
        'Hahmlet',
        'Oswald',
      ],
    },
    bgmId: 'before-the-first-light',
    name: '블루 스카이',
    date: '2026-03-03',
    venue: '반얀트리 클럽 앤 스파 서울 · 페스티벌 홀',
    venueAddress: '서울 중구 장충단로 60',
    venueLat: 37.5499721,
    venueLng: 127.0007308,
    description: '맑은 하늘 아래, 가볍고 투명하게 피어나는 설렘.',
    palette: ['#F1F7FA', '#496D86', '#394F5F'],
    eyebrow: 'UNDER THE SAME SKY',
    heading: '맑은 날에도, 비 오는 날에도',
    message: [
      '같은 하늘 아래 서로의 편이 되기로 했습니다. 봄이 막 시작되는 날, 저희 결혼식에 초대합니다.',
    ],
    sectionStyle: 'rounded',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'calendar',
        title: '우리의 봄날',
        template: 'calendarType2',
      },
      {
        component: 'picture',
        title: '봄바람 불던 오후',
        image: SHOWCASE_PHOTOS.skyBalcony,
        caption: '바람이 불 때마다 웃음이 났던 촬영 날입니다.',
      },
      {
        component: 'gallery',
        title: '같은 하늘 아래, 두 장',
        template: 'galleryType2',
        ratio: '1:1',
        images: [SHOWCASE_PHOTOS.skyHydrangea, SHOWCASE_PHOTOS.skyLinen],
      },
      { component: 'place', title: '예식이 열리는 곳', detail: '호텔 5층' },
      {
        component: 'transportation',
        title: '장충단길로 오시면',
        subwayStation: '동대입구역',
        subwayExit: '6번 출구',
        subwayWalk:
          '동대입구역 6번 출구에서 장충단로를 따라 도보 약 20분입니다. 오르막이 이어지니 택시나 호텔 셔틀을 이용하셔도 좋습니다.',
        parkingHours:
          '호텔 발렛과 지하 주차장을 이용하실 수 있습니다. 접수대에 차량 번호를 알려 주세요.',
      },
      {
        component: 'timeline',
        title: '봄날의 식순',
        items: [
          { time: '14:40', title: '로비에서 인사' },
          { time: '15:00', title: '서로에게 쓰는 서약' },
          { time: '15:40', title: '함께 찍는 첫 가족사진' },
        ],
      },
      {
        component: 'faq',
        title: '봄날의 하객 안내',
        items: [
          {
            question: '예식은 야외에서 하나요?',
            answer:
              '예식은 실내 페스티벌 홀에서 진행합니다. 바깥에서 사진을 남기실 분은 가벼운 겉옷을 챙겨 주세요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '예식 뒤 따뜻한 한 끼',
        subtitle: 'Spring Table',
        style: 'minimal',
        courses: [
          { name: '첫 접시', dishes: ['봄나물과 구운 감자'] },
          { name: '식사', dishes: ['버섯 솥밥과 맑은 국'] },
        ],
      },
      {
        component: 'dressCode',
        title: '봄 하늘에 어울리는 옷',
        colors: ['#BFD8E6', '#F3F0E7', '#6E8797'],
        guidelines: [
          '파란 하늘을 배경으로 사진을 찍어요. 하늘색이나 크림색을 한 가지씩 더해 주시면 사진이 환해집니다.',
        ],
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '올봄을 떠올릴 때마다 이날의 얼굴들도 같이 떠오를 것 같아요. 민성·아현 드림',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-3',
    poster: {
      filename: 'wedding_03',
      fontFamilies: [
        'Pretendard',
        'Allura',
        'Oswald',
        'SUIT',
      ],
    },
    bgmId: 'where-the-vows-bloom',
    name: '선라이트 가든',
    venue: '세빛섬 · 가빛섬 야외 정원',
    venueAddress: '서울 서초구 올림픽대로 2085-14',
    venueLat: 37.511847,
    venueLng: 126.995187,
    description: '햇살과 초록을 담은, 자연스러운 가든 세리머니.',
    palette: ['#F7F7EB', '#5C6541', '#434B36'],
    eyebrow: 'A DAY IN OUR GARDEN',
    heading: '정원에서 혼인 서약을 나눕니다',
    message: [
      '꽃길 끝에 작은 식탁을 차립니다. 서약을 들으신 뒤 천천히 식사까지 함께해 주세요.',
    ],
    sectionStyle: 'outlined',
    sections: [
      {
        component: 'picture',
        title: '나무 그늘 아래 차린 식탁',
        image: SHOWCASE_PHOTOS.gardenTable,
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'timeline',
        title: '정원의 오후',
        items: [
          { time: '14:40', title: '나무 그늘에서 웰컴 티' },
          { time: '15:00', title: '꽃길 입장과 서약' },
          { time: '15:40', title: '정원 식탁으로 이동' },
        ],
      },
      {
        component: 'calendar',
        title: '가든 세리머니',
        template: 'calendarType8',
      },
      { component: 'place', title: '정원 입구', detail: '1층 안내 데스크 앞' },
      {
        component: 'transportation',
        title: '섬으로 오시는 길',
        subwayStation: '신반포역',
        subwayExit: '4번 출구',
        subwayWalk:
          '신반포역 4번 출구에서 한강공원으로 내려와 세빛섬 방향으로 도보 약 25분입니다. 예식 한 시간 전부터 가빛섬 입구까지 셔틀을 운행합니다.',
        parkingHours:
          '세빛섬 주차장을 이용하시고, 접수대에서 차량 번호를 말씀해 주세요.',
      },
      {
        component: 'mealMenu',
        title: '정원의 식탁',
        subtitle: 'Garden Lunch',
        style: 'garden',
        courses: [
          { name: '첫 접시', dishes: ['허브를 곁들인 토마토'] },
          { name: '메인', dishes: ['레몬을 곁들인 구운 닭과 채소'] },
        ],
      },
      {
        component: 'wreath',
        title: '정원의 꽃으로 충분합니다',
        declineMessage:
          '꽃길을 따라 자란 꽃들로 예식장을 꾸몄습니다. 축하 화환은 정중히 사양합니다.',
      },
      {
        component: 'dressCode',
        title: '정원에 어울리는 차림',
        colors: ['#C9D3B4', '#F5F1E3', '#8A8F6E'],
        guidelines: [
          '잔디와 데크를 걸어요. 굽이 낮고 바닥이 넓은 신발을 신어 주세요.',
          '해가 지면 한강 바람이 차가워요. 가벼운 겉옷을 하나 챙겨 주세요.',
        ],
      },
      {
        component: 'faq',
        title: '정원에 오시기 전에',
        items: [
          {
            question: '어떤 신발이 편할까요?',
            answer: '잔디 위를 걸어요. 굽이 낮고 바닥이 넓은 신발이 편합니다.',
          },
          {
            question: '비가 오면 어디로 가나요?',
            answer:
              '같은 건물 1층 실내홀에서 만나요. 정원 입구에서 안내해 드릴게요.',
          },
        ],
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '식탁에 앉아 인사드리지 못한 분들을 위해 계좌를 남겨 둡니다. 마음만으로도 충분합니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '식사가 끝나도 서두르지 마세요. 나무 그늘에서 한 분씩 뵙고 싶습니다.',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-4',
    poster: {
      filename: 'wedding_04',
      fontFamilies: [
        'Pretendard',
        'Italianno',
        'SUIT',
      ],
    },
    bgmId: 'softly-we-begin',
    name: '로맨틱 레터',
    venue: '그랜드 인터컨티넨탈 서울 파르나스 · 그랜드볼룸',
    venueAddress: '서울 강남구 테헤란로 521',
    venueLat: 37.5088823,
    venueLng: 127.0608141,
    description: '크림빛 종이 위에 정성껏 적어 내려간 초대의 편지.',
    palette: ['#FAF7F2', '#806353', '#51443D'],
    eyebrow: 'WITH ALL OUR LOVE',
    heading: '소중한 당신께',
    message: [
      '이 편지를 쓰며 가장 먼저 당신의 얼굴을 떠올렸습니다. 저희가 한 가족이 되는 날, 꼭 모시고 싶어요.',
    ],
    sectionStyle: 'paper',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '봉투를 닫기 전에',
        image: SHOWCASE_PHOTOS.letterPaper,
        caption: '말로는 쑥스러웠던 감사 인사도 함께 담았습니다.',
      },
      {
        component: 'gallery',
        title: '편지에 동봉한 사진',
        template: 'galleryType1',
        ratio: '3:4',
        images: [SHOWCASE_PHOTOS.letterRings, SHOWCASE_PHOTOS.classicEnvelope],
      },
      {
        component: 'interview',
        title: '처음 건넨 편지',
        question: '첫 편지에는 무슨 말을 썼나요?',
        answer:
          '아현이 감기에 걸렸을 때 민성이 죽 통에 쪽지를 붙였어요. 다 먹으면 냉장고에 귤도 있다는 말. 아직 서랍 안에 있어요.',
        image: SHOWCASE_PHOTOS.letterRings,
      },
      {
        component: 'calendar',
        title: '편지에 적어 둔 날',
        template: 'calendarType7',
      },
      {
        component: 'notice',
        title: '답장을 남기는 자리',
        heading: '로비의 작은 우편함',
        message:
          '준비한 엽서에 이름과 축하 한 줄을 적어 넣어 주세요. 신혼집에 돌아가 천천히 읽겠습니다.',
        preset: 'time',
      },
      { component: 'place', title: '기다리고 있을 곳', detail: '호텔 2층' },
      {
        component: 'transportation',
        title: '파르나스로 오시는 길',
        subwayStation: '삼성역',
        subwayExit: '5번 출구',
        subwayWalk:
          '삼성역 5번 출구에서 지하 연결통로로 호텔 로비까지 도보 4분입니다. 엘리베이터로 2층에 오르면 그랜드볼룸입니다.',
        parkingHours:
          '호텔 지하 주차장을 이용하시고, 접수대에서 차량 번호를 등록해 주세요.',
      },
      {
        component: 'mealMenu',
        title: '편지 곁의 찻상',
        subtitle: 'Tea & Sweets',
        style: 'classic',
        courses: [
          { name: '차', dishes: ['따뜻한 캐모마일'] },
          { name: '다과', dishes: ['레몬 마들렌과 버터 쿠키'] },
        ],
      },
      {
        component: 'wreath',
        title: '축하 화환 안내',
        declineMessage:
          '화환 대신 손글씨 한 줄을 부탁드려요. 두고두고 꺼내 읽을게요.',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '찾아오시는 길이 멀어 마음만 전하고 싶으신 분들을 위해 계좌를 적어 둡니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '와 주시면 손을 잡고 직접 인사드릴게요. 사랑을 담아, 민성·아현 올림',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-5',
    poster: {
      filename: 'wedding_05',
      fontFamilies: [
        'Pretendard',
        'Jost',
        'SUIT',
        'Oswald',
        'Pathway Gothic One',
      ],
    },
    bgmId: 'toward-tomorrow',
    name: '오거스트 에디토리얼',
    venue: '페어몬트 앰배서더 서울 · 그랜드 볼룸',
    venueAddress: '서울 영등포구 여의대로 108',
    venueLat: 37.5251539,
    venueLng: 126.929072,
    font: 'SUIT',
    description: '선명한 날짜와 여백이 만드는 현대적인 웨딩 에디토리얼.',
    palette: ['#FFFFFF', '#344E57', '#394348'],
    eyebrow: 'SAVE OUR DATE · 08.11',
    heading: '소중한 날을 비워 주세요',
    message: [
      '여름 한가운데서 저희가 결혼합니다. 가장 반가운 얼굴들과 그날을 함께하고 싶습니다.',
    ],
    sectionStyle: 'plain',
    sections: [
      { component: 'calendar', title: '예식 일시', template: 'calendarType5' },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'gallery',
        title: '8월호 화보',
        template: 'galleryType6',
        ratio: '3:4',
        images: [
          SHOWCASE_PHOTOS.augustWatermelon,
          SHOWCASE_PHOTOS.augustCurtain,
          SHOWCASE_PHOTOS.augustFruit,
        ],
      },
      {
        component: 'interview',
        title: '한 문장 인터뷰',
        question: '함께 처음 맞는 여름, 무엇을 하고 싶나요?',
        answer:
          '수박 한 통을 사서 냉장고에 넣어 두고, 친구들이 들를 때마다 한 조각씩 내주고 싶어요.',
        image: SHOWCASE_PHOTOS.augustFlowers,
      },
      {
        component: 'timeline',
        title: '오후의 프로그램',
        items: [
          { time: '14:40', title: '로비에서 인사' },
          { time: '15:00', title: '서약과 축가' },
          { time: '16:00', title: '리셉션' },
        ],
      },
      {
        component: 'dressCode',
        title: '표지 화보의 색',
        colors: ['#344E57', '#E7E1D5', '#A8B8B9'],
        guidelines: [
          '화보 촬영은 로비와 루프톱에서 진행해요. 청록이나 크림, 회색 계열을 하나씩 더해 주시면 사진이 잘 어울립니다.',
        ],
      },
      {
        component: 'mealMenu',
        title: '리셉션 메뉴',
        subtitle: 'August Issue',
        style: 'tasting',
        courses: [
          { name: '한입 요리', dishes: ['토마토와 바질 타르트'] },
          { name: '디저트', dishes: ['바닐라 아이스크림과 자두'] },
        ],
      },
      {
        component: 'place',
        title: '그랜드볼룸으로 오시는 길',
        detail: '호텔 3층',
      },
      {
        component: 'transportation',
        title: '여의도로 오시는 길',
        subwayStation: '여의도역',
        subwayExit: '3번 출구',
        subwayWalk:
          '여의도역 3번 출구에서 지하 보도를 따라 도보 약 12분입니다. 비가 오는 날에는 보도로 계속 이어집니다.',
        parkingHours:
          '예식 참석 차량은 호텔 지하 주차장을 두 시간 무료로 이용하실 수 있습니다.',
        alternativeParking: '귀가 전 1층 로비에서 차량 번호를 등록해 주세요.',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'notice',
        title: '8월호 촬영 안내',
        heading: '루프톱에서 단체 사진',
        message:
          '리셉션이 끝나면 루프톱으로 올라가 한 장씩 찍어요. 해가 지기 전 20분이 가장 예쁜 빛입니다.',
        preset: 'shooting',
      },
      {
        component: 'closingComment',
        message: '8월호의 마지막 사진은 여러분과 함께 찍겠습니다. 민성·아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-6',
    poster: {
      filename: 'wedding_06',
      fontFamilies: [
        'Pretendard',
        'Rosarivo',
        'Ruwudu',
        '고운 바탕',
      ],
    },
    bgmId: 'warm-hands-long-table',
    name: '콰이어트 프로미스',
    venue: '조선 팰리스 서울 강남 · 그랜드볼룸',
    venueAddress: '서울 강남구 테헤란로 231',
    venueLat: 37.5028999,
    venueLng: 127.0413106,
    description: '절제된 흑백과 세리프에 담긴 조용하고 깊은 마음.',
    palette: ['#FBFBF9', '#373737', '#505050'],
    eyebrow: 'WE ARE GETTING MARRIED',
    heading: '조용히 건네는 약속',
    message: [
      '서로의 이야기를 끝까지 듣는 사람이 되겠습니다. 저희가 그 약속을 나누는 자리에 함께해 주세요.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'coupleIntroduction',
        title: '서약하는 두 사람',
        story:
          '먼저 일어난 사람이 물을 올리고, 늦게 오는 사람을 기다리는 저녁을 오래 지켜 가겠습니다.',
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '서약을 쓰던 밤',
        image: SHOWCASE_PHOTOS.quietCups,
        caption:
          '한 문장씩 고쳐 쓰다가 둘 다 같은 말을 남겼습니다. 잘 듣고, 자주 웃자고요.',
      },
      { component: 'calendar', title: '예식 일시' },
      {
        component: 'myFamilyWedding',
        title: '두 사람을 키운 가족',
        groomFamilySuffix: '의 아들 민성',
        brideFamilySuffix: '의 딸 아현',
        groomFamily: [
          { relation: '아버지', name: '박정호' },
          { relation: '어머니', name: '이선영' },
        ],
        brideFamily: [
          { relation: '아버지', name: '김도현' },
          { relation: '어머니', name: '최은주' },
        ],
      },
      {
        component: 'mealMenu',
        title: '서약 뒤의 저녁',
        subtitle: 'Quiet Dinner',
        style: 'minimal',
        courses: [
          {
            name: '따뜻한 접시',
            dishes: ['버섯 수프와 구운 빵'],
          },
          {
            name: '마지막 잔',
            dishes: ['배와 꿀을 곁들인 차'],
          },
        ],
      },
      {
        component: 'wreath',
        title: '마음만 전해 주세요',
        declineMessage:
          '작은 예식이라 축하 화환은 사양합니다. 두 사람이 서약을 읽는 순간 함께 앉아 주시면 기쁘겠습니다.',
      },
      { component: 'place', title: '예식 장소', detail: '호텔 2층' },
      {
        component: 'transportation',
        title: '조용한 오후로 오시는 길',
        subwayStation: '역삼역',
        subwayExit: '3번 출구',
        subwayWalk:
          '역삼역 3번 출구에서 테헤란로를 따라 도보 약 10분입니다. 호텔 로비에서 2층으로 안내해 드립니다.',
        parkingHours:
          '호텔 지하 주차장에 세우시고, 접수대에서 차량 번호를 알려 주세요.',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '작은 예식이라 자리를 따로 만들지 못했습니다. 멀리서 축하해 주시는 마음은 이곳으로 받겠습니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '조용한 예식이라',
        items: [
          {
            question: '아이와 함께 가도 괜찮을까요?',
            answer:
              '물론입니다. 다만 서약 낭독 동안에는 조용히 앉아 주시면 두 사람이 마음을 다해 읽을 수 있어요.',
          },
        ],
      },
      {
        component: 'afterParty',
        title: '서약 뒤의 식탁',
        venue: '호텔 2층 라운지',
        dateTime: '예식 후 오후 4시',
        description: '두 사람이 테이블을 돌며 직접 인사드리겠습니다.',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-7',
    poster: {
      filename: 'wedding_07',
      fontFamilies: [
        'Barlow Condensed',
        'Pretendard',
        'Qwigley',
        'Pathway Gothic One',
        'Noto Sans KR',
      ],
    },
    bgmId: 'memory-in-motion',
    name: '아워 서머 필름',
    venue: '파크 하얏트 서울 · 그랜드 볼룸',
    venueAddress: '서울 강남구 테헤란로 606',
    venueLat: 37.5085791,
    venueLng: 127.0641676,
    font: '고운 바탕',
    description: '초록 언덕과 파란 하늘, 한 편의 여름 영화 같은 날.',
    palette: ['#EFF5F2', '#426A64', '#344D46'],
    eyebrow: 'OUR SUMMER, OUR FOREVER',
    heading: '우리 여름의 다음 장면',
    message: [
      '들판에서 해가 질 때까지 걷던 여름을 기억합니다. 다음 장면에는 여러분도 함께였으면 좋겠습니다.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'gallery',
        title: '여름 필름, 세 컷',
        template: 'galleryType7',
        ratio: '3:4',
        images: [
          SHOWCASE_PHOTOS.summerField,
          SHOWCASE_PHOTOS.summerWildflowers,
          SHOWCASE_PHOTOS.summerRoad,
        ],
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'interview',
        title: '사진 밖의 이야기',
        question: '세 컷 중 가장 오래 기다린 장면은요?',
        answer:
          '언덕 위에 해가 걸린 순간이요. 자리를 잡고 기다리다가 둘 다 풀밭에 누워 버렸어요.',
        image: SHOWCASE_PHOTOS.summerPicnic,
      },
      { component: 'calendar', title: '상영일처럼 기다린 날' },
      {
        component: 'timeline',
        title: '그날의 세 장면',
        items: [
          { time: '14:40', title: '로비에서 인사' },
          { time: '15:00', title: '두 사람의 입장' },
          { time: '15:45', title: '엔딩 크레디트 대신 단체 사진' },
        ],
      },
      {
        component: 'mealMenu',
        title: '상영 뒤의 식탁',
        subtitle: 'Summer Table',
        style: 'garden',
        courses: [
          { name: '첫 장면', dishes: ['토마토와 복숭아 샐러드'] },
          { name: '메인', dishes: ['허브 로스트 치킨과 구운 채소'] },
          { name: '엔딩', dishes: ['바닐라 아이스크림'] },
        ],
      },
      {
        component: 'dressCode',
        title: '여름 필름의 색',
        colors: ['#426A64', '#DCE7D8', '#F0E6D2'],
        guidelines: [
          '초록과 크림, 두 가지 색을 맞춰 입으면 사진이 한 편의 영화처럼 남습니다. 린넨 소재를 추천해요.',
        ],
      },
      { component: 'place', title: '예식이 열리는 곳', detail: '호텔 2층' },
      {
        component: 'transportation',
        title: '초록 언덕으로 오시는 길',
        subwayStation: '삼성역',
        subwayExit: '3번 출구',
        subwayWalk:
          '삼성역 3번 출구에서 도보 3분입니다. 호텔 2층으로 올라오시면 그랜드 볼룸이 나옵니다.',
        parkingHours:
          '지하에 주차한 뒤 예식 접수대에 차 번호를 알려 주시면 등록해 드려요.',
      },
      {
        component: 'notice',
        title: '예식 뒤 포토 타임',
        heading: '사진에 함께해 주세요',
        message:
          '서약을 마친 뒤 홀 앞에서 한 장씩 찍을게요. 휴대폰 카메라도 환영합니다.',
        preset: 'shooting',
      },
      {
        component: 'afterParty',
        title: '촬영이 끝나면',
        venue: '호텔 2층 연회장',
        dateTime: '단체 사진을 찍은 뒤',
        description:
          '같은 테이블에 둘러앉아 방금 찍은 사진들을 같이 보려고 합니다.',
      },
      {
        component: 'closingComment',
        message: '우리의 여름 영화에 얼굴을 빌려 주셔서 고맙습니다. 민성·아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-8',
    poster: {
      filename: 'wedding_08',
      fontFamilies: [
        'Pretendard',
        'DM Serif Display',
        '나눔 스퀘어 네오',
      ],
    },
    bgmId: 'slow-burn-tonight',
    name: '앰버 시티',
    venue: '인터컨티넨탈 서울 코엑스 · 하모니 볼룸',
    venueAddress: '서울 강남구 봉은사로 524',
    venueLat: 37.5126864,
    venueLng: 127.0574219,
    font: 'SUIT',
    description: '도시의 깊은 색과 앰버 포인트로 완성한 시크한 초대.',
    palette: ['#F6F2EB', '#95622D', '#494037'],
    eyebrow: 'LOVE IN THE CITY',
    heading: '도시 한가운데서 만나요',
    message: [
      '한낮의 예식이 끝나면 잔을 들고 조금 더 함께하고 싶습니다. 두 자리 모두 편히 들러 주세요.',
    ],
    sectionStyle: 'outlined',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'coupleIntroduction',
        title: '도시에서 만난 두 사람',
        story:
          '퇴근 시간이 자주 겹쳐 같은 골목을 걸었습니다. 어느 날부터는 먼저 도착한 쪽이 가로등 아래서 기다렸어요.',
      },
      {
        component: 'gallery',
        title: '해 질 무렵의 도시',
        template: 'galleryType7',
        ratio: '3:4',
        images: [
          SHOWCASE_PHOTOS.amberBar,
          SHOWCASE_PHOTOS.amberWindow,
          SHOWCASE_PHOTOS.amberGlass,
        ],
      },
      {
        component: 'afterParty',
        title: '예식 뒤의 건배',
        venue: '호텔 2층 앰버 라운지',
        dateTime: '예식 후 오후 4시',
        description:
          '앰버빛 라운지에서 웰컴 드링크와 작은 접시 요리를 나눕니다.',
      },
      {
        component: 'mealMenu',
        title: '라운지의 첫 잔',
        subtitle: 'Amber Hour',
        style: 'artDeco',
        courses: [
          {
            name: '잔을 들 때',
            dishes: ['오렌지 진저 에이드', '시트러스 하이볼'],
          },
          { name: '함께 먹을 것', dishes: ['치즈와 올리브 꼬치'] },
        ],
      },
      { component: 'calendar', title: '예식 시작' },
      {
        component: 'timeline',
        title: '도시의 오후 일정',
        items: [
          { time: '15:00', title: '하모니 볼룸 예식' },
          { time: '15:40', title: '로비에서 기념사진' },
          { time: '16:00', title: '앰버 라운지 건배' },
        ],
      },
      { component: 'place', title: '예식과 리셉션', detail: '호텔 2층' },
      {
        component: 'dressCode',
        title: '라운지의 색',
        colors: ['#945B32', '#C59D73', '#323238'],
        guidelines: [
          '사진에 따뜻한 색을 담고 싶은 분은 브라운 포인트를 더해 주세요. 예식 때 입은 옷 그대로 오셔도 좋아요.',
        ],
      },
      {
        component: 'transportation',
        title: '지하철로 오시면',
        subwayStation: '봉은사역',
        subwayExit: '6번 출구',
        subwayWalk:
          '봉은사역 6번 출구에서 봉은사로를 따라 도보 약 6분입니다. 호텔에 도착하시면 로비에서 2층으로 올라와 주세요.',
        parkingHours:
          '호텔 지하 주차장을 이용하시고, 라운지 입구에서 차량 번호를 등록해 주세요.',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '자리에 오지 못하더라도 마음은 충분히 받고 있습니다. 계좌는 참고로만 봐 주세요.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message: '해 질 무렵 라운지에서 한 번 더 인사드릴게요. 민성·아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-9',
    poster: {
      filename: 'wedding_09',
      fontFamilies: [
        'Pretendard',
        'Sora',
        'Mrs Saint Delafield',
        'Manrope',
        'LINESeedKR',
      ],
    },
    bgmId: 'tea-for-two-gently',
    name: '위켄드 인 러브',
    venue: '더 리버사이드 호텔 서울 · 그랜드볼룸',
    venueAddress: '서울 서초구 강남대로107길 6',
    venueLat: 37.518644,
    venueLng: 127.0181008,
    font: 'SUIT',
    description: '산책처럼 편안하고, 여행처럼 설레는 우리의 초대.',
    palette: ['#FFFFFF', '#5B7059', '#3E483C'],
    eyebrow: 'A WALK TO REMEMBER',
    heading: '우리랑 조금 걸을래요?',
    message: [
      '함께 걷다 보면 늘 길이 짧게 느껴졌어요. 이번에는 식이 끝나고 여러분과도 느긋하게 걷고 싶습니다.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'interview',
        title: '둘이 가장 좋아하는 데이트',
        question: '둘이 자주 가는 곳이 있나요?',
        answer:
          '토요일 아침이면 집 앞 빵집까지 걸어요. 돌아오는 길에는 빵이 꼭 하나씩 줄어 있어요.',
        image: SHOWCASE_PHOTOS.weekendBakery,
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'gallery',
        title: '산책하다 멈춘 자리',
        template: 'galleryType7',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.weekendPath, SHOWCASE_PHOTOS.weekendBench],
      },
      { component: 'calendar', title: '우리의 만남' },
      {
        component: 'mealMenu',
        title: '한 바퀴 걷기 전의 식사',
        subtitle: 'Weekend Lunch',
        style: 'bistro',
        courses: [
          { name: '따뜻한 접시', dishes: ['허브 치킨과 구운 감자'] },
          { name: '후식', dishes: ['레몬 케이크'] },
        ],
      },
      { component: 'place', title: '산책의 출발점', detail: '호텔 3층' },
      {
        component: 'transportation',
        title: '신사역에서 걸어오시면',
        subwayStation: '신사역',
        subwayExit: '4번 출구',
        subwayWalk:
          '신사역 4번 출구에서 강남대로107길로 들어와 도보 약 7분입니다. 길을 따라 걸으면 강변 산책로가 먼저 보입니다.',
        parkingHours:
          '호텔 지하에 주차하신 분은 돌아가시기 전에 접수대에서 주차 등록을 해 주세요.',
      },
      {
        component: 'notice',
        title: '걷기 좋은 신발',
        heading: '앞마당 산책 안내',
        message:
          '식사 후 앞마당을 한 바퀴 돌 예정이에요. 굽이 낮은 신발이면 더 편합니다.',
        preset: 'clothes',
      },
      {
        component: 'afterParty',
        title: '식후에 가볍게 한 바퀴',
        venue: '호텔 앞 강변 산책로',
        dateTime: '식사 후',
        description: '시간 되시는 분들과 앞마당을 걸으며 인사 나눌게요.',
      },
      {
        component: 'faq',
        title: '함께 걸으실 분께',
        items: [
          {
            question: '산책은 얼마나 걸리나요?',
            answer:
              '앞마당을 천천히 돌아오는 10분 코스예요. 중간 벤치에서 기다리셔도 좋습니다.',
          },
        ],
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '같이 걷지 못해도 마음은 같은 자리에 있습니다. 두 사람의 계좌를 남겨 둡니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '천천히 오셔도 됩니다. 도착하면 꼭 알려 주세요, 밖으로 나가서 같이 걸을게요. 민성·아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-10',
    poster: {
      filename: 'wedding_11',
      fontFamilies: [
        'Pretendard',
        'Permanent Marker',
        'Kalam',
        'LINESeedKR',
      ],
    },
    bgmId: 'lemonade-swing',
    name: '러브 온 더 스트리트',
    date: '2026-03-03',
    venue: '노보텔 앰배서더 서울 강남 · 그랜드볼룸',
    venueAddress: '서울 강남구 봉은사로 130',
    venueLat: 37.5055121,
    venueLng: 127.0289196,
    font: 'SUIT',
    description: '자유로운 레드 레터링처럼, 우리다운 경쾌한 시작.',
    palette: ['#FFFCF8', '#C8463D', '#413A35'],
    eyebrow: 'LOVE, JUST THE WAY WE ARE',
    heading: '거리에서처럼 편하게',
    message: [
      '특별한 날에도 우리답게 웃고 싶어요. 좋아하는 차림으로 와서 함께 건배해 주세요.',
    ],
    sectionStyle: 'rounded',
    sections: [
      {
        component: 'dressCode',
        title: '오늘의 포인트 컬러',
        colors: ['#B52A36', '#E89A98', '#263335'],
        guidelines: [
          '운동화도 좋아요. 빨간 양말이나 작은 액세서리 하나면 충분해요.',
        ],
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '신발부터 편하게',
        image: SHOWCASE_PHOTOS.streetSneakers,
        caption:
          '운동화도 좋아요. 계단이 조금 있으니 발이 편한 신발이면 더 좋습니다.',
      },
      {
        component: 'interview',
        title: '민성과 아현에게 한 질문',
        question: '입장할 때 꼭 하고 싶은 일이 있나요?',
        answer:
          '눈이 마주치는 친구에게 손을 흔들기로 했어요. 앞자리든 뒷자리든 우리를 보면 먼저 흔들어 주세요.',
        image: SHOWCASE_PHOTOS.streetBistro,
      },
      { component: 'calendar', title: '우리가 결혼하는 날' },
      {
        component: 'timeline',
        title: '오늘의 순서',
        items: [
          { time: '14:40', title: '로비에서 하이파이브' },
          { time: '15:00', title: '커플 입장' },
          { time: '15:40', title: '친구들과 단체 사진' },
        ],
      },
      { component: 'place', title: '함께 모일 홀', detail: '호텔 2층' },
      {
        component: 'transportation',
        title: '신논현역에서 걸어오시면',
        subwayStation: '신논현역',
        subwayExit: '6번 출구',
        subwayWalk:
          '신논현역 6번 출구에서 봉은사로를 따라 도보 약 8분입니다. 빨간 간판이 보이면 호텔 입구입니다.',
        parkingHours:
          '호텔 지하 주차장을 이용하시고, 접수대에서 차량 번호를 알려 주세요.',
      },
      {
        component: 'afterParty',
        title: '서약 뒤의 작은 파티',
        venue: '호텔 1층 라운지',
        dateTime: '오후 4시부터',
        description:
          '음악을 들으며 첫 잔을 나눠요. 무알코올 음료도 준비합니다.',
      },
      {
        component: 'mealMenu',
        title: '건배 옆에 놓을 핑거푸드',
        subtitle: 'Street Bites',
        style: 'bistro',
        courses: [
          { name: '짭짤하게', dishes: ['미니 버거와 감자튀김'] },
          { name: '달콤하게', dishes: ['딸기 한입 타르트'] },
        ],
      },
      {
        component: 'notice',
        title: '우리의 포토월',
        heading: '빨간 글씨 앞에서 한 컷',
        message:
          '라운지 입구에 작은 포토월을 세워 둘게요. 두 사람 이름 옆에 서서 마음껏 찍어 주세요.',
        preset: 'shooting',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '와서 같이 웃어 주시는 것만으로 충분해요. 멀리서 축하하실 분들을 위해 계좌만 열어 둘게요.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '편한 옷, 편한 신발, 편한 얼굴로 오세요. 기다리고 있을게요. 민성·아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-11',
    poster: {
      filename: 'wedding_12',
      fontFamilies: [
        'Pretendard',
        'Prata',
        'TenorSans',
        'Noto Serif KR',
      ],
    },
    bgmId: 'where-the-vows-bloom',
    name: '포레스트 서약',
    venue: '아침고요수목원 · 하경정원',
    venueAddress: '경기 가평군 상면 수목원로 432',
    venueLat: 37.7439678,
    venueLng: 127.3524864,
    description: '짙은 숲의 고요함과 따뜻한 빛을 담은 서정적인 웨딩.',
    palette: ['#F4F3EB', '#4F5C42', '#444B3B'],
    eyebrow: 'ROOTED IN LOVE',
    heading: '나무 아래서 나누는 서약',
    message: [
      '숲길을 걷다 서로의 곁이 가장 편안하다는 걸 알았습니다. 그 길의 첫 하객이 되어 주세요.',
    ],
    sectionStyle: 'paper',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'coupleIntroduction',
        title: '함께 뿌리내릴 두 사람',
        story:
          '계절이 바뀌면 같은 나무를 보러 가요. 오래 곁에 서 있는 마음을 배우는 중입니다.',
      },
      {
        component: 'picture',
        title: '숲에서 고른 한 장',
        image: SHOWCASE_PHOTOS.forestPath,
        caption: '나란히 걷다가 뒤를 돌아본 순간을 남겼습니다.',
      },
      {
        component: 'timeline',
        title: '숲에서 보내는 오후',
        items: [
          {
            time: '14:40',
            title: '가든홀 입구에서 인사',
          },
          {
            time: '15:00',
            title: '나무 아래에서 서약',
          },
          {
            time: '15:40',
            title: '숲 식탁으로 이동',
          },
        ],
      },
      {
        component: 'calendar',
        title: '서약의 오후',
        template: 'calendarType4',
      },
      {
        component: 'place',
        title: '가든홀 입구',
        detail: '매표소에서 안내 표지를 따라오세요',
      },
      {
        component: 'transportation',
        title: '숲으로 오시는 길',
        shuttleStop:
          '청평역 1번 출구 앞에서 수목원 입구까지 예식 셔틀을 운행합니다.',
        shuttleInterval: '예식 한 시간 전부터 20분 간격',
        parkingHours:
          '수목원 주차장을 무료로 이용하실 수 있습니다. 입구에서 가든홀까지 안내해 드립니다.',
      },
      {
        component: 'faq',
        title: '숲길을 걸으실 때',
        items: [
          {
            question: '유모차로도 들어갈 수 있나요?',
            answer:
              '정문 오른쪽의 포장된 길을 이용해 주세요. 같은 가든홀 입구까지 이어집니다.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '숲에서 나누는 식사',
        subtitle: 'Forest Table',
        style: 'ivy',
        courses: [
          { name: '따뜻한 접시', dishes: ['버섯 크림수프와 바게트'] },
          { name: '마지막 한 입', dishes: ['배와 꿀을 곁들인 타르트'] },
        ],
      },
      {
        component: 'wreath',
        title: '꽃 대신 건네실 인사',
        declineMessage:
          '가든홀 주변의 나무와 풀꽃을 그대로 두고 싶습니다. 화환은 정중히 사양합니다.',
      },
      {
        component: 'dressCode',
        title: '숲길에 어울리는 차림',
        colors: ['#4F5C42', '#EDE8D8', '#8C7A5E'],
        guidelines: [
          '숲을 지나 나무 데크까지 걸어오셔야 해요. 굽이 가는 구두는 데크 틈에 낄 수 있어요.',
          '해가 지면 기온이 떨어져요. 가벼운 겉옷을 꼭 챙겨 주세요.',
        ],
      },
      {
        component: 'closingComment',
        message:
          '숲이 조용해지는 시간에 맞춰 서약을 읽겠습니다. 오시는 길 편하게 오세요. 민성·아현',
      },
    ],
  },
  {
    ...seminar,
    id: 'showcase-12',
    poster: {
      filename: 'seminar_01',
      fontFamilies: [
        'Anton',
        'Bebas Neue',
        'LINESeedKR',
        'IBM Plex Sans',
        'Pretendard',
      ],
    },
    bgmId: 'toward-tomorrow',
    name: '볼드 비즈니스',
    description: '큰 질문과 선명한 인사이트를 담은 대담한 컨퍼런스.',
    palette: ['#F2F6FF', '#245BC6', '#253C5E'],
    eyebrow: 'ANNUAL BUSINESS CONFERENCE',
    heading: '올해의 비즈니스 컨퍼런스에 초대합니다',
    message: [
      'Andrew Jackson과 시장 변화에 대응한 팀들의 선택을 살펴봅니다. 오후 강연과 네트워킹에 함께해 주세요.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'timeline',
        title: '컨퍼런스 프로그램',
        items: [
          { time: '14:30', title: '등록 및 자료 수령' },
          {
            time: '15:00',
            title: '기조 강연',
            description: '시장이 바뀔 때 무엇을 먼저 바꿀까',
          },
          { time: '16:00', title: '네트워킹' },
        ],
      },
      {
        component: 'speakerInformation',
        title: '기조 강연자',
        name: 'Andrew Jackson',
        bio: '시장 신호를 읽고 팀의 우선순위를 다시 정했던 두 사례를 비교합니다. 어느 시점에 결정을 내렸는지 들어보세요.',
        image: SHOWCASE_PHOTOS.businessSpeaker,
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'notice',
        title: '입장 데스크',
        heading: '이름표와 프로그램 수령',
        message:
          '오후 2시 30분부터 로비에서 이름표를 드립니다. 뒷면에는 세션 순서와 네트워킹 장소가 적혀 있습니다.',
        preset: 'time',
      },
      { component: 'calendar', title: '컨퍼런스 일시' },
      { component: 'place', title: '메인 오디토리움' },
      {
        component: 'faq',
        title: '발표를 들으며',
        items: [
          {
            question: '질문은 어디에 남기나요?',
            answer:
              '좌석에 놓인 카드에 적어 주세요. 진행자가 강연 마지막에 모아서 연사에게 전합니다.',
          },
        ],
      },
      {
        component: 'sponsorshipInfomation',
        title: '행사를 함께 준비한 파트너',
        images: [
          templateImageUrl('07a04e245871bc0ceb2ddaab.png'),
          templateImageUrl('7c0a2e147feb024e10bf696d.png'),
        ],
      },
      {
        component: 'closingComment',
        message:
          '돌아가서 시도해 보고 싶은 아이디어 하나를 가져가시길 바랍니다. 컨퍼런스 운영팀',
      },
    ],
  },
  {
    ...seminar,
    id: 'showcase-13',
    poster: {
      filename: 'seminar_02',
      fontFamilies: [
        'Archivo',
        'Urbanist',
        'Paperlogy',
        'Pathway Gothic One',
      ],
    },
    bgmId: 'quiet-signal',
    name: '블루 호라이즌',
    description: '푸른 그라데이션처럼 넓어지는 생각과 연결의 가능성.',
    palette: ['#F2F6FC', '#345BC5', '#354566'],
    eyebrow: 'NEW PERSPECTIVES, NEW POSSIBILITIES',
    heading: '강연이 끝나면 옆 사람과 이야기를 나눕니다',
    message: [
      'Andrew Jackson의 발표에서 떠오른 질문을 가져오세요. 다른 팀에서 일하는 분들과 생각을 나눌 자리를 마련했습니다.',
    ],
    sectionStyle: 'rounded',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'speakerInformation',
        title: '테이블 대화의 첫 질문',
        name: 'Andrew Jackson',
        bio: '업계가 다른 두 팀이 같은 문제를 푼 사례를 소개합니다. 강연이 끝나면 여러분의 선택도 궁금합니다.',
        image: SHOWCASE_PHOTOS.horizonSpeakerStage,
      },
      { component: 'calendar', title: '포럼 일시' },
      {
        component: 'timeline',
        title: '포럼의 흐름',
        items: [
          { time: '14:40', title: '등록과 테이블 주제 확인' },
          { time: '15:00', title: '강연과 질의응답' },
          { time: '16:00', title: '라운지 대화' },
        ],
      },
      {
        component: 'afterParty',
        title: '자리를 옮겨 나누는 대화',
        venue: '오디토리움 앞 라운지',
        dateTime: '강연이 끝나는 오후 4시부터',
        description:
          '테이블마다 한 가지 화두를 놓습니다. 관심 있는 자리로 자유롭게 옮겨 주세요.',
      },
      {
        component: 'faq',
        title: '처음 오시는 분께',
        items: [
          {
            question: '혼자 와도 대화에 참여할 수 있나요?',
            answer:
              '입구에서 관심 있는 주제를 골라 주세요. 테이블 진행자가 첫 인사를 도와드립니다.',
          },
        ],
      },
      { component: 'place', title: '강연장과 라운지' },
      {
        component: 'mealMenu',
        title: '라운지 음료',
        subtitle: 'Networking Break',
        style: 'minimal',
        courses: [
          { name: '차가운 음료', dishes: ['레몬 탄산수'] },
          { name: '따뜻한 음료', dishes: ['드립커피와 루이보스 티'] },
        ],
      },
      {
        component: 'organizerInformation',
        title: '모임을 여는 팀',
        organizer: 'NextGrowth',
        message:
          '서로 다른 업계의 실무자가 한 테이블에 앉는 자리를 기획합니다.',
        image: templateImageUrl('aece02dcf22f2385259f6d2d.png'),
      },
    ],
  },
  {
    ...seminar,
    id: 'showcase-14',
    poster: {
      filename: 'seminar_03',
      fontFamilies: [
        'Clash Grotesk',
        'DM Sans',
        'G마켓 산스',
        'Source Sans 3',
      ],
    },
    bgmId: 'lemonade-swing',
    name: '오렌지 스파크',
    description: '따뜻한 에너지로 아이디어에 불을 켜는 크리에이티브 세션.',
    palette: ['#FFF6EA', '#A85223', '#5D402B'],
    eyebrow: 'IDEAS INTO ACTION',
    heading: '아이디어 하나를 가져가세요',
    message: [
      'Andrew Jackson과 함께 아이디어를 종이에 그리고, 짝과 바꿔 보며 한 번 더 다듬습니다. 스케치를 처음 해보는 분도 환영합니다.',
    ],
    sectionStyle: 'outlined',
    sections: [
      {
        component: 'timeline',
        title: '아이디어 워크숍',
        items: [
          {
            time: '15:00',
            title: '관찰하기',
            description: '요즘 일하면서 자주 마주친 불편을 씁니다.',
          },
          {
            time: '15:20',
            title: '그려 보기',
            description: '한 가지 해결책을 종이에 담습니다.',
          },
          { time: '15:45', title: '짝과 바꿔 읽기' },
        ],
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'speakerInformation',
        title: '함께 스케치할 진행자',
        name: 'Andrew Jackson',
        bio: 'Andrew Jackson이 관찰한 불편 하나를 그림으로 바꾸는 과정을 먼저 보여 드립니다. 그다음은 각자 가져온 사례를 펼칠 차례입니다.',
        image: SHOWCASE_PHOTOS.sparkSpeaker,
      },
      {
        component: 'notice',
        title: '워크숍 준비물',
        heading: '필기구 한 자루',
        message:
          '평소 쓰는 펜을 가져와 주세요. 스케치할 종이는 현장에서 나눠 드립니다.',
        preset: 'time',
        image: SHOWCASE_PHOTOS.sparkRoom,
      },
      {
        component: 'faq',
        title: '워크숍이 끝날 때',
        items: [
          {
            question: '내 스케치는 가져갈 수 있나요?',
            answer:
              '네. 짝이 남긴 메모와 스케치를 함께 챙겨 가세요. 다른 분의 작업을 촬영할 때는 먼저 동의를 구해 주세요.',
          },
        ],
      },
      { component: 'calendar', title: '워크숍 일시' },
      { component: 'place', title: '워크숍 장소' },
      {
        component: 'afterParty',
        title: '작업을 둘러보는 시간',
        venue: '오디토리움 앞 로비',
        dateTime: '워크숍이 끝나는 오후 4시부터',
        description:
          '벽에 붙인 스케치를 둘러보고, 만든 분께 직접 질문을 건네 보세요. 전시는 자유롭게 참여하실 수 있습니다.',
      },
      {
        component: 'closingComment',
        message:
          '완성한 스케치에 다음에 해 볼 실험 하나를 적어 두세요. 그 한 줄까지가 오늘의 작업입니다.',
      },
    ],
  },
  {
    ...seminar,
    id: 'showcase-15',
    poster: {
      filename: 'seminar_04',
      fontFamilies: [
        'Figtree',
        'Epilogue',
        'GothicA1',
      ],
    },
    bgmId: 'toward-tomorrow',
    name: '레드 임팩트',
    description: '강렬한 레드와 명확한 메시지로 전하는 새로운 움직임.',
    palette: ['#FFF4F2', '#B63335', '#563A3B'],
    eyebrow: 'MAKE YOUR NEXT MOVE',
    heading: '리더의 결정을 묻습니다',
    message: [
      '이번에는 청중의 질문에도 마이크를 엽니다. 지금 팀에서 풀고 싶은 문제를 한 가지 떠올려 오세요.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'speakerInformation',
        title: '무대에 오르는 연사',
        name: 'Andrew Jackson',
        bio: '전략을 실행에 옮길 때 리더가 마주하는 선택을 다룹니다. 발표 후에는 청중의 사례를 함께 살펴봅니다.',
        image: SHOWCASE_PHOTOS.redSpeaker,
      },
      {
        component: 'timeline',
        title: '마이크가 넘어가는 순서',
        items: [
          { time: '15:00', title: '기조 발표' },
          { time: '15:35', title: '좌석에서 질문 정리' },
          { time: '15:40', title: '객석 마이크 개방' },
        ],
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      { component: 'calendar', title: '강연 일시' },
      {
        component: 'picture',
        title: '질문이 시작되는 객석',
        image: SHOWCASE_PHOTOS.redSeats,
        caption:
          '질문하실 때는 자리에 앉아 손을 들어 주세요. 진행자가 마이크를 가져갑니다.',
      },
      {
        component: 'mealMenu',
        title: '강연 뒤의 커피',
        subtitle: 'Break & Coffee',
        style: 'minimal',
        courses: [
          {
            name: '쉬는 시간',
            dishes: ['드립커피', '보리차'],
          },
          {
            name: '곁들임',
            dishes: ['아몬드 비스코티'],
          },
        ],
      },
      { component: 'place', title: '강연장' },
      {
        component: 'faq',
        title: '라이브 질의응답',
        items: [
          {
            question: '질문은 언제 받나요?',
            answer:
              '발표 뒤에 객석 마이크를 돌립니다. 손을 들어 주시면 진행자가 찾아갑니다.',
          },
          {
            question: '질문을 미리 준비해야 하나요?',
            answer:
              '현장에서 떠오른 질문도 좋습니다. 한 분씩 말씀하실 수 있게 하나씩 부탁드립니다.',
          },
        ],
      },
      {
        component: 'organizerInformation',
        title: '질의응답을 진행하는 팀',
        organizer: 'NextGrowth',
        message:
          '객석 마이크와 발언 순서를 맡습니다. 말로 묻기 어려운 분은 입장 때 질문 카드를 받아 주세요.',
        image: templateImageUrl('aece02dcf22f2385259f6d2d.png'),
      },
    ],
  },
  {
    ...seminar,
    id: 'showcase-16',
    poster: {
      filename: 'seminar_05',
      fontFamilies: [
        'Poppins',
        'Heebo',
        '나눔 고딕',
      ],
    },
    bgmId: 'warm-hands-long-table',
    name: '웜 인사이트',
    description: '차분한 공간에서 깊이 나누는, 사람 중심의 비즈니스 대화.',
    palette: ['#F8F4EC', '#7B654B', '#50473B'],
    eyebrow: 'THOUGHTFUL CONVERSATIONS',
    heading: '커피 한 잔 놓고 이야기해요',
    message: [
      '따뜻한 커피와 작은 테이블을 준비했습니다. Andrew Jackson이 일을 하며 만난 사람들, 그리고 그들에게서 배운 이야기를 들려드립니다.',
    ],
    sectionStyle: 'paper',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'speakerInformation',
        title: '오늘의 대화 상대',
        name: 'Andrew Jackson',
        bio: '팀의 의견이 갈리던 날 한 동료가 건넨 질문에서 이야기를 시작합니다. 여러분이 기억하는 한마디도 들려주세요.',
        image: SHOWCASE_PHOTOS.warmConversationPair,
      },
      {
        component: 'mealMenu',
        title: '대화 곁의 커피',
        subtitle: 'Coffee Table',
        style: 'tasting',
        courses: [
          { name: '첫 잔', dishes: ['핸드드립 커피', '보리차'] },
          { name: '곁들임', dishes: ['아몬드 비스코티'] },
        ],
      },
      {
        component: 'place',
        title: '대화를 나눌 공간',
        detail: '입구에서 커피를 받아 편한 자리에 앉아 주세요.',
      },
      {
        component: 'timeline',
        title: '한 테이블의 오후',
        items: [
          { time: '14:45', title: '커피를 따르는 시간' },
          { time: '15:00', title: '연사의 이야기' },
          { time: '15:30', title: '서로의 한마디 나누기' },
        ],
      },
      { component: 'calendar', title: '오후의 만남' },
      {
        component: 'faq',
        title: '테이블에 앉기 전에',
        items: [
          {
            question: '꼭 돌아가며 발표해야 하나요?',
            answer:
              '편하게 듣기만 하셔도 좋습니다. 나누고 싶은 이야기가 생기면 그때 들려주세요.',
          },
        ],
      },
      {
        component: 'notice',
        title: '자리에 앉는 방법',
        heading: '이름표 없이 편하게',
        message:
          '입구에서 커피를 받고 아무 자리에나 앉아 주세요. 테이블마다 진행자가 첫 질문을 건넵니다.',
        preset: 'time',
      },
      {
        component: 'closingComment',
        message: '조금 일찍 오셔도 좋아요. 따뜻한 잔을 준비해 두겠습니다.',
      },
    ],
  },
  {
    ...birthday,
    id: 'showcase-17',
    poster: {
      filename: 'birthday_01',
      fontFamilies: [
        'Red Hat Display',
        'Pretendard',
        'BM Dohyeon',
        'M Plus 1',
        'ONE Mobile Title',
      ],
    },
    bgmId: 'lemonade-swing',
    name: '치어스 투 27',
    description: '가볍게 잔을 부딪치며 시작하는 스물일곱의 새로운 장.',
    palette: ['#FFFAF1', '#96702E', '#51462E'],
    eyebrow: 'CHEERS TO TWENTY-SEVEN',
    heading: '첫 잔은 같이 들어요',
    venue: '언오디너리',
    venueAddress: '서울 중구 수표로 48-17',
    venueLat: 37.5654675,
    venueLng: 126.9908707,
    venueTel: '010-9974-4817',
    message: [
      '스물일곱 생일에는 다 같이 모여 잔 부딪치는 소리를 듣고 싶어요. 빈손으로 와 주세요. 민혁 드림',
    ],
    sectionStyle: 'plain',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '잔을 맞댈 자리',
        image: SHOWCASE_PHOTOS.cheersGlasses,
        caption: '생일잔은 가볍고 잔 부딪치는 소리는 크게!',
      },
      {
        component: 'mealMenu',
        title: '첫 잔을 골라 주세요',
        subtitle: 'Birthday Drinks',
        style: 'bistro',
        courses: [
          {
            name: '건배할 때',
            dishes: ['시트러스 스프리츠', '무알코올 자몽 소다'],
          },
          { name: '곁들임', dishes: ['올리브와 치즈'] },
        ],
      },
      {
        component: 'calendar',
        title: '건배하는 시간',
        template: 'calendarType4',
      },
      {
        component: 'timeline',
        title: '우리의 건배 순서',
        items: [
          { time: '15:00', title: '첫 잔 고르기' },
          { time: '15:30', title: '스물일곱 초 불기' },
          { time: '16:00', title: '앉은 자리에서 느긋한 식사' },
        ],
      },
      {
        component: 'dressCode',
        title: '오늘의 색',
        colors: ['#D8A657', '#8C5A3C', '#FFF6E6'],
        guidelines: [
          '금색이나 갈색 포인트 하나면 사진이 잘 나와요. 편한 옷 그대로 오셔도 좋습니다.',
        ],
      },
      {
        component: 'place',
        title: '예약해 둔 테이블',
        detail:
          '문 앞에 생일 표지를 걸어 둘게요. 예약한 긴 테이블로 안내해 드립니다.',
      },
      {
        component: 'transportation',
        title: '을지로까지 오는 길',
        subwayLine: '2호선·3호선',
        subwayStation: '을지로3가역',
        subwayExit: '11번 출구',
        subwayWalk: '을지로3가역 11번 출구에서 을지로를 따라 도보 5분입니다.',
        busRoutes: '을지로3가 정류장에서 내리면 골목 입구가 바로 보여요.',
        parkingHours:
          '을지로 골목은 주차가 어려워요. 을지로 공영주차장을 이용하시고 5분 걸어오세요.',
      },
      {
        component: 'notice',
        preset: 'party',
        title: '선물은 마음만',
        heading: '잔 하나로 충분해요',
        message: '안주와 잔은 넉넉히 준비했어요. 손은 가볍게 오셔도 됩니다.',
      },
      {
        component: 'faq',
        title: '빈손으로 와도 될까?',
        items: [
          {
            question: '케이크나 선물을 가져갈까?',
            answer:
              '케이크는 이미 예약했어. 그날 같이 웃었던 얘기 하나만 들려줘!',
          },
          {
            question: '술을 못 마셔도 괜찮아?',
            answer:
              '무알코올 잔도 똑같이 준비했어. 건배 소리만 같이 내 주면 돼.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '네가 골라 준 첫 건배사가 올해 내 생일 소원이 될 것 같아. 민혁',
      },
    ],
  },
  {
    ...birthday,
    id: 'showcase-18',
    poster: {
      filename: 'birthday_02',
      fontFamilies: [
        'Tungsten Narrow',
        'MicrogrammaDExtended',
        'Saira Condensed',
        'BM Dohyeon',
      ],
    },
    bgmId: 'memory-in-motion',
    name: '마이 데이 포토',
    time: '15:00',
    description: '꾸밈없는 사진 한 장처럼, 편안하고 솔직한 생일 초대.',
    palette: ['#FBF6F0', '#8A5C3B', '#4F4135'],
    eyebrow: '27TH BIRTHDAY · FOR MINHYUK',
    heading: '휴대폰 속 사진 한 장만 골라 와',
    venue: '어니언 성수',
    venueAddress: '서울 성동구 아차산로9길 8',
    venueLat: 37.5447608,
    venueLng: 127.058199,
    venueTel: '070-4353-3238',
    message: [
      '작년 생일 사진을 넘겨 보다가 다들 보고 싶어졌어. 같이 찍은 사진 하나씩 골라 와. 케이크 먹으면서 그날 얘기도 듣고 싶어.',
    ],
    sectionStyle: 'paper',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'gallery',
        title: '작년 생일에 남긴 세 컷',
        images: [
          SHOWCASE_PHOTOS.dayPhotoPolaroid,
          SHOWCASE_PHOTOS.dayPhotoCake,
          SHOWCASE_PHOTOS.dayPhotoTable,
        ],
        template: 'galleryType5',
        ratio: '4:3',
      },
      {
        component: 'notice',
        title: '사진 교환하는 법',
        heading: '휴대폰 앨범에 한 장만 찜해 둬',
        message:
          '인화할 필요 없어. 차례가 오면 화면을 보여 주면서 사진을 찍은 날 얘기를 들려줘.',
        preset: 'shooting',
      },
      {
        component: 'calendar',
        title: '사진 찍는 날',
        template: 'calendarType3',
      },
      {
        component: 'mealMenu',
        title: '사진 보면서 먹을 것',
        subtitle: 'Photo Table',
        style: 'minimal',
        courses: [
          { name: '나눠 먹는 접시', dishes: ['치즈 샌드위치와 과일'] },
          { name: '디저트', dishes: ['초콜릿 생일 케이크'] },
        ],
      },
      {
        component: 'place',
        title: '모일 곳',
        detail:
          '성수 골목의 붉은 벽돌 건물 2층이에요. 창가 긴 테이블을 잡아 두었습니다.',
      },
      {
        component: 'transportation',
        title: '성수까지 오는 길',
        subwayLine: '2호선',
        subwayStation: '성수역',
        subwayWalk:
          '성수역에서 아차산로9길로 들어와 도보 10분입니다. 붉은 벽돌 건물이 보이면 2층으로 올라와 주세요.',
        busRoutes: '성수사거리 정류장에서 내리면 골목 입구가 가까워요.',
        parkingHours:
          '골목 안 주차는 어려워요. 성수 근처 공영주차장을 이용하시고 5분 걸어오세요.',
      },
      {
        component: 'timeline',
        title: '같이 남길 장면들',
        items: [
          { time: '15:00', title: '친구들 사진 구경' },
          { time: '15:30', title: '촛불 앞에서 단체 사진' },
          { time: '16:00', title: '사진 한 장씩 골라 주기' },
        ],
      },
      {
        component: 'dressCode',
        title: '사진에 남아도 괜찮은 옷',
        colors: ['#FBF6F0', '#8A5C3B', '#4F4135'],
        guidelines: [
          '평소 입던 옷 그대로 와. 다만 단체 사진은 창가에서 찍으니 너무 어두운 색은 피해 줘.',
        ],
      },
      {
        component: 'faq',
        title: '사진에 관해',
        items: [
          {
            question: '우리 사진은 어디에 올려?',
            answer:
              '그날 온 친구들끼리 먼저 나눌게. 밖에 올릴 사진은 사진 속 친구에게 물어보고 고르자.',
          },
          {
            question: '사진을 못 찾으면?',
            answer:
              '빈손으로 와도 돼. 그 자리에서 한 장 찍으면 그게 올해 사진이야.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '이번 사진에도 네 자리가 있었으면 좋겠어. 민혁이가',
      },
    ],
  },
  {
    ...birthday,
    id: 'showcase-19',
    poster: {
      filename: 'birthday_03',
      fontFamilies: [
        'Russo One',
        'Pretendard',
        'Clash Grotesk',
        'BM 한나는11살체',
        'Rajdhani',
      ],
    },
    bgmId: 'honey-in-blue',
    name: '핑크 케이크 클럽',
    font: 'LINESeedKR',
    description: '딸기 우유빛 핑크와 케이크처럼 달콤한 생일 파티.',
    palette: ['#FFF1F4', '#AD526E', '#68434E'],
    eyebrow: 'A LITTLE CAKE, A LOT OF LOVE',
    heading: '케이크 자를 때 같이 있어 줘',
    venue: '베니 케이크',
    venueAddress: '서울 마포구 동막로15길 17',
    venueLat: 37.5484909,
    venueLng: 126.9219406,
    venueTel: '010-4504-8814',
    message: [
      '딸기를 얹고 초를 꽂으면 우리 생일상이 완성돼요. 차 한 잔씩 들고 천천히 놀다 가세요.',
    ],
    sectionStyle: 'rounded',
    sections: [
      {
        component: 'mealMenu',
        title: '오늘의 케이크와 차',
        subtitle: 'Cake & Tea',
        style: 'ribbon',
        courses: [
          { name: '케이크', dishes: ['딸기 생크림 케이크'] },
          { name: '차', dishes: ['따뜻한 얼그레이', '아이스 베리 티'] },
        ],
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '티 테이블을 차렸어요',
        image: SHOWCASE_PHOTOS.pinkCake,
        caption: '찻잔을 놓고 고깔모자도 하나씩 꺼내 뒀어요.',
      },
      {
        component: 'gallery',
        title: '케이크 두 접시',
        template: 'galleryType2',
        ratio: '1:1',
        images: [SHOWCASE_PHOTOS.pinkCake, SHOWCASE_PHOTOS.dayPhotoCake],
      },
      {
        component: 'dressCode',
        title: '작은 핑크 포인트',
        colors: ['#EEA9BD', '#C95775', '#FFF0E4'],
        guidelines: [
          '양말이나 머리핀에 분홍색 한 점이면 충분해요. 편한 차림도 환영해요.',
        ],
      },
      {
        component: 'calendar',
        title: '티 파티 시간',
        template: 'calendarType2',
      },
      {
        component: 'timeline',
        title: '케이크를 나누는 오후',
        items: [
          { time: '15:00', title: '취향대로 차 고르기' },
          { time: '15:20', title: '초를 불고 첫 조각 나누기' },
          { time: '15:45', title: '핑크 포인트 단체 사진' },
        ],
      },
      {
        component: 'place',
        title: '우리의 케이크 테이블',
        detail:
          '케이크 진열장 바로 옆 창가에 저희 자리가 있어요. 입구에서 성함을 알려 주시면 돼요.',
      },
      {
        component: 'transportation',
        title: '망원동까지 오는 길',
        subwayLine: '2호선·6호선',
        subwayStation: '합정역',
        subwayWalk:
          '합정역에서 망원동 방향으로 걸어 20분입니다. 케이크를 들고 걷기엔 멀어서 버스나 택시를 권해요.',
        busRoutes:
          '합정역에서 망원동 방면 버스로 5분, 동막로15길 입구에서 내려요.',
        parkingHours:
          '가게 앞엔 차 한 대만 들어가요. 자리가 차면 가까운 공영주차장에 세워 주세요.',
      },
      {
        component: 'notice',
        title: '선물은 마음만',
        heading: '케이크와 차로 충분해요',
        message:
          '딸기 케이크와 차를 넉넉히 준비했어요. 선물은 마음만 받을게요.',
        preset: 'party',
      },
      {
        component: 'faq',
        title: '디저트 한 조각 더',
        items: [
          {
            question: '먹기 어려운 재료가 있으면요?',
            answer:
              '케이크에는 우유, 달걀, 밀이 들어가요. 따로 드실 디저트가 필요하면 오기 전에 민혁에게 알려 주세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '마지막 조각은 접시에 남겨 두고, 다음에 또 만나요. 민혁이가',
      },
    ],
  },
  {
    ...birthday,
    id: 'showcase-20',
    poster: {
      filename: 'birthday_04',
      fontFamilies: [
        'Tungsten Narrow',
        'Dela Gothic One',
        'Exo2',
        '나눔 스퀘어',
      ],
    },
    bgmId: 'lemonade-swing',
    name: '트웬티 세븐 클럽',
    description: '커다란 숫자처럼 크게 웃고 싶은 스물일곱의 파티.',
    palette: ['#FFF5F7', '#9F4968', '#473A41'],
    eyebrow: 'INVITE YOU · TWENTY SEVEN',
    heading: '스물일곱의 플레이리스트',
    venue: '턴 다운 서비스',
    venueAddress: '서울 마포구 동교로50길 7',
    venueLat: 37.5637778,
    venueLng: 126.9265864,
    venueTel: '0507-1341-8605',
    message: [
      '올해는 축하 노래 뒤에 너희가 고른 곡을 듣고 싶어. 요즘 자주 듣는 한 곡의 제목을 기억해 와!',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'calendar',
        title: '27번째 생일 파티',
        template: 'calendarType4',
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'notice',
        title: '신청곡 한 곡',
        heading: '가수와 제목을 같이 적어 줘',
        message:
          '입구에 있는 카드에 적어서 턴테이블 옆 바구니에 넣어 줘. 사연 한 줄도 대환영!',
        preset: 'party',
        image: SHOWCASE_PHOTOS.clubTurntable,
      },
      {
        component: 'dressCode',
        title: '오늘의 앨범 커버',
        colors: ['#F0A2BB', '#242424', '#FAF4ED'],
        guidelines: [
          '밴드 티셔츠나 자주 입는 청바지도 좋아. 단체 사진은 우리 앨범 표지처럼 찍자.',
        ],
      },
      {
        component: 'gallery',
        title: '바늘과 잔',
        template: 'galleryType7',
        ratio: '1:1',
        images: [SHOWCASE_PHOTOS.clubTurntable, SHOWCASE_PHOTOS.cheersGlasses],
      },
      { component: 'place', title: '오늘의 클럽하우스' },
      {
        component: 'transportation',
        title: '연남동까지 오는 길',
        subwayLine: '2호선·공항철도·경의중앙선',
        subwayStation: '홍대입구역',
        subwayWalk:
          '홍대입구역에서 동교로50길로 들어와 도보 16분입니다. 골목이 좁으니 택시로 오시면 5분이면 닿아요.',
        busRoutes: '동교동삼거리 정류장에서 내리면 도보 6분입니다.',
        parkingHours:
          '골목 안은 주차가 어려워요. 연남 공영주차장을 이용하시고 5분 걸어오세요.',
      },
      {
        component: 'timeline',
        title: '오후의 플레이리스트',
        items: [
          { time: '15:00', title: '체크인과 신청곡 받기' },
          { time: '15:30', title: '생일 노래와 촛불' },
          { time: '16:00', title: '친구들이 고른 곡 듣기' },
        ],
      },
      {
        component: 'mealMenu',
        title: '한 곡 쉬어 갈 때',
        subtitle: 'Listening Bar',
        style: 'minimal',
        courses: [
          { name: '마실 것', dishes: ['라임 소다', '아이스티'] },
          { name: '간식', dishes: ['소금 팝콘과 프레첼'] },
        ],
      },
      {
        component: 'afterParty',
        title: '마지막 곡 뒤의 앙코르',
        venue: '프라이빗 다이닝룸',
        dateTime: '오후 4시부터',
        description: '듣지 못한 신청곡을 틀어 놓고 남은 케이크를 같이 먹자.',
      },
      {
        component: 'closingComment',
        message:
          '나중에 이 노래들이 나오면 오늘 테이블이 생각날 것 같아. 고마워, 민혁이가',
      },
    ],
  },
  {
    ...firstBirthday,
    id: 'showcase-21',
    poster: {
      filename: 'firstBirthday_01',
      fontFamilies: [
        'BM 연성',
      ],
    },
    bgmId: 'little-star-parade',
    name: '리틀 파티 북',
    description: '오려 붙인 추억과 작은 고깔모자, 사랑으로 채운 첫 생일.',
    palette: ['#FAF5E9', '#8C6845', '#55483A'],
    eyebrow: 'OUR LITTLE ONE TURNS ONE',
    heading: '민준이의 첫해를 펼쳐 봅니다',
    venue: '루프탑인강남',
    venueAddress: '서울 강남구 논현로150길 19',
    venueLat: 37.5195448,
    venueLng: 127.0299824,
    venueTel: '010-3385-2042',
    message: [
      '첫 장을 열 때만 해도 품에 쏙 들어왔는데, 벌써 제 손으로 책장을 넘깁니다. 민준이의 첫 생일을 함께 축하해 주세요.',
    ],
    sectionStyle: 'paper',
    sections: [
      {
        component: 'timeline',
        title: '민준이의 성장 수첩',
        items: [
          { time: '첫날', title: '손가락을 꼭 쥐었어요' },
          { time: '백일', title: '눈을 맞추고 소리 내어 웃었어요' },
          { time: '첫돌', title: '생일 노래에 맞춰 짝짜꿍해요' },
        ],
      },
      {
        component: 'picture',
        title: '수첩에 붙일 첫돌 케이크',
        image: SHOWCASE_PHOTOS.littleCakeChild,
        caption: '초 한 개를 꽂고 민준이의 첫 생일 노래를 연습했어요.',
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'myFamily',
        title: '초대장을 보낸 우리 가족',
        members: [
          { relation: '엄마', name: '지수' },
          { relation: '아빠', name: '준호' },
        ],
        message:
          '함께 지켜봐 주신 덕분에 첫해를 잘 보냈습니다. 돌상 앞에서 반갑게 인사드릴게요.',
      },
      {
        component: 'calendar',
        title: '첫돌 잔칫날',
        template: 'calendarType3',
      },
      {
        component: 'mealMenu',
        title: '가족 식탁',
        subtitle: 'Family Lunch',
        style: 'classic',
        courses: [
          { name: '어른 식사', dishes: ['떡갈비와 계절 나물'] },
          { name: '아이 식사', dishes: ['간을 약하게 한 채소죽'] },
        ],
      },
      {
        component: 'place',
        title: '가족이 모이는 곳',
        detail:
          '옥상으로 올라오시면 파티 북이 펼쳐져 있어요. 유아 의자와 잠시 쉬어 갈 자리도 마련했습니다.',
      },
      {
        component: 'transportation',
        title: '강남 파티룸까지',
        subwayLine: '7호선',
        subwayStation: '학동역',
        subwayExit: '8번 출구',
        subwayWalk:
          '학동역 8번 출구에서 논현로를 따라 도보 13분입니다. 골목 안 건물 옥상이에요.',
        busRoutes: '논현로 정류장에서 내리면 도보 4분입니다.',
        parkingHours:
          '건물 주차는 두 대까지예요. 근처 공영주차장을 이용하시면 더 넉넉합니다.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '오지 못하시는 분들의 마음도 소중히 받겠습니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              { name: '지수', bank: '카카오뱅크', account: '110-000-000000' },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '돌잡이를 함께해 주세요',
        items: [
          {
            question: '돌잡이 때 가족들은 무엇을 하나요?',
            answer:
              '민준이가 손을 뻗기 전 어떤 물건을 집을지 골라 보세요. 잡은 뒤에 다 같이 박수를 쳐 주세요.',
          },
          {
            question: '옥상이라 더울까요?',
            answer:
              '큰 그늘막과 선풍기를 준비해 두었어요. 아이들 물놀이는 없으니 갈아입을 옷은 하나만 챙겨 오세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '성장 수첩의 다음 장에는 오늘 모인 분들과 찍은 사진을 붙일게요. 민준이네 가족 드림',
      },
    ],
  },
  {
    ...firstBirthday,
    id: 'showcase-22',
    poster: {
      filename: 'firstBirthday_02',
      fontFamilies: [
        'ONE Mobile POP',
      ],
    },
    bgmId: 'little-star-parade',
    name: '민준이의 첫 초대',
    font: 'LINESeedKR',
    description: '파란 고깔모자와 작은 미소로 전하는 사랑스러운 첫 초대장.',
    palette: ['#F3F7FF', '#47629A', '#3D4B66'],
    eyebrow: 'MINJUN’S FIRST BIRTHDAY',
    heading: '제 생일에 놀러 오세요',
    venue: 'AC 호텔 서울 강남 · 2층 연회장',
    venueAddress: '서울 강남구 테헤란로25길 10',
    venueLat: 37.501237,
    venueLng: 127.0354203,
    venueTel: '02-2050-6000',
    message: [
      '엄마 아빠가 제 이름으로 초대장을 써 주셨어요. 첫 촛불을 불 때 제 옆에 있어 주세요.',
    ],
    sectionStyle: 'rounded',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'calendar',
        title: '첫 번째 생일',
        template: 'calendarType1',
      },
      {
        component: 'myChild',
        title: '한 살 민준이의 요즘',
        name: '민준',
        birthday: '2025.08.11',
        message:
          '누가 손뼉을 치면 저도 두 손을 마주쳐요. 요즘 제일 신나는 놀이예요.',
        image: SHOWCASE_PHOTOS.minjunLift,
      },
      {
        component: 'timeline',
        title: '민준이의 생일 순서',
        items: [
          { time: '15:00', title: '함께 생일 노래 부르기' },
          { time: '15:15', title: '민준이의 첫 돌잡이' },
          { time: '15:40', title: '가족사진과 식사' },
        ],
      },
      { component: 'place', title: '돌상이 있는 곳' },
      {
        component: 'transportation',
        title: '호텔로 오시는 길',
        subwayLine: '2호선',
        subwayStation: '역삼역',
        subwayWalk:
          '역삼역에서 논현로를 따라 도보 10분입니다. 호텔 2층 연회장으로 바로 올라오세요.',
        busRoutes: '역삼역 정류장에서 내리면 호텔이 한 블록 안에 있어요.',
        parkingHours:
          '호텔 지하 주차장을 이용하시고, 접수대에서 두 시간 무료 주차를 받아 가세요.',
      },
      {
        component: 'mealMenu',
        title: '돌잔치 식탁',
        subtitle: 'First Birthday Table',
        style: 'classic',
        courses: [
          {
            name: '어른 식사',
            dishes: ['떡갈비와 계절 나물'],
          },
          {
            name: '아이 간식',
            dishes: ['싱겁게 끓인 애호박죽'],
          },
        ],
      },
      {
        component: 'notice',
        title: '돌잡이 사진',
        heading: '플래시는 잠깐 꺼 주세요',
        message:
          '민준이가 무엇을 고를지 천천히 지켜봐 주세요. 돌잡이가 끝나면 함께 사진 찍을 시간도 있어요.',
        preset: 'shooting',
      },
      {
        component: 'dressCode',
        title: '사진은 밝은 색으로',
        colors: ['#F3F7FF', '#47629A', '#3D4B66'],
        guidelines: [
          '파란 배경에 밝은 옷을 입으시면 사진이 잘 나와요. 아이들은 편한 옷이면 충분해요.',
        ],
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '멀리서도 축하해 주시는 마음을 잘 받겠습니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              { name: '김수연', bank: '우리은행', account: '110-000-000000' },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '아이와 함께 오실 때',
        items: [
          {
            question: '유모차는 어디에 두면 될까요?',
            answer:
              '2층 연회장 입구에 유모차를 둘 공간이 있어요. 잠든 아이는 그대로 데리고 들어오셔도 괜찮아요.',
          },
          {
            question: '수유실이 있나요?',
            answer:
              '연회장 옆에 조용한 방을 하나 비워 두었습니다. 안내 직원에게 말씀해 주세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '제 이름을 불러 주시면 손뼉으로 대답해 볼게요. 생일날 만나요! 민준 올림',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-23',
    poster: {
      filename: 'wedding_13',
      fontFamilies: [
        'Pretendard',
        'Bodoni Moda',
        'Bona Nova',
        'Manrope',
        'Noto Serif KR',
        'Noto Serif',
      ],
    },
    bgmId: 'quiet-signal',
    name: '알파인 프로미스',
    font: 'Noto Serif KR',
    date: '2026-03-03',
    venue: '오크밸리 리조트 · 컨벤션홀',
    venueAddress: '강원 원주시 지정면 오크밸리2길 38',
    venueLat: 37.4096158,
    venueLng: 127.8069923,
    description: '산 능선과 맑은 공기, 함께 걷는 약속을 담은 웨딩 초대장.',
    palette: ['#F2F3EF', '#657465', '#414842'],
    eyebrow: 'A PROMISE ABOVE THE CITY',
    heading: '함께 걷기로 한 날',
    message: [
      '산길을 걸을 때면 먼저 간 사람이 돌아서서 기다렸습니다. 앞으로도 그렇게 서로의 보폭을 맞추겠습니다.',
    ],
    sectionStyle: 'outlined',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'gallery',
        title: '둘이 걸어온 능선',
        template: 'galleryType5',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.alpineCouple,
          SHOWCASE_PHOTOS.alpineRidge,
          SHOWCASE_PHOTOS.alpineFlowers,
          SHOWCASE_PHOTOS.alpineCabin,
        ],
      },
      { component: 'place', title: '컨벤션홀에서 만나요' },
      {
        component: 'myFamilyWedding',
        title: '함께 걸어온 가족',
        groomFamilySuffix: '의 아들 민성',
        brideFamilySuffix: '의 딸 아현',
        groomFamily: [
          { relation: '아버지', name: '박정호' },
          { relation: '어머니', name: '이선영' },
        ],
        brideFamily: [
          { relation: '아버지', name: '김도현' },
          { relation: '어머니', name: '최은주' },
        ],
      },
      {
        component: 'calendar',
        title: '서약하는 날',
        template: 'calendarType2',
      },
      {
        component: 'dressCode',
        title: '산바람에 맞는 차림',
        colors: ['#747E70', '#A7A392', '#E4E4DC'],
        guidelines: [
          '셔틀에서 내려 홀까지 짧은 바깥길이 있어요. 봄바람을 막아 줄 가벼운 겉옷을 챙겨 주세요.',
        ],
      },
      {
        component: 'transportation',
        title: '리조트까지 오시는 길',
        shuttleStop:
          '원주역 1번 출구 앞에서 컨벤션홀까지 예식 셔틀을 운행합니다.',
        shuttleInterval: '예식 두 시간 전부터 30분 간격',
        parkingHours:
          '리조트 주차장을 무료로 이용하실 수 있습니다. 빌리지센터 안내 데스크에서 차량 번호를 등록해 주세요.',
      },
      {
        component: 'mealMenu',
        title: '산길 끝의 식탁',
        subtitle: 'Mountain Table',
        style: 'ivy',
        courses: [
          { name: '따뜻하게', dishes: ['구운 버섯 수프'] },
          { name: '든든하게', dishes: ['허브 감자를 곁들인 로스트 치킨'] },
        ],
      },
      {
        component: 'faq',
        title: '셔틀 이용 안내',
        items: [
          {
            question: '유모차나 짐이 있으면 어떻게 하나요?',
            answer:
              '정문 승차장에서 안내 직원에게 말씀해 주세요. 짐을 먼저 싣고 여유 있게 탑승하실 수 있어요.',
          },
        ],
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        message:
          '먼 길 오시는 발걸음만으로 감사합니다. 마음을 전하실 곳은 아래에 적어 두었습니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message: '먼 길 와 주시는 마음을 오래 기억하겠습니다. 민성 · 아현',
      },
    ],
  },
  {
    ...wedding,
    id: 'showcase-24',
    poster: {
      filename: 'wedding_14',
      fontFamilies: [
        'Pretendard',
        'Pathway Gothic One',
      ],
    },
    bgmId: 'slow-afternoon-light',
    name: '브릭 시티 웨딩',
    font: 'Pretendard',
    date: '2026-08-08',
    venue: '대림창고 · 갤러리홀',
    venueAddress: '서울 성동구 성수이로 78',
    venueLat: 37.54172,
    venueLng: 127.05625,
    description: '붉은 벽돌 골목과 평범한 하루를 담은 도시의 웨딩 에디토리얼.',
    palette: ['#F5F1E9', '#A65D43', '#463C36'],
    eyebrow: 'OUR CITY, OUR STORY',
    heading: '우리 동네에 초대합니다',
    message: [
      '자주 걷던 골목에 둘이 마음에 둔 장소가 있습니다. 붉은 벽돌 건물에서 저희의 다음 이야기를 시작합니다.',
    ],
    sectionStyle: 'plain',
    sections: [
      {
        component: 'place',
        title: '벽돌 골목의 갤러리홀',
        detail: '붉은 벽돌 건물 2층, 입구에서 맞이할게요.',
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '골목 끝 빵집',
        image: SHOWCASE_PHOTOS.brickBakery,
        caption: '마지막 소금빵을 반씩 나눠 먹던 골목의 빵집이에요.',
      },
      {
        component: 'interview',
        title: '동네에서 보낸 첫날',
        question: '첫 식사 뒤에는 어디로 갔나요?',
        answer:
          '골목 끝 작은 빵집이요. 마지막 남은 소금빵을 반씩 나누고 다음 주에도 같이 오자고 했어요.',
        image: SHOWCASE_PHOTOS.brickAlley,
      },
      {
        component: 'gallery',
        title: '골목 사진관',
        template: 'galleryType3',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.brickBakery, SHOWCASE_PHOTOS.brickAlley],
      },
      {
        component: 'coupleIntroduction',
        title: '이 골목을 고른 이유',
        story:
          '처음 함께 밥을 먹은 곳도, 집에 가기 아쉬워 한 바퀴 더 돈 곳도 이 근처였어요.',
      },
      { component: 'calendar', title: '라운지에서 만나는 날' },
      {
        component: 'timeline',
        title: '골목에서 시작하는 하루',
        items: [
          { time: '14:40', title: '브릭 라운지 입구에서 인사' },
          { time: '15:00', title: '서약과 축가' },
          { time: '15:50', title: '라운지 식탁에 모여 식사' },
        ],
      },
      {
        component: 'mealMenu',
        title: '둘이 자주 시키던 것들',
        subtitle: 'Our Neighborhood',
        style: 'bistro',
        courses: [
          { name: '첫 접시', dishes: ['소금빵과 토마토 수프'] },
          { name: '메인', dishes: ['버섯 크림 파스타'] },
        ],
      },
      {
        component: 'transportation',
        title: '뚝섬역에서 걸어오실 때',
        subwayStation: '뚝섬역',
        subwayExit: '3번 출구',
        subwayWalk:
          '뚝섬역 3번 출구에서 성수이로를 따라 도보 약 4분입니다. 붉은 벽돌 건물 1층에서 갤러리홀 안내를 드립니다.',
        parkingHours:
          '건물 뒤편 주차장을 이용하시고, 입구에서 차량 번호를 말씀해 주세요.',
      },
      {
        component: 'notice',
        title: '골목 촬영 안내',
        heading: '벽돌 앞에서 한 장',
        message:
          '예식 전후로 골목에서 사진을 찍어요. 마음에 드는 벽돌 벽을 찾았다면 알려 주세요, 같이 서 드릴게요.',
        preset: 'shooting',
      },
      {
        component: 'account',
        title: '마음 보내실 곳',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '박민성', bank: '신한은행', account: '110-000-000000' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '김아현', bank: '국민은행', account: '000-00-0000-000' },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '이 골목에 우리만큼 반가운 얼굴들이 모이는 건 처음이에요. 조심히 오세요. 민성·아현',
      },
    ],
  },
  {
    type: 'wedding',
    id: 'showcase-58',
    poster: {
      filename: 'wedding_16',
      fontFamilies: [
        'Pretendard',
        '고운 바탕',
      ],
    },
    bgmId: 'december-music-box',
    name: '겨울 정원에서',
    description:
      '유리 온실 안 긴 식탁에 가족과 가까운 사람들만 모시는 겨울 스몰 웨딩.',
    palette: ['#F4F1EA', '#33402F', '#2C332E'],
    font: '고운 바탕',
    bodyFont: 'Pretendard',
    sectionStyle: 'paper',
    eyebrow: 'INVITATION',
    heading: '겨울 정원에서',
    message: [
      '서준과 지우가 겨울 정원에서 작은 예식을 올립니다. 처음 만난 날도 눈이 내렸고, 함께 살 집을 고를 때도 창밖에 나무가 보이면 좋겠다고 했습니다.',
      '그래서 이번 겨울에는 유리로 지은 온실 하나를 빌렸습니다. 긴 식탁에 마주 앉아 따뜻한 차를 나누고, 서로의 얼굴을 오래 보는 하루였으면 합니다.',
      '오셔서 잠깐 앉아 계시다 가 주세요.',
      '한서준 · 윤지우',
    ],
    date: '2027-02-06',
    time: '15:00',
    venue: '윈터가든 하우스',
    venueAddress: '경기도 남양주시 조안면 북한강로 33-1',
    venueLat: 37.5301941,
    venueLng: 127.2975355,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'coupleIntroduction',
        title: '신랑・신부 소개',
        groom: '한서준',
        bride: '윤지우',
        story:
          '겨울을 좋아하는 두 사람이 겨울에 결혼합니다. 서준은 사진을 찍고, 지우는 그 사진을 오래 들여다봅니다. 눈이 오는 날이면 늘 같은 자리로 산책을 나가던 두 사람입니다.',
      },
      {
        component: 'myFamilyWedding',
        groomFamilySuffix: '의 아들',
        brideFamilySuffix: '의 딸',
        groomFamily: [
          { relation: '부', name: '한정호' },
          { relation: '모', name: '이명숙' },
        ],
        brideFamily: [
          { relation: '부', name: '윤태섭' },
          { relation: '모', name: '박선영' },
        ],
      },
      {
        component: 'countdown',
        title: '우리의 첫날까지',
        onDayMessage: '오늘 온실에서 뵙겠습니다. 오가는 길에 입을 외투를 챙겨 주세요.',
        afterMessage: '와 주셔서 고마웠어요. 사진은 곧 보내 드릴게요.',
      },
      {
        component: 'calendar',
        title: '겨울 정원의 날',
      },
      {
        component: 'timeline',
        title: '그날의 순서',
        items: [
          {
            time: '14:30',
            title: '도착, 따뜻한 차 한 잔',
            description: '온실 문을 열어 둡니다. 잠깐 앉아 몸을 녹이세요.',
          },
          {
            time: '15:00',
            title: '예식',
            description: '유리창 너머 눈을 보며 서로의 손을 잡습니다.',
          },
          {
            time: '15:40',
            title: '다 같이 한 장',
            description: '온실 문 앞에 모여 다 같이 사진을 찍습니다.',
          },
          {
            time: '17:00',
            title: '저녁 식사',
            description: '긴 식탁에 둘러앉아 천천히 저녁을 나눕니다.',
          },
        ],
      },
      {
        component: 'gallery',
        title: '겨울 정원의 오후',
        subTitle: 'WINTER GARDEN',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.winterGardenCeremony,
          SHOWCASE_PHOTOS.winterGardenTable,
          SHOWCASE_PHOTOS.winterGardenCover,
        ],
      },
      {
        component: 'picture',
        title: '예식 전, 창가에서',
        image: SHOWCASE_PHOTOS.winterGardenWindow,
        caption:
          '유리창 너머로 눈이 오고 있습니다. 그날도 그랬으면 좋겠습니다. 예식이 끝나면 이 창가에 앉아 식탁을 둘러싸려 합니다.',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '예식 안내',
        heading: '조용한 예식을 위해',
        message: [
          {
            label: '자리',
            body: '온실이 넓지 않아 가족과 가까운 분들만 모셨습니다.',
          },
          {
            label: '예식 중',
            body: '휴대폰은 무음으로 두고, 예식 중에는 자리에서 일어나지 않도록 조금만 부탁드립니다.',
          },
          {
            label: '사진',
            body: '사진은 예식이 끝나는 대로 다 같이 찍겠습니다.',
          },
        ],
        image: SHOWCASE_PHOTOS.winterGardenTable,
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 온실동',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '경의중앙선',
        subwayStation: '팔당역',
        subwayExit: '1번 출구',
        subwayWalk:
          '팔당역 1번 출구에서 택시로 10분(약 8,000원)입니다. 걸어오시면 오십 분쯤 걸리니 택시나 차를 권합니다.',
        busRoutes: '경기 168 · 1330 (조안면사무소 하차, 도보 6분)',
        shuttleStop: '팔당역 1번 출구 앞',
        shuttleInterval:
          '14:00 · 14:30 두 번 출발하며, 예식이 끝나면 18:30에 팔당역으로 돌아갑니다.',
        parkingHours:
          '하우스 마당에 여덟 대까지 무료로 주차할 수 있습니다. 안내판을 따라 마당으로 들어오세요.',
        alternativeParking:
          '자리가 없으면 북한강로 갓길 공터를 함께 이용해 주세요. 눈이 오면 길이 미끄러우니 대중교통이나 셔틀을 권합니다.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message:
          '축의금은 사양하려 했는데 마음을 전하고 싶어 하시는 분들이 계셔서 계좌만 조용히 적어 둡니다. 오셔서 함께해 주시는 것만으로 충분합니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '한서준', bank: '신한은행', account: '110-482-915472' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '윤지우', bank: '국민은행', account: '012-24-0391-774' },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '식사는 언제부터 가능한가요?',
            answer:
              '예식이 끝나고 다섯 시부터 긴 식탁에 앉아 저녁을 먹습니다. 그 전에 오셔도 따뜻한 차와 간단한 것들을 준비해 두겠습니다.',
          },
          {
            question: '주차는 어떻게 등록하나요?',
            answer:
              '따로 등록하지 않으셔도 됩니다. 마당에 여덟 대까지 무료로 세울 수 있고, 자리가 없으면 안내판을 따라 갓길 공터를 이용해 주세요.',
          },
          {
            question: '아이와 함께 방문해도 되나요?',
            answer:
              '괜찮습니다. 온실은 따뜻하지만 바닥이 차가우니 아이 신발을 챙겨 오시면 좋습니다. 아이 의자는 미리 말씀 주시면 준비하겠습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '따뜻하게 입고 오세요. 서준 · 지우',
      },
    ],
  },
  {
    type: 'seminar',
    id: 'showcase-64',
    poster: {
      filename: 'seminar_12',
      fontFamilies: [
        'Pretendard',
        '고운 바탕',
      ],
    },
    bgmId: 'little-star-parade',
    name: '별빛반의 첫 무대',
    description:
      '유치원 별빛반 아이들이 학부모와 조부모를 모시고 여는 작은 겨울 음악회.',
    palette: ['#FAF6EC', '#5E4833', '#48423B'],
    font: '고운 바탕',
    bodyFont: 'Pretendard',
    sectionStyle: 'paper',
    eyebrow: 'INVITATION',
    heading: '별빛반의 첫 무대',
    message: [
      '올겨울, 별빛반 아이들은 첫눈만큼이나 첫 무대를 기다리고 있어요.',
      '함께 부르는 노래로 시작해 율동과 작은 합주, 아이들이 직접 고른 마지막 곡까지 준비했어요. 아이들과 눈을 맞추고 따뜻한 박수를 보내 주세요.',
      '{{eventDate:weekday}} 오전 11시, 해솔유치원 강당에서 만나요. 공연이 끝나면 다 함께 사진도 남겨요.',
      '별빛반 담임 드림',
    ],
    date: '2026-12-19',
    time: '11:00',
    venue: '해솔유치원 강당',
    venueAddress: '서울특별시 성북구 성북로 24',
    venueLat: 37.5902027,
    venueLng: 127.0045633,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '공연 일시',
        template: 'calendarType1',
      },
      {
        component: 'countdown',
        title: '공연까지',
        onDayMessage: '오늘입니다. 강당에서 뵙겠습니다.',
        afterMessage: '함께해 주셔서 고마웠습니다. 사진은 아이 편으로 보내 드릴게요.',
      },
      {
        component: 'timeline',
        title: '공연 순서',
        items: [
          {
            time: '10:30',
            title: '입장하고 자리 잡기',
            description:
              '강당 문은 10시 30분에 엽니다. 앞쪽 두 줄은 아이들이 잘 보이도록 비워 둘게요.',
          },
          {
            time: '11:00',
            title: '1부, 다 같이 부르는 노래',
            description:
              "별빛반 스물한 명이 모두 무대에 올라 '겨울 나무'를 부릅니다.",
          },
          {
            time: '11:25',
            title: '2부, 율동과 작은 연주',
            description:
              '조별 율동에 이어 실로폰과 북으로 짧은 곡을 연주합니다. 박수는 크게 보내 주세요.',
          },
          {
            time: '11:45',
            title: '다 같이 한 장',
            description:
              '강당 앞에서 반별로 사진을 찍고, 아이들은 교실로 돌아갑니다.',
          },
        ],
      },
      {
        component: 'notice',
        preset: 'time',
        title: '관람 안내',
        heading: '무대 위의 아이들을 위해',
        message: [
          {
            label: '좌석',
            body: '자유석으로 운영합니다. 아이들이 잘 보이도록 앞쪽 두 줄은 비워 두고, 뒤쪽에서는 서서 관람하셔도 괜찮습니다.',
          },
          {
            label: '공연 중 · 촬영',
            body: '아이들 목소리를 들을 수 있도록 조용히 관람해 주세요. 사진과 영상은 자리에서 짧게 남겨 주세요.',
          },
          {
            label: '꽃다발 · 선물',
            body: '공연이 끝난 뒤 교실 앞에서 전해 주세요.',
          },
        ],
        image: SHOWCASE_PHOTOS.kindergartenGarland,
      },
      {
        component: 'gallery',
        title: '공연 전, 강당',
        subTitle: 'BEFORE THE CONCERT',
        template: 'galleryType6',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.kindergartenStage,
          SHOWCASE_PHOTOS.kindergartenChairs,
          SHOWCASE_PHOTOS.kindergartenPiano,
        ],
      },
      {
        component: 'picture',
        title: '공연을 기다리는 교실',
        image: SHOWCASE_PHOTOS.kindergartenInstruments,
        caption:
          '실로폰과 북, 종을 나눠 들고 한 달 동안 연습한 오후. 무대에 오르기 전까지는 이 교실이 아이들의 작은 연습장입니다.',
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 별관 2층',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '4호선',
        subwayStation: '한성대입구역',
        subwayExit: '1번 출구',
        subwayWalk:
          '한성대입구역 1번 출구에서 성북로를 따라 12분쯤 걸어오시면 됩니다. 아이와 함께라면 버스를 권합니다.',
        busRoutes: '간선 111 · 지선 2112 (성북초등학교 앞 하차, 도보 3분)',
        parkingHours:
          '유치원 마당에 열 대까지 세울 수 있습니다. 강당 옆 주차장으로 들어와 주세요.',
        alternativeParking:
          '자리가 없으면 성북로 공영주차장(도보 5분)을 이용해 주세요. 길이 좁으니 큰 차는 가급적 대중교통을 권합니다.',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '사진은 언제 찍을 수 있나요?',
            answer:
              '공연 중에는 자리에서 조용히 한두 장만 찍어 주세요. 공연이 끝나면 강당 앞에서 다 같이 한 장을 남깁니다. 아이들이 무대에 집중할 수 있도록 앞으로 나가지는 않아 주시면 좋겠습니다.',
          },
          {
            question: '꽃다발과 선물은 어디에 두나요?',
            answer:
              '공연이 끝난 뒤 교실 앞에 마련한 자리에 놓아 주세요. 무대 위에서 바로 받으면 다음 순서를 놓치기 쉬워서요. 선물은 담임이 아이에게 직접 전합니다.',
          },
          {
            question: '동생이나 할머니도 함께 가도 되나요?',
            answer:
              '물론입니다. 자리는 따로 없고, 유아용 의자를 몇 개 준비해 둘게요. 유모차는 강당 옆 복도에 세워 두시면 됩니다. 아이가 가만히 앉아 있기 어렵다면 뒤쪽 자리를 권합니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '{{eventDate}}, 강당에서 만나요. 별빛반 담임 드림',
      },
    ],
  },
  {
    type: 'wedding',
    id: 'showcase-79',
    poster: {
      filename: 'wedding_18',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
      ],
    },
    bgmId: 'where-the-vows-bloom',
    name: '정원에서, 오후 네 시',
    description:
      '서울숲 정원 하우스에서 여는 서른 자리의 야외 예식. 아이보리와 올리브의 필름 무드.',
    tags: ['야외 예식', '가든 웨딩', '스몰 웨딩', '필름'],
    palette: ['#F6F2E9', '#6F7F5E', '#33372F'],
    font: '고운 바탕',
    bodyFont: '나눔 스퀘어 네오',
    sectionStyle: 'paper',
    eyebrow: 'OUR WEDDING',
    heading: '정원에서, 오후 네 시',
    date: '2027-05-22',
    time: '16:00',
    venue: '서울숲 가든하우스 · 야외 정원',
    venueAddress: '서울 성동구 뚝섬로 273',
    venueLat: 37.5445,
    venueLng: 127.0372,
    message: [
      '도현과 서연이 {{eventDate:weekday}} 오후 네 시, 서울숲 옆 정원에서 예식을 올립니다.',
      '긴 의자 서른 개를 놓고, 두 사람이 서로의 이름을 부르는 짧은 예식을 하려고 합니다. 반지도, 서약도 준비한 만큼만 하겠습니다.',
      '예식이 끝나면 마당에 상을 펴고 저녁을 나눕니다. 해가 질 때까지 천천히 앉아 계세요.',
      '도현 · 서연',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'coupleIntroduction',
        title: '두 사람',
        groom: '도현',
        bride: '서연',
        story:
          '도현은 나무를 다듬고, 서연은 그 나무로 만든 가구에 천을 덮습니다. 처음 만난 날도 가구 공방이었고, 두 번째 만난 날도 같은 자리였습니다. 오늘은 그 공방 마당에 의자를 놓습니다.',
      },
      {
        component: 'picture',
        title: '정원에 도착한 날',
        image: SHOWCASE_PHOTOS.gardenWalk,
        caption:
          '예식장을 보러 온 날, 마당 끝까지 걸어 보고 바로 정했습니다. 나무가 많아 오후에도 그늘이 지더라고요.',
      },
      {
        component: 'interview',
        title: '한 가지만 물었습니다',
        question: '프러포즈는 어땠나요?',
        answer:
          '특별한 건 없었어요. 같이 쓰던 작업대를 정리하다가 도현이 반지를 톱밥 사이에서 꺼냈습니다. 두 사람 다 웃음이 나서 한참 말을 못 했어요.',
        image: SHOWCASE_PHOTOS.gardenRings,
      },
      {
        component: 'calendar',
        title: '예식 일시',
        template: 'calendarType6',
      },
      {
        component: 'timeline',
        title: '그날의 순서',
        items: [
          {
            time: '15:30',
            title: '하객 맞이',
            description:
              '정원 입구에서 레몬수와 차를 드립니다. 자리는 따로 없으니 편한 곳에 앉으세요.',
          },
          {
            time: '16:00',
            title: '예식',
            description: '두 사람이 마주 서서 서로의 이름을 부릅니다. 이십 분쯤 걸립니다.',
          },
          {
            time: '16:40',
            title: '축하주와 사진',
            description: '마당에서 잔을 들고, 가족 사진부터 차례로 찍습니다.',
          },
          {
            time: '18:00',
            title: '저녁',
            description:
              '긴 테이블에 앉아 저녁을 먹습니다. 해가 지면 조명을 켜고 조금 더 앉아 있습니다.',
          },
        ],
      },
      {
        component: 'gallery',
        title: '정원의 오후',
        subTitle: 'AN AFTERNOON IN THE GARDEN',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.gardenWalk,
          SHOWCASE_PHOTOS.gardenBouquet,
          SHOWCASE_PHOTOS.gardenAisle,
          SHOWCASE_PHOTOS.gardenWall,
          SHOWCASE_PHOTOS.gardenRings,
          SHOWCASE_PHOTOS.gardenSunlight,
        ],
      },
      {
        component: 'mealMenu',
        title: '저녁상',
        subtitle: 'Garden Dinner',
        style: 'garden',
        courses: [
          {
            name: '먼저',
            dishes: [
              {
                name: '제철 채소와 올리브 오일',
                description: '마당에서 기른 허브를 조금 얹어 냅니다.',
              },
            ],
          },
          {
            name: '저녁',
            dishes: [
              { name: '구운 생선과 감자' },
              { name: '버섯 리조또', description: '채식으로 준비한 접시입니다.' },
            ],
          },
          {
            name: '마무리',
            dishes: [
              {
                name: '레몬 케이크와 딸기',
                description: '두 사람이 함께 자릅니다.',
              },
            ],
          },
        ],
        note: '술은 마당 한쪽에 두고 각자 따라 마십니다. 못 드시는 분을 위해 무알코올도 준비합니다.',
      },
      {
        component: 'dressCode',
        title: '드레스 코드',
        colors: ['#F6F2E9', '#6F7F5E', '#D9C9A8'],
        guidelines: [
          '아이보리, 올리브, 베이지 중 아무거나 편하게. 정해진 색은 없습니다.',
          '잔디에 서실 일이 있으니 굽이 낮은 신발을 권합니다.',
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 정원 안쪽, 나무 사이로 난 길을 따라 들어오세요',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '수인분당선',
        subwayStation: '서울숲역',
        subwayExit: '3번 출구',
        subwayWalk:
          '서울숲역 3번 출구에서 뚝섬로를 따라 10분. 정문이 아니라 뒤쪽 작은 문으로 들어오시면 됩니다.',
        busRoutes: '서울숲 정류장 · 2014, 2413',
        parkingHours: '가든하우스 주차장에 열 대까지 무료로 세울 수 있습니다.',
        alternativeParking:
          '주말에는 서울숲 공영주차장이 일찍 차니, 가능하면 지하철을 권합니다.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message:
          '멀리서 축하를 보내고 싶다고 물어봐 주신 분들께 두 사람의 계좌를 남깁니다. 정원에서 뵙는 분들은 가벼운 걸음으로 와 주세요.',
        groups: [
          {
            name: '신랑 측',
            accounts: [
              { name: '도현', bank: '신한은행', account: '110-482-915472' },
            ],
          },
          {
            name: '신부 측',
            accounts: [
              { name: '서연', bank: '국민은행', account: '012-24-0391-774' },
            ],
          },
        ],
      },
      {
        component: 'notice',
        title: '알아두실 점',
        heading: '야외 예식이라',
        preset: 'clothes',
        message: [
          {
            label: '날씨',
            body: '비가 오면 마당 옆 유리 온실로 자리를 옮깁니다. 당일 아침에 다시 알려 드릴게요.',
          },
          {
            label: '자리',
            body: '의자는 서른 개입니다. 앉을 자리는 따로 정해 두지 않았습니다.',
          },
          {
            label: '사진',
            body: '예식 중에는 조용히 한두 장만, 그 뒤로는 얼마든지 찍어 주세요.',
          },
        ],
        image: SHOWCASE_PHOTOS.gardenAisle,
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '마당에 아이들도 앉을 수 있나요?',
            answer:
              '네, 아이들 키에 맞는 낮은 자리를 마련했어요. 식이 끝나면 마당에서 마음껏 뛰어놀아도 돼요.',
          },
          {
            question: '몇 시까지 앉아 있어도 되나요?',
            answer:
              '아홉 시까지는 마당을 씁니다. 그 뒤에는 조용히 정리하니 편한 시간에 일어나세요.',
          },
          {
            question: '주차 등록은 어떻게 하나요?',
            answer:
              '따로 하지 않으셔도 됩니다. 주차장 입구에서 이름만 말하면 안내해 드립니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '{{eventDate}}, 정원에서 기다리겠습니다. 도현 · 서연',
      },
    ],
  },
  ...firstBirthdayCollection,
  ...birthdayCollection,
  ...seminarCollection,
  ...newTemplateCollection,
  ...printCollection,
  ...weddingLetterCollection,
  ...partyCollection,
  ...familyCelebrationCollection,
  ...bridalShowerCollection,
  ...studioCollection,
  ...homePartyCollection,
  ...exhibitionCollection,
  ...yearEndCollection,
  ...petBirthdayCollection,
  ...bookLaunchCollection,
  ...wreathClassCollection,
  ...kitchenExhibitionCollection,
];

export function getShowcaseInvitation(id: string) {
  return SHOWCASE_INVITATIONS.find(invitation => invitation.id === id);
}
