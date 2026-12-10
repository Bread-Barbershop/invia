import { fireEvent, render, screen, within } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { INVITATION_STAMP_PHOTO_ASPECT } from '@/shared/utils/invitationOpenings';

import { InvitationEffectsControls } from './InvitationEffectsControls';

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useOptionalFabricActionsContext: () => ({
    exportCanvasPreview: () => ({ dataUrl: 'data:image/png;base64,preview' }),
    exportIntersectedJSON: () => ({ objects: [] }),
  }),
}));

const drawImage = jest.fn();
const clearRect = jest.fn();
const showModal = HTMLDialogElement.prototype.showModal;
const close = HTMLDialogElement.prototype.close;

function openStampEditor() {
  fireEvent.click(screen.getByRole('button', { name: '영역 조정' }));
  const dialog = within(screen.getByRole('dialog', { name: '우표 사진 영역' }));
  const image = dialog.getByAltText('현재 표지');
  Object.defineProperties(image, {
    naturalWidth: { value: 750 },
    naturalHeight: { value: 1624 },
  });
  fireEvent.load(image);
  return dialog;
}

it('오프닝과 배경, 스크롤 효과 선택기에 없음으로 표시한다', () => {
  useEditorStore.getState().reset();
  render(<InvitationEffectsControls />);

  for (const name of ['오프닝', '배경 효과', '스크롤 애니메이션']) {
    expect(screen.getByRole('combobox', { name })).toHaveTextContent(/^없음$/);
  }
});

describe('우편 초대장 우표 영역 편집', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  afterAll(() => {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;
  });

  beforeEach(() => {
    useEditorStore.getState().reset();
    useEditorStore.getState().updateInvitationEffects({
      opening: 'birthdayPost',
      openingMessage: '함께해 주세요',
      openingSpeed: 1.25,
    });
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
      clearRect,
    } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    drawImage.mockClear();
  });

  it('사진 슬롯이 없는 표지도 우표 비율로 확대해 저장한다', () => {
    render(<InvitationEffectsControls />);
    const dialog = openStampEditor();
    expect(dialog.getByText('자동 장식')).toBeInTheDocument();

    fireEvent.change(dialog.getByRole('slider', { name: '사진 확대' }), {
      target: { value: '200' },
    });
    expect(
      dialog.getByRole('img', { name: '선택한 우표 사진' })
    ).toBeInTheDocument();
    expect(
      useEditorStore.getState().invitationEffects?.openingStampCrop
    ).toBeUndefined();
    fireEvent.click(dialog.getByRole('button', { name: '적용' }));

    const settings = useEditorStore.getState().invitationEffects;
    const crop = settings?.openingStampCrop;
    const height = 375 / INVITATION_STAMP_PHOTO_ASPECT;
    expect(crop).toEqual({
      x: 0.25,
      y: (1 - height / 1624) / 2,
      width: 0.5,
      height: height / 1624,
    });
    expect(drawImage).toHaveBeenLastCalledWith(
      expect.any(HTMLImageElement),
      187.5,
      (1624 - height) / 2,
      375,
      height,
      0,
      0,
      196,
      204
    );
    expect(settings).toMatchObject({
      openingMessage: '함께해 주세요',
      openingSpeed: 1.25,
    });
  });

  it('중앙 영역을 적용하고 자동으로 되돌리기를 취소하거나 적용할 수 있다', () => {
    render(<InvitationEffectsControls />);
    const first = openStampEditor();
    fireEvent.click(first.getByRole('button', { name: '이 영역 사용' }));
    fireEvent.click(first.getByRole('button', { name: '적용' }));
    const crop = useEditorStore.getState().invitationEffects?.openingStampCrop;
    expect(crop?.width).toBe(1);

    const second = openStampEditor();
    fireEvent.click(second.getByRole('button', { name: '자동으로 되돌리기' }));
    fireEvent.click(second.getByRole('button', { name: '취소' }));
    expect(
      useEditorStore.getState().invitationEffects?.openingStampCrop
    ).toEqual(crop);

    const third = openStampEditor();
    fireEvent.click(third.getByRole('button', { name: '자동으로 되돌리기' }));
    fireEvent.click(third.getByRole('button', { name: '적용' }));
    expect(
      useEditorStore.getState().invitationEffects?.openingStampCrop
    ).toBeUndefined();
  });
});

it('장면 선택기를 펼친 뒤에만 정지 이미지를 불러오고 같은 장면을 다시 재생한다', () => {
  useEditorStore.getState().reset();
  const { container } = render(<InvitationEffectsControls />);
  expect(container.querySelector('img[src^="/images/openings/"]')).toBeNull();

  const details = screen.getByText('장면으로 고르기').closest('details')!;
  details.open = true;
  fireEvent(details, new Event('toggle'));

  fireEvent.click(screen.getByRole('combobox', { name: '오프닝 카테고리' }));
  fireEvent.click(screen.getByRole('option', { name: '사진·필름' }));
  const picker = within(screen.getByRole('group', { name: '오프닝 장면' }));
  expect(picker.queryByRole('button', { name: '세로 손편지' })).toBeNull();
  const card = picker.getByRole('button', { name: '추억의 콜라주' });
  fireEvent.click(card);

  expect(card).toHaveAttribute('aria-pressed', 'true');
  expect(useEditorStore.getState().invitationEffects?.opening).toBe(
    'memoryCollage'
  );
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);
  fireEvent.click(card);
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(2);
});

it('오프닝 카테고리로 유형을 찾고 문구와 글꼴, 재방문 동작을 설정한다', () => {
  useEditorStore.getState().reset();
  useEditorStore.getState().addBlock('wedding', 'greeting', 'greeting');
  render(<InvitationEffectsControls />);
  fireEvent.click(screen.getByRole('combobox', { name: '오프닝 카테고리' }));
  fireEvent.click(screen.getByRole('option', { name: '타이포그래피' }));
  fireEvent.click(screen.getByRole('combobox', { name: '오프닝' }));
  expect(
    screen.queryByRole('option', { name: '풍선이 날아올라요' })
  ).toBeNull();
  fireEvent.click(screen.getByRole('option', { name: '타자기로 쓴 편지' }));
  fireEvent.change(screen.getByRole('combobox', { name: '문구 프리셋' }), {
    target: { value: '우리의 가장 아름다운 시작' },
  });
  fireEvent.click(screen.getByText('오프닝 세부 설정'));
  expect(screen.queryByLabelText('재생 시작')).toBeNull();
  fireEvent.change(screen.getByRole('combobox', { name: '글꼴' }), {
    target: { value: '나눔 스퀘어' },
  });
  fireEvent.click(screen.getByRole('checkbox', { name: '재방문 시 생략' }));
  expect(useEditorStore.getState().invitationEffects).toMatchObject({
    opening: 'typewriter',
    openingMessage: '우리의 가장 아름다운 시작',
    openingCustomization: {
      skipOnRevisit: true,
      textStyle: { fontFamily: '나눔 스퀘어' },
    },
  });
});

it('시그니처 조합과 배경 효과 미리보기 없이도 연출을 접었다 펼치며 배경 효과의 표시 시점과 속도를 조정할 수 있다', () => {
  useEditorStore.getState().reset();
  render(<InvitationEffectsControls />);
  expect(
    screen.queryByRole('combobox', { name: '시그니처 조합' })
  ).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('combobox', { name: '오프닝' }));
  fireEvent.click(screen.getByRole('option', { name: '드림 블러' }));
  fireEvent.click(screen.getByRole('combobox', { name: '배경 효과' }));
  fireEvent.click(screen.getByRole('option', { name: '빛망울' }));

  expect(screen.getByRole('combobox', { name: '오프닝' })).toHaveTextContent(
    '드림 블러'
  );
  expect(screen.getByRole('combobox', { name: '배경 효과' })).toHaveTextContent(
    '빛망울'
  );
  expect(
    screen.queryByRole('button', { name: '배경 효과 미리보기' })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('button', { name: '미리보기 멈춤' })
  ).not.toBeInTheDocument();

  const toggle = screen.getByRole('button', { name: '초대장 연출' });
  fireEvent.click(toggle);
  expect(screen.queryByRole('combobox', { name: '표시 시점' })).toBeNull();
  fireEvent.click(toggle);

  fireEvent.click(screen.getByRole('combobox', { name: '표시 시점' }));
  fireEvent.click(screen.getByRole('option', { name: '본문에서만' }));
  fireEvent.change(screen.getByRole('slider', { name: '속도' }), {
    target: { value: '1.25' },
  });

  expect(useEditorStore.getState().invitationEffects).toMatchObject({
    opening: 'dreamBlur',
    ambientEffect: 'bokeh',
    ambientPhase: 'body',
    ambientMotion: { speed: 1.25 },
  });
});
