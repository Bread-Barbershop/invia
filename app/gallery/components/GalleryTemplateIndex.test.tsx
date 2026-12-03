import { render, screen, within } from '@testing-library/react';

import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import GalleryTemplateIndex from './GalleryTemplateIndex';

describe('갤러리 템플릿 목록(서버 렌더)', () => {
  it('템플릿마다 이름과 상세 주소를 그대로 남긴다', () => {
    render(<GalleryTemplateIndex />);

    SHOWCASE_INVITATIONS.forEach(design => {
      const link = screen.getByRole('link', { name: design.name });

      expect(link).toHaveAttribute('href', `/showcase/${design.id}`);
    });
  });

  it('카테고리마다 제목을 두고 템플릿을 묶는다', () => {
    render(<GalleryTemplateIndex />);

    const wedding = screen.getByRole('navigation', { name: /웨딩/ });

    expect(
      within(wedding).getByRole('link', { name: '클래식 모먼트' })
    ).toBeVisible();
  });

  it('목록 제목과 안내 문구를 페이지 제목(h1) 아래 h2로 둔다', () => {
    render(<GalleryTemplateIndex />);

    expect(
      screen.getByRole('heading', { level: 2, name: '템플릿 이름으로 보기' })
    ).toBeVisible();
  });
});
