import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

import { SKETCH_MAP_VERSION, type SketchMapData } from '@/shared/map/sketch/sketchTypes';
import type { EditorBlock } from '@/shared/types/block';

jest.mock('@/components/organisms/wrapper/MiddlePreviewWrapper', () => ({
  MiddlePreviewWrapper: ({ children }: { children: ReactNode }) => (
    <div data-testid="middle-preview-wrapper">{children}</div>
  ),
}));

jest.mock('@/shared/hooks/useBodyFontInfo', () => ({
  useBodyFontInfo: () => ({ fontFamily: 'sans-serif' }),
}));

jest.mock('./NaverMapScript', () => ({
  NaverMapScript: function MockNaverMapScript({ onReady }: { onReady: () => void }) {
    const { useEffect }: typeof import('react') = jest.requireActual('react');
    useEffect(() => onReady(), [onReady]);
    return <div data-testid="naver-map-script" />;
  },
}));

jest.mock('./PlaceMap', () => ({
  PlaceMap: ({ lat, lng }: { lat: number; lng: number }) => (
    <div data-testid="naver-map">{lat}, {lng}</div>
  ),
}));

jest.mock('./Navigation', () => ({
  Navigation: () => <div>길찾기</div>,
}));

import { PlacePreview } from './PlacePreview';

describe('PlacePreview', () => {
  const SKETCH: SketchMapData = {
    v: SKETCH_MAP_VERSION,
    lat: 37.54,
    lng: 127.04,
    radius: 500,
    density: 'standard',
    roads: [{ c: 'major', p: '100,500 900,500' }],
    areas: [],
    stations: [{ n: '언주역', code: '926', exits: ['2'], x: 640, y: 420 }],
  };

  const createBlock = (
    propsPartial: Partial<EditorBlock<'place'>['props']> = {}
  ): EditorBlock<'place'> => ({
    id: 'place-block-1',
    type: 'birthday',
    component: 'place',
    props: {
      title: '행사 장소',
      subTitle: 'LOCATION',
      country: '국내',
      placeName: '서울숲',
      placeDetail: '중앙광장',
      placeAddress: '서울특별시 성동구 뚝섬로 273',
      placeTel: '01012345678',
      checkedSubTitle: true,
      checkedPlaceTel: false,
      openMap: false,
      openNavi: false,
      mapLocked: false,
      lng: 127.04,
      lat: 37.54,
      ...propsPartial,
    },
  });

  it.each([[0, 0], [181, 37], [127, NaN]])('미확정 좌표(%s, %s)에는 길찾기를 숨긴다', (lng, lat) => {
    render(<PlacePreview blockInfo={createBlock({ lng, lat, openMap: true, openNavi: true })} className="" />);
    expect(screen.queryByText('길찾기')).not.toBeInTheDocument();
  });

  it('좌표 없이 지도를 켜면 주소 안내와 지도 검색 링크를 보여 준다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ openMap: true, openNavi: true, lng: 0, lat: 0 })}
        className="test-place"
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent('지도 위치를 확인할 수 없어요');
    expect(screen.getByRole('link', { name: '지도에서 찾기' })).toHaveAttribute(
      'href',
      `https://map.naver.com/v5/search/${encodeURIComponent('서울특별시 성동구 뚝섬로 273')}`
    );
    expect(screen.queryByText('길찾기')).not.toBeInTheDocument();
  });

  it('주소도 좌표도 없이 지도를 켜면 주소 미입력 안내를 보여 준다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ openMap: true, lng: 0, lat: 0, placeAddress: '' })}
        className="test-place"
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent('장소 주소가 아직 입력되지 않았어요');
    expect(screen.queryByRole('link', { name: '지도에서 찾기' })).not.toBeInTheDocument();
  });

  it('장소명과 상세를 접근성 이름에서 구분해 읽는다', () => {
    render(<PlacePreview blockInfo={createBlock()} className="test-place" />);
    expect(screen.getByLabelText('서울숲, 중앙광장')).toBeInTheDocument();
  });

  it('does not render TEL when checkedPlaceTel is false by default', () => {
    render(<PlacePreview blockInfo={createBlock()} className="test-place" />);
    expect(screen.queryByText(/TEL\./i)).not.toBeInTheDocument();
  });

  it('renders TEL when checkedPlaceTel is true and placeTel is provided', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ checkedPlaceTel: true, placeTel: '01012345678' })}
        className="test-place"
      />
    );
    expect(screen.getByText('TEL. 010-1234-5678')).toBeInTheDocument();
  });

  it('하객 화면에서는 전화번호를 tel: 링크로 건다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ checkedPlaceTel: true, placeTel: '010-1234-5678' })}
        className="test-place"
      />
    );

    expect(screen.getByRole('link', { name: 'TEL. 010-1234-5678' })).toHaveAttribute(
      'href',
      'tel:01012345678'
    );
  });

  it('편집기 캔버스에서는 전화번호를 링크로 만들지 않는다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ checkedPlaceTel: true, placeTel: '01012345678' })}
        className="test-place"
        enablePhoneLink={false}
      />
    );

    expect(screen.getByText('TEL. 010-1234-5678')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('전화번호를 숨긴 상태에서는 링크를 만들지 않는다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ checkedPlaceTel: true, placeTel: '01012345678' })}
        className="test-place"
        hideActions
      />
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('does not render TEL when checkedPlaceTel is true but placeTel is empty', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ checkedPlaceTel: true, placeTel: '' })}
        className="test-place"
      />
    );
    expect(screen.queryByText(/TEL\./i)).not.toBeInTheDocument();
  });

  it('미니멀 약도 모드에서는 저장된 약도를 SVG로 그린다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({
          openMap: true,
          mapStyle: 'sketch',
          sketch: SKETCH,
          placeName: '라움아트센터',
        })}
        className="test-place"
      />
    );

    expect(
      screen.getByRole('img', { name: '라움아트센터 약도' })
    ).toBeInTheDocument();
    expect(screen.getByText('언주역')).toBeInTheDocument();
  });

  it('주소가 바뀐 뒤에는 현재 주소의 네이버 지도와 길찾기를 보여 준다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({
          openMap: true,
          openNavi: true,
          mapStyle: 'sketch',
          sketch: SKETCH,
          lat: 37.5402,
        })}
      />
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByTestId('naver-map')).toHaveTextContent('37.5402, 127.04');
    expect(screen.getByText('길찾기')).toBeInTheDocument();
  });

  it('약도 모드라도 지도를 끄면 약도를 그리지 않는다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({
          openMap: false,
          mapStyle: 'sketch',
          sketch: SKETCH,
        })}
        className="test-place"
      />
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('좌표가 없어 지도를 그리지 않을 때는 네이버 지도 SDK를 요청하지 않는다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ openMap: true, lng: 0, lat: 0 })}
        className="test-place"
      />
    );

    expect(screen.queryByTestId('naver-map-script')).not.toBeInTheDocument();
    expect(screen.queryByTestId('naver-map')).not.toBeInTheDocument();
  });

  it('지도를 꺼 둔 초대장은 네이버 지도 SDK를 요청하지 않는다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ openMap: false })}
        className="test-place"
      />
    );

    expect(screen.queryByTestId('naver-map-script')).not.toBeInTheDocument();
  });

  it('약도(SVG)로 그리는 경우에는 네이버 지도 SDK를 요청하지 않는다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({
          openMap: true,
          mapStyle: 'sketch',
          sketch: SKETCH,
        })}
        className="test-place"
      />
    );

    expect(screen.queryByTestId('naver-map-script')).not.toBeInTheDocument();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('네이버 지도로 그리는 경우에만 네이버 지도 SDK를 요청한다', () => {
    render(
      <PlacePreview
        blockInfo={createBlock({ openMap: true, lng: 127.04, lat: 37.54 })}
        className="test-place"
      />
    );

    expect(screen.getByTestId('naver-map-script')).toBeInTheDocument();
    expect(screen.getByTestId('naver-map')).toBeInTheDocument();
  });
});
