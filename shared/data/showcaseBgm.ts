import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';
import type { BgmItem } from '@/components/organisms/bgm/data/bgmList';
import type { BgmData } from '@/shared/types/invitationSave';

/** 배경음악이 처음 선택되었을 때의 기본 음량 (bgm 블록 기본값과 같다). */
const DEFAULT_VOLUME = 0.2;

/**
 * 쇼케이스 템플릿별 기본 배경음악.
 *
 * 템플릿을 골라 제작을 시작하면 이 곡이 미리 선택되어, 방문자는 초대장을 열자마자
 * 재생 버튼으로 같은 분위기의 음악을 켤 수 있다. 모든 값은 `BGM_LIST`의 id 이며,
 * 카테고리(웨딩·세미나·생일·돌잔치·브라이덜샤워·전시·홈파티·연말)와 각 템플릿의
 * 색·사진·문구 분위기에 맞춰 곡을 나눠 배정했다. 곡이 한쪽으로 몰리지 않도록
 * 16곡을 고르게 나눠 쓰고, `showcaseBgm.test.ts`가 누락·중복 배정·미사용 곡과
 * 실제 음원 파일 존재를 검사한다.
 */
export const SHOWCASE_BGM: Readonly<Record<string, string>> = {
  // 웨딩
  'showcase-0': 'quiet-step-to-forever', // 클래식 모먼트
  'showcase-1': 'in-the-arms-of-a-violin', // 어반 모노크롬
  'showcase-2': 'before-the-first-light', // 블루 스카이
  'showcase-3': 'where-the-vows-bloom', // 선라이트 가든
  'showcase-4': 'softly-we-begin', // 로맨틱 레터
  'showcase-5': 'toward-tomorrow', // 오거스트 에디토리얼
  'showcase-6': 'warm-hands-long-table', // 콰이어트 프로미스
  'showcase-7': 'memory-in-motion', // 아워 서머 필름
  'showcase-8': 'slow-burn-tonight', // 앰버 시티
  'showcase-9': 'tea-for-two-gently', // 위켄드 인 러브
  'showcase-10': 'lemonade-swing', // 러브 온 더 스트리트
  'showcase-11': 'where-the-vows-bloom', // 포레스트 서약
  'showcase-23': 'quiet-signal', // 알파인 프로미스
  'showcase-24': 'slow-afternoon-light', // 브릭 시티 웨딩
  'showcase-58': 'december-music-box', // 겨울 정원에서
  'showcase-66': 'softly-we-begin', // 책방 마당의 작은 결혼식

  // 세미나·클래스
  'showcase-12': 'toward-tomorrow', // 볼드 비즈니스
  'showcase-13': 'quiet-signal', // 블루 호라이즌
  'showcase-14': 'lemonade-swing', // 오렌지 스파크
  'showcase-15': 'toward-tomorrow', // 레드 임팩트
  'showcase-16': 'warm-hands-long-table', // 웜 인사이트
  'showcase-37': 'slow-afternoon-light', // 흙의 작업실
  'showcase-38': 'quiet-signal', // 프리즘 광학 세미나
  'showcase-39': 'slow-afternoon-light', // 도시 산책 기록
  'showcase-40': 'tea-for-two-gently', // 커피 감각 연구소
  'showcase-51': 'memory-in-motion', // 빛이 머문 방
  'showcase-59': 'softly-we-begin', // 다시, 같은 테이블
  'showcase-64': 'little-star-parade', // 별빛반의 첫 무대
  'showcase-65': 'softly-we-begin', // 편지 쓰는 겨울
  'showcase-71': 'quiet-signal', // 책이 나왔습니다
  'showcase-74': 'quiet-step-to-forever', // 초록을 엮는 저녁

  // 생일
  'showcase-17': 'lemonade-swing', // 치어스 투 27
  'showcase-18': 'memory-in-motion', // 마이 데이 포토
  'showcase-19': 'honey-in-blue', // 핑크 케이크 클럽
  'showcase-20': 'lemonade-swing', // 트웬티 세븐 클럽
  'showcase-32': 'slow-burn-tonight', // 생일 B면
  'showcase-33': 'honey-in-blue', // 레몬 타르트 클럽
  'showcase-34': 'in-the-arms-of-a-violin', // 생일 심야극장
  'showcase-35': 'before-the-first-light', // 꽃시장 브런치
  'showcase-36': 'slow-afternoon-light', // 별 아래 생일 캠프
  'showcase-41': 'warm-hands-long-table', // 생신 꽃편지
  'showcase-49': 'december-music-box', // 한 해의 마지막 식탁
  'showcase-68': 'honey-in-blue', // 콩이의 첫 생일
  'showcase-80': 'quiet-step-to-forever', // 예순 번째 겨울

  // 돌잔치·백일
  'showcase-21': 'little-star-parade', // 리틀 파티 북
  'showcase-22': 'little-star-parade', // 민준이의 첫 초대
  'showcase-25': 'warm-hands-long-table', // 비단에 담은 첫돌
  'showcase-26': 'before-the-first-light', // 사과밭 첫 소풍
  'showcase-27': 'little-star-parade', // 꼬마 선장의 항해일지
  'showcase-28': 'softly-we-begin', // 달빛 자장가
  'showcase-29': 'memory-in-motion', // 한 살 사진관
  'showcase-30': 'little-star-parade', // 꼬마 공룡 박물관
  'showcase-31': 'honey-in-blue', // 첫돌 우체국
  'showcase-48': 'december-music-box', // 겨울에 온 아이
  'showcase-63': 'warm-hands-long-table', // 백일, 한 해의 마지막 식탁

  // 브라이덜 샤워
  'showcase-45': 'lemonade-swing', // 샴페인 가든 브런치
  'showcase-46': 'slow-burn-tonight', // 시티 호텔 파자마 파티
  'showcase-47': 'where-the-vows-bloom', // 화이트 리본 티파티
  'showcase-50': 'before-the-first-light', // 포레 온실 브런치 샤워
  'showcase-70': 'quiet-step-to-forever', // 캔들라이트 브라이덜 샤워
  'showcase-77': 'slow-burn-tonight', // 자정까지, 샴페인

  // 첫돌·웨딩
  'showcase-78': 'little-star-parade', // 이든이의 첫 봄
  'showcase-79': 'where-the-vows-bloom', // 정원에서, 오후 네 시

  // 전시·마켓
  'showcase-55': 'slow-afternoon-light', // 연무장길 오프닝 나이트
  'showcase-56': 'quiet-signal', // 손의 시간, 도자
  'showcase-57': 'tea-for-two-gently', // 한남동 살롱 북토크
  'showcase-67': 'december-music-box', // 겨울 그림엽서 마켓
  'showcase-72': 'warm-hands-long-table', // 겨울 부엌 사진전

  // 홈파티
  'showcase-52': 'tea-for-two-gently', // 토요일의 긴 점심
  'showcase-53': 'slow-burn-tonight', // 금요일 밤, 와인과 재즈
  'showcase-54': 'tea-for-two-gently', // 새 집의 첫 저녁
  'showcase-69': 'quiet-step-to-forever', // 겨울밤 전 부치는 집

  // 연말
  'showcase-60': 'in-the-arms-of-a-violin', // 12월의 마지막 병
  'showcase-61': 'december-music-box', // 아듀 2026
  'showcase-62': 'before-the-first-light', // 새해 첫 브런치
};

/** 템플릿 id로 배경음악 id를 찾는다. 배정이 없으면 null. */
export function getShowcaseBgmId(templateId: string): string | null {
  return SHOWCASE_BGM[templateId] ?? null;
}

/** 템플릿 id로 배경음악 항목(제목·길이·경로)을 찾는다. */
export function getShowcaseBgmItem(templateId: string): BgmItem | null {
  const bgmId = getShowcaseBgmId(templateId);
  if (!bgmId) return null;
  return BGM_LIST.find(item => item.id === bgmId) ?? null;
}

/** 템플릿으로 제작을 시작할 때 편집기·저장 데이터에 넣을 bgm 값. */
export function buildShowcaseBgmData(templateId: string): BgmData {
  const item = getShowcaseBgmItem(templateId);

  return {
    selectedBgmId: item?.id ?? null,
    isLoop: item !== null,
    volume: DEFAULT_VOLUME,
    userBgmTitle: null,
    userBgmDuration: null,
    userBgmFileId: null,
  };
}
