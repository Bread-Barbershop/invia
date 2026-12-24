import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { track } from '@vercel/analytics';

import NavMenu from './NavMenu';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));

const mockedTrack = jest.mocked(track);
const mockedUsePathname = jest.mocked(usePathname);

describe('머리글 메뉴 홈→갤러리 계측', () => {
  // jsdom은 실제 이동을 지원하지 않아, 링크 기본 동작만 막고 핸들러는 그대로 둔다.
  const preventJsdomNavigation = (event: Event) => event.preventDefault();

  beforeEach(() => {
    mockedTrack.mockClear();
    mockedUsePathname.mockReturnValue('/');
    document.addEventListener('click', preventJsdomNavigation);
  });

  afterEach(() => {
    document.removeEventListener('click', preventJsdomNavigation);
  });

  it('홈에서 머리글 메뉴로 갤러리에 들어가면 header_nav로 남긴다', async () => {
    const user = userEvent.setup();
    render(<NavMenu />);

    await user.click(screen.getByRole('link', { name: '디자인 둘러보기' }));

    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith('home_gallery_click', {
      source: 'header_nav',
    });
  });

  it('홈이 아닌 화면의 갤러리 메뉴는 홈→갤러리 이벤트를 남기지 않는다', async () => {
    const user = userEvent.setup();
    mockedUsePathname.mockReturnValue('/gallery');
    render(<NavMenu />);

    await user.click(screen.getByRole('link', { name: '디자인 둘러보기' }));

    expect(mockedTrack).not.toHaveBeenCalled();
  });

  it('홈에서 다른 메뉴를 눌러도 갤러리 이벤트는 남기지 않는다', async () => {
    const user = userEvent.setup();
    render(<NavMenu />);

    await user.click(screen.getByRole('link', { name: '자주 묻는 질문' }));

    expect(mockedTrack).not.toHaveBeenCalled();
  });
});
