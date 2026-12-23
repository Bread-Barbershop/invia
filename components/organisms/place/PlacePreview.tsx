'use client';

import { HTMLAttributes, useState } from 'react';

import { MiddlePreviewWrapper } from '@/components/organisms/wrapper/MiddlePreviewWrapper';
import { useBodyFontInfo } from '@/shared/hooks/useBodyFontInfo';
import { resolveSketchPalette } from '@/shared/map/sketch/palettes';
import { matchesSketchMapSettings } from '@/shared/map/sketch/sketchTypes';
import type { EditorBlock } from '@/shared/types/block';
import { formatPhoneNumber, toTelHref } from '@/shared/utils/phoneNumber';
import {
  getDefaultPlaceTitle,
  normalizePlaceTitle,
} from '@/shared/utils/placeTitle';

import { NaverMapScript } from './NaverMapScript';
import { Navigation } from './Navigation';
import { selectedNavigationApps } from './navigationApps';
import { NavigationReveal } from './NavigationReveal';
import { hasPlaceCoordinates } from './placeCoordinates';
import { PlaceMap } from './PlaceMap';
import { buildPlaceMapSearchUrl } from './placeMapSearchUrl';
import { SketchErrorBoundary } from './sketch/SketchErrorBoundary';
import { SketchMapSvg } from './sketch/SketchMapSvg';
import { resolvePlaceSketchProps } from './sketch/sketchOptionsModel';

interface Props extends HTMLAttributes<HTMLDivElement> {
  blockInfo: EditorBlock<'place'>;
  className: string;
  titleClassName?: string;
  hideActions?: boolean;
  /** 하객 화면에서 지도 좌표가 없을 때만 주소 검색 안내와 링크를 제공한다. */
  isGuestPage?: boolean;
  /**
   * 전화번호를 `tel:` 링크로 만들지 정한다.
   * 편집기 캔버스처럼 블록을 고르는 화면에서는 끈다.
   */
  enablePhoneLink?: boolean;
}

export const PlacePreview = ({
  blockInfo,
  className,
  titleClassName,
  hideActions,
  isGuestPage = false,
  enablePhoneLink = true,
  ...rest
}: Props) => {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const {
    title,
    subTitle,
    placeName,
    placeDetail,
    placeAddress,
    placeTel,
    checkedSubTitle,
    checkedPlaceTel = false,
    mapLocked,
  } = blockInfo.props;
  const { lat, lng } = blockInfo.props;
  const hasCoordinates = hasPlaceCoordinates(lng, lat);
  const showMap = blockInfo.props.openMap && hasCoordinates;
  const apps = selectedNavigationApps(blockInfo.props.navigationApps);
  // 지도를 켰는데 좌표가 없으면 지도·내비가 조용히 사라지지 않도록 안내를 남긴다.
  const mapUnavailable = blockInfo.props.openMap && !hasCoordinates;
  const trimmedAddress = placeAddress?.trim() ?? '';
  const trimmedPlaceName = placeName?.trim() ?? '';
  const trimmedPlaceDetail = placeDetail?.trim() ?? '';
  const placeDescription = [trimmedPlaceName, trimmedPlaceDetail]
    .filter(Boolean)
    .join(', ');
  const addressSearchUrl = buildPlaceMapSearchUrl(trimmedAddress);
  const sketchProps = resolvePlaceSketchProps(blockInfo.props);
  const currentSketch =
    sketchProps.mapStyle === 'sketch' &&
    matchesSketchMapSettings(sketchProps.sketch, {
      lat,
      lng,
      radius: sketchProps.sketchRadius,
      density: sketchProps.sketchDensity,
    })
      ? sketchProps.sketch
      : null;
  // 네이버 지도 SDK는 실제로 지도를 그릴 때만 필요하다. 좌표가 없거나 약도 모드면
  // 지도를 그리지 않으므로 326KB짜리 스크립트를 내려받지 않는다.
  const needsNaverMap = showMap && !currentSketch;
  const defaultTitle = getDefaultPlaceTitle(blockInfo.type);
  const { fontFamily, fontSize } = useBodyFontInfo();
  const telHref =
    checkedPlaceTel && !hideActions && enablePhoneLink
      ? toTelHref(placeTel)
      : null;
  const telLabel = `TEL. ${
    hideActions ? placeTel : formatPhoneNumber(placeTel ?? '')
  }`;
  const detailStyle = {
    fontFamily,
    fontSize: `max(1rem, ${fontSize ?? '1rem'})`,
  };

  return (
    <MiddlePreviewWrapper
      className={className}
      childClassName="gap-6"
      titleClassName={titleClassName}
      checkedSubTitle={checkedSubTitle}
      subTitle={subTitle}
      subTitleDefault="LOCATION"
      mainTitle={normalizePlaceTitle(title, blockInfo.type)}
      mainTitleDefault={defaultTitle}
      {...rest}
    >
      {needsNaverMap && (
        <NaverMapScript onReady={() => setIsScriptLoaded(true)} />
      )}
      <section
        className="flex flex-col justify-center items-center text-text-primary [[data-invitation-dark]_&]:text-white"
        style={detailStyle}
      >
        <p className="font-normal">{placeAddress}</p>
        <p className="font-normal">{placeDescription}</p>
      </section>
      {checkedPlaceTel && Boolean(placeTel?.trim()) && (
        <p className="font-normal text-text-tertiary [[data-invitation-dark]_&]:text-white/85" style={detailStyle}>
          {telHref ? (
            <a
              href={telHref}
              className="underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
            >
              {telLabel}
            </a>
          ) : (
            telLabel
          )}
        </p>
      )}

      {showMap && currentSketch && (
        <SketchErrorBoundary label="preview" fallback={null}>
          <SketchMapSvg
            data={currentSketch}
            palette={resolveSketchPalette(sketchProps.sketchPalette)}
            showStations={sketchProps.sketchShowStations}
            showVenueLabel={sketchProps.sketchShowLabel}
            showScale={sketchProps.sketchShowScale}
            venueLabel={placeName || placeAddress}
            className="overflow-hidden rounded-lg"
          />
        </SketchErrorBoundary>
      )}

      {needsNaverMap && isScriptLoaded && (
        <PlaceMap
          lng={blockInfo.props.lng}
          lat={blockInfo.props.lat}
          category="preview"
          locked={Boolean(mapLocked)}
        />
      )}

      {mapUnavailable && (!isGuestPage || Boolean(addressSearchUrl)) && (
        <div className="flex w-full flex-col items-center gap-2">
          <p role="status" className="text-center text-sm text-text-secondary [[data-invitation-dark]_&]:text-white/85">
            {isGuestPage
              ? '지도에서 행사장 위치를 확인해 주세요.'
              : trimmedAddress
                ? '지도에 표시할 위치가 정해지지 않았어요. 주소를 검색해 위치를 선택해 주세요.'
                : trimmedPlaceName
                  ? '장소명만 입력되어 있어요. 행사장 주소를 입력해 검색해야 지도를 표시할 수 있어요.'
                  : '행사장 주소를 입력하고 검색해 위치를 선택해 주세요.'}
          </p>
          {isGuestPage && addressSearchUrl && (
            <a
              href={addressSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border px-4 py-2 text-center text-sm font-semibold"
            >
              행사장 주소로 지도에서 찾기
            </a>
          )}
        </div>
      )}

      <NavigationReveal>
        {showMap && blockInfo.props.openNavi && apps.length > 0 && (
          <Navigation
            apps={apps}
            lat={lat}
            lng={lng}
            name={blockInfo.props.placeAddress}
          />
        )}
      </NavigationReveal>
    </MiddlePreviewWrapper>
  );
};
