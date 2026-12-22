import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockConfirm = jest.fn();

jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));

const mockOpenNaverMap = jest.fn();
const mockOpenKakaoMap = jest.fn();
const mockOpenTMap = jest.fn();
const mockOpenGoogleMap = jest.fn();

jest.mock('@/app/api/place/navigation', () => ({
  openNaverMap: (...args: unknown[]) => mockOpenNaverMap(...args),
  openKakaoMap: (...args: unknown[]) => mockOpenKakaoMap(...args),
  openTMap: (...args: unknown[]) => mockOpenTMap(...args),
  openGoogleMap: (...args: unknown[]) => mockOpenGoogleMap(...args),
}));

import { Navigation } from './Navigation';

describe('장소 블록 길 안내 버튼', () => {
  const props = { lat: 37.5402, lng: 127.04, name: '서울숲' };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConfirm.mockResolvedValue(true);
    window.history.pushState({}, '', '/');
  });

  it('네이버지도·카카오맵·티맵·구글맵 버튼 4개를 순서대로 보여 준다', () => {
    render(<Navigation {...props} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons.map(button => button.textContent?.trim())).toEqual([
      '네이버지도',
      '카카오맵',
      '티맵',
      '구글맵',
    ]);
  });

  it('구글맵 버튼은 저장된 좌표로 Google Maps 길찾기를 연다', () => {
    render(<Navigation {...props} />);

    fireEvent.click(screen.getByRole('button', { name: '구글맵' }));

    expect(mockOpenGoogleMap).toHaveBeenCalledWith(37.5402, 127.04);
  });

  it('기존 네이버지도·카카오맵·티맵 버튼 동작을 유지한다', () => {
    render(<Navigation {...props} />);

    fireEvent.click(screen.getByRole('button', { name: '네이버지도' }));
    fireEvent.click(screen.getByRole('button', { name: '카카오맵' }));
    fireEvent.click(screen.getByRole('button', { name: '티맵' }));

    expect(mockOpenNaverMap).toHaveBeenCalledWith(37.5402, 127.04, '서울숲');
    expect(mockOpenKakaoMap).toHaveBeenCalledWith(37.5402, 127.04, '서울숲');
    expect(mockOpenTMap).toHaveBeenCalledWith(37.5402, 127.04, '서울숲');
    expect(mockOpenGoogleMap).not.toHaveBeenCalled();
  });

  it('편집기에서 확인을 거절하면 구글맵 길안내를 열지 않는다', async () => {
    window.history.pushState({}, '', '/editor');
    mockConfirm.mockResolvedValue(false);

    render(<Navigation {...props} />);
    fireEvent.click(screen.getByRole('button', { name: '구글맵' }));

    await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
    expect(mockOpenGoogleMap).not.toHaveBeenCalled();
  });

  it('편집기 확인을 승인하면 구글맵 길안내를 연다', async () => {
    window.history.pushState({}, '', '/editor');

    render(<Navigation {...props} />);
    fireEvent.click(screen.getByRole('button', { name: '구글맵' }));

    await waitFor(() =>
      expect(mockOpenGoogleMap).toHaveBeenCalledWith(37.5402, 127.04)
    );
  });
});
