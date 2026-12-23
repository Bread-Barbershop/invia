import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import { copyClipboardText } from '@/shared/utils/copyClipboardText';

import GalleryTemplateGrid from './GalleryTemplateGrid';

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useSearchParams: jest.fn(),
}));

jest.mock('@/shared/utils/copyClipboardText', () => ({
  copyClipboardText: jest.fn(),
}));

function open(search: string) {
  jest
    .mocked(useSearchParams)
    .mockReturnValue(new URLSearchParams(search) as ReadonlyURLSearchParams);
  return render(<GalleryTemplateGrid />);
}

const button = (name: string) => screen.getByRole('button', { name });
const first = '클래식 모먼트';
const key = 'invia:gallery:picks:v1';

describe('갤러리 디자인 모음', () => {
  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = jest.fn();
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  afterEach(() => {
    localStorage.removeItem(key);
    jest.clearAllMocks();
  });

  it('카드를 선택한 뒤에 담고 다시 방문해도 보인다. 모음 링크에는 공개 디자인 ID만 들어간다', async () => {
    const user = userEvent.setup();
    const view = open('q=클래식+모먼트&source=from-home');
    expect(
      screen.queryByRole('button', { name: first + ' 마음에 담기' })
    ).toBeNull();
    await user.click(button(first));
    await user.click(button(first + ' 마음에 담기'));
    expect(button(first + ' 마음에 담기')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      screen.getByRole('link', { name: /마음에 담은 디자인/ })
    ).toHaveAttribute(
      'href',
      '/gallery?' +
        new URLSearchParams({
          q: first,
          source: 'from-home',
          picks: 'mine',
        }).toString()
    );
    view.unmount();
    open('picks=mine&source=from-home&q=다른검색어');
    expect(button(first)).toBeInTheDocument();
    await user.click(button('모음 링크 복사'));
    expect(copyClipboardText).toHaveBeenCalledWith(
      window.location.origin + '/gallery?picks=showcase-0'
    );
    expect(button('링크 복사됨')).toBeInTheDocument();
  });

  it('공유 링크의 중복과 미등록 ID는 무시하고 기기에 있던 디자인은 건드리지 않는다', () => {
    localStorage.setItem(key, 'showcase-2');
    open('picks=showcase-1,없는디자인,showcase-1,showcase-0');
    const grid = screen.getByRole('region', { name: '초대장 디자인' });
    expect(within(grid).getAllByRole('button')).toHaveLength(2);
    expect(button(first)).toBeInTheDocument();
    expect(button('어반 모노크롬')).toBeInTheDocument();
    expect(localStorage.getItem(key)).toBe('showcase-2');
  });

  it('미리보기에서 마지막 찜을 빼도 보고 있는 초대장은 직접 닫을 때까지 유지한다', async () => {
    const user = userEvent.setup();
    localStorage.setItem(key, 'showcase-0');
    open('picks=mine');
    await user.click(button(first));
    await user.click(button('디자인 미리보기'));
    const modal = screen.getByRole('dialog', { name: first });
    await user.click(
      within(modal).getByRole('button', { name: first + ' 마음에 담기' })
    );
    expect(modal).toBeVisible();
    await user.click(button('미리보기 닫기'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(/하트를 눌러 보세요/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '모음 링크 복사' })).toBeNull();
  });

  it('클립보드를 사용할 수 없으면 직접 선택 가능한 모음 주소를 제공한다', async () => {
    const user = userEvent.setup();
    jest.mocked(copyClipboardText).mockRejectedValueOnce(new Error('denied'));
    localStorage.setItem(key, 'showcase-1,showcase-0');
    open('picks=mine');
    await user.click(button('모음 링크 복사'));
    expect(
      await screen.findByRole('textbox', { name: '디자인 모음 주소' })
    ).toHaveValue(
      window.location.origin + '/gallery?picks=showcase-0%2Cshowcase-1'
    );
  });
});
