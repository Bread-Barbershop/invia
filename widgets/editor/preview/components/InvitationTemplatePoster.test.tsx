import { render, screen } from '@testing-library/react';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

import InvitationTemplatePoster from './InvitationTemplatePoster';

const [template] = INVITATION_TEMPLATES;

describe('InvitationTemplatePoster', () => {
  it('첫 화면 표지는 지연 로딩하지 않고 높은 우선순위로 받는다', () => {
    render(<InvitationTemplatePoster template={template} priority />);

    const poster = screen.getByRole('img');
    expect(poster).toHaveAttribute('loading', 'eager');
    expect(poster).toHaveAttribute('fetchpriority', 'high');
  });

  it('그 밖의 표지는 화면에 가까워질 때 받는다', () => {
    render(<InvitationTemplatePoster template={template} />);

    const poster = screen.getByRole('img');
    expect(poster).toHaveAttribute('loading', 'lazy');
    expect(poster).not.toHaveAttribute('fetchpriority');
  });
});
