import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { copyClipboardText } from '@/shared/utils/copyClipboardText';

import ShowcasePreviewProvider, {
  useShowcasePreview,
} from './ShowcasePreviewProvider';
import { SHOWCASE_ACTION_CLASS_NAME } from './showcaseActionStyles';

jest.mock('@/shared/utils/copyClipboardText', () => ({
  copyClipboardText: jest.fn(),
}));

function SampleCard() {
  const openPreview = useShowcasePreview();
  return (
    <>
      <button onClick={() => openPreview('showcase-22')}>
        민준이의 첫 초대 미리보기
      </button>
      <button onClick={() => openPreview('showcase-41')}>
        생신 초대 미리보기
      </button>
    </>
  );
}

describe('초대장 카드 미리보기', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it.each([
    ['showcase-1', '폴라로이드 인화'],
    ['showcase-2', '시그니처 손글씨'],
    ['showcase-3', '드림 블러'],
    ['showcase-31', '우편 초대장'],
  ])('갤러리 %s에서 %s 오프닝을 추천한다', async (id, label) => {
    const user = userEvent.setup();
    function OpenSample() {
      const openPreview = useShowcasePreview();
      return <button onClick={() => openPreview(id)}>초대장 미리보기</button>;
    }
    render(
      <ShowcasePreviewProvider>
        <OpenSample />
      </ShowcasePreviewProvider>
    );

    await user.click(screen.getByRole('button', { name: '초대장 미리보기' }));

    const trigger = screen.getByRole('combobox', { name: '오프닝' });
    await user.click(trigger);
    const menu = screen.getByRole('listbox', { name: '오프닝' });
    expect(
      within(menu).getByRole('option', { name: `${label} · 추천` })
    ).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: '재생하기' })).toBeEnabled();
  });

  it('초대장이 열릴 때 오프닝과 배경, 재생 도구를 함께 보여준다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );
    const controls = () =>
      screen.getByRole('group', { name: '초대장 효과 체험' });
    expect(controls()).toHaveAttribute('inert');

    fireEvent.load(screen.getByTitle('민준이의 첫 초대 초대장 내용'));

    expect(controls()).not.toHaveAttribute('inert');
    expect(screen.queryByText('초대장을 펼치고 있어요')).toBeNull();
  });

  it('다른 초대장으로 넘기면 새 초대장이 열릴 때까지 도구를 다시 숨긴다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );
    fireEvent.load(screen.getByTitle('민준이의 첫 초대 초대장 내용'));

    await user.click(screen.getByRole('button', { name: '다음 초대장' }));

    expect(
      screen.getByRole('group', { name: '초대장 효과 체험' })
    ).toHaveAttribute('inert');
  });

  it('넘긴 초대장이 열리기 전에 되돌아와도 다시 열릴 때까지 도구를 숨긴다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );
    const controls = () =>
      screen.getByRole('group', { name: '초대장 효과 체험' });
    fireEvent.load(screen.getByTitle('민준이의 첫 초대 초대장 내용'));

    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    await user.click(screen.getByRole('button', { name: '이전 초대장' }));
    expect(controls()).toHaveAttribute('inert');

    fireEvent.load(screen.getByTitle('민준이의 첫 초대 초대장 내용'));
    expect(controls()).not.toHaveAttribute('inert');
  });

  it('오프닝과 배경을 공용 드롭다운에서 변경하고 선택 표시를 유지한다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );

    const opening = screen.getByRole('combobox', { name: '오프닝' });
    await user.click(opening);
    await user.click(
      within(screen.getByRole('listbox', { name: '오프닝' })).getByRole(
        'option',
        { name: '없음' }
      )
    );
    expect(opening).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: '재생하기' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );

    const background = screen.getByRole('combobox', { name: '배경' });
    await user.click(background);
    const menu = screen.getByRole('listbox', { name: '배경' });
    expect(
      within(menu).getByRole('option', { name: '템플릿 기본' })
    ).toHaveAttribute('aria-selected', 'true');
    const balloons = within(menu).getByRole('option', { name: '풍선' });
    fireEvent.pointerMove(balloons);
    expect(balloons).toHaveClass('bg-bg-sub');
    await user.click(balloons);
    expect(background).toHaveAttribute('aria-expanded', 'false');

    await user.click(background);
    expect(
      within(screen.getByRole('listbox', { name: '배경' })).getByRole(
        'option',
        {
          name: '풍선',
        }
      )
    ).toHaveAttribute('aria-selected', 'true');
  });

  it('기존 카드에서 새 컬렉션으로 이동하고 첫 카드로 순환한다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );
    const expectCurrentInvitation = (name: string, id: string) => {
      expect(screen.getByRole('dialog', { name })).toBeVisible();
      expect(screen.getByTitle(`${name} 초대장 내용`)).toHaveAttribute(
        'src',
        `/showcase/${id}`
      );
      expect(
        screen.getByRole('link', { name: '이 템플릿으로 시작하기' })
      ).toHaveAttribute('href', `/editor?template=${id}`);
    };

    expectCurrentInvitation('민준이의 첫 초대', 'showcase-22');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('알파인 프로미스', 'showcase-23');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('브릭 시티 웨딩', 'showcase-24');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('겨울 정원에서', 'showcase-58');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('별빛반의 첫 무대', 'showcase-64');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('정원에서, 오후 네 시', 'showcase-79');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('비단에 담은 첫돌', 'showcase-25');
    await user.click(screen.getByRole('button', { name: '미리보기 닫기' }));
    await user.click(
      screen.getByRole('button', { name: '생신 초대 미리보기' })
    );
    expectCurrentInvitation('생신 꽃편지', 'showcase-41');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('샴페인 가든 브런치', 'showcase-45');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('시티 호텔 파자마 파티', 'showcase-46');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('화이트 리본 티파티', 'showcase-47');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('포레 온실 브런치 샤워', 'showcase-50');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('자정까지, 샴페인', 'showcase-77');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('빛이 머문 방', 'showcase-51');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('느긋한 긴 점심', 'showcase-52');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('와인과 재즈의 밤', 'showcase-53');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('새 집의 첫 저녁', 'showcase-54');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('연무장길 오프닝 나이트', 'showcase-55');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('손의 시간, 도자', 'showcase-56');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('한남동 살롱 북토크', 'showcase-57');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('한 해의 마지막 병', 'showcase-60');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('아듀', 'showcase-61');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('새해 첫 브런치', 'showcase-62');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('콩이의 첫 생일', 'showcase-68');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('책이 나왔습니다', 'showcase-71');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('초록을 엮는 저녁', 'showcase-74');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('겨울 부엌', 'showcase-72');
    await user.click(screen.getByRole('button', { name: '다음 초대장' }));
    expectCurrentInvitation('클래식 모먼트', 'showcase-0');
  });

  it('미리보기에서 선택한 템플릿을 공유하고 이동하면 안내를 초기화한다', async () => {
    const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });
    jest.mocked(copyClipboardText).mockResolvedValue(undefined);

    try {
      const user = userEvent.setup();
      render(
        <ShowcasePreviewProvider>
          <SampleCard />
        </ShowcasePreviewProvider>
      );
      await user.click(
        screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
      );
      const dialog = screen.getByRole('dialog', { name: '민준이의 첫 초대' });
      const navigation = within(dialog).getByRole('navigation', {
        name: '다른 초대장 미리보기',
      });
      const header = dialog.querySelector('header')!;
      expect(
        within(dialog).getAllByRole('button', { name: '템플릿 공유' })
      ).toHaveLength(1);
      expect(
        within(header).getByRole('button', { name: '미리보기 닫기' })
      ).toHaveFocus();
      await user.click(
        within(header).getByRole('button', { name: '템플릿 공유' })
      );
      expect(
        await within(header).findByText('템플릿 링크를 복사했어요.')
      ).toBeVisible();
      expect(copyClipboardText).toHaveBeenLastCalledWith(
        'https://invia.co.kr/showcase/showcase-22',
        dialog
      );

      await user.click(
        within(navigation).getByRole('button', { name: '다음 초대장' })
      );
      expect(within(header).getByRole('status')).toBeEmptyDOMElement();
      await user.click(
        within(header).getByRole('button', { name: '템플릿 공유' })
      );
      expect(
        await within(header).findByText('템플릿 링크를 복사했어요.')
      ).toBeVisible();
      expect(copyClipboardText).toHaveBeenLastCalledWith(
        'https://invia.co.kr/showcase/showcase-23',
        dialog
      );
    } finally {
      if (originalShare)
        Object.defineProperty(navigator, 'share', originalShare);
      else Reflect.deleteProperty(navigator, 'share');
    }
  });

  it('닫으면 카드에 포커스를 돌려주고 원래 스크롤 상태를 복구한다', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'auto';
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    const card = screen.getByRole('button', {
      name: '민준이의 첫 초대 미리보기',
    });
    await user.click(card);
    expect(document.body.style.overflow).toBe('hidden');
    const closeButton = screen.getByRole('button', { name: '미리보기 닫기' });
    expect(closeButton.textContent).toBe('');
    await user.click(closeButton);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(card).toHaveFocus();
    expect(document.body.style.overflow).toBe('auto');
    document.body.style.overflow = '';
  });

  it('휴대폰에서도 보고 있는 디자인의 편집기로 연결한다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );
    const action = screen.getByRole('link', { name: '이 디자인으로 만들기' });
    expect(action).toHaveClass(...SHOWCASE_ACTION_CLASS_NAME.split(/\s+/));
    const href = screen
      .getByRole('link', { name: '이 템플릿으로 시작하기' })
      .getAttribute('href');
    expect(href).toMatch(/^\/editor\?template=.+/);
    expect(action).toHaveAttribute('href', href);
  });
  it('미리보기를 표시하기 전에 데스크톱 상태를 적용하고 창 너비 변경 시 갱신한다', async () => {
    const viewport = jest.replaceProperty(window, 'innerWidth', 1440);
    try {
      const user = userEvent.setup();
      render(
        <ShowcasePreviewProvider>
          <SampleCard />
        </ShowcasePreviewProvider>
      );
      await user.click(
        screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
      );
      const iframe = screen.getByTitle(
        '민준이의 첫 초대 초대장 내용'
      ) as HTMLIFrameElement;
      const frameDocument = iframe.contentDocument!;
      const documentRoot =
        frameDocument.documentElement ??
        frameDocument.appendChild(frameDocument.createElement('html'));

      fireEvent.load(iframe);
      expect(documentRoot).toHaveAttribute('data-showcase-desktop-preview');
      expect(iframe).toHaveClass('opacity-100');

      viewport.replaceValue(388);
      fireEvent(window, new Event('resize'));
      expect(documentRoot).not.toHaveAttribute('data-showcase-desktop-preview');
    } finally {
      viewport.restore();
    }
  });

  it('모바일에서 본문 스크롤 방향과 양 끝에 맞춰 안팎의 도구를 함께 전환한다', async () => {
    const viewport = jest.replaceProperty(window, 'innerWidth', 390);
    try {
      const user = userEvent.setup();
      render(
        <ShowcasePreviewProvider>
          <SampleCard />
        </ShowcasePreviewProvider>
      );
      await user.click(
        screen.getByRole('button', { name: '생신 초대 미리보기' })
      );
      const dialog = screen.getByRole('dialog');
      const iframe = dialog.querySelector('iframe')!;
      const doc = iframe.contentDocument!;
      const root =
        doc.documentElement ?? doc.appendChild(doc.createElement('html'));
      Object.defineProperties(root, {
        scrollHeight: { value: 2000 },
        clientHeight: { value: 600 },
      });
      fireEvent.load(iframe);

      function scrollTo(y: number, hidden: boolean) {
        root.scrollTop = y;
        fireEvent.scroll(doc);
        for (const element of [dialog, root]) {
          expect(element.hasAttribute('data-showcase-reading')).toBe(hidden);
        }
      }

      scrollTo(15, false);
      scrollTo(32, true);
      scrollTo(170, true);
      scrollTo(163, true);
      scrollTo(158, false);
      scrollTo(200, true);
      scrollTo(1400, false);
      scrollTo(1420, false);
      scrollTo(0, false);
      scrollTo(100, true);
      fireEvent.keyDown(doc, { key: 'Tab' });
      expect(dialog).not.toHaveAttribute('data-showcase-reading');

      scrollTo(160, true);
      viewport.replaceValue(800);
      fireEvent(window, new Event('resize'));
      scrollTo(280, false);
    } finally {
      viewport.restore();
    }
  });

  it('초대장 iframe에서 온 Escape 메시지만 받아 미리보기를 닫는다', async () => {
    const user = userEvent.setup();
    render(
      <ShowcasePreviewProvider>
        <SampleCard />
      </ShowcasePreviewProvider>
    );
    await user.click(
      screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
    );
    const iframe = screen.getByTitle(
      '민준이의 첫 초대 초대장 내용'
    ) as HTMLIFrameElement;
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://unrelated.example',
        data: { type: 'invia:close-showcase' },
        source: iframe.contentWindow,
      })
    );
    expect(screen.getByRole('dialog')).toBeVisible();
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: window.location.origin,
        data: { type: 'invia:close-showcase' },
        source: iframe.contentWindow,
      })
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
