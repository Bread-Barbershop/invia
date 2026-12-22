import { render, screen } from '@testing-library/react';

import MenuPanel from './OrderPanel';

const mockState = { failUpload: false, failAddPage: false };

jest.mock('../preview/hooks/useInvitationUpload', () => ({
  useInvitationUpload: () => ({
    handleUpload: jest.fn(),
    isLoading: false,
    isCleaningUp: false,
    hasUnsavedChanges: false,
    loadingMessage: '',
    photoProgress: undefined,
  }),
}));
jest.mock('../preview/components/OrderPanel', () => ({
  __esModule: true,
  default: () => <div data-testid="order-panel" />,
}));
jest.mock('../preview/components/AddPageButton', () => ({
  __esModule: true,
  default: () => {
    if (mockState.failAddPage) throw new Error('add page failed');
    return <div data-testid="add-page" />;
  },
}));
jest.mock('../preview/components/AdditionalFeaturesButton', () => ({
  __esModule: true,
  default: () => <div data-testid="settings-button" />,
}));
jest.mock('../preview/components/InvitationAudiencesButton', () => ({
  __esModule: true,
  default: () => <div data-testid="audiences-button" />,
}));
jest.mock('../preview/components/ShareUrlButton', () => ({
  ShareUrlButton: () => <div data-testid="share-url-button" />,
}));
jest.mock('../preview/components/InvitationPreviewButton', () => ({
  __esModule: true,
  default: () => <div data-testid="preview-button" />,
}));
jest.mock('../preview/components/UploadButton', () => ({
  __esModule: true,
  default: () => {
    if (mockState.failUpload) throw new Error('upload button failed');
    return <div data-testid="upload-button" />;
  },
}));

describe('MenuPanel 메뉴별 독립 오류 경계', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockState.failUpload = false;
    mockState.failAddPage = false;
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('저장 버튼이 실패해도 다른 메뉴는 유지되고 저장 버튼 자리에서 다시 시도할 수 있다', () => {
    mockState.failUpload = true;
    render(<MenuPanel toolbarRef={{ current: null }} />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      '저장 버튼을 불러오지 못했어요.'
    );
    expect(screen.getByTestId('order-panel')).toBeInTheDocument();
    expect(screen.getByTestId('add-page')).toBeInTheDocument();
    expect(screen.getByTestId('audiences-button')).toBeInTheDocument();
    expect(screen.queryByTestId('upload-button')).not.toBeInTheDocument();
  });

  it('페이지 추가가 실패해도 저장 버튼과 다른 메뉴는 그대로 남는다', () => {
    mockState.failAddPage = true;
    render(<MenuPanel toolbarRef={{ current: null }} />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      '페이지 추가를 불러오지 못했어요.'
    );
    expect(screen.getByTestId('upload-button')).toBeInTheDocument();
    expect(screen.getByTestId('order-panel')).toBeInTheDocument();
  });
});
