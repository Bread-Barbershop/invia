import googleMapIcon from '@/shared/assets/icons/google-map.png';
import kakaoMapIcon from '@/shared/assets/icons/kakao-map.png';
import naverMapIcon from '@/shared/assets/icons/naver-map.png';
import tmapIcon from '@/shared/assets/icons/tmap.png';

export const NAVIGATION_APPS = [
  { id: 'naver', label: '네이버지도', icon: naverMapIcon },
  { id: 'kakao', label: '카카오맵', icon: kakaoMapIcon },
  { id: 'tmap', label: '티맵', icon: tmapIcon },
  { id: 'google', label: '구글맵', icon: googleMapIcon },
] as const;

export type NavigationApp = (typeof NAVIGATION_APPS)[number];
export type NavigationAppId = NavigationApp['id'];

// 기존 초대장에는 모든 앱을 제공하고, 사용자가 해제한 빈 배열은 그대로 둔다.
export function selectedNavigationApps(value: unknown) {
  return NAVIGATION_APPS.filter(
    app => !Array.isArray(value) || value.includes(app.id)
  );
}
