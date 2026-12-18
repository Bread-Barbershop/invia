import { act, fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';

import { MyFamily } from './MyFamily';

jest.mock('@/shared/assets/icons/menu.svg', () => () => null);
jest.mock('@/shared/assets/icons/flower.svg', () => () => null);
jest.mock('@/shared/assets/icons/add.svg', () => () => null);
jest.mock('@/shared/assets/icons/cancel.svg', () => () => null);

const members = [
  {
    id: 'a',
    relation: '부',
    name: 'A',
    image: ['/a.jpg'],
    flower: false,
  },
  {
    id: 'b',
    relation: '모',
    name: 'B',
    image: ['/b.jpg'],
    flower: true,
  },
  {
    id: 'c',
    relation: '부',
    name: 'C',
    image: ['/c.jpg'],
    flower: false,
  },
];

function FamilyEditor() {
  const block = useEditorStore(
    state => state.block[0]
  ) as EditorBlock<'myFamily'>;
  return <MyFamily blockInfo={block} id={block.id} />;
}

function getMembers() {
  return (useEditorStore.getState().block[0] as EditorBlock<'myFamily'>).props
    .family!;
}

function deleteMemberAt(index: number) {
  fireEvent.click(screen.getAllByRole('button', { name: '가족소개 메뉴' })[index]);
  fireEvent.click(screen.getByRole('button', { name: '삭제' }));
}

describe('가족 소개 사진 처리', () => {
  let loadedImage: HTMLImageElement;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    useEditorStore.getState().reset();
    useEditorStore.getState().addBlock('wedding', 'myFamily', 'family', {
      family: members,
    });
    URL.createObjectURL = jest.fn(() => 'blob:replacement.jpg');
    URL.revokeObjectURL = jest.fn();
    jest.spyOn(window, 'Image').mockImplementation(() => {
      loadedImage = document.createElement('img');
      Object.defineProperties(loadedImage, {
        naturalWidth: { value: 800 },
        naturalHeight: { value: 600 },
      });
      return loadedImage;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('앞 구성원을 지우고 사진 로드가 끝나도 교체 사진을 원래 구성원에게 적용한다', async () => {
    const replacement = new File(['replacement'], 'replacement.jpg', {
      type: 'image/jpeg',
    });
    const { unmount } = render(<FamilyEditor />);

    fireEvent.change(screen.getAllByLabelText('사진 바꾸기')[1], {
      target: { files: [replacement] },
    });
    deleteMemberAt(0);

    await act(async () => {
      fireEvent.load(loadedImage);
    });

    const updatedMembers = getMembers();
    expect(updatedMembers.map(member => member.id)).toEqual(['b', 'c']);
    expect(updatedMembers[0]).toMatchObject({
      relation: '모',
      name: 'B',
      flower: true,
      image: [replacement],
    });
    expect(updatedMembers[1]).toMatchObject({
      relation: '부',
      name: 'C',
      flower: false,
      image: ['/c.jpg'],
    });
    expect(useEditorStore.getState().images).toContainEqual({
      id: 'b',
      file: [replacement],
    });
    unmount();
  });
});
