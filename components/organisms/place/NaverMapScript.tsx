'use client';

import Script from 'next/script';
import { useEffect } from 'react';

interface Props {
  onReady?: () => void;
}

const NAVER_MAP_READY_EVENT = 'naver-map-ready';

const isNaverMapReady = () =>
  typeof window !== 'undefined' && Boolean(window.naver?.maps);

export function NaverMapScript({ onReady }: Props) {
  useEffect(() => {
    if (!onReady) return;

    if (isNaverMapReady()) {
      onReady();
      return;
    }

    const handleReady = () => {
      onReady();
    };

    window.addEventListener(NAVER_MAP_READY_EVENT, handleReady);

    return () => {
      window.removeEventListener(NAVER_MAP_READY_EVENT, handleReady);
    };
  }, [onReady]);

  const handleReady = () => {
    window.dispatchEvent(new Event(NAVER_MAP_READY_EVENT));
  };

  return (
    <Script
      id="naver-map-sdk"
      // 지도는 초대장 아래쪽에 있다. 첫 화면의 표지와 회선을 나눠 쓰지 않도록
      // 페이지 로딩이 끝난 뒤에 받는다.
      strategy="lazyOnload"
      src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${process.env.NEXT_PUBLIC_MAP_KEY}&submodules=geocoder`}
      onReady={handleReady}
    />
  );
}
