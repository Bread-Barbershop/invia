import { render, screen } from '@testing-library/react';
import { track } from '@vercel/analytics';

import EditorWorkspace from './EditorWorkspace';

import type { ReactNode } from 'react';

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  FabricProvider: ({ children }: { children: ReactNode }) => (
    <div data-testid="fabric-provider">{children}</div>
  ),
}));
jest.mock('./MainContentsArea', () => ({
  __esModule: true,
  default: () => <div data-testid="main-contents" />,
}));

const mockedTrack = jest.mocked(track);

describe('EditorWorkspace editor_entry 계측', () => {
  beforeEach(() => {
    mockedTrack.mockClear();
  });

  it('편집기 본체가 마운트되면 한 번 기록한다', () => {
    render(
      <EditorWorkspace
        savedData={null}
        draftKey="editor-create"
        hasTemplate={false}
      />
    );

    expect(screen.getByTestId('main-contents')).toBeInTheDocument();
    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith('editor_entry', {
      has_template: false,
    });
  });

  it('템플릿 경로는 has_template: true로 기록하고 재렌더링해도 추가로 기록하지 않는다', () => {
    const view = render(
      <EditorWorkspace
        savedData={null}
        draftKey="template:showcase-18"
        hasTemplate
      />
    );

    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith('editor_entry', {
      has_template: true,
    });

    view.rerender(
      <EditorWorkspace
        savedData={null}
        draftKey="template:showcase-18"
        hasTemplate
      />
    );
    expect(mockedTrack).toHaveBeenCalledTimes(1);
  });
});
