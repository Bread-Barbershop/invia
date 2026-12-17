import { fireEvent, render, screen } from '@testing-library/react';

import GuestInvitationView from './GuestInvitationView';

import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';

jest.mock(
  '@/components/molecules/invitation-background-texture/InvitationBackgroundTexture',
  () => ({
    InvitationBackgroundTexture: () => null,
  })
);
jest.mock('@/components/organisms/visualEffects/ParticleLayer', () => ({
  AmbientParticles: () => null,
}));
jest.mock('./GuestPrivacyNotice', () => ({
  GuestPrivacyNotice: () => null,
}));
jest.mock('@/widgets/mainPoster/libs/customImage-filter', () => ({}));
jest.mock('@/shared/hooks/useResolvedImageSource', () => ({
  useResolvedImageSource: () => 'https://example.com/poster.jpg',
}));
jest.mock('@/components/atoms/image', () => ({
  Image: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
jest.mock('./GuestRenderer', () => {
  const { useIsGuestSurface } = jest.requireActual(
    '@/components/organisms/wrapper/GuestSurfaceContext'
  );
  return {
    __esModule: true,
    default: function GuestRendererMock({
      checklistStorageScope,
      largeText,
    }: {
      checklistStorageScope?: string;
      largeText?: boolean;
    }) {
      const isGuestSurface = useIsGuestSurface();
      return (
        <p
          data-checklist-scope={checklistStorageScope}
          data-invia-large-text={largeText || undefined}
        >
          {isGuestSurface ? '하객 표면 본문' : '편집 표면 본문'}
        </p>
      );
    },
  };
});

function payloadWith(
  shareUrl: NormalizedGuestPayload['shareUrl'],
  settings: Pick<
    NormalizedGuestPayload['bulkData'],
    'allowLargeText' | 'isZoom'
  > = {
    isZoom: false,
  }
) {
  return {
    bulkData: { backgroundColor: '#ffffff', ...settings },
    blocks: [],
    bgm: {
      selectedBgmId: null,
      isLoop: false,
      volume: 0.2,
      userBgmTitle: null,
      userBgmDuration: null,
      userBgmFileId: null,
    },
    mainPoster: { version: '7.2.0', objects: [], thumbnailFileId: 'poster' },
    shareUrl,
  } as unknown as NormalizedGuestPayload;
}

describe('GuestInvitationView - 하객 표면', () => {
  beforeEach(() => {
    jest
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
    jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  it.each(['guest', 'dashboard-preview'] as const)(
    '%s에서 큰 글씨를 끄면 기본 글씨로 표시하고 다시 켜면 하객의 선택을 복원한다',
    mode => {
      const allowed = payloadWith(undefined, {
        allowLargeText: true,
        isZoom: false,
      });
      const disabled = payloadWith(undefined, {
        allowLargeText: false,
        isZoom: false,
      });
      const { rerender } = render(
        <GuestInvitationView mode={mode} payload={allowed} />
      );
      const body = screen.getByText('하객 표면 본문');

      fireEvent.click(screen.getByRole('button', { name: '큰 글씨로 보기' }));
      expect(body).toHaveAttribute('data-invia-large-text', 'true');

      rerender(<GuestInvitationView mode={mode} payload={disabled} />);
      expect(
        screen.queryByRole('button', { name: /큰 글씨|기본 글씨/ })
      ).not.toBeInTheDocument();
      expect(body).not.toHaveAttribute('data-invia-large-text');

      rerender(<GuestInvitationView mode={mode} payload={allowed} />);
      const toggle = screen.getByRole('button', { name: '기본 글씨로 보기' });
      expect(toggle).not.toHaveAttribute('aria-pressed');
      expect(body).toHaveAttribute('data-invia-large-text', 'true');
    }
  );

  it('큰 글씨 버튼을 숨기거나 표시해도 배경음악 재생을 유지한다', () => {
    const disabled = payloadWith(undefined, {
      allowLargeText: false,
      isZoom: false,
    });
    disabled.bgm.selectedBgmId = 'quiet-step-to-forever';
    const enabled = {
      ...disabled,
      bulkData: { ...disabled.bulkData, allowLargeText: true },
    };
    const { container, rerender } = render(
      <GuestInvitationView payload={disabled} />
    );
    const audio = container.querySelector('audio')!;

    fireEvent.click(screen.getByRole('button', { name: '배경음악 켜기' }));
    fireEvent(audio, new Event('canplay'));

    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '배경음악 끄기' })).toBeVisible();
    expect(
      screen.queryByRole('group', { name: '초대장 보기 설정' })
    ).not.toBeInTheDocument();

    rerender(<GuestInvitationView payload={enabled} />);
    expect(screen.getByRole('button', { name: '배경음악 끄기' })).toBeVisible();
    expect(container.querySelector('audio')).toBe(audio);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it.each(['guest', 'dashboard-preview'] as const)(
    '%s의 확대 방지는 초대장에 적용되고 설정 변경이나 화면 이탈 시 해제된다',
    mode => {
      const enabled = payloadWith(undefined, { isZoom: true });
      const disabled = payloadWith(undefined, { isZoom: false });
      const { container, rerender, unmount } = render(
        <GuestInvitationView mode={mode} payload={enabled} />
      );
      const root = container.firstElementChild!;
      const poster = screen.getByRole('img');
      const startGesture = () =>
        new Event('gesturestart', { bubbles: true, cancelable: true });

      expect(root).toHaveClass('[touch-action:pan-x_pan-y]');
      expect(fireEvent(poster, startGesture())).toBe(false);
      expect(fireEvent(document.body, startGesture())).toBe(
        mode === 'dashboard-preview'
      );

      rerender(<GuestInvitationView mode={mode} payload={disabled} />);
      expect(root).not.toHaveClass('[touch-action:pan-x_pan-y]');
      expect(fireEvent(poster, startGesture())).toBe(true);

      rerender(<GuestInvitationView mode={mode} payload={enabled} />);
      unmount();
      expect(fireEvent(document.body, startGesture())).toBe(true);
    }
  );

  it('큰 글씨에서도 하객용 표지를 유지하고 눌러도 확대창을 열지 않는다', () => {
    const payload = payloadWith(undefined);
    payload.blocks = [
      {
        id: 'place',
        type: 'wedding',
        component: 'place',
        props: { placeName: '문구점 종이' },
      },
    ];
    render(<GuestInvitationView payload={payload} />);
    const poster = screen.getByRole('img');
    expect(screen.queryByRole('button', { name: '원본 표지 확대' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨로 보기' }));
    expect(poster).toBeVisible();
    expect(screen.queryByRole('button', { name: '원본 표지 확대' })).toBeNull();
    fireEvent.click(poster);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('큰 글씨를 켜도 비공개 이름과 장소를 노출하지 않는다', () => {
    const payload = payloadWith(undefined);
    payload.activePrivacyFields = ['name', 'location', 'media'];
    payload.mainPoster.objects = [
      { type: 'Textbox', id: 'wedding_02_kor-bride', text: '비공개 이름' },
    ] as unknown as NormalizedGuestPayload['mainPoster']['objects'];
    payload.blocks = [
      {
        id: 'place',
        type: 'wedding',
        component: 'place',
        props: { placeName: '비공개 장소' },
      },
    ];

    render(<GuestInvitationView payload={payload} />);
    fireEvent.click(screen.getByRole('button', { name: '큰 글씨로 보기' }));
    expect(screen.getByRole('button', { name: '기본 글씨로 보기' })).toBeVisible();
    expect(screen.queryByText('비공개 이름')).toBeNull();
    expect(screen.queryByText('비공개 장소')).toBeNull();
  });

  it('공유 제목을 대표 이미지 alt에 쓸 이름으로 넘긴다', () => {
    render(
      <GuestInvitationView
        payload={payloadWith({
          title: '민성·아현 결혼식',
          urlTitle: '',
          description: '',
          images: [],
          urlDescription: '',
          urlImage: [],
          showLocationButton: false,
        })}
      />
    );

    expect(
      screen.getByRole('img', { name: '민성·아현 결혼식 대표 이미지' })
    ).toBeInTheDocument();
  });

  it('제목이 없으면 빈 이름으로 넘겨 대표 이미지 컴포넌트가 일반 문구를 쓰게 한다', () => {
    render(<GuestInvitationView payload={payloadWith(undefined)} />);

    expect(
      screen.getByRole('img', { name: '초대장 대표 이미지' })
    ).toBeInTheDocument();
  });

  it.each<{
    fields: NonNullable<NormalizedGuestPayload['activePrivacyFields']>;
    expected: string;
  }>([
    { fields: ['name'], expected: '초대장 대표 이미지' },
    { fields: ['phone'], expected: '초대장 대표 이미지' },
    { fields: [], expected: '한 해의 마지막 식탁 대표 이미지' },
    { fields: ['media'], expected: '한 해의 마지막 식탁 대표 이미지' },
  ])(
    '개인정보 설정 $fields에 맞는 행사 이름을 이미지 alt에 표시한다',
    ({ fields, expected }) => {
      const payload = payloadWith({
        title: '',
        urlTitle: '',
        description: '',
        images: [],
        urlDescription: '',
        urlImage: [],
        showLocationButton: false,
      });
      payload.blocks = [
        {
          id: 'closing-comment',
          type: 'etc',
          component: 'closingComment',
          props: { eventName: '한 해의 마지막 식탁' },
        },
      ];
      payload.activePrivacyFields = fields;

      render(<GuestInvitationView payload={payload} />);

      expect(screen.getByRole('img', { name: expected })).toBeInTheDocument();
    }
  );

  it('본문 블록을 하객 표면으로 렌더해 편집 안내문이 새지 않게 한다', () => {
    render(
      <GuestInvitationView
        payload={payloadWith(undefined)}
        checklistStorageScope="invitation-1"
      />
    );

    expect(screen.getByText('하객 표면 본문')).toHaveAttribute(
      'data-checklist-scope',
      'invitation-1'
    );
    expect(screen.queryByText('편집 표면 본문')).not.toBeInTheDocument();
  });

  it('대시보드 미리보기 모드에서도 하객이 보는 그대로를 보여 준다', () => {
    render(
      <GuestInvitationView
        payload={payloadWith(undefined)}
        mode="dashboard-preview"
      />
    );

    expect(screen.getByText('하객 표면 본문')).toBeInTheDocument();
    expect(document.querySelector('main')).toBeNull();
  });
});
