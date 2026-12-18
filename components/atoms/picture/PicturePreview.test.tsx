import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { PicturePreview } from './PicturePreview';

jest.mock('@/components/atoms/image', () => ({
  Image: ({ alt, src }: { alt?: string; src: string }) => (
    <div role="img" aria-label={alt} data-src={src} />
  ),
}));

jest.mock('@/shared/assets/icons/cancel.svg', () => () => null);

describe('PicturePreview', () => {
  it('사진 바꾸기와 자르기 작업에 접근 가능한 이름을 제공한다', () => {
    render(
      <PicturePreview
        src="photo.jpg"
        onDelete={jest.fn()}
        onReplace={jest.fn()}
        onCrop={jest.fn()}
      />
    );

    expect(screen.getByLabelText('사진 바꾸기')).toHaveAttribute(
      'type',
      'file'
    );
    expect(screen.getByRole('button', { name: '자르기' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '이미지 삭제' })).toBeInTheDocument();
    expect(screen.getByText('교체')).toBeInTheDocument();
    expect(screen.getByText('자르기')).toBeInTheDocument();
  });

  it('교체 파일과 자르기 및 삭제 작업을 각각 전달한다', () => {
    const onDelete = jest.fn();
    const onReplace = jest.fn();
    const onCrop = jest.fn();
    const file = new File(['image'], 'replacement.png', { type: 'image/png' });

    render(
      <PicturePreview
        src="photo.jpg"
        onDelete={onDelete}
        onReplace={onReplace}
        onCrop={onCrop}
      />
    );

    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole('button', { name: '자르기' }));
    fireEvent.click(screen.getByRole('button', { name: '이미지 삭제' }));

    expect(onReplace).toHaveBeenCalledWith(file);
    expect(onCrop).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith('photo.jpg');
  });

  it('작업 컨트롤의 포인터와 키 입력을 정렬 목록에 전달하지 않는다', () => {
    const onParentPointerDown = jest.fn();
    const onParentKeyDown = jest.fn();

    render(
      <div
        onPointerDown={onParentPointerDown}
        onKeyDown={onParentKeyDown}
        data-testid="sortable-item"
      >
        <PicturePreview
          src="photo.jpg"
          onDelete={jest.fn()}
          onReplace={jest.fn()}
          onCrop={jest.fn()}
        />
      </div>
    );

    const cropButton = screen.getByRole('button', { name: '자르기' });
    fireEvent.pointerDown(cropButton);
    fireEvent.keyDown(cropButton, { key: 'Enter' });

    expect(onParentPointerDown).not.toHaveBeenCalled();
    expect(onParentKeyDown).not.toHaveBeenCalled();
  });
});
