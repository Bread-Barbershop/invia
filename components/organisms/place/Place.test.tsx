import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useState, type Dispatch } from 'react';

import { ToastContainer } from '@/components/molecules/toast/ToastContainer';
import { BODY_BULK_DATA, TITLE_BULK_DATA } from '@/shared/data/sample/bulkData';
import { useToastStore } from '@/shared/store/useToastStore';
import type { EditorBlock } from '@/shared/types/block';

jest.mock('@/components/molecules/toast/ToastBar', () => ({
  ToastBar: ({ message }: { message: string }) => <span>{message}</span>,
}));

const mockUpdateBlock = jest.fn();

jest.mock('@/shared/store/editorStore/useEditorStore', () => ({
  useEditorStore: (selector: unknown) =>
    (selector as CallableFunction)({
      updateBlock: mockUpdateBlock,
      titleData: TITLE_BULK_DATA,
      bodyData: BODY_BULK_DATA,
    }),
}));

jest.mock('@/components/molecules/selector', () => ({
  Selector: () => <div data-testid="selector" />,
}));

jest.mock(
  'react-daum-postcode',
  () =>
    function MockPostcode({
      defaultQuery,
      onComplete,
    }: {
      defaultQuery: string;
      onComplete: Dispatch<{ address: string }>;
    }) {
      return (
        <>
          <input aria-label="우편번호 검색어" defaultValue={defaultQuery} />
          <button
            onClick={() => onComplete({ address: '서울 성동구 성수이로 10' })}
          >
            주소 선택
          </button>
        </>
      );
    }
);

jest.mock('./PlaceMap', () => ({
  PlaceMap: () => null,
}));

import { Place } from './Place';
import { PlacePreview } from './PlacePreview';

/** 주소를 고르면 블록이 갱신되는 편집기 상태를 재현하는 테스트용 껍데기. */
function PlaceWithLiveBlock({
  props: initialProps,
  withPreview = false,
}: {
  props: EditorBlock<'place'>['props'];
  withPreview?: boolean;
}) {
  const [props, setProps] = useState(initialProps);

  useEffect(() => {
    mockUpdateBlock.mockImplementation(
      (_id: string, patch: Partial<EditorBlock<'place'>['props']>) => {
        setProps(previous => ({ ...previous, ...patch }));
      }
    );
  }, []);

  const blockInfo: EditorBlock<'place'> = {
    id: 'place-block-1',
    type: 'birthday',
    component: 'place',
    props,
  };
  return (
    <>
      <Place blockInfo={blockInfo} id={blockInfo.id} />
      {withPreview && <PlacePreview blockInfo={blockInfo} className="" />}
    </>
  );
}

describe('Place', () => {
  beforeEach(() => {
    mockUpdateBlock.mockClear();
    useToastStore.setState({ message: null, isVisible: false });
  });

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
      placeAddress: '',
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

  it('기존 초대장은 네 앱을 모두 제공하고 바로가기를 껐다 켜도 앱 선택을 유지한다', async () => {
    const user = userEvent.setup();
    const { props } = createBlock({ openMap: true, openNavi: true });
    render(<PlaceWithLiveBlock props={props} withPreview />);
    for (const name of ['네이버지도', '카카오맵', '티맵', '구글맵']) {
      expect(screen.getByRole('checkbox', { name })).toBeChecked();
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
    await user.click(screen.getByRole('checkbox', { name: '카카오맵' }));
    expect(mockUpdateBlock).toHaveBeenLastCalledWith('place-block-1', {
      navigationApps: ['naver', 'tmap', 'google'],
    });
    expect(
      screen.queryByRole('button', { name: '카카오맵' })
    ).not.toBeInTheDocument();
    const toggle = screen.getByRole('checkbox', {
      name: '내비 앱 바로가기 버튼',
    });
    await user.click(toggle);
    await waitFor(() =>
      expect(screen.queryByText('길 안내')).not.toBeInTheDocument()
    );
    expect(
      screen.queryByRole('group', { name: '길 안내 앱 선택' })
    ).not.toBeInTheDocument();
    await user.click(toggle);
    expect(
      screen.getByRole('checkbox', { name: '카카오맵' })
    ).not.toBeChecked();
    expect(
      screen.queryByRole('button', { name: '카카오맵' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '구글맵' })).toBeInTheDocument();
  });

  it('전체 해제 시 길 안내를 숨기고 빠르게 다시 선택한 앱은 한 번만 표시한다', async () => {
    const user = userEvent.setup();
    const { props } = createBlock({ openMap: true, openNavi: true });
    render(<PlaceWithLiveBlock props={props} withPreview />);
    await user.click(screen.getByRole('button', { name: '전체 해제' }));
    expect(mockUpdateBlock).toHaveBeenLastCalledWith('place-block-1', {
      navigationApps: [],
    });
    await waitFor(() =>
      expect(screen.queryByText('길 안내')).not.toBeInTheDocument()
    );
    const google = screen.getByRole('checkbox', { name: '구글맵' });
    await user.click(google);
    expect(screen.getByRole('button', { name: '구글맵' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '티맵' })
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '전체 선택' }));
    await user.dblClick(google);
    expect(google).toBeChecked();
    expect(screen.getByRole('button', { name: '구글맵' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '티맵' })).toBeInTheDocument();
  });

  it.each(['엔터', '검색 버튼'])(
    '%s로 입력한 한글 검색어 전체를 전달한다',
    async method => {
      const user = userEvent.setup();
      render(<Place blockInfo={createBlock()} id="place-block-1" />);
      const input = screen.getByRole('textbox', { name: '주소' });
      await user.type(input, '성수이로');

      expect(
        screen.queryByLabelText('우편번호 검색어')
      ).not.toBeInTheDocument();
      if (method === '엔터') await user.keyboard('{Enter}');
      else await user.click(screen.getByRole('button', { name: '주소 검색' }));

      expect(screen.getByLabelText('우편번호 검색어')).toHaveValue('성수이로');
      expect(mockUpdateBlock).not.toHaveBeenCalled();
    }
  );

  it('한글 조합을 확정하는 엔터로는 검색을 시작하지 않는다', () => {
    render(<Place blockInfo={createBlock()} id="place-block-1" />);
    const input = screen.getByRole('textbox', { name: '주소' });

    expect(fireEvent.keyDown(input, { key: 'Enter', isComposing: true })).toBe(
      false
    );
    expect(fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 })).toBe(
      false
    );
    expect(screen.queryByLabelText('우편번호 검색어')).not.toBeInTheDocument();
  });

  it('좁은 패널에서도 검색 버튼 글자가 잘리지 않게 줄바꿈을 막는다', () => {
    render(<Place blockInfo={createBlock()} id="place-block-1" />);
    expect(screen.getByRole('button', { name: '주소 검색' })).toHaveClass(
      'whitespace-nowrap'
    );
  });

  it('주소 검색 팝업이 뜨면 로딩 안내를 먼저 보여 준다', async () => {
    const user = userEvent.setup();
    render(<Place blockInfo={createBlock()} id="place-block-1" />);
    await user.type(
      screen.getByRole('textbox', { name: '주소' }),
      '성수{Enter}'
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      '주소 검색을 불러오는 중이에요'
    );
  });

  it('검색을 취소하면 검색어가 유지되고 고쳐 다시 검색할 수 있다', async () => {
    const user = userEvent.setup();
    const block = createBlock();
    render(<Place blockInfo={block} id={block.id} />);
    const input = screen.getByRole('textbox', { name: '주소' });
    await user.type(input, '성수{Enter}');
    await user.click(screen.getByRole('button', { name: '닫기' }));

    expect(mockUpdateBlock).not.toHaveBeenCalled();
    await user.type(input, '이로{Enter}');
    expect(screen.getByLabelText('우편번호 검색어')).toHaveValue('성수이로');
  });

  it('저장된 주소가 있으면 입력란에도 그 주소를 읽기 전용으로 보여 준다', () => {
    const placeAddress = '서울특별시 성동구 뚝섬로 273';
    render(
      <Place blockInfo={createBlock({ placeAddress })} id="place-block-1" />
    );

    const input = screen.getByRole('textbox', { name: '주소' });
    expect(input).toHaveValue(placeAddress);
    expect(input).toHaveAttribute('readonly');
  });

  it('저장된 주소가 있으면 검색 버튼이 그 주소로 우편번호 검색을 연다', async () => {
    const user = userEvent.setup();
    const placeAddress = '서울특별시 성동구 뚝섬로 273';
    render(
      <Place blockInfo={createBlock({ placeAddress })} id="place-block-1" />
    );

    await user.click(screen.getByRole('button', { name: '주소 검색' }));

    expect(screen.getByLabelText('우편번호 검색어')).toHaveValue(placeAddress);
  });

  it('검색 결과를 선택하면 주소와 지도 좌표가 함께 반영된다', async () => {
    const user = userEvent.setup();
    const roadAddress = '서울 성동구 성수이로 10';
    const geocode = jest.fn((_request, resolve) =>
      resolve('OK', {
        v2: { addresses: [{ roadAddress, x: '127.05', y: '37.54' }] },
      })
    );
    Object.defineProperty(window, 'naver', {
      configurable: true,
      value: { maps: { Service: { Status: { OK: 'OK' }, geocode } } },
    });
    try {
      const block = createBlock();
      render(<Place blockInfo={block} id={block.id} />);
      await user.type(
        screen.getByRole('textbox', { name: '주소' }),
        '성수{Enter}'
      );
      await user.click(screen.getByRole('button', { name: '주소 선택' }));

      expect(geocode).toHaveBeenCalledWith(
        { query: roadAddress },
        expect.any(Function)
      );
      expect(mockUpdateBlock).toHaveBeenCalledWith(block.id, {
        placeAddress: roadAddress,
        lng: 127.05,
        lat: 37.54,
      });
      expect(
        screen.queryByLabelText('우편번호 검색어')
      ).not.toBeInTheDocument();
    } finally {
      Reflect.deleteProperty(window, 'naver');
    }
  });

  it('geocode 주소에 건물명이 붙어도 팝업에서 고른 주소를 저장한다', async () => {
    const user = userEvent.setup();
    const geocode = jest.fn((_request, resolve) =>
      resolve('OK', {
        v2: {
          addresses: [
            {
              roadAddress: '서울 성동구 성수이로 10 성수빌딩',
              jibunAddress: '서울 성동구 성수동 1 성수빌딩',
              x: '127.05',
              y: '37.54',
            },
          ],
        },
      })
    );
    Object.defineProperty(window, 'naver', {
      configurable: true,
      value: { maps: { Service: { Status: { OK: 'OK' }, geocode } } },
    });
    try {
      const block = createBlock();
      render(<Place blockInfo={block} id={block.id} />);
      await user.type(
        screen.getByRole('textbox', { name: '주소' }),
        '성수{Enter}'
      );
      await user.click(screen.getByRole('button', { name: '주소 선택' }));
      expect(mockUpdateBlock).toHaveBeenCalledWith(block.id, {
        placeAddress: '서울 성동구 성수이로 10',
        lng: 127.05,
        lat: 37.54,
      });
    } finally {
      Reflect.deleteProperty(window, 'naver');
    }
  });

  it('주소를 선택하면 입력란에도 선택한 주소가 보인다', async () => {
    const user = userEvent.setup();
    const roadAddress = '서울 성동구 성수이로 10';
    const geocode = jest.fn((_request, resolve) =>
      resolve('OK', {
        v2: { addresses: [{ roadAddress, x: '127.05', y: '37.54' }] },
      })
    );
    Object.defineProperty(window, 'naver', {
      configurable: true,
      value: {
        maps: { Service: { Status: { OK: 'OK' }, geocode } },
      },
    });
    try {
      render(<PlaceWithLiveBlock props={createBlock().props} />);
      await user.type(
        screen.getByRole('textbox', { name: '주소' }),
        '성수{Enter}'
      );
      await user.click(screen.getByRole('button', { name: '주소 선택' }));

      expect(screen.getByRole('textbox', { name: '주소' })).toHaveValue(
        roadAddress
      );
    } finally {
      Reflect.deleteProperty(window, 'naver');
    }
  });

  it('지도 스크립트가 아직 없으면 브라우저 alert 대신 안내 토스트를 보여 준다', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    const user = userEvent.setup();
    render(
      <>
        <Place blockInfo={createBlock()} id="place-block-1" />
        <ToastContainer />
      </>
    );

    await user.type(
      screen.getByRole('textbox', { name: '주소' }),
      '성수{Enter}'
    );
    await user.click(screen.getByRole('button', { name: '주소 선택' }));

    expect(
      screen.getByText(
        '지도를 아직 불러오는 중이에요. 잠시 후 다시 검색해 주세요.'
      )
    ).toBeVisible();
    expect(alertSpy).not.toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('주소 검색 결과가 없으면 브라우저 alert 대신 안내 토스트를 보여 준다', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    const user = userEvent.setup();
    const geocode = jest.fn((_request, resolve) =>
      resolve('ERROR', { v2: { addresses: [] } })
    );
    Object.defineProperty(window, 'naver', {
      configurable: true,
      value: { maps: { Service: { Status: { OK: 'OK' }, geocode } } },
    });
    try {
      render(
        <>
          <Place blockInfo={createBlock()} id="place-block-1" />
          <ToastContainer />
        </>
      );

      await user.type(
        screen.getByRole('textbox', { name: '주소' }),
        '성수{Enter}'
      );
      await user.click(screen.getByRole('button', { name: '주소 선택' }));

      expect(
        screen.getByText(
          '주소를 찾을 수 없어요. 도로명이나 지번으로 다시 검색해 주세요.'
        )
      ).toBeVisible();
      expect(alertSpy).not.toHaveBeenCalled();
      expect(mockUpdateBlock).not.toHaveBeenCalled();
    } finally {
      Reflect.deleteProperty(window, 'naver');
      alertSpy.mockRestore();
    }
  });

  it('renders "연락처 추가" checkbox unchecked by default and does not render 연락처 input', () => {
    render(<Place blockInfo={createBlock()} id="place-block-1" />);

    const checkbox = screen.getByLabelText('연락처 추가');
    expect(checkbox).not.toBeChecked();
    expect(screen.queryByLabelText('연락처')).not.toBeInTheDocument();
  });

  it('renders "연락처" input when checkedPlaceTel is true', () => {
    render(
      <Place
        blockInfo={createBlock({ checkedPlaceTel: true })}
        id="place-block-1"
      />
    );

    const checkbox = screen.getByLabelText('연락처 추가');
    expect(checkbox).toBeChecked();
    expect(screen.getByLabelText('연락처')).toBeInTheDocument();
  });

  it('calls updateBlock with checkedPlaceTel when checkbox is clicked', () => {
    render(<Place blockInfo={createBlock()} id="place-block-1" />);

    const checkbox = screen.getByLabelText('연락처 추가');
    fireEvent.click(checkbox);

    expect(mockUpdateBlock).toHaveBeenCalledWith('place-block-1', {
      checkedPlaceTel: true,
    });
  });

  it('지도를 켰을 때 지도/미니멀 약도 탭을 보여 준다', () => {
    render(
      <Place blockInfo={createBlock({ openMap: true })} id="place-block-1" />
    );

    expect(screen.getByRole('tab', { name: '지도' })).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: '미니멀 약도' })
    ).toBeInTheDocument();
  });

  it('좌표 없이 지도를 켜면 주소 검색 경고를 보여 준다', () => {
    render(
      <Place
        blockInfo={createBlock({ openMap: true, lng: 0, lat: 0 })}
        id="place-block-1"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      '장소명만 입력되어 있어요'
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      '주소를 입력하고 검색해 위치를 선택'
    );
  });

  it('주소만 입력되고 좌표가 없으면 주소 검색을 완료하도록 안내한다', () => {
    render(
      <Place
        blockInfo={createBlock({
          openMap: true,
          placeAddress: '서울특별시 성동구 뚝섬로 273',
          lng: 0,
          lat: 0,
        })}
        id="place-block-1"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      '지도에 표시할 위치가 정해지지 않았어요'
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      '주소를 검색해 위치를 선택'
    );
  });

  it('미니멀 약도 탭을 누르면 mapStyle을 sketch로 저장한다', () => {
    render(
      <Place blockInfo={createBlock({ openMap: true })} id="place-block-1" />
    );

    fireEvent.click(screen.getByRole('tab', { name: '미니멀 약도' }));

    expect(mockUpdateBlock).toHaveBeenCalledWith('place-block-1', {
      mapStyle: 'sketch',
    });
  });

  it('지도가 꺼져 있으면 약도 탭을 노출하지 않는다', () => {
    render(
      <Place blockInfo={createBlock({ openMap: false })} id="place-block-1" />
    );

    expect(
      screen.queryByRole('tab', { name: '미니멀 약도' })
    ).not.toBeInTheDocument();
  });
});
