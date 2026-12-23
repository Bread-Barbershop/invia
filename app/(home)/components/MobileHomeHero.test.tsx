import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { track } from '@vercel/analytics';

import MobileHomeHero from './MobileHomeHero';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
}));

const originalMatchMedia = window.matchMedia;

beforeAll(() => {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
});

afterAll(() => {
  window.matchMedia = originalMatchMedia;
});

describe('모바일 홈 문서 구조', () => {
  it('시각용 문구는 홈의 공용 제목을 반복해서 읽지 않는다', () => {
    render(<MobileHomeHero />);

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByText(/첫 시작은 초대장으로/)).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  });

  it('대표 디자인 묶음은 h2를 반복하지 않고 묶음 이름으로 읽히며, 둘러보기 묶음에 h2 제목이 있다', () => {
    render(<MobileHomeHero />);

    // 데스크톱 분기의 쇼케이스 h2와 겹치지 않도록 모바일 분기에는 h2를 두지 않는다. (NEW-45)
    expect(
      screen.queryByRole('heading', { level: 2, name: '대표 초대장 디자인' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: '대표 초대장 디자인' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '인비아 둘러보기' })
    ).toBeInTheDocument();
  });
});

describe('모바일 홈 첫 화면 CTA (P3)', () => {
  it('저장 안내는 도입부에만, 이름과 미리보기는 표지 아래에 한 번만 표시한다', () => {
    render(<MobileHomeHero />);
    const note = screen.getByText(
      '초대장과 사진은 내 Google Drive에 저장돼요.'
    );
    expect(note.parentElement).toContainElement(
      screen.getByText('제작부터 공유까지 무료')
    );
    const caption = screen.getByRole('button', {
      name: '클래식 모먼트 미리보기',
    });
    expect(
      screen.getByRole('group', { name: '대표 초대장 디자인' })
    ).not.toContainElement(caption);
    expect(screen.getAllByText('미리보기')).toHaveLength(1);
  });

  it('앞에 있는 표지와 제작 링크를 함께 넘기고 이전 카드로 돌아간다', async () => {
    render(<MobileHomeHero />);
    const link = screen.getByRole('link', { name: '이 디자인으로 만들기' });
    expect(link).toHaveAttribute('href', '/editor?template=showcase-0');
    fireEvent.click(screen.getByRole('button', { name: '다음 쇼케이스 카드' }));
    expect(link).toHaveAttribute('href', '/editor?template=showcase-1');
    expect(
      screen.getByRole('button', { name: '어반 모노크롬 미리보기' })
    ).toBeVisible();
    expect(
      await screen.findByRole(
        'button',
        { name: /어반 모노크롬 .*초대장 미리보기/ },
        { timeout: 2500 }
      )
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '이전 쇼케이스 카드' }));
    await waitFor(
      () => expect(link).toHaveAttribute('href', '/editor?template=showcase-0'),
      { timeout: 2500 }
    );
  });

  it('표지에 키보드 초점이 있으면 방향키로 넘긴 뒤에도 새 표지를 조작할 수 있다', async () => {
    render(<MobileHomeHero />);
    const cover = screen.getByRole('button', {
      name: /클래식 모먼트 .*초대장 미리보기/,
    });
    cover.focus();
    fireEvent.keyDown(cover, { key: 'ArrowRight' });
    await waitFor(
      () =>
        expect(
          screen.getByRole('button', {
            name: /어반 모노크롬 .*초대장 미리보기/,
          })
        ).toHaveFocus(),
      { timeout: 2500 }
    );
  });

  it('헤더 아래에서 같은 갤러리로 향하는 링크를 반복하지 않는다', () => {
    render(<MobileHomeHero />);
    expect(
      screen
        .getAllByRole('link')
        .filter(
          a => !a.closest('header') && a.getAttribute('href') === '/gallery'
        )
    ).toHaveLength(1);
  });

  it('갤러리 링크 클릭을 한 번 기록한다', () => {
    jest.mocked(track).mockClear();
    render(<MobileHomeHero />);

    fireEvent.click(
      screen.getByRole('link', { name: '초대장 디자인 둘러보기' })
    );

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('home_gallery_click', {
      source: 'hero_cta',
    });
  });

  it('다른 디자인 둘러보기는 갤러리로 연결된다', () => {
    render(<MobileHomeHero />);

    const primary = screen.getByRole('link', {
      name: '초대장 디자인 둘러보기',
    });
    expect(primary).toHaveAttribute('href', '/gallery');
  });

  it('모바일 제작 링크로 바로 편집기에 들어갈 수 있다', () => {
    render(<MobileHomeHero />);
    expect(screen.getByRole('link', { name: '직접 만들기' })).toHaveAttribute(
      'href',
      '/editor'
    );
  });
  it('주 행동은 PC 안내 모달을 열지 않는다', () => {
    render(<MobileHomeHero />);

    fireEvent.click(
      screen.getByRole('link', { name: '초대장 디자인 둘러보기' })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
