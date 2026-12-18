import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import PrivacyNoticeModal from './PrivacyNoticeModal';

// 안내문은 화면용 문구(aria-hidden)와 낭독기용 문장(sr-only)을 함께 두므로,
// 화면에 보이는 쪽을 확인할 때는 숨긴 사본을 빼고 찾는다.
const VISIBLE_ONLY = { ignore: 'script, style, .sr-only' } as const;

// 모달이 안내하는 네 문장 — 강조 구간 경계에서 띄어쓰기가 사라지지 않아야 한다.
const SENTENCE_PURPOSE =
  '이 모바일 청첩장 프로젝트는 누구나 쉽게 사용할 수 있도록 무료로 제공되고 있어요.';
const SENTENCE_CONTACT =
  '이용자님의 이름, 연락처, 이메일 등의 개인정보를 별도로 수집하거나 저장하지 않아요.';
const SENTENCE_DRIVE =
  '청첩장에 사용되는 사진과 자료는 이용자님의 Google Drive 계정에 직접 업로드되며, 직접 보관하고 관리할 수 있어요.';
const SENTENCE_FOLDER =
  '현재 로그인된 Google Drive의 ‘모바일 초대장 invia’ 폴더에 우리 청첩장이 안전하게 저장돼요.';

/** 화면 낭독기가 읽는 텍스트: aria-hidden·hidden 하위는 빼고, 공백은 하나로 접는다. */
function screenReaderText(element: Element): string {
  const hiddenTags = new Set(['SCRIPT', 'STYLE']);
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      // 접근성 트리는 공백만 있는 텍스트 노드를 따로 읽지 않는다. 강조 구간
      // 경계의 "수 있도록{' '}<span>무료로 제공</span>" 이 붙어 읽히는 원인이
      // 이 노드라서, 모델도 같은 규칙으로 빼고 읽는다.
      const text = node.textContent ?? '';
      return /^\s*$/.test(text) ? '' : text;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as Element;
    if (
      hiddenTags.has(el.tagName) ||
      el.getAttribute('aria-hidden') === 'true' ||
      el.hasAttribute('hidden')
    ) {
      return '';
    }
    return Array.from(el.childNodes).map(walk).join('');
  };

  return walk(element).replace(/\s+/g, ' ').trim();
}

describe('PrivacyNoticeModal', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.getElementById('app-root')?.remove();
  });

  function renderAppRoot() {
    const appRoot = document.createElement('div');
    appRoot.id = 'app-root';
    document.body.appendChild(appRoot);
    return appRoot;
  }

  it('renders modal with Google Drive link and folder info under item 3 when open is true', () => {
    render(<PrivacyNoticeModal open={true} onClose={mockOnClose} />);

    expect(
      screen.getByRole('heading', { name: '안심하고 이용하세요' })
    ).toBeInTheDocument();

    // Check item 3 main text
    expect(
      screen.getByText(/Google Drive 계정에 직접 업로드/i, VISIBLE_ONLY)
    ).toBeInTheDocument();

    // Check callout box content — 실제로 만들어지는 Drive 폴더명과 같아야 한다.
    expect(
      screen.getByText(/‘모바일 초대장 invia’/i, VISIBLE_ONLY)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/우리 청첩장이 안전하게 저장돼요/i, VISIBLE_ONLY)
    ).toBeInTheDocument();

    // Check external link
    const driveLink = screen.getByRole('link', {
      name: /Google Drive\(내 드라이브\) 바로가기/i,
    });
    expect(driveLink).toBeInTheDocument();
    expect(driveLink).toHaveAttribute(
      'href',
      'https://drive.google.com/drive/my-drive'
    );
    expect(driveLink).toHaveAttribute('target', '_blank');
    expect(driveLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('알겠어요 버튼을 누르면 닫기 콜백을 호출한다', () => {
    render(<PrivacyNoticeModal open={true} onClose={mockOnClose} />);

    const confirmButton = screen.getByRole('button', { name: '알겠어요' });
    fireEvent.click(confirmButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('바깥 오버레이를 누르면 확인 없이 안내를 닫는다', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    render(
      <PrivacyNoticeModal open onClose={mockOnClose} onConfirm={onConfirm} />
    );
    const backdrop = screen.getByRole('dialog').parentElement!;

    await user.click(backdrop);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('알겠어요 버튼은 별도로 지정한 확인 콜백을 호출한다', () => {
    const onConfirm = jest.fn();
    render(
      <PrivacyNoticeModal open onClose={mockOnClose} onConfirm={onConfirm} />
    );

    fireEvent.click(screen.getByRole('button', { name: '알겠어요' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('calls onClose when Escape key is pressed', () => {
    render(<PrivacyNoticeModal open={true} onClose={mockOnClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('does not render modal when open is false', () => {
    render(<PrivacyNoticeModal open={false} onClose={mockOnClose} />);

    expect(
      screen.queryByRole('heading', { name: /안심하고 이용하세요/i })
    ).not.toBeInTheDocument();
  });

  it('renders mobile variant title correctly', () => {
    render(
      <PrivacyNoticeModal
        open={true}
        onClose={mockOnClose}
        variant="mobileHome"
      />
    );

    expect(
      screen.getByRole('heading', { name: '안심하고 이용하세요.' })
    ).toBeInTheDocument();
  });

  it('대화상자의 이름과 설명으로 안내 제목·첫 문단을 연결한다', () => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    const dialog = screen.getByRole('dialog', {
      name: '안심하고 이용하세요',
    });
    const descriptionId = dialog.getAttribute('aria-describedby');

    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId!)).toHaveTextContent(
      '이 모바일 청첩장 프로젝트는 누구나 쉽게 사용할 수 있도록 무료로 제공되고 있어요.'
    );
  });

  it('열리면 대화상자로 포커스를 옮기고, 닫으면 열기 전 위치로 돌려준다', async () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            개인정보 걱정 없어요
          </button>
          <PrivacyNoticeModal open={open} onClose={() => setOpen(false)} />
        </>
      );
    }

    const user = userEvent.setup();
    render(<Harness />);

    const trigger = screen.getByRole('button', {
      name: '개인정보 걱정 없어요',
    });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog', {
      name: '안심하고 이용하세요',
    });
    await waitFor(() => expect(dialog).toHaveFocus());

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it.each([
    { key: 'Tab', shiftKey: false },
    { key: 'Shift+Tab', shiftKey: true },
  ])('$key으로 안내창에 진입하고 포커스를 순환한다', ({ shiftKey }) => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    const dialog = screen.getByRole('dialog');
    const first = screen.getByRole('region', { name: '개인정보 안내 내용' });
    const last = screen.getByRole('button', { name: '알겠어요' });
    // jsdom에는 레이아웃이 없으므로 실제 화면에 보이는 두 경계를 지정한다.
    jest.spyOn(first, 'offsetParent', 'get').mockReturnValue(dialog);
    jest.spyOn(last, 'offsetParent', 'get').mockReturnValue(dialog);
    const destination = shiftKey ? last : first;
    const boundary = shiftKey ? first : last;
    const pressTab = () =>
      fireEvent.keyDown(document.activeElement ?? dialog, { key: 'Tab', shiftKey });

    expect(dialog).toHaveFocus();
    expect(pressTab()).toBe(false);
    expect(destination).toHaveFocus();

    boundary.focus();
    expect(pressTab()).toBe(false);
    expect(destination).toHaveFocus();
  });

  it('긴 안내문을 키보드로 스크롤할 수 있도록 이름 있는 포커스 영역으로 만든다', () => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    const content = screen.getByRole('region', {
      name: '개인정보 안내 내용',
    });

    expect(content).toHaveAttribute('tabindex', '0');
  });

  it('열린 동안 뒤 화면(app-root)을 보조기기에서 감추고, 닫으면 되돌린다', async () => {
    const appRoot = renderAppRoot();
    const { rerender } = render(
      <PrivacyNoticeModal open onClose={mockOnClose} />
    );

    expect(appRoot).toHaveAttribute('aria-hidden', 'true');
    expect(appRoot).toHaveAttribute('inert');

    rerender(<PrivacyNoticeModal open={false} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(appRoot).not.toHaveAttribute('aria-hidden');
      expect(appRoot).not.toHaveAttribute('inert');
    });
  });

  it('대화상자 설명이 띄어쓰기까지 같은 한 문장으로 읽힌다', () => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    // 강조 구간(<span>) 경계에 공백만 있는 노드가 들어가면 낭독기 설명에서
    // 공백이 사라져 "수 있도록무료로" 로 붙어 읽힌다.
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      SENTENCE_PURPOSE
    );
  });

  it('강조 구간이 있는 네 곳 모두 띄어쓰기가 살아 있는 문장으로 한 번만 읽힌다', () => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    const [first, second, third] = screen.getAllByRole('listitem');
    const folderNotice = third.querySelector('p')!;

    expect(screenReaderText(first)).toBe(
      '초대장을 확인하기 위해 회원가입을 하거나 개인정보를 입력할 필요가 없어요.'
    );
    expect(screenReaderText(second)).toBe(SENTENCE_CONTACT);
    expect(screenReaderText(third)).toContain(SENTENCE_DRIVE);
    expect(screenReaderText(third)).toContain(SENTENCE_FOLDER);
    expect(screenReaderText(folderNotice)).toBe(SENTENCE_FOLDER);

    // 강조된 낱말 앞뒤가 붙지 않고, 같은 문장을 두 번 읽지도 않는다.
    const readText = screenReaderText(screen.getByRole('dialog'));
    [SENTENCE_PURPOSE, SENTENCE_CONTACT, SENTENCE_DRIVE, SENTENCE_FOLDER].forEach(
      sentence => {
        expect(readText.split(sentence)).toHaveLength(2);
      }
    );
    expect(readText).toContain('수 있도록 무료로 제공');
    expect(readText).toContain('이메일 등의 개인정보를');
    expect(readText).toContain('이용자님의 Google Drive 계정에');
    expect(readText).toContain(
      'Google Drive의 ‘모바일 초대장 invia’ 폴더에'
    );
  });

  it('화면에 보이는 문구와 파란 강조·굵은 글씨는 그대로 유지된다', () => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    const dialog = screen.getByRole('dialog');
    const description = document.getElementById(
      dialog.getAttribute('aria-describedby')!
    )!;
    // 화면용 사본만 숨기고(낭독기 중복 읽기 방지) 보이는 글자는 그대로다.
    const visibleDescription = description.querySelector(
      '[aria-hidden="true"]'
    );

    expect(visibleDescription).not.toBeNull();
    expect(screenReaderText(visibleDescription!)).toBe('');
    expect(visibleDescription!.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      SENTENCE_PURPOSE
    );
    expect(visibleDescription!.querySelector('span')).toHaveClass(
      'text-[#1F72EF]'
    );

    const [first, second, third] = screen.getAllByRole('listitem');
    const visibleItems = [first, second, third].map(
      item => item.querySelector('[aria-hidden="true"]')!
    );
    expect(visibleItems[1].textContent!.replace(/\s+/g, ' ').trim()).toBe(
      SENTENCE_CONTACT
    );
    expect(visibleItems[2].textContent!.replace(/\s+/g, ' ').trim()).toBe(
      SENTENCE_DRIVE
    );

    const folderNotice = third.querySelector('p')!;
    const visibleFolder = folderNotice.querySelector('[aria-hidden="true"]')!;
    expect(visibleFolder.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      SENTENCE_FOLDER
    );
    const folderName = visibleFolder.querySelector('strong')!;
    expect(folderName).toHaveClass('font-semibold text-text-primary');
    expect(folderName).toHaveTextContent('‘모바일 초대장 invia’');
  });

  it('선택 방지는 네 개의 스크린리더용 문장에만 적용된다', () => {
    render(<PrivacyNoticeModal open onClose={mockOnClose} />);

    const dialog = screen.getByRole('dialog');
    const srOnlyCopies = Array.from(dialog.querySelectorAll('.sr-only'));

    expect(srOnlyCopies).toHaveLength(4);
    srOnlyCopies.forEach(copy => {
      expect(copy).toHaveClass('select-none');
      expect(
        copy.previousElementSibling?.classList.contains('select-none')
      ).toBe(false);
    });
    expect(dialog.querySelectorAll('.select-none')).toHaveLength(4);
  });
});
