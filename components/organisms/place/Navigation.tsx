/* eslint-disable @next/next/no-img-element -- Tiny bundled app icons render faster without Next image optimization. */
import {
  openGoogleMap,
  openKakaoMap,
  openNaverMap,
  openTMap,
} from '@/app/api/place/navigation';
import { Button } from '@/components/atoms/button';
import googleMapIcon from '@/shared/assets/icons/google-map.png';
import kakaoMapIcon from '@/shared/assets/icons/kakao-map.png';
import naverMapIcon from '@/shared/assets/icons/naver-map.png';
import tmapIcon from '@/shared/assets/icons/tmap.png';
import { useConfirm } from '@/shared/hooks/useConfirm';

// 4개 버튼을 2×2로 고정해 320px 폭에서도 한 줄에 3개+1개로 어긋나지 않게 한다.
// 좁은 컨테이너(≤ 19rem)나 큰 글씨에서는 아이콘과 라벨을 세로로 쌓아 잘림을 막는다.
const NAVIGATION_GRID_CLASS = '@container grid w-full grid-cols-2 gap-2';
const NAVIGATION_BUTTON_CLASS =
  'h-auto min-h-[38px] w-full min-w-0 gap-1 px-1 py-2 shadow-btn-drop-black @max-[19rem]:flex-col @max-[19rem]:gap-0.5';
const NAVIGATION_ICON_CLASS =
  'block size-3.5 shrink-0 self-center object-contain align-middle';
const NAVIGATION_LABEL_CLASS =
  'text-center text-sm leading-tight break-keep text-text-tertiary';

type NavigationType = 'naver' | 'kakao' | 'tmap' | 'google';

interface Props {
  lat: number;
  lng: number;
  name: string;
}

export function Navigation({ lat, lng, name }: Props) {
  const { confirm } = useConfirm();

  const openNavigation = (type: NavigationType) => {
    switch (type) {
      case 'naver':
        openNaverMap(lat, lng, name);
        break;
      case 'kakao':
        openKakaoMap(lat, lng, name);
        break;
      case 'tmap':
        openTMap(lat, lng, name);
        break;
      case 'google':
        openGoogleMap(lat, lng);
        break;
    }
  };

  const handleNavigation = async (type: NavigationType) => {
    const pathname = window.location.pathname;
    const shouldConfirm = pathname.startsWith('/editor');

    if (!shouldConfirm) {
      openNavigation(type);
      return;
    }

    const isConfirm = await confirm({
      message: '편집 내역이 저장되지 않았습니다.\n길안내를 시작하시겠습니까?',
      variant: 'white',
      xPosition: 'center',
      yPosition: 'center',
    });

    if (
      // 추후 수정되거나 삭제될 부분
      isConfirm
    ) {
      openNavigation(type);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-1">
      <p className="font-bold text-center text-text-tertiary">길 안내</p>
      <div className={NAVIGATION_GRID_CLASS}>
        <Button
          variant="bordered"
          size="sm"
          className={NAVIGATION_BUTTON_CLASS}
          onClick={() => handleNavigation('naver')}
        >
          <img
            src={naverMapIcon.src}
            alt=""
            width={14}
            height={14}
            decoding="async"
            className={NAVIGATION_ICON_CLASS}
          />
          <p className={NAVIGATION_LABEL_CLASS}>네이버지도</p>
        </Button>
        <Button
          variant="bordered"
          size="sm"
          className={NAVIGATION_BUTTON_CLASS}
          onClick={() => handleNavigation('kakao')}
        >
          <img
            src={kakaoMapIcon.src}
            alt=""
            width={14}
            height={14}
            decoding="async"
            className={NAVIGATION_ICON_CLASS}
          />
          <p className={NAVIGATION_LABEL_CLASS}>카카오맵</p>
        </Button>
        <Button
          variant="bordered"
          size="sm"
          className={NAVIGATION_BUTTON_CLASS}
          onClick={() => handleNavigation('tmap')}
        >
          <img
            src={tmapIcon.src}
            alt=""
            width={14}
            height={14}
            decoding="async"
            className={NAVIGATION_ICON_CLASS}
          />
          <p className={NAVIGATION_LABEL_CLASS}>티맵</p>
        </Button>
        <Button
          variant="bordered"
          size="sm"
          className={NAVIGATION_BUTTON_CLASS}
          onClick={() => handleNavigation('google')}
        >
          <img
            src={googleMapIcon.src}
            alt=""
            width={14}
            height={14}
            decoding="async"
            className={NAVIGATION_ICON_CLASS}
          />
          <p className={NAVIGATION_LABEL_CLASS}>구글맵</p>
        </Button>
      </div>
    </div>
  );
}
