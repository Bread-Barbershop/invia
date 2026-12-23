import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  CompactEditorContext,
  type EditorTool,
} from '@/features/editor/CompactEditorContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import MobileEditorTools from './MobileEditorTools';

import type { useInvitationUpload } from '../preview/hooks/useInvitationUpload';

jest.mock('@/features/session/components/HomeButton', () => () => null);
jest.mock('@/app/editor/components/MobileEditorShareButton', () => () => null);
jest.mock(
  '../preview/components/InvitationPreviewButton',
  () =>
    function Preview() {
      return <button>미리보기</button>;
    }
);
jest.mock(
  '../preview/components/UploadButton',
  () =>
    function Save() {
      return <button>저장</button>;
    }
);
jest.mock('../preview/components/InvitationAudiencesButton', () => () => null);
jest.mock('../preview/components/AdditionalFeaturesButton', () => () => null);
jest.mock('../preview/components/ShareUrlButton', () => ({
  ShareUrlButton: () => null,
}));
jest.mock('../preview/components/AddPageButton', () => () => null);
jest.mock('../leftPanel/components/InvitationReplayButton', () => ({
  InvitationReplayButton: () => null,
}));
jest.mock(
  '../leftPanel/components/Edit',
  () =>
    function Edit() {
      return <p>내용 편집기</p>;
    }
);
jest.mock(
  '../leftPanel/components/BulkEdit',
  () =>
    function Styles({ onSelect }: { onSelect: () => void }) {
      return <button onClick={onSelect}>글꼴</button>;
    }
);
jest.mock(
  '../rightPanel/RightPanel',
  () =>
    function Details() {
      return <p>상세 도구</p>;
    }
);
const mockConfirm = jest.fn();
jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));

function MobileEditor({ split = false }: { split?: boolean }) {
  const [tool, open] = useState<EditorTool | null>(null);
  const controls = { tool, open, split };
  return (
    <CompactEditorContext.Provider value={controls}>
      <MobileEditorTools
        toolbarRef={createRef<HTMLDivElement>()}
        upload={{} as ReturnType<typeof useInvitationUpload>}
        controls={controls}
      />
    </CompactEditorContext.Provider>
  );
}
const press = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));

describe('모바일 편집 메뉴', () => {
  beforeEach(() => {
    useEditorStore.setState({ block: [], selectedId: null, isEdit: false });
    mockConfirm.mockReset();
  });
  it('도구는 하나씩 열고, 표지는 직접 배치를 마친 뒤 원래 화면으로 돌아간다', async () => {
    render(<MobileEditor />);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    press('편집');
    expect(useEditorStore.getState().selectedId).toBe('mainPoster');
    press('디자인');
    await waitFor(() => expect(screen.getByText('상세 도구')).toBeVisible());
    press('내용');
    press('표지에서 직접 배치');
    press('완료');
    await waitFor(() =>
      expect(screen.queryByRole('region')).not.toBeInTheDocument()
    );
    expect(
      screen.getByRole('navigation', { name: '초대장 편집' })
    ).toBeVisible();
  });
  it('모바일 뒤로 가기는 편집 도구부터 닫고 마지막에는 이탈 경고로 넘긴다', async () => {
    render(<MobileEditor />);
    press('편집');
    const back = () =>
      window.dispatchEvent(
        new Event('invia:editor-back', { cancelable: true })
      );
    fireEvent(window, new Event('invia:editor-back', { cancelable: true }));
    await waitFor(() =>
      expect(screen.queryByRole('region')).not.toBeInTheDocument()
    );
    expect(back()).toBe(true);
  });
  it('썸네일 편집을 닫으면 더보기로 바로 돌아온다', async () => {
    render(<MobileEditor />);
    press('더보기');
    press('공유 썸네일');
    press('패널 닫기');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '공유 썸네일' })).toBeVisible()
    );
    expect(useEditorStore.getState().selectedId).toBeNull();
  });
  it('두 칸에서는 초대장을 가리는 배경과 펼치기 버튼을 제외한다', () => {
    render(<MobileEditor split />);
    press('편집');
    expect(screen.getByText('내용 편집기')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '초대장으로 돌아가기' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '패널 펼치기' })
    ).not.toBeInTheDocument();
  });
  it('스타일에서 상세 화면으로 이동하고 이전 목록으로 돌아온다', () => {
    render(<MobileEditor />);
    press('스타일');
    press('글꼴');
    expect(useEditorStore.getState().isEdit).toBe(true);
    expect(screen.getByText('상세 도구')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('button', { name: '글꼴' })).toBeInTheDocument();
    press('편집');
    expect(useEditorStore.getState().isEdit).toBe(false);
    expect(screen.queryByText('글꼴')).not.toBeInTheDocument();
  });
  it('표지와 단일 페이지를 고정하고 두 페이지부터 손잡이를 제공한다', async () => {
    const store = useEditorStore.getState();
    store.addBlock('wedding', 'gallery', 'a');
    const first = render(<MobileEditor />);
    press('페이지');
    expect(
      screen.queryByRole('button', { name: /페이지 순서 변경/ })
    ).not.toBeInTheDocument();
    first.unmount();
    store.addBlock('wedding', 'calendar', 'b');
    render(<MobileEditor />);
    press('페이지');
    expect(
      screen.getAllByRole('button', { name: /페이지 순서 변경/ })
    ).toHaveLength(2);
    expect(
      screen.queryByRole('button', { name: '표지 페이지 순서 변경' })
    ).not.toBeInTheDocument();
    press('갤러리 페이지 순서 변경');
    expect(
      screen.getByRole('list', { name: '페이지 순서' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /02.*갤러리/ }));
    expect(useEditorStore.getState().selectedId).toBe('a');
    await waitFor(() => expect(screen.getByText('내용 편집기')).toBeVisible());
  });
  it('번호와 직접 입력한 제목으로 찾고 원래 순서에서 같은 이름을 오간다', async () => {
    const store = useEditorStore.getState();
    store.addBlock('wedding', 'gallery', 'a');
    store.addBlock('wedding', 'calendar', 'b');
    store.addBlock('wedding', 'greeting', 'c');
    store.addBlock('wedding', 'greeting', 'd');
    store.updateBlock<'greeting'>('d', { title: '처음 만난 날' });
    render(<MobileEditor />);
    press('페이지');
    press('페이지 찾기');
    const input = screen.getByRole('textbox', { name: '페이지 찾기' });
    const search = (term: string) =>
      fireEvent.change(input, { target: { value: term } });
    const list = screen.getByRole('list', { name: '페이지 순서' });
    const found = () => list.querySelector('[data-found]');
    search('05');
    expect(found()).toHaveTextContent('처음 만난 날');
    search('처음만난');
    expect(found()).toHaveTextContent('05');
    search('인사말');
    expect(found()).toHaveTextContent('04');
    press('뒤에서 일치하는 페이지');
    expect(found()).toHaveTextContent('05');
    press('앞에서 일치하는 페이지');
    expect(found()).toHaveTextContent('04');
    search('없는 페이지');
    expect(found()).toBeNull();
    await waitFor(() => expect(screen.getByText('결과 없음')).toBeVisible());
    expect(
      screen.getAllByRole('button', { name: /페이지 순서 변경/ })
    ).toHaveLength(4);
    search('표지');
    expect(found()).toHaveTextContent('01표지');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.getByRole('button', { name: '페이지 찾기' })).toBeVisible();
    expect(found()).toBeNull();
    expect(useEditorStore.getState().block.map(b => b.id)).toEqual([
      'a',
      'b',
      'c',
      'd',
    ]);
  });
  it('축소된 분할 화면에서 아래로 잘린 검색 결과를 목록 가운데로 스크롤한다', () => {
    const store = useEditorStore.getState();
    for (const id of ['a', 'b', 'c', 'd'])
      store.addBlock('wedding', 'gallery', id);
    render(<MobileEditor split />);
    press('페이지');
    press('페이지 찾기');
    const list = screen.getByRole('list', { name: '페이지 순서' });
    const row = list.querySelectorAll('li')[4];
    // 85%로 축소된 목록에서 다섯 번째 행의 마지막 10px이 가려져 있다.
    Object.defineProperty(list, 'clientHeight', { value: 240 });
    jest
      .spyOn(list, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 100, 300, 204));
    jest
      .spyOn(row, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 270, 300, 42.5));
    list.scrollBy = jest.fn();
    fireEvent.change(screen.getByRole('textbox', { name: '페이지 찾기' }), {
      target: { value: '05' },
    });
    expect(list.scrollBy).toHaveBeenCalledWith({
      top: 105,
      behavior: 'smooth',
    });
  });
  it('검색 중 다른 페이지의 관리 메뉴를 여닫아도 이전 결과로 돌아가지 않는다', () => {
    const store = useEditorStore.getState();
    for (const id of ['a', 'b', 'c', 'd'])
      store.addBlock('wedding', 'gallery', id);
    render(<MobileEditor />);
    press('페이지');
    press('페이지 찾기');
    const input = screen.getByRole('textbox', { name: '페이지 찾기' });
    fireEvent.change(input, { target: { value: '01' } });
    const list = screen.getByRole('list', { name: '페이지 순서' });
    const rows = list.querySelectorAll('li');
    Object.defineProperty(list, 'clientHeight', { value: 200 });
    jest
      .spyOn(list, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 100, 300, 200));
    jest
      .spyOn(rows[0], 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 300, 60));
    jest
      .spyOn(rows[4], 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 240, 300, 100));
    list.scrollBy = jest.fn();
    const menu = screen.getAllByRole('button', { name: /페이지 관리/ })[3];
    fireEvent.click(menu);
    expect(list.scrollBy).toHaveBeenCalledWith({ top: 90, behavior: 'smooth' });
    fireEvent.click(menu);
    expect(list.scrollBy).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('01');
  });
  it('뒤로 가면 찾기부터 닫고 페이지 목록을 유지한다', async () => {
    const store = useEditorStore.getState();
    for (const id of ['a', 'b', 'c', 'd'])
      store.addBlock('wedding', 'gallery', id);
    render(<MobileEditor />);
    press('페이지');
    press('페이지 찾기');
    fireEvent(window, new Event('invia:editor-back', { cancelable: true }));
    expect(screen.queryByRole('textbox', { name: '페이지 찾기' })).toBeNull();
    await waitFor(() =>
      expect(screen.getByRole('list', { name: '페이지 순서' })).toBeVisible()
    );
  });
  it('페이지를 이동하고 삭제 취소 시 원본을 유지한다', async () => {
    const store = useEditorStore.getState();
    store.addBlock('wedding', 'gallery', 'a');
    store.addBlock('wedding', 'calendar', 'b');
    mockConfirm.mockResolvedValueOnce(false);
    render(<MobileEditor />);
    press('페이지');
    fireEvent.click(screen.getAllByRole('button', { name: /페이지 관리/ })[0]);
    press('아래로');
    expect(useEditorStore.getState().block.map(({ id }) => id)).toEqual([
      'b',
      'a',
    ]);
    press('삭제');
    await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
    expect(useEditorStore.getState().block).toHaveLength(2);
    press('복제');
    expect(useEditorStore.getState().block).toHaveLength(3);
    expect(useEditorStore.getState().selectedId).toBe(
      useEditorStore.getState().block[2].id
    );
  });
});
