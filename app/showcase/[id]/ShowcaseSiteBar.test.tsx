import { render, screen } from '@testing-library/react';

import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import ShowcaseSiteBar from './ShowcaseSiteBar';

jest.mock('@/shared/assets/logo/invia-logo.svg', () => {
  const MockLogo = () => <svg aria-hidden="true" />;
  MockLogo.displayName = 'MockInviaLogo';
  return MockLogo;
});

let mockEmbedded = false;
jest.mock('./isEmbeddedShowcasePreview', () => ({
  useEmbeddedShowcasePreview: () => mockEmbedded,
}));

const design = SHOWCASE_INVITATIONS[0];

describe('쇼케이스 상단 제작 전환 바', () => {
  afterEach(() => {
    mockEmbedded = false;
  });

  it('홈·갤러리로 돌아가는 내부 링크를 제공한다', () => {
    render(<ShowcaseSiteBar templateId={design.id} palette={design.palette} />);

    expect(
      screen.getByRole('link', { name: 'INVIA 홈으로 이동' })
    ).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: '홈' })).toHaveAttribute(
      'href',
      '/'
    );
    expect(screen.getByRole('link', { name: '갤러리' })).toHaveAttribute(
      'href',
      '/gallery'
    );
  });

  it('보고 있는 템플릿으로 바로 제작을 시작하게 한다', () => {
    render(
      <ShowcaseSiteBar templateId="showcase-7" palette={design.palette} />
    );

    expect(
      screen.getByRole('link', { name: /이 템플릿으로 만들기/ })
    ).toHaveAttribute('href', '/editor?template=showcase-7');
  });

  it('갤러리·홈의 미리보기 iframe 안에서는 사이트 바를 그리지 않는다', () => {
    mockEmbedded = true;

    render(<ShowcaseSiteBar templateId={design.id} palette={design.palette} />);

    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /이 템플릿으로 만들기/ })
    ).not.toBeInTheDocument();
  });
});
