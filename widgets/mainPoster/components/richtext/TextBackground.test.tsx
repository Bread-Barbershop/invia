import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { util } from 'fabric';

import {
  ImagePreparationError,
  prepareImageForCanvas,
} from '@/shared/utils/imageUploadPreparation';

import TextBackground from './TextBackground';

import type { Canvas } from 'fabric';

jest.mock('../../context/FabricContext', () => ({
  useFabricContext: () => ({ setPatternOffset: jest.fn() }),
}));

jest.mock('@/shared/utils/imageUploadPreparation', () => ({
  ...jest.requireActual('@/shared/utils/imageUploadPreparation'),
  prepareImageForCanvas: jest.fn(),
}));

jest.mock('fabric', () => {
  const actual = jest.requireActual('fabric');
  return {
    ...actual,
    util: { ...actual.util, loadImage: jest.fn() },
  };
});

const preparedTexture = {
  dataUrl: 'data:image/webp;base64,TK9URIFF',
  width: 1024,
  height: 1024,
  originalBytes: 9 * 1024 * 1024,
  preparedBytes: 120 * 1024,
  resized: true,
  decoder: 'bitmap' as const,
};

function createCanvasStub() {
  return {
    on: jest.fn(),
    off: jest.fn(),
    getActiveObject: () => undefined,
  } as unknown as Canvas;
}

function uploadFile(container: HTMLElement) {
  const input = container.querySelector('#pattern-upload');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error('질감 업로드 입력을 찾을 수 없습니다.');
  }
  return userEvent.setup().upload(input, new File(['raw'], 'texture.jpg', { type: 'image/jpeg' }));
}

describe('글자 배경 질감 업로드', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(prepareImageForCanvas).mockResolvedValue(preparedTexture);
    jest.mocked(util.loadImage).mockResolvedValue(new Image());
    (URL as unknown as { createObjectURL: unknown }).createObjectURL = jest.fn(
      () => 'blob:texture'
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('원본 blob: 주소 대신 저장 후에도 유지되는 data URL로 질감을 적용한다', async () => {
    const applyRichStyle = jest.fn();
    const { container } = render(
      <TextBackground canvas={createCanvasStub()} applyRichStyle={applyRichStyle} />
    );

    await uploadFile(container);

    await waitFor(() => {
      expect(util.loadImage).toHaveBeenCalledWith(preparedTexture.dataUrl);
    });
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(applyRichStyle).toHaveBeenCalledTimes(1);
  });

  it('질감 사진을 준비하지 못하면 이유를 알려준다', async () => {
    jest
      .mocked(prepareImageForCanvas)
      .mockRejectedValueOnce(new ImagePreparationError('too_large', 'too large'));
    const applyRichStyle = jest.fn();
    const { container } = render(
      <TextBackground canvas={createCanvasStub()} applyRichStyle={applyRichStyle} />
    );

    await uploadFile(container);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('사진 용량이 너무 커요');
    });
    expect(util.loadImage).not.toHaveBeenCalled();
    expect(applyRichStyle).not.toHaveBeenCalled();
  });
});
