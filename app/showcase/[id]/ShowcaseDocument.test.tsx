import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import GuestRenderer from '@/app/guest/[id]/components/GuestRenderer';
import { SHOWCASE_AMBIENT_ATTRIBUTE } from '@/features/showcase/components/showcaseAmbientPreview';
import { buildShowcaseInvitation } from '@/shared/data/buildShowcaseInvitation';
import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import { SHOWCASE_ACTION_CLASS_NAME } from '@/features/showcase/components/showcaseActionStyles';

import ShowcaseDocument from './ShowcaseDocument';
import styles from './ShowcaseDocument.module.css';

jest.mock('@/app/guest/[id]/components/GuestRenderer', () => ({
  __esModule: true,
  default: jest.fn(() => <p>편집 가능한 초대장 본문</p>),
}));

let mockEmbedded = false;
jest.mock('./isEmbeddedShowcasePreview', () => ({
  useEmbeddedShowcasePreview: () => mockEmbedded,
}));

afterEach(() => {
  mockEmbedded = false;
  document.documentElement.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
});

describe('디자인마다 바로 읽을 수 있는 초대장', () => {
  it('음악 없는 블루 스카이 표지를 큰 글씨로 다시 배치하고 원본으로 복원한다', () => {
    const design = SHOWCASE_INVITATIONS.find(item => item.id === 'showcase-2')!;
    render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByText('박민성 · 김아현')).toBeVisible();
    expect(screen.getByText('2026.03.03')).toBeVisible();
    expect(
      screen.queryByRole('img', { name: '블루 스카이 포스터 미리보기' })
    ).toBeNull();
    expect(screen.getByRole('button', { name: '기본 글씨' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(jest.mocked(GuestRenderer).mock.lastCall?.[0]).toMatchObject({
      largeText: true,
    });

    fireEvent.click(screen.getByRole('button', { name: '기본 글씨' }));
    expect(
      screen.getByRole('img', { name: '블루 스카이 포스터 미리보기' })
    ).toBeVisible();
    expect(screen.queryByText('박민성 · 김아현')).toBeNull();
  });

  it('반려견 생일의 큰 글씨 표지는 제목과 날짜를 한 번씩 그리고 공개 사진만 자른다', () => {
    const design = SHOWCASE_INVITATIONS.find(
      item => item.id === 'showcase-68'
    )!;
    render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));

    expect(
      screen.getByRole('heading', { level: 1, name: '콩이의 첫 생일' })
    ).toBeVisible();
    expect(screen.getAllByText('콩이의 첫 생일')).toHaveLength(1);
    expect(screen.getAllByText('2026.12.20 · 17:00')).toHaveLength(1);
    expect(
      screen.getByRole('img', { name: '초대장 표지 사진' })
    ).toHaveAttribute('src', '/templates/thumbnails/birthday_14.webp');
  });

  it.each([0, 1, 4, 12, 18, 20, 22])(
    '디자인 %i는 공통 봉투 모션 없이 고유 표지와 본문을 바로 보여준다',
    index => {
      const design = SHOWCASE_INVITATIONS[index];
      render(
        <ShowcaseDocument
          design={design}
          {...buildShowcaseInvitation(design)}
        />
      );
      expect(
        screen.getByRole('img', { name: `${design.name} 포스터 미리보기` })
      ).toBeVisible();
      expect(screen.getByText('편집 가능한 초대장 본문')).toBeVisible();
      expect(
        screen.queryByRole('button', { name: /초대장 열기/ })
      ).not.toBeInTheDocument();
    }
  );

  it('독립형 미리보기는 고정 글래스 제작 링크 하나만 제공한다', () => {
    const { container } = render(
      <ShowcaseDocument
        design={SHOWCASE_INVITATIONS[3]}
        {...buildShowcaseInvitation(SHOWCASE_INVITATIONS[3])}
      />
    );
    const design = SHOWCASE_INVITATIONS[3];
    const action = screen.getByRole('link', { name: '이거 쓸래요' });
    const dock = screen.getByRole('region', { name: '템플릿 제작' });

    expect(action).toHaveAttribute(
      'href',
      `/editor?template=${encodeURIComponent(design.id)}`
    );
    expect(action).toHaveClass(...SHOWCASE_ACTION_CLASS_NAME.split(/\s+/));
    expect(screen.getAllByRole('link', { name: '이거 쓸래요' })).toHaveLength(
      1
    );
    expect(screen.queryByRole('button', { name: '이거 쓸래요' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(dock).toHaveAttribute('data-showcase-action-dock', '');
    expect(dock.style.getPropertyValue('--showcase-dock-background')).toBe(
      design.palette[0]
    );
    expect(container.querySelector('article')).toHaveClass(styles.standalone);
  });

  it('홈과 갤러리 링크는 고정 제작 바 밖의 디자인 예시 푸터에 둔다', () => {
    const design = SHOWCASE_INVITATIONS[3];
    render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );
    expect(screen.getByRole('link', { name: '홈' })).toHaveAttribute(
      'href',
      '/'
    );
    const galleryLink = screen.getByRole('link', { name: '갤러리' });
    expect(galleryLink).toHaveAttribute('href', '/gallery');
    expect(screen.getByText(/디자인 예시/).closest('footer')).toContainElement(
      galleryLink
    );
    const homeLink = screen.getByRole('link', { name: '홈' });
    expect(homeLink.closest('[data-showcase-action-dock]')).toBeNull();
    expect(galleryLink.closest('[data-showcase-action-dock]')).toBeNull();
  });

  it('미리보기 iframe에는 고정 바, 독립형 링크, 여백을 넣지 않는다', () => {
    mockEmbedded = true;
    const design = SHOWCASE_INVITATIONS[3];
    const { container } = render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );
    expect(
      screen.queryByRole('region', { name: '템플릿 제작' })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '이거 쓸래요' })).toBeNull();
    expect(screen.queryByRole('link', { name: '홈' })).toBeNull();
    expect(screen.queryByRole('link', { name: '갤러리' })).toBeNull();
    expect(screen.getByText(/디자인 예시/)).toBeVisible();
    expect(container.querySelector('article')).not.toHaveClass(
      styles.standalone
    );
  });

  it('갤러리에서 고른 배경 효과를 바로 반영하고 기본 효과를 다시 적용한다', async () => {
    mockEmbedded = true;
    const design = SHOWCASE_INVITATIONS[0];
    const invitation = buildShowcaseInvitation(design);
    render(<ShowcaseDocument design={design} {...invitation} />);

    document.documentElement.setAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'snow');
    await waitFor(() => {
      const { bulkData } = jest.mocked(GuestRenderer).mock.lastCall![0];
      expect(bulkData.invitationEffects).toMatchObject({
        ambientScope: 'screen',
        ambientEffect: 'snow',
      });
    });

    document.documentElement.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
    await waitFor(() => {
      expect(jest.mocked(GuestRenderer).mock.lastCall![0].bulkData).toBe(
        invitation.bulkData
      );
    });
  });

  it('사진 팝업에서 누른 Escape가 바깥 미리보기까지 닫지 않게 한다', () => {
    const design = SHOWCASE_INVITATIONS[0];
    render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );
    const popup = document.createElement('div');
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    document.body.appendChild(popup);
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    popup.remove();
  });
});
