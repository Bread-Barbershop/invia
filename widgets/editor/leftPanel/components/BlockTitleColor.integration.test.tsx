import { act, fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import GreetingPreview from '@/components/organisms/greeting/GreetingPreview';
import InvitationChapter, {
  getBlockTitleColor,
} from '@/components/organisms/invitation-chapter/InvitationChapter';
import { SectionStyleControls } from './SectionStyleControls';
import { StylePresetPicker } from './StylePresetPicker';

jest.mock('@/shared/fonts/fontLoader', () => ({
  hasCustomFontFace: () => false,
  loadCustomFont: jest.fn().mockResolvedValue(undefined),
}));

function Example() {
  const blocks = useEditorStore(state => state.block);
  return (
    <>
      <SectionStyleControls block={blocks[0]} />
      {blocks.map(block => (
        <InvitationChapter
          key={block.id}
          component={block.component}
          titleColor={getBlockTitleColor(block.props)}
        >
          <GreetingPreview blockInfo={block as never} className="" />
        </InvitationChapter>
      ))}
    </>
  );
}

beforeEach(() => {
  useEditorStore.getState().reset();
  useEditorStore
    .getState()
    .addBlock('wedding', 'greeting', 'one', { title: '첫 인사말' });
  useEditorStore
    .getState()
    .addBlock('wedding', 'greeting', 'two', { title: '둘째 인사말' });
});

it('changes only one section heading and resets it to the current overall color', () => {
  render(<Example />);
  fireEvent.click(screen.getByRole('button', { name: '페이지 제목 색상 선택' }));
  fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
    target: { value: '#EA5D8E' },
  });
  expect(screen.getByText('첫 인사말')).toHaveStyle({ color: '#EA5D8E' });
  expect(screen.getByText('둘째 인사말')).toHaveStyle({ color: '#FA7564' });
  expect(useEditorStore.getState().block[1].props.titleColor).toBeUndefined();

  act(() =>
    useEditorStore.getState().setTitleData({
      ...useEditorStore.getState().titleData,
      color: '#123456',
    })
  );
  expect(screen.getByText('첫 인사말')).toHaveStyle({ color: '#EA5D8E' });
  expect(screen.getByText('둘째 인사말')).toHaveStyle({ color: '#123456' });
  fireEvent.click(screen.getByRole('button', { name: '초기화' }));
  expect(screen.getByText('첫 인사말')).toHaveStyle({ color: '#123456' });
  expect(useEditorStore.getState().block[0].props.titleColor).toBeUndefined();
});

it('does not offer a title color for a spacer', () => {
  act(() => useEditorStore.getState().addBlock('wedding', 'spacer', 'space'));
  const spacer = useEditorStore.getState().block[2];
  render(<SectionStyleControls block={spacer} />);
  expect(
    screen.queryByRole('button', { name: '페이지 제목 색상 선택' })
  ).not.toBeInTheDocument();
});

it('preserves an explicit section color through preset changes and removal', () => {
  render(
    <>
      <StylePresetPicker />
      <Example />
    </>
  );
  fireEvent.click(screen.getByRole('button', { name: '페이지 제목 색상 선택' }));
  fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
    target: { value: '#EA5D8E' },
  });
  fireEvent.click(screen.getByRole('button', { name: '미드나잇 분위기 적용' }));
  expect(screen.queryByRole('textbox', { name: '색상 코드(HEX)' })).toBeNull();
  expect(screen.getByText('첫 인사말')).toHaveStyle({ color: '#EA5D8E' });
  expect(screen.getByText('둘째 인사말')).toHaveStyle({ color: '#FFFAF2' });
  fireEvent.click(screen.getByRole('button', { name: '초기화' }));
  expect(screen.getByText('첫 인사말')).toHaveStyle({ color: '#FFFAF2' });
  fireEvent.click(screen.getByRole('button', { name: '페이지 제목 색상 선택' }));
  fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
    target: { value: '#EA5D8E' },
  });
  fireEvent.click(screen.getByRole('button', { name: '프리셋 없음' }));
  expect(screen.getByText('첫 인사말')).toHaveStyle({ color: '#EA5D8E' });
  expect(screen.getByText('둘째 인사말')).toHaveStyle({ color: '#FA7564' });
});
