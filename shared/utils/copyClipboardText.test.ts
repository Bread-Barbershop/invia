import { copyClipboardText } from './copyClipboardText';

describe('클립보드 복사', () => {
  const secureContext = Object.getOwnPropertyDescriptor(
    window,
    'isSecureContext'
  );
  const execCommand = Object.getOwnPropertyDescriptor(document, 'execCommand');

  beforeEach(() => {
    Object.defineProperty(window, 'isSecureContext', {
      configurable: true,
      value: false,
    });
  });

  afterEach(() => {
    if (secureContext)
      Object.defineProperty(window, 'isSecureContext', secureContext);
    else Reflect.deleteProperty(window, 'isSecureContext');
    if (execCommand)
      Object.defineProperty(document, 'execCommand', execCommand);
    else Reflect.deleteProperty(document, 'execCommand');
    document.body.replaceChildren();
  });

  it('지정한 모달 안에서 복사하고 기존 포커스를 복구한다', async () => {
    const dialog = document.createElement('dialog');
    const button = document.createElement('button');
    dialog.append(button);
    document.body.append(dialog);
    button.focus();
    const copy = jest.fn(() => {
      expect(dialog.querySelector('textarea')).toHaveValue('템플릿 주소');
      return true;
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: copy,
    });

    await copyClipboardText('템플릿 주소', dialog);

    expect(copy).toHaveBeenCalledWith('copy');
    expect(dialog.querySelector('textarea')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('복사 실패 시 임시 입력을 제거하고 오류를 전달한다', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: () => false,
    });

    await expect(copyClipboardText('주소', dialog)).rejects.toThrow(
      'Failed to copy text'
    );
    expect(dialog.querySelector('textarea')).toBeNull();
  });
});
