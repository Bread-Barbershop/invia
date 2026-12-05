import { fireEvent, render, screen } from '@testing-library/react';

import GuestInvitationView from './GuestInvitationView';

import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';
import type { ReactNode } from 'react';

jest.mock(
  '@/components/molecules/invitation-background-texture/InvitationBackgroundTexture',
  () => ({
    InvitationBackgroundTexture: () => null,
  })
);
jest.mock('@/components/organisms/visualEffects/ParticleLayer', () => ({
  AmbientParticles: () => null,
}));
jest.mock('./GuestBgm', () => ({
  __esModule: true,
  default: ({ readingToggle }: { readingToggle?: ReactNode }) => readingToggle,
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
    }: {
      checklistStorageScope?: string;
    }) {
      const isGuestSurface = useIsGuestSurface();
      return (
        <p data-checklist-scope={checklistStorageScope}>
          {isGuestSurface ? '하객 표면 본문' : '편집 표면 본문'}
        </p>
      );
    },
  };
});

function payloadWith(shareUrl: NormalizedGuestPayload['shareUrl']) {
  return {
    bulkData: { backgroundColor: '#ffffff' },
    blocks: [],
    bgm: {},
    mainPoster: { version: '7.2.0', objects: [], thumbnailFileId: 'poster' },
    shareUrl,
  } as unknown as NormalizedGuestPayload;
}

describe('GuestInvitationView - 하객 표면', () => {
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

    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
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
    fireEvent.click(screen.getByRole('button', { name: '큰 글씨' }));
    expect(screen.getByRole('button', { name: '기본 글씨' })).toBeVisible();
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
