import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';
import { track } from '@vercel/analytics';

import GalleryTemplateGrid from './GalleryTemplateGrid';

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: jest.fn(),
}));

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));

const mockedTrack = jest.mocked(track);

function renderGallery(category: string) {
  const searchParams = new URLSearchParams();
  searchParams.set('category', category);
  jest
    .mocked(useSearchParams)
    .mockReturnValue(searchParams as ReadonlyURLSearchParams);
  render(<GalleryTemplateGrid />);
}

describe('갤러리 미리보기 계측', () => {
  beforeEach(() => {
    mockedTrack.mockClear();
    HTMLElement.prototype.scrollIntoView = jest.fn();
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it('미리보기 모달을 열면 공개 템플릿 메타만 담아 template_preview_open을 남긴다', async () => {
    const user = userEvent.setup();
    renderGallery('seminar');

    await user.click(screen.getByRole('button', { name: '커피 감각 연구소' }));
    await user.click(screen.getByRole('button', { name: '디자인 미리보기' }));

    expect(screen.getByRole('dialog', { name: '커피 감각 연구소' })).toBeInTheDocument();
    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith('template_preview_open', {
      template_id: 'showcase-40',
      category: 'seminar',
    });

    const [, properties] = mockedTrack.mock.calls[0];
    expect(Object.keys(properties ?? {}).sort()).toEqual([
      'category',
      'template_id',
    ]);
  });

  it('카드를 고르기만 하고 미리보기를 열지 않으면 기록하지 않는다', async () => {
    const user = userEvent.setup();
    renderGallery('seminar');

    await user.click(screen.getByRole('button', { name: '커피 감각 연구소' }));

    expect(mockedTrack).not.toHaveBeenCalled();
  });
});
