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
