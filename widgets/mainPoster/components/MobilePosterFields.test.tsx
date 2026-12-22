import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  FabricImage,
  Rect,
  type Canvas,
  type FabricObject,
  type Textbox,
} from 'fabric';

import { useFabricContext } from '../context/FabricContext';

import {
  MobilePosterPhotos,
  MobilePosterText,
  selectPosterLayer,
} from './MobilePosterFields';

jest.mock('../context/FabricContext', () => ({ useFabricContext: jest.fn() }));

function setup(objects: FabricObject[]) {
  let active: FabricObject | undefined;
  const canvas = {
    getObjects: () => objects,
    getActiveObject: () => active,
    setActiveObject: (object: FabricObject) => {
      active = object;
    },
    discardActiveObject: () => {
      active = undefined;
    },
    requestRenderAll: jest.fn(),
    fire: jest.fn(),
    remove: jest.fn(),
  } as unknown as Canvas;
  objects.forEach(object => {
    object.canvas = canvas;
  });
  return canvas;
}

function textLayer(value: string) {
  const layer = new Rect();
  layer.set({ text: value, editable: true });
  return Object.assign(layer, {
    isType: (type: string) => type === 'textbox',
    getSelectionStyles: () => [],
    setCoords: jest.fn(),
  }) as unknown as Textbox;
}

describe('모바일 표지 편집', () => {
  it('선택한 문구만 바꾸고 입력이 끝날 때 한 번만 기록한다', async () => {
    const first = textLayer('박민성');
    const second = textLayer('김아현');
    const locked = textLayer('잠긴 문구');
    locked.set('isLocked', true);
    const canvas = setup([first, second, locked]);
    const createTextBox = jest.fn();
    jest.mocked(useFabricContext).mockReturnValue({
      createTextBox,
      syncActiveObjectInfo: jest.fn(),
    } as unknown as ReturnType<typeof useFabricContext>);
    selectPosterLayer(canvas, 'text');
    const view = render(<MobilePosterText canvas={canvas} />);
    const field = screen.getByRole('textbox', { name: '표지 문구' });
    expect(field).toHaveValue('박민성');
    expect(screen.getAllByRole('option')).toHaveLength(2);
    await userEvent.selectOptions(screen.getByRole('combobox'), '1');
    view.rerender(<MobilePosterText canvas={canvas} />);
    expect(field).toHaveValue('김아현');
    fireEvent.change(field, { target: { value: '서' } });
    fireEvent.change(field, { target: { value: '서연' } });
    expect(canvas.fire).not.toHaveBeenCalled();
    fireEvent.blur(field);
    expect(first.text).toBe('박민성');
    expect(second.text).toBe('서연');
    expect(second.get('posterReviewField')).toBe('bride');
    expect(canvas.fire).toHaveBeenCalledTimes(1);
    expect(canvas.fire).toHaveBeenCalledWith('object:modified', {
      target: second,
    });
    await userEvent.click(screen.getByRole('button', { name: '문구 추가' }));
    view.rerender(<MobilePosterText canvas={canvas} />);
    expect(field).toHaveFocus();
    expect(field).toHaveValue('');
    expect(createTextBox).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: '첫 글' } });
    expect(createTextBox).toHaveBeenCalledWith(canvas, '첫 글');
  });

  it('선택한 프레임을 유지하고 추가한 사진도 잠금 상태가 아닐 때 교체할 수 있다', async () => {
    const photos = ['first', 'second'].map(key => {
      const image = new FabricImage(new Image(100, 80));
      image.set('slot', { key, replaceable: true, filled: true });
      return image;
    });
    const locked = new FabricImage(new Image(80, 60));
    locked.set('isLocked', true);
    const extra = new FabricImage(new Image(80, 60));
    const canvas = setup([...photos, new Rect(), locked, extra]);
    canvas.setActiveObject(photos[1]);
    selectPosterLayer(canvas, 'image');
    render(<MobilePosterPhotos canvas={canvas} />);
    expect(screen.getByRole('button', { name: '표지 사진 2' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.queryByRole('button', { name: '표지 사진 4' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: '표지 사진 3' }));
    expect(canvas.getActiveObject()).toBe(extra);
    await userEvent.click(screen.getByRole('button', { name: '표지 사진 1' }));
    expect(canvas.getActiveObject()).toBe(photos[0]);
    await userEvent.click(screen.getByRole('button', { name: '추가' }));
    expect(canvas.getActiveObject()).toBeUndefined();
  });
});
