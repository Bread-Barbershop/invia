import { act, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { EditorOpeningPreview } from './EditorOpeningPreview';

const mockExport = jest.fn(() => ({
  dataUrl: 'data:image/webp;base64,cover',
}));

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricActionsContext: () => ({ exportCanvasPreview: mockExport }),
}));

const renderOpening = (opening: 'envelope' | 'direct') =>
  render(
    <EditorOpeningPreview
      effects={resolveInvitationEffects({ opening }, [])}
      blocks={[]}
      contentRef={createRef<HTMLDivElement>()}
    />
  );
const letterImage = () =>
  screen.getByLabelText('봉투 오프닝').querySelector('.invia-intro-letter img');
const nextFrame = () =>
  act(
    () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
  );

describe('편집기의 봉투 오프닝 미리보기', () => {
  beforeEach(() => {
    mockExport.mockClear();
    useEditorStore.getState().reset();
  });

  it('편집 중인 표지를 봉투 속 편지지에 넣는다', async () => {
    renderOpening('envelope');

    await waitFor(() =>
      expect(letterImage()).toHaveAttribute(
        'src',
        'data:image/webp;base64,cover'
      )
    );
  });

  it('비공개로 설정한 표지는 편지지에 넣지 않는다', async () => {
    useEditorStore.setState({
      invitationPrivacy: {
        enabled: true,
        eventDate: '2020-01-01',
        fields: ['poster'],
      },
    });

    renderOpening('envelope');
    await nextFrame();

    expect(letterImage()).toBeNull();
    expect(mockExport).not.toHaveBeenCalled();
  });

  it('봉투를 쓰지 않으면 표지를 그리지 않는다', async () => {
    renderOpening('direct');
    await nextFrame();

    expect(mockExport).not.toHaveBeenCalled();
  });
});
