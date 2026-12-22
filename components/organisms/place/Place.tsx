'use client';
import { useEffect, useRef, useState } from 'react';
import DaumPostcode from 'react-daum-postcode';
import { useShallow } from 'zustand/shallow';

import { UtilityButton } from '@/components/atoms/button';
import { Divider } from '@/components/atoms/divider';
import { Input } from '@/components/atoms/input';
import { Label } from '@/components/atoms/label';
import { Checkbox } from '@/components/molecules/checkbox/Checkbox';
import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import { Selector } from '@/components/molecules/selector';
import { TextField } from '@/components/molecules/text-field';
import { LeftEditorWrapper } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { useToast } from '@/shared/hooks/useToast';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { EditorBlock } from '@/shared/types/block';
import {
  formatPhoneNumber,
  normalizePhoneNumber,
} from '@/shared/utils/phoneNumber';
import {
  getDefaultPlaceTitle,
  getPlaceFieldCopy,
} from '@/shared/utils/placeTitle';
import { sanitizeEnglishTitleInput } from '@/shared/utils/stringUtils';

import { Popup } from '../popup/Popup';

import { NaverMapScript } from './NaverMapScript';
import { NavigationOptions } from './NavigationOptions';
import { NavigationReveal } from './NavigationReveal';
import { hasPlaceCoordinates } from './placeCoordinates';
import { PlaceMap } from './PlaceMap';
import { SketchMapModeTabs, SketchMapPanel } from './sketch/SketchMapPanel';
import { resolvePlaceSketchProps } from './sketch/sketchOptionsModel';
interface Props {
  blockInfo: EditorBlock<'place'>;
  id: string;
}

export function Place({ blockInfo, id }: Props) {
  const [addressQuery, setAddressQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [isPostcodeReady, setIsPostcodeReady] = useState(false);
  const [isPostcodeSlow, setIsPostcodeSlow] = useState(false);
  const geocodeRequest = useRef(0);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const { warning, error } = useToast();

  useEffect(() => {
    return () => {
      geocodeRequest.current += 1;
    };
  }, []);

  const { updateBlock } = useEditorStore(
    useShallow(state => ({
      updateBlock: state.updateBlock,
    }))
  );

  const {
    title,
    subTitle,
    placeName,
    placeDetail,
    placeAddress,
    placeTel,
    checkedSubTitle,
    checkedPlaceTel = false,
    openMap,
    openNavi,
    mapLocked,
    lng,
    lat,
    country,
  } = blockInfo.props;
  const defaultTitle = getDefaultPlaceTitle(blockInfo.type);
  const fieldCopy = getPlaceFieldCopy(blockInfo.type);
  const sketchProps = resolvePlaceSketchProps(blockInfo.props);
  const isSketchMode = sketchProps.mapStyle === 'sketch';

  const closeAddressSearch = () => {
    geocodeRequest.current += 1;
    setSubmittedQuery(null);
    setIsPostcodeReady(false);
    setIsPostcodeSlow(false);
  };

  // 외부 스크립트로 불러오는 주소 검색 UI가 뜨기 전 빈 화면만 보이지 않게 한다.
  useEffect(() => {
    if (submittedQuery === null || isPostcodeReady) return;
    const timer = setTimeout(() => setIsPostcodeSlow(true), 8000);
    return () => clearTimeout(timer);
  }, [submittedQuery, isPostcodeReady]);

  // 우편번호 팝업에서 고른 주소를 저장값으로 쓰고, geocode 는 좌표만 가져온다.
  // geocode 응답 주소를 저장하면 건물명이 주소 뒤에 붙어 표시될 수 있다.
  const searchAddress = (query: string, selectedAddress?: string) => {
    if (!isScriptLoaded || !window.naver) {
      warning('지도를 아직 불러오는 중이에요. 잠시 후 다시 검색해 주세요.');
      return;
    }
    const request = ++geocodeRequest.current;
    naver.maps.Service.geocode({ query }, (status, response) => {
      if (request !== geocodeRequest.current) return;
      const addr = response?.v2?.addresses[0];
      if (status !== naver.maps.Service.Status.OK || !addr) {
        error('주소를 찾을 수 없어요. 도로명이나 지번으로 다시 검색해 주세요.');
        return;
      }
      const { x, y } = addr;
      if (x === undefined || y === undefined) return;

      updateBlock(id, {
        placeAddress:
          selectedAddress?.trim() || addr.roadAddress || addr.jibunAddress,
        lng: Number(x),
        lat: Number(y),
      });
      setAddressQuery('');
      closeAddressSearch();
    });
  };

  const handleUpdateBlock = (key: string, value: string | number | boolean) => {
    updateBlock(id, { [key]: value });
  };

  return (
    <>
      <NaverMapScript onReady={() => setIsScriptLoaded(true)} />
      <LeftEditorWrapper ariaLabel={defaultTitle}>
        <NavigationBar>{defaultTitle} 편집 페이지</NavigationBar>
        <TextField
          label="제목"
          inputProps={{
            placeholder: defaultTitle,
            onChange: e => handleUpdateBlock('title', e.target.value),
            value: title ?? '',
          }}
          className="w-full py-1.5 text-center"
        />
        {checkedSubTitle && (
          <TextField
            label="영문제목"
            inputProps={{
              placeholder: 'LOCATION',
              value: subTitle ?? '',
              onChange: e =>
                handleUpdateBlock(
                  'subTitle',
                  sanitizeEnglishTitleInput(e.target)
                ),
            }}
            className="w-full py-1.5 text-center"
          />
        )}
        <Divider className="w-full" />
        <section className="flex flex-row flex-wrap gap-2 w-full py-1.5">
          <Label
            htmlFor="address"
            className="font-semibold shrink-0 text-center"
          >
            주소
          </Label>
          <Selector
            className="w-[72px] shrink-0"
            ariaLabel="국내·국외 주소"
            placeholder="국내"
            options={[
              { value: '국내', label: '국내' },
              { value: '국외', label: '국외' },
            ]}
            onSelect={val => handleUpdateBlock('country', val.value)}
            selected={country ? { label: country, value: country } : null}
          />
          <form
            className="flex min-w-[200px] flex-1 items-center gap-1"
            onSubmit={event => {
              event.preventDefault();
              setIsPostcodeReady(false);
              setIsPostcodeSlow(false);
              setSubmittedQuery((addressQuery || placeAddress || '').trim());
            }}
          >
            <Input
              id="address"
              placeholder="도로명 또는 건물명"
              enterKeyHint="search"
              value={addressQuery || placeAddress || ''}
              // 선택한 주소는 저장되는 값이므로 입력란에도 그대로 보여 준다.
              // 검색어와 저장값이 섞이지 않도록 선택 후에는 읽기 전용으로 둔다.
              readOnly={!addressQuery && Boolean(placeAddress)}
              title={!addressQuery && placeAddress ? placeAddress : undefined}
              onChange={event => setAddressQuery(event.target.value)}
              onKeyDown={event => {
                if (
                  event.key === 'Enter' &&
                  (event.nativeEvent.isComposing ||
                    event.nativeEvent.keyCode === 229)
                ) {
                  event.preventDefault();
                }
              }}
              className="min-w-0 flex-1 text-left"
            />
            <UtilityButton
              type="submit"
              className="shrink-0 whitespace-nowrap"
              aria-label="주소 검색"
            >
              검색
            </UtilityButton>
          </form>
          {submittedQuery !== null && (
            <Popup
              onClose={closeAddressSearch}
              popupTitle="주소 검색"
              wrapperClassName="max-w-[480px] h-[640px] max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-16px)] overflow-hidden"
              contentClassName="min-h-0 flex-1 overflow-auto"
            >
              <div className="relative h-full">
                {!isPostcodeReady && (
                  <p
                    role="status"
                    className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-bg-sub px-4 py-3 text-center text-sm text-text-secondary"
                  >
                    {isPostcodeSlow
                      ? '주소 검색을 불러오지 못했어요. 닫고 다시 열어 주세요.'
                      : '주소 검색을 불러오는 중이에요…'}
                  </p>
                )}
                <DaumPostcode
                  scriptUrl="https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js"
                  defaultQuery={submittedQuery}
                  onComplete={data => {
                    searchAddress(data.address, data.address);
                  }}
                  onResize={() => setIsPostcodeReady(true)}
                  onSearch={() => setIsPostcodeReady(true)}
                  autoClose={false}
                  style={{ height: '100%' }}
                />
              </div>
            </Popup>
          )}
        </section>
        {placeAddress && (
          <p className="w-full break-words text-xs text-text-secondary">
            선택한 주소 · {placeAddress}
          </p>
        )}
        <TextField
          label={fieldCopy.placeNameLabel}
          inputProps={{
            placeholder: fieldCopy.placeNamePlaceholder,
            onChange: e => handleUpdateBlock('placeName', e.target.value),
            value: placeName,
          }}
          className="w-full py-1.5 text-center"
        />
        <TextField
          label={fieldCopy.placeDetailLabel}
          inputProps={{
            placeholder: fieldCopy.placeDetailPlaceholder,
            onChange: e => handleUpdateBlock('placeDetail', e.target.value),
            value: placeDetail,
          }}
          className="w-full py-1.5 text-center"
        />
        {checkedPlaceTel && (
          <TextField
            label="연락처"
            inputProps={{
              placeholder: fieldCopy.placeTelPlaceholder,
              type: 'tel',
              inputMode: 'tel',
              onChange: e =>
                handleUpdateBlock(
                  'placeTel',
                  normalizePhoneNumber(e.target.value)
                ),
              value: formatPhoneNumber(placeTel),
            }}
            className="w-full py-1.5 text-center"
          />
        )}
        <section className="flex flex-row gap-2 items-start w-full py-1.5">
          <Label className="font-semibold shrink-0 pt-0.5">추가기능</Label>
          <div className="flex flex-col gap-2 w-full">
            <div className="flex flex-row flex-wrap gap-2 items-center">
              <Checkbox
                onChange={e =>
                  handleUpdateBlock('checkedSubTitle', e.target.checked)
                }
                checked={checkedSubTitle}
              >
                <span className="text-[13px]">영문 제목 추가</span>
              </Checkbox>
              <Checkbox
                onChange={e =>
                  handleUpdateBlock('checkedPlaceTel', e.target.checked)
                }
                checked={checkedPlaceTel}
              >
                <span className="text-[13px]">연락처 추가</span>
              </Checkbox>
              <Checkbox
                direction="right"
                onChange={() => handleUpdateBlock('openMap', !openMap)}
                checked={openMap}
              >
                <span className="text-[13px]">지도</span>
              </Checkbox>
            </div>
            {openMap && (
              <div className="flex flex-col gap-1.5 pl-2 border-l-2 border-gray-200">
                {!isSketchMode && (
                  <Checkbox
                    direction="right"
                    onChange={() => handleUpdateBlock('mapLocked', !mapLocked)}
                    checked={Boolean(mapLocked)}
                  >
                    <span className="text-[13px]">
                      지도 고정 (지도가 움직이지 않아요.)
                    </span>
                  </Checkbox>
                )}
                <Checkbox
                  direction="right"
                  onChange={() => handleUpdateBlock('openNavi', !openNavi)}
                  checked={openNavi}
                >
                  <span className="text-[13px]">내비 앱 바로가기 버튼</span>
                </Checkbox>
                <NavigationReveal>
                  {openNavi && (
                    <NavigationOptions
                      value={blockInfo.props.navigationApps}
                      onChange={navigationApps =>
                        updateBlock(id, { navigationApps })
                      }
                    />
                  )}
                </NavigationReveal>
              </div>
            )}
          </div>
        </section>
        {openMap && (
          <div className="flex w-full flex-col gap-1.5">
            <SketchMapModeTabs
              value={sketchProps.mapStyle}
              onChange={value => handleUpdateBlock('mapStyle', value)}
            />
            {isSketchMode ? (
              <SketchMapPanel
                lat={lat}
                lng={lng}
                venueLabel={placeName || placeAddress}
                props={sketchProps}
                onChange={patch => updateBlock(id, patch)}
              />
            ) : hasPlaceCoordinates(lng, lat) ? (
              isScriptLoaded && (
                <PlaceMap lng={lng} lat={lat} locked={Boolean(mapLocked)} />
              )
            ) : (
              <p
                role="alert"
                className="rounded-md bg-bg-sub px-3 py-2 text-xs text-text-secondary"
              >
                {placeAddress?.trim()
                  ? '지도에 표시할 위치가 정해지지 않았어요. 주소를 검색해 위치를 선택해 주세요.'
                  : placeName?.trim()
                    ? '장소명만 입력되어 있어요. 행사장 주소를 입력하고 검색해 위치를 선택해 주세요.'
                    : '행사장 주소를 입력하고 검색해 위치를 선택해 주세요.'}
              </p>
            )}
          </div>
        )}
      </LeftEditorWrapper>
    </>
  );
}
