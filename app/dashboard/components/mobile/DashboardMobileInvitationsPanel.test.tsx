import { render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import userEvent from '@testing-library/user-event';

import type { InviteListItem } from '@/app/dashboard/types';

import DashboardMobileInvitationsPanel from './DashboardMobileInvitationsPanel';

function createInvite(overrides: Partial<InviteListItem> = {}): InviteListItem {
  return {
    folderId: 'folder-1',
    name: '민서·지훈 결혼식',
    displayTitle: '민서·지훈 결혼식',
    createdTime: '2026-11-20T13:41:00.000Z',
    invitationUuid: 'uuid-1',
    published: true,
    readiness: 'ready',
    guestUrl: 'https://dev.invia.co.kr/i/abc123',
    thumbnailUrl: 'https://example.com/thumb-1.png',
    ...overrides,
  };
}

type PanelProps = Omit<
  ComponentProps<typeof DashboardMobileInvitationsPanel>,
  'items'
>;

const baseProps: PanelProps = {
  loading: false,
  refreshing: false,
  error: null,
  showRefreshError: false,
  onRetry: jest.fn(),
  onDismissRefreshError: jest.fn(),
  onClone: jest.fn(),
  onDelete: jest.fn(),
  onPreview: jest.fn(),
  onUpdate: jest.fn(),
  onToggleVisibility: jest.fn(),
  onOpenLinkShare: jest.fn(),
  onShare: jest.fn(),
  getGuestUrl: () => 'https://dev.invia.co.kr/i/abc123',
  isDeleting: () => false,
  isSharing: () => false,
  isVisibilityUpdating: () => false,
  getVisibilityError: () => null,
};

function renderPanel(
  items: InviteListItem[],
  overrides: Partial<PanelProps> = {}
) {
  return render(
    <DashboardMobileInvitationsPanel
      {...baseProps}
      {...overrides}
      items={items.map(invite => ({
        id: invite.folderId,
        image: invite.thumbnailUrl ?? 'https://example.com/fallback.png',
        alt: invite.displayTitle ?? invite.name,
        invite,
      }))}
    />
  );
}

describe('모바일 대시보드 목록', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('저장한 초대장의 제목·생성일·공개 상태와 관리 동작을 보여 준다', () => {
    renderPanel([createInvite()]);

    expect(
      screen.getByRole('heading', { name: '민서·지훈 결혼식' })
    ).toBeInTheDocument();
    expect(screen.getByText(/생성/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '공개' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /미리보기/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /재편집/ })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '민서·지훈 결혼식 공유' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '민서·지훈 결혼식 복사' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '민서·지훈 결혼식 삭제' })
    ).toBeInTheDocument();
  });

  it('삭제 버튼이 데스크톱 카드와 같은 핸들러로 folderId를 넘긴다', async () => {
    const user = userEvent.setup();
    renderPanel([createInvite()]);

    await user.click(
      screen.getByRole('button', { name: '민서·지훈 결혼식 삭제' })
    );

    expect(baseProps.onDelete).toHaveBeenCalledWith('folder-1');
  });

  it('공유를 펼치면 카카오톡·링크 공유가 나타나고 링크 공유로 이어진다', async () => {
    const user = userEvent.setup();
    const shareOptions = {
      groups: [
        {
          folderId: 'folder-1',
          slug: '',
          name: '기본 초대장',
          visibility: 'public',
        },
      ],
      rootGuestUrl: 'https://dev.invia.co.kr/i/abc123',
    };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => shareOptions,
    }) as unknown as typeof fetch;

    renderPanel([createInvite()]);

    const shareToggle = screen.getByRole('button', {
      name: '민서·지훈 결혼식 공유',
    });
    expect(shareToggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(shareToggle);

    expect(shareToggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('button', { name: /카카오톡 공유하기/ })
    ).toBeInTheDocument();

    const linkButton = screen.getByRole('button', {
      name: /링크·QR 공유하기/,
    });
    await waitFor(() => expect(linkButton).toBeEnabled());

    await user.click(linkButton);

    expect(baseProps.onOpenLinkShare).toHaveBeenCalledWith(
      'folder-1',
      expect.objectContaining({ url: 'https://dev.invia.co.kr/i/abc123' })
    );
  });

  it('저장한 초대장이 없으면 첫 제작 안내를 보여 준다', () => {
    renderPanel([]);

    expect(screen.getByText('아직 만든 초대장이 없어요.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /무료로 제작하기/ })).toHaveAttribute(
      'href',
      '/editor'
    );
  });

  it('목록을 못 불러오면 이유와 다시 시도를 보여 준다', async () => {
    const user = userEvent.setup();
    renderPanel([], { error: '초대장 목록을 불러오지 못했습니다.' });

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('초대장을 불러오지 못했어요');

    await user.click(within(alert).getByRole('button', { name: /다시 시도/ }));
    expect(baseProps.onRetry).toHaveBeenCalledTimes(1);
  });

  it('처음 불러오는 동안에는 목록 대신 뼈대를 보여 준다', () => {
    const { container } = renderPanel([createInvite()], { loading: true });

    expect(
      container.querySelector('[data-mobile-dashboard-skeleton]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-mobile-dashboard-list]')
    ).not.toBeInTheDocument();
  });

  it('여러 장이면 개수를 함께 알려 준다', () => {
    renderPanel([
      createInvite(),
      createInvite({ folderId: 'folder-2', displayTitle: '백일 잔치' }),
    ]);

    expect(screen.getByText('2개')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('제목과 생성일이 같은 기본 제목 카드도 공유 링크 코드로 구분해 보여 준다', () => {
    renderPanel([
      createInvite({
        folderId: 'folder-code-1',
        name: '초대장',
        displayTitle: undefined,
        guestUrl: 'https://dev.invia.co.kr/i/PkG2',
      }),
      createInvite({
        folderId: 'folder-code-2',
        name: '초대장',
        displayTitle: undefined,
        guestUrl: 'https://dev.invia.co.kr/guest/previous_invitation-id',
      }),
    ]);

    const [first, second] = screen.getAllByRole('listitem');

    expect(within(first).getByText(/\/i\/PkG2/)).toBeVisible();
    expect(within(first).queryByText(/\/guest\/previous_invitation-id/)).not.toBeInTheDocument();
    expect(within(second).getByText(/\/guest\/previous_invitation-id/)).toBeVisible();
    // 같은 생성일을 함께 보여 주면서도 카드마다 다른 식별 코드가 남는다.
    expect(within(first).getByText(/\/i\/PkG2/).textContent).toContain(
      '2026년 11월 20일'
    );
    expect(within(second).getByText(/\/guest\/previous_invitation-id/).textContent).toContain(
      '2026년 11월 20일'
    );
  });

  it('생성일이 없는 기본 제목 초대장도 공유 링크 코드를 보여 준다', () => {
    renderPanel([
      createInvite({
        folderId: 'folder-no-date',
        name: '초대장',
        displayTitle: undefined,
        createdTime: undefined,
        guestUrl: 'https://dev.invia.co.kr/i/HZgr',
      }),
    ]);

    expect(screen.getByText('/i/HZgr')).toBeVisible();
  });
});
