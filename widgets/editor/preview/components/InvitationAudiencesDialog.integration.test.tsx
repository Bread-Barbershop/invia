import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Canvas, Rect } from 'fabric';

import { useSavedData } from '@/app/editor/[id]/hooks/useSavedData';
import { useEditorDirtyTracker } from '@/app/editor/hooks/useEditorDirtyTracker';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import type { AudienceGroup } from '@/features/invitation/audiences/model';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { MainPosterPreview } from '@/widgets/mainPoster/components/MainPosterPreview';
import { FabricProvider } from '@/widgets/mainPoster/context/FabricContext';

import {
  basicAudience,
  familyAudience,
  friendsAudience,
  rootGuestUrl,
  savedBasicInvitation,
} from './fixtures/invitationAudiences';
import InvitationSettingsButton from './AdditionalFeaturesButton';
import InvitationAudiencesButton from './InvitationAudiencesButton';
import InvitationAudiencesDialog from './InvitationAudiencesDialog';

const realFetch = global.fetch;
const mockFetch = jest.fn();
const save = jest.fn();
const close = jest.fn();
const openEditor = jest.fn();

jest.mock('@/shared/assets/icons/loadingSpinner.svg', () => {
  return function LoadingSpinner(props: object) {
    return <svg {...props} />;
  };
});
jest.mock('@/widgets/mainPoster/hooks/useTemplate', () => ({
  ...jest.requireActual('@/widgets/mainPoster/hooks/useTemplate'),
  preloadFonts: jest.fn().mockResolvedValue(undefined),
}));

function reply(payload: object, ok = true) {
  return { ok, json: async () => payload };
}

function mockList(groups: AudienceGroup[], activeSlug = '') {
  mockFetch.mockResolvedValueOnce(reply({ rootGuestUrl, groups, activeSlug }));
}

function Dialog({ showSettings = false }: { showSettings?: boolean }) {
  useEditorDirtyTracker(true);
  if (showSettings) return <InvitationSettingsButton />;
  return (
    <InvitationAudiencesDialog
      upload={{
        handleUpload: save,
        isLoading: false,
        isCleaningUp: false,
        loadingMessage: '저장하고 있어요.',
        photoProgress: undefined,
      }}
      onClose={close}
      onOpenEditor={openEditor}
    />
  );
}

describe('하객별 구분', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  beforeEach(() => {
    mockFetch.mockReset();
    save.mockReset();
    close.mockReset();
    openEditor.mockReset();
    global.fetch = mockFetch;
    useEditorStore.getState().reset();
    useBgmStore.getState().reset();
    useEditorStore.setState({ invitationFolderId: basicAudience.folderId });
  });

  afterEach(() => {
    global.fetch = realFetch;
    jest.restoreAllMocks();
  });

  it('공유 주소는 복사 버튼으로 제공하고 화면에 링크 예시를 표시하지 않는다', async () => {
    const user = userEvent.setup();
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    const guestPath = '/guest/root-data';
    mockFetch.mockResolvedValueOnce(
      reply({
        rootGuestUrl: guestPath,
        groups: [basicAudience],
        activeSlug: '',
      })
    );
    render(<Dialog />);

    const copy = await screen.findByRole('button', { name: '기본 링크 복사' });
    expect(
      screen.getByRole('button', { name: '기본 편집 중' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('dialog')).not.toHaveTextContent(guestPath);
    expect(copy).toHaveTextContent('링크 복사');
    expect(screen.queryByLabelText('그룹 링크 안내')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('combobox', { name: '복제할 초대장' })
    ).not.toBeInTheDocument();
    await user.click(copy);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(`http://localhost${guestPath}`);
    expect(screen.getByText('기본 링크를 복사했어요.')).toBeInTheDocument();
  });

  it('추가 그룹의 삭제 확인을 취소하면 그룹 목록으로 돌아간다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience]);
    render(<Dialog />);

    await user.click(await screen.findByRole('button', { name: '가족 삭제' }));
    const confirmation = screen.getByRole('region', {
      name: '가족 그룹 삭제 확인',
    });
    expect(confirmation).toHaveTextContent('이미 보낸 ‘가족’ 링크');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true })
    );
    expect(
      screen.queryByRole('region', { name: '가족 그룹 삭제 확인' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '가족 링크 복사' })
    ).toBeEnabled();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('현재 편집 중인 그룹을 삭제하면 미저장 변경을 알리고 성공 뒤 기본 편집기로 이동한다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience], familyAudience.slug);
    mockFetch.mockResolvedValueOnce(reply({ success: true }));
    useEditorStore.setState({ invitationFolderId: familyAudience.folderId });
    render(<Dialog />);
    await screen.findByRole('button', { name: '가족 링크 복사' });
    act(() =>
      useEditorStore.getState().addBlock('wedding', 'calendar', 'date', {
        date: '2027-05-15',
      })
    );

    await user.click(screen.getByRole('button', { name: '가족 삭제' }));
    expect(
      screen.getByText('저장하지 않은 변경 사항도 함께 삭제돼요.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '삭제' }));

    expect(mockFetch.mock.calls[1][0]).toBe('/api/drive/invitationAudiences');
    expect(mockFetch.mock.calls[1][1]).toMatchObject({
      method: 'DELETE',
      body: JSON.stringify({
        rootFolderId: basicAudience.folderId,
        groupFolderId: familyAudience.folderId,
      }),
    });
    expect(openEditor).toHaveBeenCalledWith(basicAudience);
    expect(useEditorStore.getState().isDirty).toBe(false);
  });

  it('삭제 실패는 같은 확인에서 다시 시도할 수 있고 나머지 그룹은 유지한다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience, friendsAudience]);
    mockFetch
      .mockResolvedValueOnce(
        reply({ message: '잠시 후 다시 시도해 주세요.' }, false)
      )
      .mockResolvedValueOnce(
        reply({
          rootGuestUrl,
          groups: [basicAudience, familyAudience, friendsAudience],
          activeSlug: '',
        })
      )
      .mockResolvedValueOnce(reply({ success: true }));
    render(<Dialog />);

    await user.click(await screen.findByRole('button', { name: '가족 삭제' }));
    await user.click(screen.getByRole('button', { name: '삭제' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '잠시 후 다시 시도해 주세요.'
    );
    expect(screen.getByRole('button', { name: '삭제' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: '삭제' }));

    expect(
      await screen.findByRole('button', { name: '친구 링크 복사' })
    ).toBeEnabled();
    expect(
      screen.queryByRole('button', { name: '가족 링크 복사' })
    ).not.toBeInTheDocument();
    expect(openEditor).not.toHaveBeenCalled();
  });

  it('삭제 실패 후 확인을 취소하면 폐기된 링크 상태를 갱신하고 복사를 차단한다', async () => {
    const user = userEvent.setup();
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    mockList([basicAudience, familyAudience]);
    mockFetch
      .mockResolvedValueOnce(
        reply(
          { message: '하객 그룹 삭제에 실패했어요. 다시 시도해 주세요.' },
          false
        )
      )
      .mockResolvedValueOnce(
        reply({
          rootGuestUrl,
          groups: [basicAudience, { ...familyAudience, linkRetired: true }],
          activeSlug: '',
        })
      );
    render(<Dialog />);

    await user.click(await screen.findByRole('button', { name: '가족 삭제' }));
    await user.click(screen.getByRole('button', { name: '삭제' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '하객 그룹 삭제에 실패했어요. 다시 시도해 주세요.'
    );

    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true })
    );

    expect(
      screen.queryByRole('region', { name: '가족 그룹 삭제 확인' })
    ).not.toBeInTheDocument();
    const retiredCopyButton = screen.getByRole('button', {
      name: '가족 링크 복사',
    });
    expect(retiredCopyButton).toBeDisabled();
    expect(retiredCopyButton).toHaveTextContent('링크 비활성');
    await user.click(retiredCopyButton);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('삭제와 목록 재조회가 둘 다 실패한 뒤 확인을 취소하면 해당 그룹의 복사 버튼만 잠근다', async () => {
    const user = userEvent.setup();
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    mockList([basicAudience, familyAudience]);
    mockFetch
      .mockResolvedValueOnce(
        reply(
          { message: '하객 그룹 삭제에 실패했어요. 다시 시도해 주세요.' },
          false
        )
      )
      .mockResolvedValueOnce(
        reply({ message: '하객 그룹을 불러오지 못했어요.' }, false)
      );
    render(<Dialog />);

    await user.click(await screen.findByRole('button', { name: '가족 삭제' }));
    await user.click(screen.getByRole('button', { name: '삭제' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '하객 그룹 삭제에 실패했어요. 다시 시도해 주세요.'
    );

    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(
      screen.queryByRole('region', { name: '가족 그룹 삭제 확인' })
    ).not.toBeInTheDocument();
    const unverifiedCopyButton = screen.getByRole('button', {
      name: '가족 링크 복사',
    });
    expect(unverifiedCopyButton).toBeDisabled();
    await user.click(unverifiedCopyButton);
    expect(writeText).not.toHaveBeenCalled();

    const basicCopyButton = screen.getByRole('button', {
      name: '기본 링크 복사',
    });
    expect(basicCopyButton).not.toBeDisabled();
  });

  it('하객용 편집기에 직접 들어오면 기존 데이터 요청으로 편집 중인 그룹명을 표시한다', async () => {
    mockFetch.mockResolvedValueOnce(
      reply({
        audienceName: familyAudience.name,
        config: { blocks: [], bgm: {} },
        images: {},
        audios: {},
      })
    );

    function ActiveAudienceToolbar() {
      const { savedData } = useSavedData(
        familyAudience.folderId,
        familyAudience.invitationUuid
      );
      return (
        <InvitationAudiencesButton
          upload={{
            handleUpload: save,
            isLoading: false,
            isCleaningUp: false,
            loadingMessage: '',
            photoProgress: undefined,
          }}
          audienceName={savedData?.audienceName}
        />
      );
    }

    render(<ActiveAudienceToolbar />);

    expect(await screen.findByText('가족 편집 중')).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0][0]).toBe(
      `/api/drive/updateInvitation?id=${familyAudience.folderId}&uuid=${familyAudience.invitationUuid}`
    );
  });

  it('선택한 그룹을 원본으로 추가하고 새 초대장의 편집기를 연다', async () => {
    const user = userEvent.setup();
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    mockList([basicAudience, familyAudience]);
    mockFetch.mockResolvedValueOnce(
      reply({ group: friendsAudience, rootGuestUrl })
    );
    render(<Dialog />);

    const source = await screen.findByRole('combobox', {
      name: '복제할 초대장',
    });
    expect(source).toHaveTextContent('기본');
    await user.click(source);
    expect(screen.getByRole('option', { name: '기본' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await user.keyboard('{ArrowDown}{Escape}');
    expect(source).toHaveAttribute('aria-expanded', 'false');
    expect(source).toHaveTextContent('기본');
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(source).toHaveTextContent('가족');
    expect(source).toHaveFocus();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '가족' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '가족 링크 복사' }));
    expect(writeText).toHaveBeenCalledWith(
      'http://localhost/i/abc123?to=family'
    );
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(screen.getByText('가족 링크를 복사했어요.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('대상 이름'), ' 친구 ');
    await user.type(screen.getByLabelText('링크 영문명'), ' friends ');
    await user.click(screen.getByRole('button', { name: '추가' }));

    const [url, init] = mockFetch.mock.calls[1];
    expect(url).toBe('/api/drive/invitationAudiences');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      folderId: basicAudience.folderId,
      sourceFolderId: familyAudience.folderId,
      name: friendsAudience.name,
      slug: friendsAudience.slug,
      requestId: expect.any(String),
    });
    expect(openEditor).toHaveBeenCalledWith(friendsAudience);
  });

  it('이미 등록된 이름이나 링크 영문명은 추가 요청을 보내기 전에 알린다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience]);
    render(<Dialog />);

    const name = await screen.findByLabelText('대상 이름');
    const slug = screen.getByLabelText('링크 영문명');
    const add = screen.getByRole('button', { name: '추가' });
    await user.type(name, familyAudience.name);
    await user.type(slug, familyAudience.slug);
    await user.click(add);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '이미 사용 중인 대상 이름이에요.'
    );
    expect(name).toHaveFocus();

    await user.clear(name);
    await user.type(name, friendsAudience.name);
    await user.click(add);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '이미 사용 중인 링크 영문명이에요.'
    );
    expect(slug).toHaveFocus();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(openEditor).not.toHaveBeenCalled();
  });

  it('추가 중 중복 제출을 막고 일시 오류가 나면 같은 요청 ID로 다시 시도한다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience]);
    let failRequest!: () => void;
    mockFetch
      .mockReturnValueOnce(
        new Promise(resolve => {
          failRequest = () =>
            resolve(reply({ message: '잠시 후 다시 시도해 주세요.' }, false));
        })
      )
      .mockResolvedValueOnce(reply({ group: familyAudience, rootGuestUrl }));
    render(<Dialog />);

    await user.type(
      await screen.findByLabelText('대상 이름'),
      familyAudience.name
    );
    await user.type(screen.getByLabelText('링크 영문명'), familyAudience.slug);
    const form = screen.getByRole('form', { name: '새 하객 그룹' });
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(mockFetch).toHaveBeenCalledTimes(2);

    await act(async () => failRequest());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '잠시 후 다시 시도해 주세요.'
    );
    await user.click(screen.getByRole('button', { name: '추가' }));

    expect(mockFetch.mock.calls[2][1].body).toBe(
      mockFetch.mock.calls[1][1].body
    );
    expect(openEditor).toHaveBeenCalledWith(familyAudience);
  });

  it('새 초대장을 명시적으로 저장한 뒤 현재 편집기에서 그룹 목록을 연다', async () => {
    const user = userEvent.setup();
    useEditorStore.setState({ invitationFolderId: '', isDirty: true });
    let failSave!: () => void;
    save
      .mockReturnValueOnce(
        new Promise(resolve => {
          failSave = () => resolve(null);
        })
      )
      .mockImplementationOnce(async () => {
        useEditorStore.setState({
          invitationFolderId: basicAudience.folderId,
          isDirty: false,
        });
        return savedBasicInvitation;
      });
    mockList([basicAudience]);
    render(<Dialog />);

    expect(mockFetch).not.toHaveBeenCalled();
    const saveButton = screen.getByRole('button', { name: '저장 후 계속' });
    await user.click(saveButton);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('저장하고 있어요.');
    const spinner = status.querySelector('svg');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).toHaveClass('motion-safe:animate-spin');

    await act(async () => failSave());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '현재 초대장을 저장하지 못했어요.'
    );
    expect(status).not.toBeInTheDocument();
    expect(mockFetch).not.toHaveBeenCalled();
    await user.click(saveButton);

    expect(
      await screen.findByRole('button', { name: '기본 링크 복사' })
    ).toBeInTheDocument();
    expect(screen.queryByText('저장하고 있어요.')).not.toBeInTheDocument();
    expect(save).toHaveBeenCalledWith({ preserveVisibility: false });
    expect(openEditor).not.toHaveBeenCalled();
  });

  it('저장하지 않은 초대장에서는 먼저 할 일과 공개 여부를 알려준다', () => {
    useEditorStore.setState({ invitationFolderId: '' });

    render(<Dialog />);

    expect(
      screen.getByRole('dialog', { name: '먼저 초대장을 저장해 주세요' })
    ).toHaveTextContent('저장하면 기본 초대장이 공개돼요.');
  });

  it('첫 저장 안내에서 취소하면 저장하지 않고 닫는다', async () => {
    const user = userEvent.setup();
    useEditorStore.setState({ invitationFolderId: '' });
    render(<Dialog />);

    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(close).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();
  });

  it('첫 하객 그룹 저장 전에 표지를 확인하고, 취소하면 그룹 작업도 멈춘다', async () => {
    const user = userEvent.setup();
    useEditorStore.setState({ invitationFolderId: '' });
    render(
      <FabricProvider>
        <MainPosterPreview />
        <Dialog />
      </FabricProvider>
    );
    await user.click(screen.getByRole('button', { name: '저장 후 계속' }));
    expect(await screen.findByRole('button', { name: '표지 고르기' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: '돌아가기' }));
    expect(save).not.toHaveBeenCalled();
    expect(openEditor).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: '저장 후 계속' }));
    await user.click(screen.getByRole('button', { name: '그대로 저장' }));
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('저장된 가족 포스터를 열고 기본을 선택하면 저장 확인 없이 바로 전환한다', async () => {
    const user = userEvent.setup();
    const restoreObjects = jest.spyOn(Canvas.prototype, 'add');
    mockList([basicAudience, familyAudience], familyAudience.slug);
    useEditorStore.setState({ invitationFolderId: familyAudience.folderId });
    render(
      <FabricProvider
        initialData={JSON.stringify({
          objects: [{ type: 'Rect', width: 10, height: 10 }],
        })}
      >
        <MainPosterPreview />
        <Dialog />
      </FabricProvider>
    );

    expect(
      screen.getByText('저장된 포스터를 불러오는 중...')
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByText('저장된 포스터를 불러오는 중...')
      ).not.toBeInTheDocument()
    );
    expect(restoreObjects).toHaveBeenCalledWith(expect.any(Rect));
    await user.click(
      await screen.findByRole('button', {
        name: /^기본(?:\s|$)/,
        pressed: false,
      })
    );
    expect(save).not.toHaveBeenCalled();
    expect(openEditor).toHaveBeenCalledWith(basicAudience);
  });

  it.each([
    ['다른 수정이 없으면 바로 전환한다', false],
    ['이전에 편집한 내용이 있으면 저장 확인을 표시한다', true],
  ] as const)('설정을 확인만 한 후 그룹을 열 때 %s', async (_, editBgm) => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience]);
    useEditorStore.getState().addBlock('wedding', 'calendar', 'date', {
      date: '2027-05-15',
    });
    const view = render(<Dialog showSettings />);
    if (editBgm) act(() => useBgmStore.getState().setVolume(0.35));
    const initialPrivacy = useEditorStore.getState().invitationPrivacy;
    await user.click(screen.getByRole('button', { name: '초대장 설정' }));
    await user.click(screen.getByRole('button', { name: '적용' }));
    expect(useEditorStore.getState().invitationPrivacy).toBe(initialPrivacy);
    expect(useEditorStore.getState().isDirty).toBe(editBgm);

    view.rerender(<Dialog />);
    await user.click(
      await screen.findByRole('button', {
        name: familyAudience.name,
        exact: true,
      })
    );
    if (editBgm) {
      expect(
        screen.getByRole('button', { name: '저장 후 계속' })
      ).toBeVisible();
      expect(openEditor).not.toHaveBeenCalled();
    } else {
      expect(openEditor).toHaveBeenCalledWith(familyAudience);
    }
    expect(save).not.toHaveBeenCalled();
  });

  it('BGM만 편집한 경우에도 저장 확인을 거치고 성공하기 전에는 전환하지 않는다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience], familyAudience.slug);
    useEditorStore.setState({ invitationFolderId: familyAudience.folderId });
    save
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(savedBasicInvitation);
    render(<Dialog />);

    const target = await screen.findByRole('button', {
      name: '기본',
    });
    act(() => useBgmStore.getState().setVolume(0.35));
    expect(useEditorStore.getState().isDirty).toBe(true);
    await user.click(target);
    expect(save).not.toHaveBeenCalled();
    expect(openEditor).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(target).toBeEnabled();
    expect(openEditor).not.toHaveBeenCalled();

    await user.click(target);
    const saveButton = screen.getByRole('button', { name: '저장 후 계속' });
    await user.click(saveButton);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '현재 초대장을 저장하지 못했어요.'
    );
    expect(openEditor).not.toHaveBeenCalled();
    await user.click(saveButton);

    await waitFor(() => expect(openEditor).toHaveBeenCalledWith(basicAudience));
    expect(save).toHaveBeenCalledWith({ preserveVisibility: true });
  });
  it('저장 중 변경이 남아 있으면 hasUnsavedChanges를 알리고 편집기를 전환하지 않는다', async () => {
    const user = userEvent.setup();
    mockList([basicAudience, familyAudience], familyAudience.slug);
    useEditorStore.setState({ invitationFolderId: familyAudience.folderId });
    save.mockResolvedValueOnce({ ...savedBasicInvitation, hasUnsavedChanges: true });
    render(<Dialog />);

    const target = await screen.findByRole('button', { name: '기본' });
    act(() => useBgmStore.getState().setVolume(0.35));
    await user.click(target);
    await user.click(screen.getByRole('button', { name: '저장 후 계속' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '저장하는 동안 내용이 바뀌었어요. 최신 내용으로 다시 저장해 주세요.'
    );
    expect(openEditor).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: '저장 후 계속' })
    ).toBeVisible();
  });
});

