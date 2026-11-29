import { render, screen } from '@testing-library/react';

import { PrintInvitationAction } from './PrintInvitationAction';

describe('PrintInvitationAction', () => {
  it('공유 링크를 인쇄용 화면 링크로 바꿔 새 탭에서 연다', () => {
    render(<PrintInvitationAction url="https://dev.invia.co.kr/i/qs8J?to=family" />);

    const link = screen.getByRole('link', {
      name: '인쇄용 초대장 열기 (새 탭)',
    });

    expect(link).toHaveAttribute('href', 'https://dev.invia.co.kr/i/qs8J/print?to=family');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveTextContent('인쇄·PDF로 저장');
  });

  it('인쇄 화면이 없는 링크에서는 아무것도 그리지 않는다', () => {
    const { container } = render(
      <PrintInvitationAction url="https://dev.invia.co.kr/gallery" />
    );

    expect(container).toBeEmptyDOMElement();
  });
});
