import { render, screen, waitFor } from '@testing-library/react';

import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { InvitationVisualEffects } from './VisualEffectsPreview';

jest.mock('./openings/CanvasOpening', () => {
  throw new Error('Opening module could not load');
});

it('오프닝 모듈을 불러오지 못하면 미리보기 본문을 표시한다', async () => {
  const complete = jest.fn();
  render(
    <InvitationVisualEffects
      scope="frame"
      effects={resolveInvitationEffects({ opening: 'polaroid' }, [])}
      showPlaybackControls={false}
      onOpeningComplete={complete}
    />
  );

  expect(screen.getByRole('progressbar')).toBeInTheDocument();
  await waitFor(() => expect(complete).toHaveBeenCalledTimes(1));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});
