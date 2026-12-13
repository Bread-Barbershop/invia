import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { usePosterStickers } from '../../hooks/usePosterStickers';
import { MainPoster } from '../MainPoster';

import { StickerPanel } from './StickerPanel';

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: jest.fn(),
}));
jest.mock('../../hooks/usePosterStickers', () => ({
  usePosterStickers: jest.fn(),
}));
jest.mock('../background/BackgroundColorPanel', () => ({
  BackgroundColorPanel: () => null,
}));

const actions = {
  add: jest.fn(),
  duplicate: jest.fn(),
  remove: jest.fn(),
  changeSize: jest.fn(),
  changeRotation: jest.fn(),
  commitTransform: jest.fn(),
  clearSelection: jest.fn(),
};
const selected = { id: 'cherry-bow', size: 88, rotation: -12, locked: false };

describe('포스터 스티커 패널', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useEditorStore.getState().reset();
    jest
      .mocked(usePosterStickers)
      .mockReturnValue({ selected: null, ...actions });
  });

  it('분류와 검색어로 스티커를 찾고 선택한 스티커를 추가한다', async () => {
    const user = userEvent.setup();
    render(<StickerPanel />);
    const cards = within(screen.getByRole('group', { name: '추가할 스티커' }));
    expect(cards.getAllByRole('button')).toHaveLength(80);

    await user.click(screen.getByRole('button', { name: '수채화' }));
    expect(cards.getAllByRole('button')).toHaveLength(31);
    const search = screen.getByRole('searchbox', { name: '스티커 검색' });
    await user.type(search, '라벤더');
    expect(cards.getAllByRole('button')).toHaveLength(2);
    await user.click(cards.getByRole('button', { name: '라벤더 스템 추가' }));
    expect(actions.add).toHaveBeenCalledWith('lavender-stems');
  });

  it('색·질감 카테고리 칩으로 스티커 묶음을 전환한다', async () => {
    const user = userEvent.setup();
    render(<StickerPanel />);
    const cards = within(screen.getByRole('group', { name: '추가할 스티커' }));
    const counts = [
      ['딥 포인트', 22],
      ['파스텔·소프트', 36],
      ['골드·빈티지', 19],
      ['비비드', 18],
      ['전체', 80],
    ] as const;

    for (const [category, count] of counts) {
      await user.click(screen.getByRole('button', { name: category }));
      expect(cards.getAllByRole('button')).toHaveLength(count);
    }
  });

  it('슬라이더는 드래그나 키보드 입력을 마칠 때 변경 사항을 한 번 기록한다', () => {
    jest.mocked(usePosterStickers).mockReturnValue({ selected, ...actions });
    render(<StickerPanel />);
    const size = screen.getByRole('slider', { name: '크기' });
    const rotation = screen.getByRole('slider', { name: '회전' });

    expect(size).toHaveAttribute('aria-valuetext', '88%');
    fireEvent.change(size, { target: { value: '120' } });
    expect(actions.changeSize).toHaveBeenLastCalledWith(120);
    expect(actions.commitTransform).not.toHaveBeenCalled();
    fireEvent.pointerUp(size);
    fireEvent.blur(size);
    expect(actions.commitTransform).toHaveBeenCalledTimes(1);

    fireEvent.change(rotation, { target: { value: '45' } });
    expect(actions.changeRotation).toHaveBeenLastCalledWith(45);
    fireEvent.keyUp(rotation, { key: 'ArrowRight' });
    expect(actions.commitTransform).toHaveBeenCalledTimes(2);

    fireEvent.change(rotation, { target: { value: '46' } });
    fireEvent.blur(rotation);
    expect(actions.commitTransform).toHaveBeenCalledTimes(3);
  });

  it('선택한 스티커를 복제하거나 삭제하고 Escape로 선택을 해제한다', async () => {
    const user = userEvent.setup();
    jest.mocked(usePosterStickers).mockReturnValue({ selected, ...actions });
    render(<StickerPanel />);
    const controls = within(
      screen.getByRole('group', { name: '선택한 스티커 편집' })
    );
    expect(controls.getByText('체리 리본')).toBeVisible();
    await user.click(controls.getByRole('button', { name: '복제' }));
    expect(actions.duplicate).toHaveBeenCalledTimes(1);
    await user.keyboard('[Escape]');
    expect(actions.clearSelection).toHaveBeenCalledTimes(1);
    await user.click(controls.getByRole('button', { name: '삭제' }));
    expect(actions.remove).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('group', { name: '추가할 스티커' })).toHaveFocus();
  });

  it('포스터 스티커 탭을 선택하면 그리기 모드를 끝내고 스티커 패널을 연다', async () => {
    const user = userEvent.setup();
    const canvas = { isDrawingMode: true };
    const toggleDrawingMode = jest.fn(() => {
      canvas.isDrawingMode = false;
    });
    jest.mocked(useFabricContext).mockReturnValue({
      canvas,
      toggleDrawingMode,
    } as unknown as ReturnType<typeof useFabricContext>);
    render(<MainPoster />);

    const tab = screen.getByRole('button', { name: '스티커', exact: true });
    await user.click(tab);
    await waitFor(() =>
      expect(
        screen.getByRole('region', { name: '포스터 스티커' })
      ).toBeVisible()
    );
    expect(tab).toHaveAttribute('aria-pressed', 'true');
    expect(toggleDrawingMode).toHaveBeenCalledWith(canvas, { enable: false });

    await user.click(screen.getByRole('button', { name: '배경색' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('region', { name: '포스터 스티커' })
      ).not.toBeInTheDocument()
    );
  });
});
