import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { InviteListItem } from '@/app/dashboard/types';
import { toDataURL } from '@/components/molecules/link-share/invitationQr';
import {
  parsePreviewSnapshot,
  PREVIEW_MESSAGE,
} from '@/features/invitation/preview/previewSnapshot';
import {
  KAKAO_SDK_SRC,
  resetKakaoSdkLoaderForTest,
} from '@/shared/utils/kakaoSdkLoader';

import CarouselWrapper from './CarouselWrapper';
import { sourceInvitation } from './fixtures/dashboardCopyInvitations';
import {
  privateInvite,
  savedPayload,
  workPayload,
} from './fixtures/invitationPreview';
import {
  baseGroup,
  baseKakaoCard,
  familyGroup,
  shareAudienceResponse,
  shareInvite,
  workGroup,
  workKakaoCard,
} from './fixtures/shareAudiences';

jest.mock('@/components/molecules/link-share/invitationQr', () => ({
  toDataURL: jest.fn(),
}));

const mockRouter = { push: jest.fn(), replace: jest.fn(), refresh: jest.fn() };
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }));
jest.mock('@/shared/assets/icons/edit.svg', () => () => null);
jest.mock('@/shared/assets/icons/kakao2.svg', () => () => null);
jest.mock('@/shared/assets/icons/link.svg', () => () => null);
jest.mock('@/shared/assets/icons/preview.svg', () => () => null);

const mockEmblaApi = {
  selectedScrollSnap: () => 0,
  on: jest.fn(),
  off: jest.fn(),
  reInit: jest.fn(),
  scrollTo: jest.fn(),
};
jest.mock('embla-carousel-react', () => ({
  __esModule: true,
  default: () => [jest.fn(), mockEmblaApi],
}));

const previewUrl = '/api/drive/previewInvitation?folderId=private-folder';
const previewOptionsUrl =
  '/api/drive/invitationAudiences?folderId=private-folder&view=preview-options';
const baseOnlyResponse = { ok: true, json: async () => ({ audiences: [] }) };
const previewResponse = {
  ok: true,
  json: async () => ({ ok: true, payload: savedPayload }),
};

function frameMessage(source: Window, type: string) {
  fireEvent(
    window,
    new MessageEvent('message', {
      data: { type },
      origin: window.location.origin,
      source,
    })
  );
}

describe('대시보드 초대장', () => {
  const originalFetch = global.fetch;
  const mockFetch = jest.fn();

  beforeEach(() => {
    mockRouter.push.mockClear();
    mockFetch.mockReset();
    global.fetch = mockFetch;
    jest.spyOn(window, 'Image').mockImplementation(() => {
      const image = document.createElement('img');
      queueMicrotask(() => image.dispatchEvent(new Event('load')));
      return image;
    });
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
      this.querySelector('button')?.focus();
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  async function renderDashboard() {
    render(
      <CarouselWrapper
        initialInvites={[
          { ...privateInvite, displayTitle: '민서·지훈 결혼식' },
        ]}
        loadOnMount={false}
      />
    );
    return screen.findByRole('button', { name: '초대장 미리보기' });
  }

  it('서울 기준 생성 시각을 카드 제목 아래 표시하고 공개 버튼에 반복하지 않는다', async () => {
    const createdTime = '2026-11-22T15:00:00Z';
    const invite = { ...sourceInvitation, createdTime };
    render(<CarouselWrapper initialInvites={[invite]} loadOnMount={false} />);

    const card = await screen.findByRole('button', { name: invite.name });
    const date = screen.getByText('2026년 11월 23일 오전 12:00 생성');
    const visibility = screen.getByRole('button', { name: '공개' });

    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(card).toHaveAccessibleDescription(
      '2026년 11월 23일 오전 12:00 생성'
    );
    expect(date).toHaveAttribute('datetime', createdTime);
    expect(visibility.parentElement).not.toContainElement(date);
  });

  describe('행사 카드 삭제', () => {
    const weddingInvite = {
      ...privateInvite,
      displayTitle: '민서·지훈 결혼식',
    };
    const optionsUrl = `/api/drive/invitationAudiences?folderId=${weddingInvite.folderId}&view=editor-options`;

    async function openDeleteDialog(invite: InviteListItem = weddingInvite) {
      const user = userEvent.setup();
      render(
        <div id="app-root">
          <CarouselWrapper
            initialInvites={[sourceInvitation, invite]}
            loadOnMount={false}
          />
        </div>
      );
      const card = await screen.findByRole('button', {
        name: invite.displayTitle ?? invite.name,
      });
      await user.click(card);
      const trigger = await screen.findByRole('button', {
        name: '초대장 삭제',
      });
      await user.click(trigger);
      return { user, trigger, dialog: screen.getByRole('dialog') };
    }

    it('그룹 삭제 확인 후 카드와 남은 그룹을 유지하고 전체 삭제를 고를 수 있다', async () => {
      mockFetch.mockImplementation(async (url, init) => {
        if (url === optionsUrl)
          return {
            ok: true,
            json: async () => ({ audiences: [familyGroup, workGroup] }),
          };
        if (
          url === '/api/drive/invitationAudiences' &&
          init?.method === 'DELETE'
        )
          return { ok: true, json: async () => ({ success: true }) };
        if (url === '/api/drive/loadInvitation')
          return { ok: true, json: async () => ({ invites: [weddingInvite] }) };
        return { ok: true, json: async () => ({}) };
      });
      const { user } = await openDeleteDialog();
      await screen.findByRole('dialog', {
        name: '‘민서·지훈 결혼식’ 삭제 범위 선택',
      });
      expect(screen.getByText('기본 초대장')).toBeVisible();
      expect(screen.getByText('가족용')).toBeVisible();
      expect(screen.getByText('직장용')).toBeVisible();
      expect(
        screen.getByText('기본 초대장은 전체 삭제에서만 삭제할 수 있어요.')
      ).toBeVisible();
      await user.click(screen.getByRole('button', { name: '가족용 삭제' }));
      const groupConfirm = await screen.findByRole('dialog', {
        name: '‘가족용’ 하객 그룹을 삭제할까요?',
      });
      expect(groupConfirm).toHaveAccessibleDescription(
        '이미 보낸 ‘가족용’ 링크로는 초대장을 열 수 없어요.'
      );
      await user.click(screen.getByRole('button', { name: '뒤로' }));
      expect(
        await screen.findByRole('dialog', {
          name: '‘민서·지훈 결혼식’ 삭제 범위 선택',
        })
      ).toBeInTheDocument();
      expect(mockFetch).toHaveBeenCalledTimes(1);

      await user.click(screen.getByRole('button', { name: '가족용 삭제' }));
      await user.click(screen.getByRole('button', { name: '그룹 삭제' }));
      expect(mockFetch).toHaveBeenNthCalledWith(
        2,
        '/api/drive/invitationAudiences',
        expect.objectContaining({
          method: 'DELETE',
          body: JSON.stringify({
            rootFolderId: weddingInvite.folderId,
            groupFolderId: familyGroup.folderId,
          }),
        })
      );
      expect(
        await screen.findByRole('dialog', {
          name: '‘민서·지훈 결혼식’ 삭제 범위 선택',
        })
      ).toBeInTheDocument();
      expect(screen.queryByText('가족용')).not.toBeInTheDocument();
      expect(screen.getByText('직장용')).toBeVisible();
      expect(
        screen.getByRole('button', { name: weddingInvite.displayTitle })
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: '초대장 전체 삭제' })
      );
      const fullConfirm = await screen.findByRole('dialog', {
        name: '‘민서·지훈 결혼식’ 전체를 삭제할까요?',
      });
      expect(fullConfirm).toHaveAccessibleDescription(
        '기본 초대장과 하객 그룹 1개(직장용)가 함께 삭제돼요. 이미 보낸 링크로도 초대장을 열 수 없어요.'
      );
      await user.keyboard('{Escape}');
      expect(
        await screen.findByRole('dialog', {
          name: '‘민서·지훈 결혼식’ 삭제 범위 선택',
        })
      ).toBeInTheDocument();
      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(mockFetch.mock.calls.map(([url]) => url)).toEqual([
        optionsUrl,
        '/api/drive/invitationAudiences',
        '/api/drive/loadInvitation',
      ]);
    });

    it('그룹 삭제에 실패하면 같은 확인창에서 다시 시도할 수 있다', async () => {
      let deleteAttempt = 0;
      mockFetch.mockImplementation(async (url, init) => {
        if (url === optionsUrl)
          return { ok: true, json: async () => ({ audiences: [familyGroup] }) };
        if (
          url === '/api/drive/invitationAudiences' &&
          init?.method === 'DELETE'
        ) {
          deleteAttempt += 1;
          return deleteAttempt === 1
            ? {
                ok: false,
                json: async () => ({ message: '하객 그룹 삭제에 실패했어요.' }),
              }
            : { ok: true, json: async () => ({ success: true }) };
        }
        if (url === '/api/drive/loadInvitation')
          return { ok: true, json: async () => ({ invites: [weddingInvite] }) };
        return { ok: true, json: async () => ({}) };
      });
      const { user } = await openDeleteDialog();
      await screen.findByRole('dialog', {
        name: '‘민서·지훈 결혼식’ 삭제 범위 선택',
      });
      await user.click(screen.getByRole('button', { name: '가족용 삭제' }));
      await user.click(screen.getByRole('button', { name: '그룹 삭제' }));
      expect(await screen.findByRole('alert')).toHaveTextContent(
        '하객 그룹 삭제에 실패했어요.'
      );
      expect(
        screen.getByRole('dialog', { name: '‘가족용’ 하객 그룹을 삭제할까요?' })
      ).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: '그룹 삭제' }));
      expect(
        await screen.findByRole('dialog', {
          name: '‘민서·지훈 결혼식’ 삭제 범위 선택',
        })
      ).toBeInTheDocument();
      expect(screen.queryByText('가족용')).not.toBeInTheDocument();
    });

    it('기본 초대장 하나면 간결하게 표시하고 취소하면 휴지통으로 포커스를 돌려준다', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ audiences: [] }),
      });
      const { user, trigger, dialog } = await openDeleteDialog({
        ...privateInvite,
        name: '하은 돌잔치',
      });
      expect(dialog).toHaveAccessibleName('‘하은 돌잔치’ 초대장을 삭제할까요?');
      expect(dialog).toHaveAccessibleDescription(
        '이미 보낸 링크로도 초대장을 열 수 없어요.'
      );
      expect(
        within(dialog).getByRole('button', { name: '초대장 삭제' })
      ).toBeEnabled();
      await waitFor(() =>
        expect(screen.getByRole('button', { name: '취소' })).toHaveFocus()
      );
      await user.keyboard('{Enter}');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('그룹을 확인하는 동안 삭제할 수 없고 취소한 조회의 응답은 다음 확인창에 반영되지 않는다', async () => {
      let finish!: () => void;
      mockFetch
        .mockImplementationOnce(
          () =>
            new Promise(resolve => {
              finish = () =>
                resolve({ ok: true, json: async () => ({ audiences: [] }) });
            })
        )
        .mockRejectedValueOnce(new Error('offline'));
      const { user, trigger } = await openDeleteDialog();
      // 범위를 확인하는 중에도 버튼 이름은 '삭제' 그대로이고, 진행 상태는 본문이 알린다.
      expect(screen.getByRole('button', { name: '삭제' })).toBeDisabled();
      expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
        /함께 삭제될 하객 그룹을 확인하고 있어요/
      );
      const signal = mockFetch.mock.calls[0][1].signal;
      await user.keyboard('{Escape}');
      expect(signal.aborted).toBe(true);
      await user.click(trigger);
      await act(async () => finish());
      const reopened = screen.getByRole('dialog');
      expect(reopened).toHaveAccessibleDescription(
        /하객 그룹 목록을 불러오지 못했어요.*모든 하객 그룹이 함께 삭제돼요/
      );
      expect(
        screen.getByRole('button', { name: '초대장 전체 삭제' })
      ).toBeEnabled();
      expect(mockFetch.mock.calls.map(([url]) => url)).toEqual([
        optionsUrl,
        optionsUrl,
      ]);
    });
  });

  async function renderEditButton() {
    render(
      <CarouselWrapper
        initialInvites={[
          { ...sourceInvitation, displayTitle: '민서·지훈 결혼식' },
        ]}
        loadOnMount={false}
      />
    );
    return screen.findByRole('button', { name: '재편집하기' });
  }

  it('기본 초대장 하나면 선택창 없이 바로 편집한다', async () => {
    const user = userEvent.setup();
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ audiences: [] }),
    });
    await user.click(await renderEditButton());
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/drive/invitationAudiences?folderId=source-folder&view=editor-options',
      expect.objectContaining({ cache: 'no-store' })
    );
    expect(mockRouter.push).toHaveBeenCalledWith(
      '/editor/source-folder?uuid=source-uuid'
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['기본 초대장', '/editor/source-folder?uuid=source-uuid'],
    ['직장용', '/editor/work-folder?uuid=aud_work'],
  ])('대표 카드 한 장에서 %s 편집기를 선택한다', async (name, href) => {
    const user = userEvent.setup();
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        audiences: [
          {
            name: '가족용',
            slug: 'family',
            folderId: 'family-folder',
            invitationUuid: 'aud_family',
          },
          {
            name: '직장용',
            slug: 'work',
            folderId: 'work-folder',
            invitationUuid: 'aud_work',
          },
        ],
      }),
    });
    const trigger = await renderEditButton();
    expect(
      screen.queryByRole('button', { name: '직장용' })
    ).not.toBeInTheDocument();
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', {
      name: '어떤 초대장을 편집할까요?',
    });
    expect(dialog).toHaveAccessibleDescription('민서·지훈 결혼식');
    expect(screen.getByRole('button', { name: '가족용' })).toBeVisible();
    expect(mockRouter.push).not.toHaveBeenCalled();
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(await screen.findByRole('button', { name, exact: true }));
    expect(mockRouter.push).toHaveBeenCalledWith(href);
  });

  it('편집 버튼을 두 번 눌러도 한 번만 조회하고 다른 작업으로 옮기면 늦은 응답을 무시한다', async () => {
    const user = userEvent.setup();
    let finish!: () => void;
    mockFetch.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = () =>
            resolve({ ok: true, json: async () => ({ audiences: [] }) });
        })
    );
    const trigger = await renderEditButton();
    await user.dblClick(trigger);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAccessibleName('그룹 확인 중…');
    await user.tab();
    expect(mockFetch.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => finish());
    expect(mockRouter.push).not.toHaveBeenCalled();
    expect(trigger).toHaveAccessibleName('재편집하기');
  });

  describe('행사 전체 비공개 전환', () => {
    async function openVisibilityConfirm() {
      const user = userEvent.setup();
      render(
        <div id="app-root">
          <CarouselWrapper
            initialInvites={[
              { ...sourceInvitation, displayTitle: '민서·지훈 결혼식' },
            ]}
            loadOnMount={false}
          />
        </div>
      );
      const toggle = await screen.findByRole('button', { name: '공개' });
      await user.click(toggle);
      const dialog = screen.getByRole('dialog', {
        name: '‘민서·지훈 결혼식’ 전체를 비공개로 전환할까요?',
      });
      expect(dialog).toHaveAccessibleDescription(
        /기본 초대장과 모든 하객 그룹.*이미 보낸 링크/
      );
      expect(mockFetch).not.toHaveBeenCalled();
      return { user, toggle };
    }

    it.each(['{Enter}', '{Escape}'])(
      '%s로 취소하면 공개 상태를 유지하고 스위치로 돌아온다',
      async key => {
        const { user, toggle } = await openVisibilityConfirm();
        expect(screen.getByRole('button', { name: '취소' })).toHaveFocus();
        await user.keyboard(key);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(toggle).toHaveAttribute('aria-pressed', 'true');
        expect(toggle).toHaveFocus();
        expect(mockFetch).not.toHaveBeenCalled();
      }
    );

    it('확인해야 해당 행사를 비공개로 전환하고 다시 공개할 때는 바로 전환한다', async () => {
      mockFetch.mockImplementation(async (_url, init) => ({
        ok: true,
        json: async () => ({
          ok: true,
          published: JSON.parse(init.body).visible,
          ready: true,
        }),
      }));
      const { user } = await openVisibilityConfirm();
      await user.click(
        screen.getByRole('button', { name: '전체 비공개로 전환' })
      );
      const request = (visible: boolean) =>
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            invitationFolderId: sourceInvitation.folderId,
            visible,
          }),
        });
      expect(mockFetch).toHaveBeenNthCalledWith(
        1,
        '/api/drive/invitationVisibility',
        request(false)
      );
      await user.click(await screen.findByRole('button', { name: '비공개' }));
      expect(
        await screen.findByRole('button', { name: '공개' })
      ).toHaveAttribute('aria-pressed', 'true');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(mockFetch).toHaveBeenNthCalledWith(
        2,
        '/api/drive/invitationVisibility',
        request(true)
      );
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  it('공개 스위치는 기존 선택을 복원하고 적용을 눌렀을 때만 카드와 링크 상태를 바꾼다', async () => {
    const user = userEvent.setup();
    const invite = {
      ...sourceInvitation,
      guestUrl: null,
      hasAudienceGroups: true,
      audienceVisibility: 'partial' as const,
    };
    const groups = [
      { slug: '', name: '기본 초대장' },
      { slug: 'family', name: '가족용' },
      { slug: 'work', name: '직장용' },
    ];
    const endpoint = '/api/drive/audienceVisibility';
    const writes: unknown[] = [];
    mockFetch.mockImplementation(async (url, init) => {
      let result;
      if (url === endpoint && init.method === 'PUT') {
        writes.push(JSON.parse(init.body));
        result = {};
      } else if (url === endpoint + '?folderId=source-folder') {
        result = {
          groups,
          visibility: {
            published: true,
            publicSlugs: ['family'],
            revision: 'v1',
            pending: false,
          },
        };
      } else if (url === '/api/drive/loadInvitation') {
        result = { invites: [{ ...invite, audienceVisibility: 'public' }] };
      } else throw new Error(`Unexpected fetch ${url}`);
      return { ok: true, json: async () => result };
    });
    render(<CarouselWrapper initialInvites={[invite]} loadOnMount={false} />);
    const trigger = await screen.findByRole('button', {
      name: '공개 범위 설정 · 일부 공개',
    });
    await user.click(trigger);
    const master = await screen.findByRole('switch', {
      name: /^공개 여부$/,
    });
    expect(
      screen.getByText(
        '끄면 모든 하객 링크가 닫혀요. 다시 켜면 아래 설정이 복원돼요.'
      )
    ).toBeVisible();
    const groupSwitch = (name: string) =>
      screen.getByRole('switch', { name: name + ' 공개' });
    expect(master).toBeChecked();
    expect(groupSwitch('가족용')).toBeChecked();
    expect(groupSwitch('기본 초대장')).not.toBeChecked();
    expect(groupSwitch('직장용')).not.toBeChecked();
    expect(groupSwitch('가족용').nextElementSibling).toHaveTextContent(
      /^공개$/
    );
    expect(groupSwitch('직장용').nextElementSibling).toHaveTextContent(
      /^비공개$/
    );
    await user.click(master);
    for (const group of groups) {
      expect(groupSwitch(group.name)).not.toBeChecked();
      expect(groupSwitch(group.name)).toBeDisabled();
    }
    await user.click(master);
    expect(groupSwitch('가족용')).toBeChecked();
    expect(groupSwitch('직장용')).not.toBeChecked();
    await user.click(screen.getByText('직장용', { exact: true }));
    expect(groupSwitch('직장용')).toBeChecked();
    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(writes).toEqual([]);
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await screen.findByRole('switch', { name: '가족용 공개' });
    expect(groupSwitch('직장용')).not.toBeChecked();
    await user.click(groupSwitch('직장용'));
    groupSwitch('기본 초대장').focus();
    await user.keyboard(' ');
    expect(groupSwitch('기본 초대장')).toBeChecked();
    await user.click(screen.getByRole('button', { name: '적용' }));
    expect(writes).toEqual([
      {
        folderId: 'source-folder',
        published: true,
        publicSlugs: ['family', 'work', ''],
        revision: 'v1',
      },
    ]);
    expect(
      await screen.findByRole('button', { name: '공개 범위 설정 · 공개' })
    ).toBeVisible();
  });

  it('그룹 조회에 실패하면 기본으로 이동하지 않고 다시 시도할 수 있다', async () => {
    const user = userEvent.setup();
    mockFetch
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ audiences: [] }),
      });
    const trigger = await renderEditButton();
    await user.click(trigger);
    expect(mockRouter.push).not.toHaveBeenCalled();
    await user.click(trigger);
    expect(mockRouter.push).toHaveBeenCalledWith(
      '/editor/source-folder?uuid=source-uuid'
    );
  });

  it('그룹 선택을 취소하면 내용을 조회하지 않고 직장용을 선택하면 해당 폴더의 본문과 미디어를 전달한다', async () => {
    const user = userEvent.setup();
    const groupResponse = {
      ok: true,
      json: async () => ({ audiences: [familyGroup, workGroup] }),
    };
    mockFetch
      .mockResolvedValueOnce(groupResponse)
      .mockResolvedValueOnce(groupResponse)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ ok: false, message: '다시 시도해 주세요.' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ok: true, payload: workPayload }),
      });
    const trigger = await renderDashboard();
    await user.click(trigger);
    const picker = await screen.findByRole('dialog', {
      name: '어떤 초대장을 미리 볼까요?',
    });
    expect(picker).toHaveAccessibleDescription('민서·지훈 결혼식');
    expect(screen.getByRole('button', { name: '기본 초대장' })).toBeVisible();
    fireEvent(picker, new Event('cancel', { cancelable: true }));
    expect(trigger).toHaveFocus();
    expect(mockFetch.mock.calls.map(([url]) => url)).toEqual([
      previewOptionsUrl,
    ]);

    await user.keyboard('{Enter}');
    await user.click(await screen.findByRole('button', { name: '직장용' }));
    const dialog = await screen.findByRole('dialog', {
      name: '초대장 미리보기',
    });
    expect(dialog).toHaveAccessibleDescription('민서·지훈 결혼식 · 직장용');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '다시 시도해 주세요.'
    );
    await user.click(screen.getByRole('button', { name: '다시 불러오기' }));
    const frame = (await screen.findByTitle(
      '초대장 미리보기'
    )) as HTMLIFrameElement;
    const postMessage = jest.spyOn(frame.contentWindow!, 'postMessage');
    frameMessage(frame.contentWindow!, PREVIEW_MESSAGE.ready);
    expect(postMessage).toHaveBeenCalledWith(
      {
        type: PREVIEW_MESSAGE.snapshot,
        // 같은 snapshot을 다시 보내도 iframe이 중복으로 그리지 않도록 순번을 붙인다.
        seq: expect.any(Number),
        snapshot: {
          previewFolderId: workGroup.folderId,
          payload: workPayload,
          localAudioSrc: null,
        },
      },
      window.location.origin
    );
    const workUrl = '/api/drive/previewInvitation?folderId=work-folder';
    expect(mockFetch.mock.calls.map(([url]) => url)).toEqual([
      previewOptionsUrl,
      previewOptionsUrl,
      workUrl,
      workUrl,
    ]);
    await user.click(screen.getByRole('button', { name: '미리보기 닫기' }));
    expect(trigger).toHaveFocus();
  });

  it('키보드로 비공개 초대장을 열어 저장된 데이터를 공용 미리보기로 전달하고 닫으면 포커스를 복원한다', async () => {
    const user = userEvent.setup();
    mockFetch
      .mockResolvedValueOnce(baseOnlyResponse)
      .mockResolvedValueOnce(previewResponse);
    const trigger = await renderDashboard();

    trigger.focus();
    await user.keyboard('{Enter}');

    const dialog = screen.getByRole('dialog', { name: '초대장 미리보기' });
    expect(dialog).toHaveTextContent('저장된 초대장의 하객 화면이에요.');
    expect(dialog).toHaveAccessibleDescription(
      '민서·지훈 결혼식 · 기본 초대장'
    );
    expect(mockFetch).toHaveBeenCalledWith(previewUrl, {
      cache: 'no-store',
      signal: expect.any(AbortSignal),
    });
    const frame = (await screen.findByTitle(
      '초대장 미리보기'
    )) as HTMLIFrameElement;
    expect(frame).toHaveAttribute('src', '/preview/invitation');
    const frameWindow = frame.contentWindow!;
    const postMessage = jest.spyOn(frameWindow, 'postMessage');
    frameMessage(frameWindow, PREVIEW_MESSAGE.ready);
    expect(postMessage).toHaveBeenCalledWith(
      {
        type: PREVIEW_MESSAGE.snapshot,
        // 같은 snapshot을 다시 보내도 iframe이 중복으로 그리지 않도록 순번을 붙인다.
        seq: expect.any(Number),
        snapshot: {
          payload: savedPayload,
          previewFolderId: privateInvite.folderId,
          localAudioSrc: null,
        },
      },
      window.location.origin
    );
    expect(parsePreviewSnapshot(postMessage.mock.calls[0][0].snapshot)).toEqual(
      {
        payload: {
          ...savedPayload,
          bulkData: { ...savedPayload.bulkData, allowLargeText: true },
        },
        previewFolderId: privateInvite.folderId,
        localAudioSrc: null,
      }
    );
    frameMessage(frameWindow, PREVIEW_MESSAGE.rendered);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '처음부터 보기' }));
    expect(screen.getByTitle('초대장 미리보기')).not.toBe(frame);
    expect(mockFetch).toHaveBeenCalledTimes(2);
    frameMessage(frameWindow, PREVIEW_MESSAGE.rendered);
    expect(screen.getByRole('status')).toBeVisible();

    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('저장된 데이터를 읽지 못하면 같은 모달에서 다시 불러올 수 있다', async () => {
    const user = userEvent.setup();
    mockFetch
      .mockResolvedValueOnce(baseOnlyResponse)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          ok: false,
          userMessage: '초대장 데이터를 불러오지 못했습니다.',
        }),
      })
      .mockResolvedValueOnce(previewResponse);
    const trigger = await renderDashboard();

    await user.click(trigger);
    const dialog = screen.getByRole('dialog');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '초대장 데이터를 불러오지 못했습니다.'
    );
    expect(screen.queryByTitle('초대장 미리보기')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '다시 불러오기' }));
    expect(await screen.findByTitle('초대장 미리보기')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBe(dialog);
    expect(mockFetch).toHaveBeenLastCalledWith(previewUrl, expect.anything());
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });

  describe('하객별 링크와 QR 공유', () => {
    beforeEach(() => {
      (toDataURL as jest.Mock)
        .mockReset()
        .mockResolvedValue('data:image/png;base64,cXI=');
    });

    function showCard() {
      return render(
        <CarouselWrapper initialInvites={[shareInvite]} loadOnMount={false} />
      );
    }

    it('공유 정보를 확인하는 동안 두 버튼에 진행 상태를 표시하고 조회 후 하객 그룹을 선택한다', async () => {
      const user = userEvent.setup();
      let resolve!: (
        // eslint-disable-next-line no-unused-vars
        response: ReturnType<typeof shareAudienceResponse>
      ) => void;
      mockFetch.mockReturnValueOnce(
        new Promise(res => {
          resolve = res;
        })
      );
      showCard();

      const link = await screen.findByRole('button', { name: '공유 준비 중…' });
      const kakao = screen.getByRole('button', { name: '카카오톡 준비 중…' });
      for (const button of [link, kakao]) {
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute('aria-busy', 'true');
        expect(
          button.querySelector('[data-share-loading-indicator]')
        ).toBeVisible();
      }
      expect(
        screen.getByText('공유 정보를 확인하고 있어요.')
      ).toBeInTheDocument();

      await act(async () => {
        resolve(shareAudienceResponse([baseGroup, familyGroup]));
      });
      const ready = screen.getByRole('button', { name: '링크·QR 공유하기' });
      expect(ready).toBeEnabled();
      expect(ready).toHaveAttribute('aria-busy', 'false');
      expect(ready.querySelector('[data-share-loading-indicator]')).toBeNull();
      await user.click(ready);
      expect(
        screen.getByRole('button', { name: '가족용' })
      ).toBeInTheDocument();
    });

    it('공유 정보 조회가 실패하면 진행 표시를 없애고 다시 시도할 수 있다', async () => {
      const user = userEvent.setup();
      mockFetch
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce(shareAudienceResponse([baseGroup]));
      showCard();
      const retry = await screen.findByRole('button', {
        name: '공유 다시 준비하기',
      });
      expect(retry).toBeEnabled();
      expect(retry).toHaveAttribute('aria-busy', 'false');
      expect(retry.querySelector('[data-share-loading-indicator]')).toBeNull();
      await user.click(retry);
      expect(
        await screen.findByRole('button', { name: '링크·QR 공유하기' })
      ).toBeEnabled();
    });

    it.each([
      ['기본 초대장', 'http://localhost/i/wedding'],
      ['가족용', 'http://localhost/i/wedding?to=family'],
      ['직장용', 'http://localhost/i/wedding?to=work'],
    ])(
      '%s 공유창은 기존 클립보드를 유지하고 링크 복사 버튼으로 선택한 주소를 복사한다',
      async (name, url) => {
        const user = userEvent.setup();
        const greeting = '어머니, 결혼식 날 뵈어요!';
        await navigator.clipboard.writeText(greeting);
        const copy = jest.spyOn(navigator.clipboard, 'writeText');
        mockFetch
          .mockResolvedValueOnce(
            shareAudienceResponse([baseGroup, familyGroup, workGroup], {
              '': 'private',
              work: 'private',
            })
          )
          .mockResolvedValue({
            ok: true,
            json: async () => ({ message: '민서·지훈 결혼식에 초대합니다.' }),
          });
        showCard();
        const trigger = await screen.findByRole('button', {
          name: '링크·QR 공유하기',
        });
        await user.click(trigger);
        const picker = screen.getByRole('dialog', {
          name: '누구에게 보낼 초대장인가요?',
        });
        expect(picker).toHaveAccessibleDescription('민서·지훈 결혼식');
        expect(
          screen.getByRole('button', { name: '가족용' })
        ).toHaveAccessibleDescription('공개');
        expect(
          screen.getByRole('button', { name: '직장용' })
        ).toHaveAccessibleDescription('비공개');
        fireEvent(picker, new Event('cancel', { cancelable: true }));
        expect(trigger).toHaveFocus();
        expect(copy).not.toHaveBeenCalled();
        expect(toDataURL).not.toHaveBeenCalled();
        await user.keyboard('{Enter}');
        await user.click(screen.getByRole('button', { name, exact: true }));
        expect(copy).not.toHaveBeenCalled();
        expect(screen.getByText(`민서·지훈 결혼식 · ${name}`)).toBeVisible();
        expect(
          screen.getByRole('textbox', { name: '초대장 링크' })
        ).toHaveValue(url);
        if (name === '가족용') {
          expect(
            screen.queryByText('비공개 초대장이에요.')
          ).not.toBeInTheDocument();
        } else {
          const title = screen.getByText('비공개 초대장이에요.');
          const detail = screen.getByText(
            '공개로 변경하면 링크와 QR로 접속할 수 있어요.'
          );
          expect(title).toBeVisible();
          expect(detail).toBeVisible();
          expect(title.nextElementSibling).toBe(detail);
        }
        expect(
          await screen.findByRole('img', { name: '초대장 공유 QR 코드' })
        ).toBeVisible();
        expect(toDataURL).toHaveBeenCalledWith(url);
        await user.click(screen.getByRole('button', { name: '공유하기' }));
        expect(
          screen.getByRole('link', { name: 'QR 이미지 저장' })
        ).toHaveAttribute('download', `민서·지훈 결혼식 - ${name} QR.png`);
        if (name === '가족용') {
          const sms = await screen.findByRole('link', {
            name: '문자로 보내기',
          });
          expect(mockFetch).toHaveBeenLastCalledWith(
            '/api/drive/shareUrl?invitationFolderId=family-folder&intent=sms',
            expect.anything()
          );
          expect(decodeURIComponent(sms.getAttribute('href')!)).toContain(
            `민서·지훈 결혼식에 초대합니다.\n${url}`
          );
          sms.addEventListener('click', event => event.preventDefault(), {
            once: true,
          });
          await user.click(sms);
        } else {
          expect(
            screen.getByRole('button', { name: /문자로 보내기/ })
          ).toBeDisabled();
        }
        expect(await navigator.clipboard.readText()).toBe(greeting);
        await user.click(screen.getByRole('button', { name: '링크 복사하기' }));
        expect(copy).toHaveBeenCalledTimes(1);
        expect(await navigator.clipboard.readText()).toBe(url);
        await user.click(screen.getByRole('button', { name: '닫기' }));
        expect(trigger).toHaveFocus();
      }
    );

    it('링크 공유 목록에서 하객별 공개 상태를 보고 그룹을 하나씩 선택한다', async () => {
      const user = userEvent.setup();
      mockFetch.mockResolvedValue(
        shareAudienceResponse([baseGroup, familyGroup, workGroup], {
          work: 'private',
          family: 'pending',
        })
      );
      showCard();
      await user.click(
        await screen.findByRole('button', { name: '링크·QR 공유하기' })
      );
      const family = screen.getByRole('button', { name: '가족용' });
      expect(family).toHaveAccessibleDescription('설정 확인 중');
      expect(
        screen.getByRole('button', { name: '직장용' })
      ).toHaveAccessibleDescription('비공개');
      expect(
        screen.queryByRole('button', { name: /한 번에 받기/ })
      ).not.toBeInTheDocument();
      await user.click(family);
      expect(
        await screen.findByText(
          '공개 설정을 확인해 주세요. 링크와 QR은 미리 저장할 수 있어요.'
        )
      ).toBeVisible();
    });

    it('목록을 다시 불러온 뒤 기본 초대장만 있으면 자동 복사 없이 공유창을 바로 연다', async () => {
      const user = userEvent.setup();
      const copy = jest.spyOn(navigator.clipboard, 'writeText');
      mockFetch
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce(shareAudienceResponse([baseGroup]));
      showCard();
      await user.click(
        await screen.findByRole('button', { name: '공유 다시 준비하기' })
      );
      expect(copy).not.toHaveBeenCalled();
      await user.click(
        await screen.findByRole('button', { name: '링크·QR 공유하기' })
      );
      expect(copy).not.toHaveBeenCalled();
      expect(
        screen.queryByRole('dialog', { name: '누구에게 보낼 초대장인가요?' })
      ).not.toBeInTheDocument();
      expect(
        await screen.findByRole('img', { name: '초대장 공유 QR 코드' })
      ).toBeVisible();
      expect(toDataURL).toHaveBeenCalledWith('http://localhost/i/wedding');
      await user.click(screen.getByRole('button', { name: '공유하기' }));
      expect(
        screen.getByRole('link', { name: 'QR 이미지 저장' })
      ).toHaveAttribute('download', '민서·지훈 결혼식 QR.png');
      await user.click(screen.getByRole('button', { name: '링크 복사하기' }));
      expect(copy).toHaveBeenCalledTimes(1);
      expect(copy).toHaveBeenCalledWith('http://localhost/i/wedding');
    });
  });

  describe('하객 그룹별 카카오톡 공유', () => {
    const sendDefault = jest.fn();
    const originalKey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
    const originalKakao = window.Kakao;

    beforeEach(() => {
      sendDefault.mockClear();
      process.env.NEXT_PUBLIC_KAKAO_JS_KEY = 'test-key';
      window.Kakao = { isInitialized: () => true, Share: { sendDefault } };
    });

    afterEach(() => {
      if (originalKey === undefined)
        delete process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
      else process.env.NEXT_PUBLIC_KAKAO_JS_KEY = originalKey;
      window.Kakao = originalKakao;
    });

    function showKakaoCard(
      hasKakaoShareData: boolean,
      guestUrl: string | null = shareInvite.guestUrl
    ) {
      return render(
        <CarouselWrapper
          initialInvites={[{ ...shareInvite, guestUrl, hasKakaoShareData }]}
          loadOnMount={false}
        />
      );
    }

    async function readyKakaoButton() {
      const button = await screen.findByRole('button', {
        name: '카카오톡 공유하기',
      });
      await waitFor(() => expect(button).toBeEnabled());
      return button;
    }

    it.each([true, false])(
      '직장용 QR 공유창에서 직장용의 최신 공개 상태(%s)를 확인해 카카오톡으로 보낸다',
      async isPublic => {
        const user = userEvent.setup();
        mockFetch
          .mockResolvedValueOnce(shareAudienceResponse([baseGroup, workGroup]))
          .mockResolvedValueOnce({
            ok: true,
            json: async () => ({ message: '초대합니다.' }),
          })
          .mockResolvedValueOnce(
            isPublic
              ? {
                  ok: true,
                  json: async () => ({ ok: true, data: workKakaoCard }),
                }
              : {
                  ok: false,
                  status: 409,
                  json: async () => ({ ok: false, visibility: 'private' }),
                }
          );
        showKakaoCard(false);
        await user.click(
          await screen.findByRole('button', { name: '링크·QR 공유하기' })
        );
        await user.click(screen.getByRole('button', { name: '직장용' }));
        await user.click(screen.getByRole('button', { name: '공유하기' }));
        await user.click(
          screen.getByRole('button', {
            name: '카카오톡으로 보내기',
          })
        );
        expect(mockFetch).toHaveBeenLastCalledWith(
          '/api/drive/shareUrl?invitationFolderId=work-folder&intent=share',
          expect.anything()
        );
        if (isPublic) {
          expect(sendDefault).toHaveBeenCalledWith(
            expect.objectContaining({
              content: expect.objectContaining({
                title: workKakaoCard.title,
                link: expect.objectContaining({
                  mobileWebUrl: workKakaoCard.invitationUrl,
                }),
              }),
            })
          );
        } else {
          expect(
            await screen.findByText(
              '공개 상태를 확인한 뒤 카카오톡으로 보내 주세요.'
            )
          ).toBeVisible();
          expect(sendDefault).not.toHaveBeenCalled();
        }
      }
    );

    it('기본 공유 문구가 없어도 직장용을 고르면 직장용 카드와 주소를 카카오에 전달한다', async () => {
      const user = userEvent.setup();
      const copy = jest.spyOn(navigator.clipboard, 'writeText');
      mockFetch
        .mockResolvedValueOnce(
          shareAudienceResponse([baseGroup, familyGroup, workGroup])
        )
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ ok: true, data: workKakaoCard }),
        });
      showKakaoCard(false);
      const trigger = await readyKakaoButton();
      await user.click(trigger);
      expect(
        screen.getByRole('button', { name: '기본 초대장' })
      ).toBeDisabled();
      await user.click(screen.getByRole('button', { name: '닫기' }));
      expect(trigger).toHaveFocus();
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(sendDefault).not.toHaveBeenCalled();
      await user.keyboard('{Enter}');
      await user.click(screen.getByRole('button', { name: '직장용' }));
      expect(mockFetch).toHaveBeenLastCalledWith(
        '/api/drive/shareUrl?invitationFolderId=work-folder&intent=share',
        expect.anything()
      );
      const link = {
        webUrl: workKakaoCard.invitationUrl,
        mobileWebUrl: workKakaoCard.invitationUrl,
      };
      expect(sendDefault).toHaveBeenCalledTimes(1);
      expect(sendDefault).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.objectContaining({
            title: workKakaoCard.title,
            description: workKakaoCard.description,
            imageUrl: 'https://lh3.googleusercontent.com/d/work-photo',
            link,
          }),
          buttons: [{ title: '보러가기', link }],
        })
      );
      expect(copy).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('기본 그룹뿐이면 카드의 기존 링크가 없어도 한 번에 기본 카카오톡 카드를 연다', async () => {
      const user = userEvent.setup();
      mockFetch
        .mockResolvedValueOnce(shareAudienceResponse([baseGroup]))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ ok: true, data: baseKakaoCard }),
        });
      showKakaoCard(true, null);
      await user.click(await readyKakaoButton());
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(mockFetch).toHaveBeenLastCalledWith(
        '/api/drive/shareUrl?invitationFolderId=private-folder&intent=share',
        expect.anything()
      );
      expect(sendDefault).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.objectContaining({
            title: baseKakaoCard.title,
            link: {
              webUrl: baseKakaoCard.invitationUrl,
              mobileWebUrl: baseKakaoCard.invitationUrl,
            },
          }),
        })
      );
    });

    it('그룹의 공유 정보가 없으면 다른 카드를 보내지 않고 다른 그룹을 고를 수 있다', async () => {
      const user = userEvent.setup();
      jest.spyOn(console, 'error').mockImplementation(() => {});
      mockFetch
        .mockResolvedValueOnce(shareAudienceResponse([baseGroup, workGroup]))
        .mockResolvedValueOnce({
          ok: false,
          json: async () => ({
            ok: false,
            error: 'share data not found in meta.json',
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ ok: true, data: baseKakaoCard }),
        });
      showKakaoCard(true);
      await user.click(await readyKakaoButton());
      await user.click(screen.getByRole('button', { name: '직장용' }));
      expect(sendDefault).not.toHaveBeenCalled();
      await user.click(await readyKakaoButton());
      await user.click(screen.getByRole('button', { name: '기본 초대장' }));
      expect(sendDefault).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenLastCalledWith(
        '/api/drive/shareUrl?invitationFolderId=private-folder&intent=share',
        expect.anything()
      );
    });

    it.each(['private', 'pending', 'changed'] as const)(
      '선택 그룹이 %s이면 카카오 대신 공개 범위를 확인하고 직접 설정할 수 있다',
      async state => {
        const user = userEvent.setup();
        mockFetch.mockResolvedValueOnce(
          shareAudienceResponse([baseGroup, familyGroup, workGroup], {
            work: state === 'changed' ? 'public' : state,
          })
        );
        if (state === 'changed')
          mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 409,
            json: async () => ({ ok: false, visibility: 'private' }),
          });
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            groups: [familyGroup, workGroup],
            visibility: {
              published: true,
              publicSlugs: ['family'],
              revision: 'r1',
              pending: false,
            },
          }),
        });
        showKakaoCard(true);
        await user.click(await readyKakaoButton());
        await user.click(screen.getByRole('button', { name: '직장용' }));
        expect(
          await screen.findByRole('dialog', {
            name:
              state === 'pending'
                ? '공개 범위를 확인해 주세요'
                : '지금 보내면 하객이 열 수 없어요',
          })
        ).toHaveAccessibleDescription(expect.stringContaining('직장용'));
        await user.click(
          screen.getByRole('button', { name: '공개 범위 설정' })
        );
        expect(
          await screen.findByRole('switch', { name: '가족용 공개' })
        ).toBeChecked();
        expect(
          screen.getByRole('switch', { name: '직장용 공개' })
        ).not.toBeChecked();
        expect(
          mockFetch.mock.calls.every(
            ([, init]) => !init?.method || init.method === 'GET'
          )
        ).toBe(true);
        expect(sendDefault).not.toHaveBeenCalled();
      }
    );

    it('카카오톡 선택을 취소하고 직장용 공유창을 열고 닫아도 복사하지 않는다', async () => {
      const user = userEvent.setup();
      const copy = jest.spyOn(navigator.clipboard, 'writeText');
      mockFetch.mockResolvedValueOnce(
        shareAudienceResponse([baseGroup, workGroup])
      );
      showKakaoCard(false);
      await user.click(await readyKakaoButton());
      await user.click(screen.getByRole('button', { name: '닫기' }));
      await user.click(
        screen.getByRole('button', { name: '링크·QR 공유하기' })
      );
      expect(screen.getByRole('button', { name: '기본 초대장' })).toBeEnabled();
      await user.click(screen.getByRole('button', { name: '직장용' }));
      expect(screen.getByRole('textbox', { name: '초대장 링크' })).toHaveValue(
        'http://localhost/i/wedding?to=work'
      );
      await user.click(screen.getByRole('button', { name: '닫기' }));
      expect(copy).not.toHaveBeenCalled();
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(sendDefault).not.toHaveBeenCalled();
    });

    it('카드가 사라지면 준비 중인 전송을 취소하고 늦은 응답을 무시한다', async () => {
      const user = userEvent.setup();
      let finish!: () => void;
      mockFetch
        .mockResolvedValueOnce(shareAudienceResponse([baseGroup]))
        .mockImplementationOnce(
          () =>
            new Promise(resolve => {
              finish = () =>
                resolve({
                  ok: true,
                  json: async () => ({ ok: true, data: baseKakaoCard }),
                });
            })
        );
      const view = showKakaoCard(true);
      await user.dblClick(await readyKakaoButton());
      expect(mockFetch).toHaveBeenCalledTimes(2);
      const kakaoBusy = screen.getByRole('button', {
        name: '카카오톡 여는 중…',
      });
      expect(kakaoBusy).toBeDisabled();
      expect(kakaoBusy).toHaveAttribute('aria-busy', 'true');
      expect(
        kakaoBusy.querySelector('[data-share-loading-indicator]')
      ).toBeVisible();
      const link = screen.getByRole('button', { name: '링크·QR 공유하기' });
      expect(link).toBeDisabled();
      expect(link).toHaveAttribute('aria-busy', 'false');
      expect(link.querySelector('[data-share-loading-indicator]')).toBeNull();
      expect(
        screen.getByText('카카오톡 공유를 준비하고 있어요.')
      ).toBeInTheDocument();
      view.unmount();
      expect(mockFetch.mock.calls[1][1].signal.aborted).toBe(true);
      await act(async () => finish());
      expect(sendDefault).not.toHaveBeenCalled();
    });

    it('카카오 SDK 로드가 끝나기 전에 카드가 사라지면 로드 후에도 전송하지 않는다', async () => {
      const user = userEvent.setup();
      delete (window as unknown as { Kakao?: unknown }).Kakao;
      document.head.innerHTML = '';
      resetKakaoSdkLoaderForTest();

      mockFetch
        .mockResolvedValueOnce(shareAudienceResponse([baseGroup]))
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ ok: true, data: baseKakaoCard }),
        });

      const view = showKakaoCard(true);
      await user.click(await readyKakaoButton());

      const script = await waitFor(() => {
        const injected = document.querySelector<HTMLScriptElement>(
          `script[src="${KAKAO_SDK_SRC}"]`
        );
        expect(injected).not.toBeNull();
        return injected!;
      });

      view.unmount();

      try {
        await act(async () => {
          window.Kakao = { isInitialized: () => true, Share: { sendDefault } };
          script.dispatchEvent(new Event('load'));
          await Promise.resolve();
        });

        expect(sendDefault).not.toHaveBeenCalled();
      } finally {
        document.head.innerHTML = '';
        resetKakaoSdkLoaderForTest();
      }
    });
  });

  it('로딩 중 닫으면 요청을 취소하고 뒤늦게 도착한 응답을 무시한다', async () => {
    const user = userEvent.setup();
    let finishPrevious!: () => void;
    mockFetch
      .mockResolvedValueOnce(baseOnlyResponse)
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            finishPrevious = () => resolve(previewResponse);
          })
      )
      .mockResolvedValueOnce(baseOnlyResponse)
      .mockImplementationOnce(() => new Promise(() => {}));
    const trigger = await renderDashboard();

    await user.click(trigger);
    expect(screen.getByRole('status')).toHaveTextContent(
      '초대장을 준비하고 있어요.'
    );
    expect(screen.queryByTitle('초대장 미리보기')).not.toBeInTheDocument();
    const previousSignal = mockFetch.mock.calls[1][1].signal as AbortSignal;
    await user.click(screen.getByRole('button', { name: '미리보기 닫기' }));
    expect(previousSignal.aborted).toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(trigger);
    await act(async () => finishPrevious());
    expect(screen.getByRole('status')).toHaveTextContent(
      '초대장을 준비하고 있어요.'
    );
    expect(screen.queryByTitle('초대장 미리보기')).not.toBeInTheDocument();
  });
});
