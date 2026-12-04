import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ShowcasePreviewProvider, {
  useShowcasePreview,
} from './ShowcasePreviewProvider';

const DESKTOP_VIEWPORT = 1440;
const MOBILE_VIEWPORT = 390;

function setViewportWidth(width: number) {
  return jest.replaceProperty(window, 'innerWidth', width);
}

function SampleCard() {
  const openPreview = useShowcasePreview();
  return (
    <>
      <button onClick={() => openPreview('showcase-22')}>
        민준이의 첫 초대 미리보기
      </button>
      <button onClick={() => openPreview('showcase-44')}>
        마지막 초대장 미리보기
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

  it('기존 카드에서 새 컬렉션으로 이동하고 첫 카드로 순환한다', async () => {
    const viewport = setViewportWidth(DESKTOP_VIEWPORT);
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
      expectCurrentInvitation('비단에 담은 첫돌', 'showcase-25');
      await user.click(screen.getByRole('button', { name: '미리보기 닫기' }));
      await user.click(
        screen.getByRole('button', { name: '마지막 초대장 미리보기' })
      );
      expectCurrentInvitation('정갈한 혼례 초대', 'showcase-44');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('샴페인 가든 브런치', 'showcase-45');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('시티 호텔 파자마 파티', 'showcase-46');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('화이트 리본 티파티', 'showcase-47');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('포레 온실 브런치 샤워', 'showcase-50');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('빛이 머문 방', 'showcase-51');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('토요일의 긴 점심', 'showcase-52');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('금요일 밤, 와인과 재즈', 'showcase-53');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('새 집의 첫 저녁', 'showcase-54');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('연무장길 오프닝 나이트', 'showcase-55');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('손의 시간, 도자', 'showcase-56');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('한남동 살롱 북토크', 'showcase-57');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('12월의 마지막 병', 'showcase-60');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('아듀 2026', 'showcase-61');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('새해 첫 브런치', 'showcase-62');
      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expectCurrentInvitation('클래식 모먼트', 'showcase-0');
    } finally {
      viewport.restore();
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

  it('1340px 미만에서는 링크 복사 CTA와 PC 제작 안내·신뢰 문구를 보여준다', async () => {
    const viewport = setViewportWidth(MOBILE_VIEWPORT);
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

      expect(
        screen.getAllByRole('button', { name: '이 디자인 링크 복사' })
      ).toHaveLength(1);
      expect(
        screen.getByText('PC에서 링크를 열어 제작할 수 있어요')
      ).toBeVisible();
      expect(screen.getByText('제작비 0원 · 광고·워터마크 없음')).toBeVisible();
      expect(
        screen.queryByRole('link', { name: '이 템플릿으로 시작하기' })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: '이거 쓸래요' })
      ).not.toBeInTheDocument();
    } finally {
      viewport.restore();
    }
  });

  it('사이드바가 펴지는 800px 이상 1340px 미만에서도 링크 복사로 안내한다', async () => {
    const viewport = setViewportWidth(1200);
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

      expect(
        screen.getAllByRole('button', { name: '이 디자인 링크 복사' })
      ).toHaveLength(1);
      expect(
        screen.getByText('PC에서 링크를 열어 제작할 수 있어요')
      ).toBeVisible();
    } finally {
      viewport.restore();
    }
  });

  it('링크 복사를 누르면 편집기 주소를 클립보드에 담고 완료를 알린다', async () => {
    const viewport = setViewportWidth(MOBILE_VIEWPORT);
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
      await user.click(
        screen.getByRole('button', { name: '이 디자인 링크 복사' })
      );

      expect(await navigator.clipboard.readText()).toBe(
        `${window.location.origin}/editor?template=showcase-22`
      );
      expect(
        screen.getByRole('button', { name: '링크 복사 완료' })
      ).toBeVisible();
      expect(
        screen.getByText(/이 디자인 링크를 복사했어요/)
      ).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: '다음 초대장' }));
      expect(
        screen.getByRole('button', { name: '이 디자인 링크 복사' })
      ).toBeVisible();
      expect(navigator.clipboard.readText()).resolves.toBe(
        `${window.location.origin}/editor?template=showcase-22`
      );
    } finally {
      viewport.restore();
    }
  });

  it('클립보드에 담지 못하면 다시 시도하도록 안내한다', async () => {
    const viewport = setViewportWidth(MOBILE_VIEWPORT);
    try {
      const user = userEvent.setup();
      jest
        .spyOn(navigator.clipboard, 'writeText')
        .mockRejectedValue(new Error('clipboard-denied'));
      render(
        <ShowcasePreviewProvider>
          <SampleCard />
        </ShowcasePreviewProvider>
      );
      await user.click(
        screen.getByRole('button', { name: '민준이의 첫 초대 미리보기' })
      );
      await user.click(
        screen.getByRole('button', { name: '이 디자인 링크 복사' })
      );

      expect(
        await screen.findByText('링크를 복사하지 못했어요. 다시 눌러 주세요.')
      ).toBeVisible();
      expect(
        screen.getByRole('button', { name: '이 디자인 링크 복사' })
      ).toBeVisible();
    } finally {
      viewport.restore();
    }
  });

  it('1340px 이상에서는 기존 이 템플릿으로 시작하기 링크를 그대로 둔다', async () => {
    const viewport = setViewportWidth(DESKTOP_VIEWPORT);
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

      expect(
        screen.getByRole('link', { name: '이 템플릿으로 시작하기' })
      ).toHaveAttribute('href', '/editor?template=showcase-22');
      expect(
        screen.queryByRole('button', { name: '이 디자인 링크 복사' })
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText('PC에서 링크를 열어 제작할 수 있어요')
      ).not.toBeInTheDocument();
    } finally {
      viewport.restore();
    }
  });

  it('창 너비가 1340px 아래로 줄면 링크 복사 안내로 바꾼다', async () => {
    const viewport = setViewportWidth(DESKTOP_VIEWPORT);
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
      expect(
        screen.getByRole('link', { name: '이 템플릿으로 시작하기' })
      ).toBeVisible();

      viewport.replaceValue(MOBILE_VIEWPORT);
      fireEvent(window, new Event('resize'));

      expect(
        screen.getByRole('button', { name: '이 디자인 링크 복사' })
      ).toBeVisible();
      expect(
        screen.queryByRole('link', { name: '이 템플릿으로 시작하기' })
      ).not.toBeInTheDocument();
    } finally {
      viewport.restore();
    }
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
