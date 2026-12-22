/* eslint-disable @next/next/no-img-element -- Tiny bundled app icons render faster without Next image optimization. */
import {
  openKakaoMap,
  openNaverMap,
  openTMap,
} from '@/app/api/place/navigation';
import { Button } from '@/components/atoms/button';
import kakaoMapIcon from '@/shared/assets/icons/kakao-map.png';
import naverMapIcon from '@/shared/assets/icons/naver-map.png';
import tmapIcon from '@/shared/assets/icons/tmap.png';
import { useConfirm } from '@/shared/hooks/useConfirm';

// 큰 글씨에서도 앱 이름이 한 줄에 들어갈 너비를 먼저 확보하고 남은 공간을 나눈다.
const NAVIGATION_BUTTON_CLASS =
  'h-auto min-h-[38px] w-auto min-w-max flex-1 gap-1 p-1 shadow-btn-drop-black @max-[19rem]:flex-col';
const NAVIGATION_ICON_CLASS =
  'block size-3.5 shrink-0 self-center object-contain align-middle';
const NAVIGATION_LABEL_CLASS = 'text-sm leading-tight text-text-tertiary';

interface Props {
  lat: number;
  lng: number;
  name: string;
}

export function Navigation({ lat, lng, name }: Props) {
  const { confirm } = useConfirm();

  const openNavigation = (type: 'naver' | 'kakao' | 'tmap') => {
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
    }
  };

  const handleNavigation = async (type: 'naver' | 'kakao' | 'tmap') => {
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
      <div className="@container flex flex-wrap gap-2">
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
      </div>
    </div>
  );
}
