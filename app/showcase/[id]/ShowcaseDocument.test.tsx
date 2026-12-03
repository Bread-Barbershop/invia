import { render, screen } from '@testing-library/react';

import { buildShowcaseInvitation } from '@/shared/data/buildShowcaseInvitation';
import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import ShowcaseDocument from './ShowcaseDocument';

jest.mock('@/app/guest/[id]/components/GuestRenderer', () => ({
  __esModule: true,
  default: () => <p>편집 가능한 초대장 본문</p>,
}));

let mockEmbedded = false;
jest.mock('./isEmbeddedShowcasePreview', () => ({
  useEmbeddedShowcasePreview: () => mockEmbedded,
}));

describe('디자인마다 바로 읽을 수 있는 초대장', () => {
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

  it('초대장을 다 보면 같은 디자인으로 제작을 시작할 수 있게 한다', () => {
    const design = SHOWCASE_INVITATIONS[3];
    render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );
    expect(
      screen.getByRole('link', { name: /이 템플릿으로 만들기/ })
    ).toHaveAttribute(
      'href',
      `/editor?template=${encodeURIComponent(design.id)}`
    );
  });

  it('미리보기 iframe 안에서는 하단 제작 링크를 그리지 않는다', () => {
    mockEmbedded = true;
    const design = SHOWCASE_INVITATIONS[3];
    render(
      <ShowcaseDocument design={design} {...buildShowcaseInvitation(design)} />
    );
    expect(
      screen.queryByRole('link', { name: /이 템플릿으로 만들기/ })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/디자인 예시/)
    ).toBeVisible();
    mockEmbedded = false;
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
