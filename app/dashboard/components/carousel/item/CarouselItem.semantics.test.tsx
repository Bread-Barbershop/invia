import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import type { InviteListItem } from '@/app/dashboard/types';

import CarouselItem from './CarouselItem';

jest.mock('@/shared/assets/icons/edit.svg', () => () => null);
jest.mock('@/shared/assets/icons/kakao2.svg', () => () => null);
jest.mock('@/shared/assets/icons/link.svg', () => () => null);
jest.mock('@/shared/assets/icons/preview.svg', () => () => null);

const realFetch = global.fetch;
const mockFetch = jest.fn();

const folderNamedInvite: InviteListItem = {
  folderId: 'folder-generic',
  name: '초대장 - 2026년 11월 18일 01시 06분',
  createdTime: '2026-11-17T16:06:00Z',
  published: false,
  readiness: 'ready',
};

const titledInvite: InviteListItem = {
  ...folderNamedInvite,
  folderId: 'folder-titled',
  name: '민서·지훈 결혼식',
  displayTitle: '민서·지훈 결혼식',
  published: true,
};

function renderCard(
  invite: InviteListItem = folderNamedInvite,
  overrides: Partial<ComponentProps<typeof CarouselItem>> = {}
) {
  const onSelect = jest.fn();
  const result = render(
    <CarouselItem
      item={{
        id: invite.folderId,
        image: '/cover.webp',
        alt: '초대장',
        invite,
      }}
      index={0}
      isSelected
      showHeader
      showSideActions
      showCenterActions
      onSelect={onSelect}
      onClone={jest.fn()}
      onDelete={jest.fn()}
      onPreview={jest.fn()}
      onUpdate={jest.fn()}
      onToggleVisibility={jest.fn()}
      guestUrl={null}
      isDeleting={false}
      isSharing={false}
      isVisibilityUpdating={false}
      visibilityError={null}
      {...overrides}
    />
  );

  return { ...result, onSelect };
}

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch;
});

afterEach(() => {
  global.fetch = realFetch;
});

describe('대시보드 카드 시맨틱 구조', () => {
  it('카드 선택은 실제 버튼 하나이고, 그 안에 다른 인터랙티브 요소가 없다', () => {
    renderCard();

    const card = screen.getByRole('button', {
      name: '초대장, 비공개, 2026년 11월 18일 오전 1:06 생성',
    });

    expect(card.tagName).toBe('BUTTON');
    expect(card).toHaveAttribute('type', 'button');
    expect(card.closest('h3')).not.toBeNull();
    expect(
      card.querySelectorAll(
        'button, a, input, select, textarea, [role="button"], [role="link"]'
      )
    ).toHaveLength(0);
  });

  it('복사·미리보기·삭제·공개 범위 버튼은 카드 버튼의 형제로 남아 모두 조작할 수 있다', () => {
    renderCard();

    const card = screen.getByRole('button', {
      name: '초대장, 비공개, 2026년 11월 18일 오전 1:06 생성',
    });
    const slide = card.closest('[data-carousel-card]') as HTMLElement;

    for (const name of [
      '초대장 복사',
      '초대장 미리보기',
      '초대장 삭제',
      '비공개',
    ]) {
      const action = screen.getByRole('button', { name });
      expect(action).toBeVisible();
      expect(card.contains(action)).toBe(false);
      expect(slide.contains(action)).toBe(true);
    }
  });

  it('키보드 탭으로 카드 선택 뒤에 카드 액션이 이어진다', async () => {
    const user = userEvent.setup();
    renderCard();

    const card = screen.getByRole('button', {
      name: '초대장, 비공개, 2026년 11월 18일 오전 1:06 생성',
    });
    card.focus();
    expect(card).toHaveFocus();

    await user.tab();

    const slide = card.closest('[data-carousel-card]') as HTMLElement;
    expect(card).not.toHaveFocus();
    expect(document.activeElement?.closest('[data-carousel-card]')).toBe(slide);
    expect(document.activeElement?.tagName).toBe('BUTTON');
  });

  it('카드 버튼을 누르면 해당 카드를 선택한다', async () => {
    const user = userEvent.setup();
    const { onSelect } = renderCard(folderNamedInvite, {
      isSelected: false,
      showSideActions: false,
      showCenterActions: false,
    });

    await user.click(
      screen.getByRole('button', {
        name: '초대장, 비공개, 2026년 11월 18일 오전 1:06 생성',
      })
    );

    expect(onSelect).toHaveBeenCalledWith(0);
  });

  it('준비 중인 카드의 덮개를 눌러도 카드를 선택한다', async () => {
    const user = userEvent.setup();
    const { onSelect } = renderCard(
      { ...folderNamedInvite, isPending: true },
      { isSelected: false }
    );

    await user.click(screen.getByText('초대장 준비 중'));

    expect(onSelect).toHaveBeenCalledWith(0);
  });
});

describe('제목으로 구분되지 않는 카드', () => {
  it('카드 그림의 대체 테스트는 카드 제목을 따르고 맵풍림 이름을 쓰지 않는다', () => {
    renderCard(titledInvite, { index: 2 });

    expect(
      screen.getByRole('img', { name: '민서·지훈 결혼식' })
    ).toBeVisible();
    expect(screen.queryByRole('img', { name: '초대장' })).not.toBeInTheDocument();
  });

  it('기본 제목 카드는 카드에 보이는 기본 제목을 대체 텍스트로 쓴다', () => {
    renderCard();

    expect(screen.getByRole('img', { name: '초대장' })).toBeVisible();
  });

  it('기본 폴더명은 "초대장"으로 보이고 생성일이 아래 줄에 함께 보인다', () => {
    renderCard();

    const card = screen.getByRole('button', {
      name: '초대장, 비공개, 2026년 11월 18일 오전 1:06 생성',
    });

    expect(within(card).getByText('초대장')).toBeVisible();
    expect(
      within(card).getByText('2026년 11월 18일 오전 1:06 생성')
    ).toBeVisible();
    expect(within(card).queryByText(/01시 06분/)).not.toBeInTheDocument();
  });

  it('사람이 붙인 제목은 그대로 읽고 생성일은 설명으로 붙인다', () => {
    renderCard(titledInvite);

    const card = screen.getByRole('button', { name: '민서·지훈 결혼식' });

    expect(card).toHaveAccessibleDescription('2026년 11월 18일 오전 1:06 생성');
    expect(
      within(card).getByText('2026년 11월 18일 오전 1:06 생성')
    ).toBeVisible();
    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', {
        name: '공개',
      })
    ).toBeVisible();
  });

  it('초대장 접두어가 있는 사용자 제목을 보존한다', () => {
    renderCard({
      ...titledInvite,
      name: '초대장 - 가족 모임',
      displayTitle: '초대장 - 가족 모임',
    });

    const card = screen.getByRole('button', { name: '초대장 - 가족 모임' });
    expect(within(card).getByText('초대장 - 가족 모임')).toBeVisible();
    expect(
      within(card).getByText('2026년 11월 18일 오전 1:06 생성')
    ).toBeVisible();
    expect(card).toHaveAccessibleDescription('2026년 11월 18일 오전 1:06 생성');
  });

  it.each([
    ['partial', '일부 공개'],
    ['pending', '설정 확인'],
  ] as const)(
    '기본 제목 카드의 %s 공개 범위를 알린다',
    (audienceVisibility, label) => {
      renderCard({
        ...folderNamedInvite,
        audienceVisibility,
        hasAudienceGroups: true,
      });

      expect(
        screen.getByRole('button', {
          name: `초대장, ${label}, 2026년 11월 18일 오전 1:06 생성`,
        })
      ).toBeVisible();
      expect(
        screen.getByRole('button', { name: `공개 범위 설정 · ${label}` })
      ).toBeVisible();
    }
  );
});

describe('제목이 겹치는 카드', () => {
  function renderCardPair() {
    const invites: InviteListItem[] = [
      { ...folderNamedInvite, folderId: 'folder-copy-1' },
      { ...folderNamedInvite, folderId: 'folder-copy-2' },
    ];

    return render(
      <>
        {invites.map((invite, index) => (
          <CarouselItem
            key={invite.folderId}
            item={{ id: invite.folderId, image: '/cover.webp', alt: '초대장', invite }}
            index={index}
            cardCount={invites.length}
            isSelected={false}
            showHeader
            onSelect={jest.fn()}
            onClone={jest.fn()}
            onDelete={jest.fn()}
            onPreview={jest.fn()}
            onUpdate={jest.fn()}
            onToggleVisibility={jest.fn()}
            guestUrl={null}
            isDeleting={false}
            isSharing={false}
            isVisibilityUpdating={false}
            visibilityError={null}
          />
        ))}
      </>
    );
  }

  it('같은 시각에 만든 기본 제목 카드도 순번으로 서로 다른 이름을 갖는다', () => {
    renderCardPair();

    expect(
      screen.getByRole('button', {
        name: '초대장, 전체 2개 중 1번째, 비공개, 2026년 11월 18일 오전 1:06 생성',
      })
    ).toBeVisible();
    expect(
      screen.getByRole('button', {
        name: '초대장, 전체 2개 중 2번째, 비공개, 2026년 11월 18일 오전 1:06 생성',
      })
    ).toBeVisible();
  });

  it('같은 시각에 만든 기본 제목 카드도 공유 링크 코드까지 이름에 담아 구분한다', () => {
    const invites: InviteListItem[] = [
      {
        ...folderNamedInvite,
        folderId: 'folder-code-1',
        guestUrl: 'https://dev.invia.co.kr/i/PkG2',
      },
      {
        ...folderNamedInvite,
        folderId: 'folder-code-2',
        guestUrl: 'https://dev.invia.co.kr/i/yaKg',
      },
    ];

    render(
      <>
        {invites.map((invite, index) => (
          <CarouselItem
            key={invite.folderId}
            item={{
              id: invite.folderId,
              image: '/cover.webp',
              alt: '초대장',
              invite,
            }}
            index={index}
            cardCount={invites.length}
            isSelected={false}
            showHeader
            onSelect={jest.fn()}
            onClone={jest.fn()}
            onDelete={jest.fn()}
            onPreview={jest.fn()}
            onUpdate={jest.fn()}
            onToggleVisibility={jest.fn()}
            guestUrl={null}
            isDeleting={false}
            isSharing={false}
            isVisibilityUpdating={false}
            visibilityError={null}
          />
        ))}
      </>
    );

    const first = screen.getByRole('button', {
      name: '초대장, 전체 2개 중 1번째, 비공개, 2026년 11월 18일 오전 1:06 생성, 공유 링크 코드 PkG2',
    });
    const second = screen.getByRole('button', {
      name: '초대장, 전체 2개 중 2번째, 비공개, 2026년 11월 18일 오전 1:06 생성, 공유 링크 코드 yaKg',
    });

    expect(first).toBeVisible();
    expect(second).toBeVisible();
    expect(within(first).getByText(/\/i\/PkG2/)).toBeVisible();
    expect(within(second).getByText(/\/i\/yaKg/)).toBeVisible();
    // 코드가 이름에 들어갔으므로 설명으로 같은 값을 다시 읽지 않는다.
    expect(first).toHaveAccessibleDescription('');
    expect(second).toHaveAccessibleDescription('');
  });

  it('복사본 카드는 24시간제 폴더명 대신 "초대장 (복사본)"으로 보인다', () => {
    renderCard({
      ...folderNamedInvite,
      name: '초대장 - 2026년 11월 18일 21시 18분 (복사본)',
      displayTitle: undefined,
    });

    const card = screen.getByRole('button', {
      name: '초대장 (복사본), 비공개, 2026년 11월 18일 오전 1:06 생성',
    });

    expect(within(card).getByText('초대장 (복사본)')).toBeVisible();
    expect(within(card).queryByText(/21시 18분/)).not.toBeInTheDocument();
  });
});

describe('홈 쇼케이스 카드', () => {
  it('카드 전체가 미리보기 버튼 하나로 동작한다', () => {
    renderCard(folderNamedInvite, {
      showHeader: false,
      showSideActions: false,
      showCenterActions: false,
      showPreviewLabel: true,
    });

    const card = screen.getByRole('button', { name: '초대장 미리보기' });

    expect(card).toHaveAttribute('aria-haspopup', 'dialog');
    expect(card).not.toHaveAttribute('aria-pressed');
    expect(card.closest('h3')).toBeNull();
  });
});
