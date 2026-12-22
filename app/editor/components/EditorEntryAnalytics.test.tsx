import { act, render } from '@testing-library/react';
import { track } from '@vercel/analytics';
import { StrictMode } from 'react';

import EditorViewportGuard from './EditorViewportGuard';
import EditorEntryAnalytics from './EditorEntryAnalytics';

jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));

jest.mock('@/shared/store/useEditorCalloutStore', () => ({
  useEditorCalloutStore: (selector: unknown) =>
    (selector as CallableFunction)({
      hideAllCallouts: jest.fn(),
    }),
}));

const mockedTrack = jest.mocked(track);

function renderEditorEntry(hasTemplate: boolean) {
  return render(
    <EditorViewportGuard>
      <EditorEntryAnalytics hasTemplate={hasTemplate} />
    </EditorViewportGuard>
  );
}

describe('editor_entry 계측', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    mockedTrack.mockClear();
    window.innerWidth = 1440;
  });

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
  });

  it('1340px 이상에서 편집기가 열리면 한 번 기록한다', () => {
    window.innerWidth = 1440;
    renderEditorEntry(false);

    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith('editor_entry', {
      has_template: false,
    });
  });

  it('템플릿으로 연 편집기는 has_template: true로 기록한다', () => {
    window.innerWidth = 1920;
    renderEditorEntry(true);

    expect(mockedTrack).toHaveBeenCalledWith('editor_entry', {
      has_template: true,
    });
  });

  it('Strict Mode에서 같은 편집기의 효과가 다시 실행돼도 중복 기록하지 않는다', () => {
    render(
      <StrictMode>
        <EditorEntryAnalytics hasTemplate />
      </StrictMode>
    );

    expect(mockedTrack).toHaveBeenCalledTimes(1);
  });

  it('모바일에서도 진입을 기록하고 창을 넓혀도 중복 기록하지 않는다', () => {
    window.innerWidth = 390;
    renderEditorEntry(false);
    expect(mockedTrack).toHaveBeenCalledTimes(1);
    act(() => {
      window.innerWidth = 1440;
      window.dispatchEvent(new Event('resize'));
    });

    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith('editor_entry', {
      has_template: false,
    });
  });
});
