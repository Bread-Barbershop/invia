import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import {
  getInvitationTemplates,
  INVITATION_TEMPLATES,
} from '@/shared/data/invitationTemplates/catalog';
import { filterInvitationTemplates } from '@/shared/data/invitationTemplates/search';

import GalleryCategoryTabs from './GalleryCategoryTabs';
import GalleryTemplateGrid from './GalleryTemplateGrid';

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: jest.fn(),
}));

function renderGallery(category?: string, query?: string) {
  const searchParams = new URLSearchParams(query);
  if (category) searchParams.set('category', category);
  jest
    .mocked(useSearchParams)
    .mockReturnValue(searchParams as ReadonlyURLSearchParams);
  render(
    <>
      <GalleryCategoryTabs />
      <GalleryTemplateGrid />
    </>
  );
}

describe('초대장 갤러리', () => {
  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = jest.fn();
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it('첫 화면에 보이는 표지 네 장만 먼저 받고 나머지는 지연 로딩한다', () => {
    renderGallery();

    const loading = screen
      .getAllByAltText(/포스터 미리보기/)
      .map(poster => poster.getAttribute('loading'));
    expect(loading.slice(0, 4)).toEqual(Array(4).fill('eager'));
    expect(new Set(loading.slice(4))).toEqual(new Set(['lazy']));
  });

  it('다른 표지를 기다리지 않고 로드된 표지와 오류 시 대체 문구를 각각 표시한다', async () => {
    renderGallery('seminar');
    const [first, second] = screen.getAllByAltText(/포스터 미리보기/);
    expect(first.parentElement).toHaveAttribute('data-ready', 'false');
    fireEvent.load(first);
    await waitFor(() =>
      expect(first.parentElement).toHaveAttribute('data-ready', 'true')
    );
    expect(second.parentElement).toHaveAttribute('data-ready', 'false');
    fireEvent.error(second);
    expect(second.parentElement).toHaveAttribute('data-ready', 'true');
  });

  it.each([
    'all',
    'wedding',
    'birthday',
    'seminar',
    'firstBirthday',
    'bridalShower',
    'homeParty',
    'exhibition',
    'yearEnd',
  ])('%s 카테고리에 공용 카탈로그의 모든 해당 디자인을 표시한다', category => {
    renderGallery(category);
    const grid = screen.getByRole('region', { name: '초대장 디자인' });
    const templates = INVITATION_TEMPLATES.filter(
      template => category === 'all' || template.type === category
    );

    expect(within(grid).getAllByRole('button')).toHaveLength(templates.length);
    for (const template of templates) {
      const poster = within(grid).getByAltText(
        `${template.name} 포스터 미리보기`
      );
      const imagePath = decodeURIComponent(poster.getAttribute('src') ?? '');
      expect(imagePath).toContain(template.posterImage);
    }
  });

  it('선택한 최신 디자인의 본문을 열고 같은 카테고리 안에서 탐색한다', async () => {
    const user = userEvent.setup();
    renderGallery('seminar');

    await user.click(screen.getByRole('button', { name: '커피 감각 연구소' }));
    await user.click(screen.getByRole('button', { name: '디자인 미리보기' }));

    const dialog = screen.getByRole('dialog', { name: '커피 감각 연구소' });
    expect(
      within(dialog).getByTitle('커피 감각 연구소 초대장 내용')
    ).toHaveAttribute('src', '/showcase/showcase-40');
    await user.click(
      within(dialog).getByRole('button', { name: '다음 초대장' })
    );
    expect(screen.getByTitle('다시, 같은 테이블 초대장 내용')).toHaveAttribute(
      'src',
      '/showcase/showcase-59'
    );
    await user.click(
      within(dialog).getByRole('button', { name: '다음 초대장' })
    );
    expect(screen.getByTitle('편지 쓰는 겨울 초대장 내용')).toHaveAttribute(
      'src',
      '/showcase/showcase-65'
    );
    await user.click(
      within(dialog).getByRole('button', { name: '다음 초대장' })
    );
    expect(screen.getByTitle('빛이 머문 방 초대장 내용')).toHaveAttribute(
      'src',
      '/showcase/showcase-51'
    );
  });

  it('예전 큰 글씨 매개변수는 분류의 디자인 결과를 좁히지 않는다', () => {
    renderGallery('birthday', 'largePrint=1&source=shared');
    const expected = getInvitationTemplates('birthday');
    const grid = screen.getByRole('region', { name: '초대장 디자인' });

    expect(within(grid).getAllByRole('button')).toHaveLength(expected.length);
    for (const template of expected) {
      expect(
        within(grid).getByRole('button', { name: template.name })
      ).toBeInTheDocument();
    }
    expect(screen.getByRole('status')).toHaveTextContent(
      `생일 분류 템플릿 ${expected.length}개`
    );
    expect(within(grid).queryByText('큰 글씨')).not.toBeInTheDocument();
  });

  it('디자인이 없는 분류에는 분류 전용 빈 상태를 보여준다', () => {
    renderGallery('unknown');

    expect(
      screen.getByText('해당 카테고리에 등록된 디자인이 없습니다.')
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('총 0개 템플릿');
  });

  it('카테고리 링크가 source 매개변수를 유지한다', () => {
    renderGallery('birthday', 'category=birthday&source=shared');

    expect(screen.getByRole('link', { name: '세미나' })).toHaveAttribute(
      'href',
      '/gallery?category=seminar&source=shared'
    );
    expect(screen.getByRole('link', { name: '전체' })).toHaveAttribute(
      'href',
      '/gallery?source=shared'
    );
  });

  it('미리보기 안에서 바깥으로 드래그하면 유지하고 바깥을 클릭하면 닫는다', async () => {
    const user = userEvent.setup();
    renderGallery('seminar');

    await user.click(screen.getByRole('button', { name: '커피 감각 연구소' }));
    const previewButton = screen.getByRole('button', {
      name: '디자인 미리보기',
    });
    await user.click(previewButton);
    const dialog = screen.getByRole('dialog', { name: '커피 감각 연구소' });
    const title = within(dialog).getByRole('heading', {
      name: '커피 감각 연구소',
    });

    await user.pointer([
      { target: title, keys: '[MouseLeft>]' },
      { target: dialog, keys: '[/MouseLeft]' },
    ]);
    expect(dialog).toBeVisible();

    await user.click(dialog);
    expect(dialog).not.toBeInTheDocument();
    expect(previewButton).toHaveFocus();
  });

  it('제작 동작을 선택한 템플릿의 새 작성 경로에 연결한다', async () => {
    const user = userEvent.setup();
    renderGallery('seminar');

    await user.click(screen.getByRole('button', { name: '커피 감각 연구소' }));

    expect(
      screen.getByRole('link', { name: '이 디자인으로 만들기' })
    ).toHaveAttribute('href', '/editor?template=showcase-40');
  });

  it('검색어가 없으면 전체 템플릿 수를 보여준다', () => {
    renderGallery();

    expect(screen.getByRole('status')).toHaveTextContent(
      `총 ${INVITATION_TEMPLATES.length}개 템플릿`
    );
  });

  it('검색어에 맞는 템플릿만 남기고 결과 수를 보여준다', () => {
    const expected = filterInvitationTemplates(INVITATION_TEMPLATES, '꽃');
    renderGallery(undefined, 'q=꽃');

    const grid = screen.getByRole('region', { name: '초대장 디자인' });
    expect(expected.length).toBeGreaterThan(0);
    expect(within(grid).getAllByRole('button')).toHaveLength(expected.length);
    expect(screen.getByRole('status')).toHaveTextContent(
      `‘꽃’ 검색 결과 ${expected.length}개 템플릿`
    );
  });

  it('검색어와 분류를 함께 적용한다', () => {
    const expected = filterInvitationTemplates(
      getInvitationTemplates('birthday'),
      '꽃'
    );
    renderGallery('birthday', 'q=꽃');

    const grid = screen.getByRole('region', { name: '초대장 디자인' });
    expect(expected.length).toBeGreaterThan(0);
    expect(within(grid).getAllByRole('button')).toHaveLength(expected.length);
    for (const template of expected) {
      expect(
        within(grid).getByRole('button', { name: template.name })
      ).toBeInTheDocument();
    }
  });

  it('검색 결과가 없으면 빈 상태와 분류를 지키는 검색 초기화를 보여준다', () => {
    renderGallery('birthday', 'q=없는검색어xyz');

    expect(
      screen.getByText('생일 분류에는 ‘없는검색어xyz’와 맞는 템플릿이 없어요.')
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      '생일 분류에서 ‘없는검색어xyz’ 검색 결과 0개 템플릿'
    );
    expect(screen.getByRole('link', { name: '검색 초기화' })).toHaveAttribute(
      'href',
      '/gallery?category=birthday'
    );
  });

  it('분류를 바꿔도 검색어를 유지한다', () => {
    renderGallery(undefined, 'q=꽃');

    expect(screen.getByRole('link', { name: '결혼식' })).toHaveAttribute(
      'href',
      '/gallery?q=%EA%BD%83&category=wedding'
    );
  });
});
