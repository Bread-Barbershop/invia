import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { useState } from 'react';

import { CompactEditorContext } from '@/features/editor/CompactEditorContext';
import { hasPendingPhotoReplacement } from '@/shared/utils/pendingPhotoReplacement';

import { applySquareCrop, mockCropBrowser } from './test-utils/cropControls';
import { Picture } from './Picture';

jest.mock('@/shared/assets/icons/add.svg', () => () => null);
jest.mock('@/shared/assets/icons/cancel.svg', () => () => null);
jest.mock('@/shared/assets/icons/loadingSpinner.svg', () => () => null);

const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

beforeEach(() => {
  URL.createObjectURL = jest.fn(blob => `blob:${(blob as File).name}`);
  URL.revokeObjectURL = jest.fn();
});

afterAll(() => {
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

it('모바일 갤러리에서 버튼 이동 후 삭제를 취소하면 그 자리에 돌아온다', () => {
  const first = new File(['a'], 'a.webp', { type: 'image/webp' });
  const second = new File(['b'], 'b.webp', { type: 'image/webp' });
  const update = jest.fn();
  function Gallery() {
    const [files, setFiles] = useState<(string | File)[]>([first, second]);
    function change(value: (string | File)[] = []) {
      update(value);
      setFiles(value);
    }
    return (
      <CompactEditorContext.Provider
        value={{ tool: 'edit', open: jest.fn(), split: false }}
      >
        <Picture
          multiple
          label="사진"
          value={files}
          onUpdateFiles={change}
          onDelete={change}
        />
      </CompactEditorContext.Provider>
    );
  }
  render(<Gallery />);
  const click = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  click('1번 사진 선택');
  click('뒤로');
  expect(update).toHaveBeenLastCalledWith([second, first]);
  click('삭제');
  expect(update).toHaveBeenLastCalledWith([second]);
  click('실행 취소');
  expect(update).toHaveBeenLastCalledWith([second, first]);
});

describe('모바일 갤러리 사진 정리', () => {
  const files = ['/a.jpg', '/b.jpg', '/c.jpg', '/d.jpg'];
  function renderPhotos(initial: string[], loadingCount = 0) {
    const update = jest.fn();
    function Editor() {
      const [value, setValue] = useState<Array<string | File>>(initial);
      function change(next: Array<string | File> = []) {
        update(next);
        setValue(next);
      }
      return (
        <CompactEditorContext.Provider
          value={{ tool: 'edit', open: jest.fn(), split: false }}
        >
          <Picture
            label="사진"
            multiple
            maxFiles={4}
            value={value}
            onChange={change}
            onUpdateFiles={change}
            onDelete={change}
            loadingCount={loadingCount}
          />
        </CompactEditorContext.Provider>
      );
    }
    render(<Editor />);
    return update;
  }
  const button = (name: string) => screen.getByRole('button', { name });

  it('맨 앞에 둔 사진을 계속 선택하고 다른 사진의 상대 순서를 유지한다', () => {
    const update = renderPhotos(files);
    fireEvent.click(button('4번 사진 선택'));
    expect(button('뒤로')).toBeDisabled();
    fireEvent.click(button('맨 앞'));
    expect(update).toHaveBeenCalledWith([
      '/d.jpg',
      '/a.jpg',
      '/b.jpg',
      '/c.jpg',
    ]);
    expect(button('1번 사진 선택')).toHaveAttribute('aria-pressed', 'true');
    expect(button('앞으로')).toBeDisabled();
    expect(button('맨 앞')).toBeDisabled();
    fireEvent.click(button('1번 사진 선택'));
    expect(
      screen.queryByRole('group', { name: '1번 사진 편집' })
    ).not.toBeInTheDocument();
  });

  it('사진이 가득 차면 추가를 막고 삭제를 취소한 뒤에도 제한을 지킨다', () => {
    renderPhotos(files);
    const input = screen.getByLabelText('사진 추가');
    expect(input).toBeDisabled();
    fireEvent.click(button('2번 사진 선택'));
    fireEvent.click(button('삭제'));
    expect(input).toBeEnabled();
    fireEvent.click(button('실행 취소'));
    expect(input).toBeDisabled();
  });

  it('빈 갤러리에서 한 번에 여러 장을 받고 같은 사진을 다시 고를 수 있게 한다', () => {
    const update = renderPhotos([]);
    const input = screen.getByLabelText('사진 추가');
    expect(input).toHaveAttribute('multiple');
    const picked = [new File(['a'], 'a.jpg'), new File(['b'], 'b.jpg')];
    fireEvent.change(input, { target: { files: picked } });
    expect(update).toHaveBeenCalledWith(picked);
    expect(input).toHaveValue('');
    expect(button('2번 사진 선택')).toBeEnabled();
  });

  it('파일 처리 중에는 선택과 순서 변경을 막는다', () => {
    renderPhotos(['/a.jpg', '/b.jpg'], 1);
    expect(button('1번 사진 선택')).toBeDisabled();
    expect(button('추가')).toBeDisabled();
    expect(screen.getByLabelText('이미지 처리 중')).toBeInTheDocument();
  });
});

describe('사진 바꾸기', () => {
  let candidate: HTMLImageElement;
  let candidates: HTMLImageElement[];

  beforeEach(() => {
    candidates = [];
    jest.spyOn(window, 'Image').mockImplementation(() => {
      candidate = document.createElement('img');
      Object.defineProperties(candidate, {
        naturalWidth: { value: 800 },
        naturalHeight: { value: 600 },
      });
      candidates.push(candidate);
      return candidate;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('같은 자리의 사진만 새 파일로 바꾸고 나머지 순서는 유지한다', async () => {
    const onUpdateFiles = jest.fn();
    const replacement = new File(['new'], 'new-photo.jpg', {
      type: 'image/jpeg',
    });
    function GalleryPictures() {
      const [files, setFiles] = useState<(File | string)[]>([
        '/first.jpg',
        '/second.jpg',
        '/third.jpg',
      ]);
      return (
        <Picture
          multiple
          label="갤러리"
          value={files}
          onUpdateFiles={next => {
            onUpdateFiles(next);
            setFiles(next);
          }}
        />
      );
    }
    render(<GalleryPictures />);
    fireEvent.change(screen.getAllByLabelText('사진 바꾸기')[1], {
      target: { files: [replacement] },
    });
    fireEvent.load(candidate);
    await waitFor(() =>
      expect(onUpdateFiles).toHaveBeenCalledWith([
        '/first.jpg',
        replacement,
        '/third.jpg',
      ])
    );
    expect(onUpdateFiles).toHaveBeenCalledTimes(1);
    expect(screen.getAllByAltText('이미지 미리보기')[1]).toHaveAttribute(
      'src',
      'blob:new-photo.jpg'
    );
  });

  it('배너 사진 한 장도 삭제 없이 교체한다', async () => {
    const onChange = jest.fn();
    const replacement = new File(['new'], 'banner.png', {
      type: 'image/png',
    });
    render(
      <Picture label="배너사진" value={['/banner.jpg']} onChange={onChange} />
    );
    expect(
      screen.queryByRole('button', { name: '이미지 삭제' })
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [replacement] },
    });
    fireEvent.load(candidate);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith([replacement]));
    expect(screen.getAllByAltText('이미지 미리보기')).toHaveLength(1);
  });

  it('서로 다른 사진을 동시에 교체해도 모두 끝날 때까지 처리를 추적한다', async () => {
    render(
      <>
        <Picture label="첫 번째" value={['/first.jpg']} onChange={jest.fn()} />
        <Picture label="두 번째" value={['/second.jpg']} onChange={jest.fn()} />
      </>
    );
    const replaceInputs = screen.getAllByLabelText('사진 바꾸기');
    fireEvent.change(replaceInputs[0], {
      target: {
        files: [new File(['first'], 'first.jpg', { type: 'image/jpeg' })],
      },
    });
    fireEvent.change(replaceInputs[1], {
      target: {
        files: [new File(['second'], 'second.jpg', { type: 'image/jpeg' })],
      },
    });

    expect(candidates).toHaveLength(2);
    expect(hasPendingPhotoReplacement()).toBe(true);
    await act(async () => fireEvent.load(candidates[0]));
    expect(hasPendingPhotoReplacement()).toBe(true);
    await act(async () => fireEvent.load(candidates[1]));
    await waitFor(() => expect(hasPendingPhotoReplacement()).toBe(false));
  });

  it('파일 선택을 취소하면 기존 사진을 그대로 둔다', () => {
    const onChange = jest.fn();
    render(<Picture label="사진" value={['/keep.jpg']} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [] },
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(
      screen.getByAltText('이미지 미리보기').getAttribute('src')
    ).toContain('keep.jpg');
  });

  it('손상된 JPEG는 저장하지 않고 편집을 다시 열어도 원래 사진을 유지한다', async () => {
    const onChange = jest.fn();
    const original = new File(['original'], 'original.jpg', {
      type: 'image/jpeg',
    });
    const broken = new File(['broken'], 'broken.jpg', {
      type: 'image/jpeg',
    });
    const picture = (
      <Picture label="사진" value={[original]} onChange={onChange} />
    );
    const { unmount } = render(picture);
    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [broken] },
    });
    expect(hasPendingPhotoReplacement()).toBe(true);
    fireEvent.error(candidate);

    expect(await screen.findByRole('alert')).toHaveTextContent('열 수 없어요');
    expect(hasPendingPhotoReplacement()).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:broken.jpg');
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith('blob:original.jpg');
    expect(screen.getByAltText('이미지 미리보기')).toHaveAttribute(
      'src',
      'blob:original.jpg'
    );

    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:original.jpg');
    render(picture);
    expect(screen.getByAltText('이미지 미리보기')).toHaveAttribute(
      'src',
      'blob:original.jpg'
    );
  });

  it('새 사진을 처리하거나 저장하는 동안 원래 사진을 표시한다', async () => {
    let rejectUpdate = () => {};
    const onUpdateFiles = jest.fn(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectUpdate = () => reject(new Error('저장 실패'));
        })
    );
    const original = new File(['original'], 'original.jpg', {
      type: 'image/jpeg',
    });
    const replacement = new File(['new'], 'replacement.jpg', {
      type: 'image/jpeg',
    });
    render(
      <Picture label="사진" value={[original]} onUpdateFiles={onUpdateFiles} />
    );

    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [replacement] },
    });
    expect(hasPendingPhotoReplacement()).toBe(true);
    expect(onUpdateFiles).not.toHaveBeenCalled();
    expect(screen.getByText('새 사진을 처리하고 있어요.')).toHaveAttribute(
      'role',
      'status'
    );
    expect(screen.queryByLabelText('사진 바꾸기')).toBeNull();
    expect(screen.getByAltText('이미지 미리보기')).toHaveAttribute(
      'src',
      'blob:original.jpg'
    );

    await act(async () => fireEvent.load(candidate));
    expect(onUpdateFiles).toHaveBeenCalledWith([replacement]);
    expect(screen.getByText('새 사진을 처리하고 있어요.')).toBeInTheDocument();
    expect(screen.getByAltText('이미지 미리보기')).toHaveAttribute(
      'src',
      'blob:original.jpg'
    );

    await act(async () => rejectUpdate());
    expect(hasPendingPhotoReplacement()).toBe(false);
    expect(screen.getByRole('alert')).toHaveTextContent('저장하지 못했어요');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:replacement.jpg');
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith('blob:original.jpg');
    expect(screen.getByAltText('이미지 미리보기')).toHaveAttribute(
      'src',
      'blob:original.jpg'
    );
  });

  it('사진을 처리하는 도중 편집을 닫으면 URL을 해제하고 저장하지 않는다', async () => {
    const onChange = jest.fn();
    const { unmount } = render(
      <Picture label="사진" value={['/original.jpg']} onChange={onChange} />
    );
    const replacement = new File(['new'], 'pending.jpg', {
      type: 'image/jpeg',
    });
    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [replacement] },
    });
    expect(hasPendingPhotoReplacement()).toBe(true);

    unmount();
    expect(hasPendingPhotoReplacement()).toBe(false);
    await act(async () => fireEvent.load(candidate));

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:pending.jpg');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('사진을 처리하는 도중 대상이 바뀌면 새 목록을 덮어쓰지 않는다', async () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <Picture label="사진" value={['/original.jpg']} onChange={onChange} />
    );
    const replacement = new File(['new'], 'pending.jpg', {
      type: 'image/jpeg',
    });
    fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
      target: { files: [replacement] },
    });

    rerender(
      <Picture label="사진" value={['/elsewhere.jpg']} onChange={onChange} />
    );
    expect(hasPendingPhotoReplacement()).toBe(false);
    await act(async () => fireEvent.load(candidate));

    expect(onChange).not.toHaveBeenCalled();
    expect(
      screen.getByAltText('이미지 미리보기').getAttribute('src')
    ).toContain('elsewhere.jpg');
  });

  it('교체 중인 사진을 삭제하면 같은 이미지가 있는 다른 자리를 덮어쓰지 않는다', async () => {
    const onUpdateFiles = jest.fn();
    function DuplicatePictures() {
      const [files, setFiles] = useState<(File | string)[]>([
        '/same.jpg',
        '/same.jpg',
      ]);
      return (
        <Picture
          multiple
          label="사진"
          value={files}
          onUpdateFiles={onUpdateFiles}
          onDelete={next => setFiles(next ?? [])}
        />
      );
    }
    render(<DuplicatePictures />);
    const replacement = new File(['new'], 'pending.jpg', {
      type: 'image/jpeg',
    });
    fireEvent.change(screen.getAllByLabelText('사진 바꾸기')[0], {
      target: { files: [replacement] },
    });
    expect(hasPendingPhotoReplacement()).toBe(true);

    fireEvent.click(screen.getAllByRole('button', { name: '이미지 삭제' })[0]);
    expect(hasPendingPhotoReplacement()).toBe(false);
    await act(async () => fireEvent.load(candidate));

    expect(onUpdateFiles).not.toHaveBeenCalled();
    expect(screen.getAllByAltText('이미지 미리보기')).toHaveLength(1);
    expect(
      screen.getByAltText('이미지 미리보기').getAttribute('src')
    ).toContain('same.jpg');
  });

  it('사진을 처리하는 동안에는 교체할 수 없다', () => {
    render(
      <Picture
        label="사진"
        value={['/photo.jpg']}
        onChange={jest.fn()}
        loadingCount={1}
      />
    );
    expect(screen.queryByLabelText('사진 바꾸기')).toBeNull();
  });
});

describe('일반 사진 자르기', () => {
  it.each([
    ['1:1', '오른쪽 위', 0, 0, 900, 900],
    ['자유', '오른쪽', 180, 120, 720, 960],
  ] as const)(
    '%s에서 %s 위치를 고르면 그 좌표의 사진을 저장한다',
    async (ratio, position, x, y, width, height) => {
      const drawImage = mockCropBrowser();
      const onChange = jest.fn();
      render(
        <Picture label="사진" value={['/photo.jpg']} onChange={onChange} />
      );
      fireEvent.click(screen.getByRole('button', { name: '자르기' }));
      const image = screen.getByAltText('자를 사진');
      Object.defineProperties(image, {
        naturalWidth: { value: 900 },
        naturalHeight: { value: 1200 },
      });
      fireEvent.load(image);
      fireEvent.click(screen.getByRole('button', { name: ratio }));
      fireEvent.click(screen.getByRole('button', { name: position }));
      fireEvent.click(screen.getByRole('button', { name: '적용' }));
      await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
      expect(drawImage).toHaveBeenCalledWith(
        image,
        expect.closeTo(x),
        expect.closeTo(y),
        expect.closeTo(width),
        expect.closeTo(height),
        0,
        0,
        width,
        height
      );
    }
  );

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('같은 사진이 두 장이어도 선택한 자리만 교체한다', async () => {
    const onChange = jest.fn();
    const onUpdateFiles = jest.fn();
    const drawImage = mockCropBrowser();
    render(
      <Picture
        multiple
        label="갤러리"
        value={['/photo.jpg', '/photo.jpg', '/last.jpg']}
        onChange={onChange}
        onUpdateFiles={onUpdateFiles}
      />
    );
    fireEvent.click(screen.getAllByRole('button', { name: '자르기' })[1]);
    const dialog = within(screen.getByRole('dialog', { name: '사진 자르기' }));
    expect(dialog.queryByRole('button', { name: '자르기만 적용' })).toBeNull();
    expect(dialog.queryByRole('button', { name: '배경으로 적용' })).toBeNull();
    const image = applySquareCrop();
    expect(drawImage).toHaveBeenCalledWith(
      image,
      expect.closeTo(200),
      0,
      expect.closeTo(800),
      800,
      0,
      0,
      800,
      800
    );
    await waitFor(() =>
      expect(onUpdateFiles).toHaveBeenCalledWith([
        '/photo.jpg',
        expect.any(File),
        '/last.jpg',
      ])
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it('단일 사진 자르기를 취소하면 저장된 사진을 유지한다', () => {
    const onChange = jest.fn();
    mockCropBrowser();
    render(
      <Picture label="프로필" value={['/photo.jpg']} onChange={onChange} />
    );
    fireEvent.click(screen.getByRole('button', { name: '자르기' }));
    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
  it('파일 변환에 실패하면 원본을 유지하고 다시 적용할 수 있다', async () => {
    mockCropBrowser();
    jest
      .mocked(HTMLCanvasElement.prototype.toBlob)
      .mockImplementationOnce(callback => callback(null));
    const onChange = jest.fn();
    render(
      <Picture label="사진" value={['/original.jpg']} onChange={onChange} />
    );
    fireEvent.click(screen.getByRole('button', { name: '자르기' }));
    applySquareCrop();
    expect(await screen.findByRole('alert')).toHaveTextContent('다시 시도');
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '적용' }));
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith([expect.any(File)])
    );
  });
});
