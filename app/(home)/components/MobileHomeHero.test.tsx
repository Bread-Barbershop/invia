import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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
  it('주 버튼 클릭을 홈의 갤러리 이동으로 한 번 기록한다', () => {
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

  it('주 행동은 갤러리 둘러보기 링크다', () => {
    render(<MobileHomeHero />);

    const primary = screen.getByRole('link', {
      name: '초대장 디자인 둘러보기',
    });
    expect(primary).toHaveAttribute('href', '/gallery');
  });

  it('버튼에서 PC 제작을 안내하고 아래에 같은 안내를 반복하지 않는다', () => {
    render(<MobileHomeHero />);

    const secondary = screen.getByRole('button', {
      name: '무료로 제작하기 (PC)',
    });
    expect(secondary).toHaveAttribute('aria-haspopup', 'dialog');
    expect(
      screen.queryByText('초대장 제작은 PC에서 이용할 수 있습니다.')
    ).not.toBeInTheDocument();
  });

  it('보조 행동으로 열린 PC 이용 안내를 닫는다', async () => {
    render(<MobileHomeHero />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: '무료로 제작하기 (PC)' })
    );

    const guide = screen.getByRole('dialog', {
      name: '초대장은 PC에서 만들어 주세요',
    });
    expect(guide).toHaveAccessibleDescription(
      /브라우저 창의 너비가 1340px 이상/
    );
    expect(guide).toHaveTextContent(/창을 최대화해 주세요/);
    const closeButton = within(guide).getByRole('button', { name: '알겠어요' });
    expect(closeButton).toBeInTheDocument();
    fireEvent.click(closeButton);
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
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
