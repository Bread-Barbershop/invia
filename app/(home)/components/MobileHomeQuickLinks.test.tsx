import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { track } from '@vercel/analytics';

import MobileHomeQuickLinks from './MobileHomeQuickLinks';

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));

const mockedTrack = jest.mocked(track);

beforeEach(() => {
  mockedTrack.mockClear();
});

it('모바일 홈에서 청첩장 안내, 갤러리와 FAQ로 이동하는 링크를 제공한다', () => {
  render(<MobileHomeQuickLinks />);

  const wedding = screen.getByRole('link', { name: '모바일 청첩장' });
  const gallery = screen.getByRole('link', { name: '갤러리 둘러보기' });
  const faq = screen.getByRole('link', { name: '자주 묻는 질문' });
  expect(wedding).toHaveAttribute('href', '/wedding');

  expect(gallery).toHaveAttribute('href', '/gallery');
  expect(faq).toHaveAttribute('href', '/faq');
  expect(
    screen.getByRole('navigation', { name: '둘러보기' })
  ).toBeInTheDocument();
});

it('둘러보기 묶음에 문서 구조상 제목(h2)이 있다', () => {
  render(<MobileHomeQuickLinks />);

  expect(
    screen.getByRole('heading', { level: 2, name: '인비아 둘러보기' })
  ).toBeInTheDocument();
});

it('갤러리 링크를 누르면 home_gallery_click(quick_link)을 남긴다', async () => {
  const user = userEvent.setup();
  render(<MobileHomeQuickLinks />);

  await user.click(screen.getByRole('link', { name: '갤러리 둘러보기' }));

  expect(mockedTrack).toHaveBeenCalledTimes(1);
  expect(mockedTrack).toHaveBeenCalledWith('home_gallery_click', {
    source: 'quick_link',
  });
});

it('FAQ 링크는 홈→갤러리 이벤트를 남기지 않는다', async () => {
  const user = userEvent.setup();
  render(<MobileHomeQuickLinks />);

  await user.click(screen.getByRole('link', { name: '자주 묻는 질문' }));

  expect(mockedTrack).not.toHaveBeenCalled();
});
