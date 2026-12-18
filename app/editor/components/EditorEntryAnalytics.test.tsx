import { act, render, screen } from '@testing-library/react';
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

jest.mock('next/navigation', () => ({
  usePathname: () => '/editor',
  useRouter: () => ({
    replace: jest.fn(),
  }),
}));

jest.mock('@/widgets/editor/preview/components/SaveLottie', () => ({
  SaveLottie: () => <div data-testid="save-lottie" />,
}));

jest.mock('@/features/session/components/HomeButton', () => {
  const MockHomeButton = () => <button type="button">Home</button>;
  MockHomeButton.displayName = 'MockHomeButton';
  return MockHomeButton;
});

jest.mock('@/features/session/components/HeaderPrivacyNoticeButton', () => {
  const MockHeaderPrivacyNoticeButton = () => (
    <button type="button">Privacy</button>
  );
  MockHeaderPrivacyNoticeButton.displayName = 'MockHeaderPrivacyNoticeButton';
  return MockHeaderPrivacyNoticeButton;
});

jest.mock('@/features/session/components/FooterPolicyLink', () => {
  const MockFooterPolicyLink = () => <div>Policy</div>;
  MockFooterPolicyLink.displayName = 'MockFooterPolicyLink';
  return MockFooterPolicyLink;
});

jest.mock('./MobileEditorShareButton', () => {
  const MockMobileEditorShareButton = () => <div>Share</div>;
  MockMobileEditorShareButton.displayName = 'MockMobileEditorShareButton';
  return MockMobileEditorShareButton;
});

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

  it('1340px 미만 제작 제한 화면에서는 절대 기록하지 않는다', () => {
    window.innerWidth = 1339;
    renderEditorEntry(true);

    expect(
      screen.getByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).toBeInTheDocument();
    expect(mockedTrack).not.toHaveBeenCalled();
  });

  it('좁은 화면에서 넓히면 그때 편집기가 열리며 한 번 기록한다', () => {
    window.innerWidth = 390;
    renderEditorEntry(false);

    expect(mockedTrack).not.toHaveBeenCalled();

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
