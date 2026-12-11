import { fireEvent, render, screen, within } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';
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

it('오프닝을 설정하지 않으면 펼쳐진 장면 목록에서 없음을 선택 상태로 표시한다', () => {
  useEditorStore.getState().reset();
  const { container } = render(<InvitationEffectsControls />);

  expect(screen.getByRole('heading', { name: '초대장 연출' })).toBeVisible();
  expect(screen.getByRole('group', { name: '오프닝 장면' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: '장면으로 고르기' })).toBeNull();
  expect(screen.getByRole('button', { name: '없음' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(
    screen.getByRole('combobox', { name: '오프닝 카테고리' })
  ).toBeVisible();
  expect(
    screen.queryByRole('combobox', { name: '오프닝', exact: true })
  ).toBeNull();
  expect(container.querySelector('select')).toBeNull();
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

it('선택한 카테고리의 정지 이미지에서 장면을 선택하고 다시 재생한다', () => {
  useEditorStore.getState().reset();
  render(<InvitationEffectsControls />);

  fireEvent.click(screen.getByRole('combobox', { name: '오프닝 카테고리' }));
  fireEvent.click(screen.getByRole('option', { name: '사진·필름' }));
  const picker = within(screen.getByRole('group', { name: '오프닝 장면' }));
  expect(picker.queryByRole('button', { name: '세로 손편지' })).toBeNull();
  const card = picker.getByRole('button', { name: '추억의 콜라주' });
  expect(card.querySelector('img')).toHaveAttribute(
    'src',
    '/images/openings/memoryCollage.webp'
  );
  fireEvent.click(card);

  expect(card).toHaveAttribute('aria-pressed', 'true');
  expect(useEditorStore.getState().invitationEffects?.opening).toBe(
    'memoryCollage'
  );
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);
  fireEvent.click(card);
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(2);
  fireEvent.click(picker.getByRole('button', { name: '없음' }));
  expect(useEditorStore.getState().invitationEffects?.opening).toBe('direct');
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(0);
});

it('기존 봉투 효과의 선택 상태를 표시하고 손편지 목록에서 다시 선택할 수 있다', () => {
  const editor = useEditorStore.getState();
  editor.reset();
  editor.setInvitationEffects(
    normalizeInvitationEffects(undefined, [
      { component: 'visualEffects', props: { showEnvelopeIntro: true } },
    ])
  );
  render(<InvitationEffectsControls />);
  const envelope = { name: '편지봉투 열기' };
  expect(screen.getByRole('button', envelope)).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(
    screen.getByRole('button', envelope).querySelector('img')
  ).toHaveAttribute('src', '/images/openings/envelope.webp');

  fireEvent.click(screen.getByRole('combobox', { name: '오프닝 카테고리' }));
  fireEvent.click(screen.getByRole('option', { name: '손편지' }));
  fireEvent.click(screen.getByRole('button', { name: '없음' }));
  fireEvent.click(screen.getByRole('button', envelope));

  expect(useEditorStore.getState().invitationEffects?.opening).toBe('envelope');
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);
});

it('비활성화했던 장면은 없음으로 표시하고 장면을 다시 선택하면 설정과 함께 복원한다', () => {
  const editor = useEditorStore.getState();
  editor.reset();
  editor.setInvitationEffects({
    opening: 'cinematic',
    openingColor: '#123456',
    openingMessage: '다시 초대해요',
    openingCustomization: { enabled: false },
  });
  render(<InvitationEffectsControls />);
  expect(screen.getByRole('button', { name: '없음' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(screen.queryByLabelText('오프닝 문구')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: '시네마틱 타이틀' }));

  expect(screen.getByRole('combobox', { name: '오프닝 문구' })).toHaveValue(
    '다시 초대해요'
  );
  expect(useEditorStore.getState().invitationEffects).toMatchObject({
    opening: 'cinematic',
    openingColor: '#123456',
  });
  expect(
    useEditorStore.getState().invitationEffects?.openingCustomization
  ).not.toHaveProperty('enabled');
  expect(screen.queryByRole('checkbox', { name: '오프닝 사용' })).toBeNull();
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);
});

it('비활성화한 장면에서 없음을 고르면 저장된 오프닝을 없음으로 변경한다', () => {
  const editor = useEditorStore.getState();
  editor.reset();
  editor.setInvitationEffects({
    opening: 'cinematic',
    openingColor: '#123456',
    openingMessage: '다시 초대해요',
    openingSpeed: 1.25,
    openingCustomization: { enabled: false, skipOnRevisit: true },
  });
  render(<InvitationEffectsControls />);

  expect(screen.queryByRole('checkbox')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '없음' }));

  expect(useEditorStore.getState().invitationEffects).toMatchObject({
    opening: 'direct',
    openingColor: '#123456',
    openingMessage: '다시 초대해요',
    openingSpeed: 1.25,
    openingCustomization: { skipOnRevisit: true },
  });
  expect(
    useEditorStore.getState().invitationEffects?.openingCustomization
  ).not.toHaveProperty('enabled');
  expect(useEditorStore.getState().invitationEffectsReplay).toBe(0);
});

it('오프닝 장면을 고르고 한 문구 필드에서 행사별 프리셋을 적용한다', () => {
  useEditorStore.getState().reset();
  useEditorStore.getState().addBlock('wedding', 'greeting', 'greeting');
  render(<InvitationEffectsControls />);
  fireEvent.click(screen.getByRole('combobox', { name: '오프닝 카테고리' }));
  fireEvent.click(screen.getByRole('option', { name: '타이포그래피' }));
  expect(
    screen.queryByRole('button', { name: '풍선이 날아올라요' })
  ).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '타자기로 쓴 편지' }));
  const phrase = screen.getByRole('combobox', { name: '오프닝 문구' });
  fireEvent.click(phrase);
  const list = within(screen.getByRole('listbox', { name: '오프닝 문구' }));
  const groups = list.getAllByRole('group');
  expect(groups[0]).toHaveAccessibleName('결혼식 · 추천');
  fireEvent.click(
    within(groups[0]).getByRole('option', { name: '우리의 가장 아름다운 시작' })
  );
  expect(phrase).toHaveValue('우리의 가장 아름다운 시작');
  expect(screen.queryByLabelText('문구 프리셋')).toBeNull();
  expect(useEditorStore.getState().invitationEffects).toMatchObject({
    opening: 'typewriter',
    openingMessage: '우리의 가장 아름다운 시작',
  });
});

it.each(['타자기로 쓴 편지', '리본 풀기'])(
  '%s 장면의 세부 설정을 열려 있는 세 체크박스로 표시한다',
  name => {
    useEditorStore.getState().reset();
    render(<InvitationEffectsControls />);
    fireEvent.click(screen.getByRole('button', { name }));

    const settings = screen.getByRole('region', { name: '오프닝 세부 설정' });
    const controls = within(settings);
    expect(
      controls.getByRole('heading', { name: '오프닝 세부 설정' })
    ).toBeVisible();
    expect(controls.getAllByRole('checkbox')).toHaveLength(3);
    expect(controls.getByRole('checkbox', { name: '이름 표시' })).toBeChecked();
    expect(controls.getByRole('checkbox', { name: '날짜 표시' })).toBeChecked();
    expect(
      controls.getByRole('checkbox', { name: '재방문 시 생략' })
    ).not.toBeChecked();
    expect(
      settings.querySelectorAll('input, button, select, textarea')
    ).toHaveLength(3);
  }
);

it('이름·날짜·재방문 체크박스를 바꿔도 저장된 오프닝 연출 설정을 보존한다', () => {
  const editor = useEditorStore.getState();
  const savedCustomization = {
    showNames: false,
    showDate: true,
    skipOnRevisit: false,
    subtitle: '함께하는 날',
    textStyle: { fontFamily: 'Allura', fontSize: 42 },
    duration: 4,
    transition: 'zoom',
    backgroundColor: '#fedcba',
    photoSource: 'gallery',
    photoSelection: { blockId: 'saved-photo', index: 1 },
  } as const;
  editor.reset();
  editor.setInvitationEffects({
    opening: 'cinematic',
    openingCustomization: savedCustomization,
  });
  render(<InvitationEffectsControls />);
  const controls = within(
    screen.getByRole('region', { name: '오프닝 세부 설정' })
  );
  const names = controls.getByRole('checkbox', { name: '이름 표시' });
  const date = controls.getByRole('checkbox', { name: '날짜 표시' });
  const revisit = controls.getByRole('checkbox', { name: '재방문 시 생략' });
  expect(names).not.toBeChecked();

  fireEvent.click(names);
  fireEvent.click(date);
  fireEvent.click(revisit);

  expect(
    useEditorStore.getState().invitationEffects?.openingCustomization
  ).toEqual({
    ...savedCustomization,
    showNames: true,
    showDate: false,
    skipOnRevisit: true,
  });
});

it('장면에 맞는 다섯 색과 직접 선택 팔레트로 색상과 재생 속도를 설정한다', () => {
  useEditorStore.getState().reset();
  render(<InvitationEffectsControls />);
  fireEvent.click(screen.getByRole('button', { name: '리본 풀기' }));
  const colors = within(screen.getByRole('group', { name: '리본 색상' }));
  expect(colors.getAllByRole('button')).toHaveLength(5);
  const ivory = colors.getByRole('button', { name: '아이보리' });
  fireEvent.click(ivory);
  expect(ivory).toHaveAttribute('aria-pressed', 'true');
  const custom = colors.getByLabelText('연출 색상 직접 선택');
  expect(custom).toHaveAttribute('type', 'color');
  fireEvent.change(custom, { target: { value: '#123456' } });
  fireEvent.change(screen.getByRole('slider', { name: '오프닝 속도' }), {
    target: { value: '2' },
  });

  expect(useEditorStore.getState().invitationEffects).toMatchObject({
    opening: 'ribbon',
    openingColor: '#123456',
    openingSpeed: 2,
  });
});
