import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';

import GuestRenderer from '@/app/guest/[id]/components/GuestRenderer';
import { SHOWCASE_AMBIENT_ATTRIBUTE } from '@/features/showcase/components/showcaseAmbientPreview';
import { getShowcaseBgmItem } from '@/shared/data/showcaseBgm';
import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import { SHOWCASE_ACTION_CLASS_NAME } from '@/features/showcase/components/showcaseActionStyles';

import { buildShowcaseDocumentProps } from './buildShowcaseDocumentProps';
import ShowcaseDocument from './ShowcaseDocument';
import styles from './ShowcaseDocument.module.css';

jest.mock('@/app/guest/[id]/components/GuestRenderer', () => ({
  __esModule: true,
  default: jest.fn(() => <p>편집 가능한 초대장 본문</p>),
}));

let mockEmbedded = false;
jest.mock('./isEmbeddedShowcasePreview', () => ({
  useEmbeddedShowcasePreview: () => mockEmbedded,
}));

beforeEach(() => {
  jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
  mockEmbedded = false;
  document.documentElement.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
});

describe('디자인마다 바로 읽을 수 있는 초대장', () => {
  it.each([
    ['showcase-77', 'Window Seat', true],
    ['showcase-78', 'Soap Bubbles', true],
    ['showcase-86', 'Tangerine Club', false],
    ['showcase-88', 'Half a Step', false],
  ] as const)(
    '%s에서 버튼을 눌러 선택된 음악을 듣고 멈춘다',
    (id, title, embedded) => {
      mockEmbedded = embedded;
      const design = SHOWCASE_INVITATIONS.find(item => item.id === id)!;
      const { container } = render(
        <ShowcaseDocument {...buildShowcaseDocumentProps(design)} />
      );
      const audio = container.querySelector('audio')!;
      expect(audio).not.toHaveAttribute('src');
      expect(audio.play).not.toHaveBeenCalled();
      const play = screen.getByRole('button', { name: '배경음악 켜기' });
      const toolbar = screen.getByRole('group', { name: '초대장 보기 설정' });
      expect(within(toolbar).getAllByRole('button')).toEqual([
        screen.getByRole('button', { name: '큰 글씨로 보기' }),
        play,
      ]);
      expect(within(play).getByText(title)).not.toBeVisible();
      expect(play).toHaveClass('h-11', 'w-11');
      expect(play).toHaveAccessibleDescription(title);
      fireEvent.click(play);
      fireEvent(audio, new Event('canplay'));
      expect(audio).toHaveAttribute('src', getShowcaseBgmItem(id)!.src);
      expect(audio.preload).toBe('auto');
      expect(audio.loop).toBe(true);
      expect(audio.play).toHaveBeenCalledTimes(1);
      jest.mocked(audio.pause).mockClear();
      fireEvent.click(screen.getByRole('button', { name: '배경음악 끄기' }));
      expect(audio.pause).toHaveBeenCalled();
    }
  );

  it('편지 쓰는 겨울 표지는 그대로 두고 본문 글씨 크기만 전환한다', () => {
    const design = SHOWCASE_INVITATIONS.find(
      item => item.name === '편지 쓰는 겨울'
    )!;
    render(
      <ShowcaseDocument {...buildShowcaseDocumentProps(design)} />
    );
    const poster = screen.getByRole('img', {
      name: '편지 쓰는 겨울 표지 미리보기',
    });
    const toggle = screen.getByRole('button', { name: '큰 글씨로 보기' });

    for (const largeText of [true, false]) {
      fireEvent.click(toggle);
      expect(toggle).not.toHaveAttribute('aria-pressed');
      expect(toggle).toHaveAccessibleName(
        largeText ? '기본 글씨로 보기' : '큰 글씨로 보기'
      );
      expect(jest.mocked(GuestRenderer).mock.lastCall?.[0].largeText).toBe(
        largeText
      );
      expect(poster).toBeVisible();
      expect(poster.closest('header')).toHaveClass(styles.poster);
      expect(
        screen.queryByRole('button', { name: '원본 표지 확대' })
      ).toBeNull();
      fireEvent.click(poster);
      expect(screen.queryByRole('dialog')).toBeNull();
    }
  });

  it.each([0, 1, 4, 12, 18, 20, 22])(
    '디자인 %i는 공통 봉투 모션 없이 고유 표지와 본문을 바로 보여준다',
    index => {
      const design = SHOWCASE_INVITATIONS[index];
      render(
        <ShowcaseDocument {...buildShowcaseDocumentProps(design)} />
      );
      expect(
        screen.getByRole('img', { name: `${design.name} 표지 미리보기` })
      ).toBeVisible();
      expect(screen.getByText('편집 가능한 초대장 본문')).toBeVisible();
      expect(
        screen.queryByRole('dialog', { name: '봉투 오프닝' })
      ).not.toBeInTheDocument();
    }
  );

  it('독립형 미리보기는 고정 글래스 제작 링크 하나만 제공한다', () => {
    const { container } = render(
      <ShowcaseDocument {...buildShowcaseDocumentProps(SHOWCASE_INVITATIONS[3])} />
    );
    const design = SHOWCASE_INVITATIONS[3];
    const action = screen.getByRole('link', { name: '이 디자인으로 만들기' });
    const dock = screen.getByRole('region', { name: '템플릿 제작' });

    expect(action).toHaveAttribute(
      'href',
      `/editor?template=${encodeURIComponent(design.id)}`
    );
    expect(action).toHaveClass(...SHOWCASE_ACTION_CLASS_NAME.split(/\s+/));
    expect(screen.getAllByRole('link', { name: '이 디자인으로 만들기' })).toHaveLength(
      1
    );
    expect(screen.queryByRole('button', { name: '이 디자인으로 만들기' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(dock).toHaveAttribute('data-showcase-action-dock', '');
    expect(dock.style.getPropertyValue('--showcase-dock-background')).toBe(
      design.palette[0]
    );
    expect(container.querySelector('article')).toHaveClass(styles.standalone);
  });

  it('홈과 갤러리 링크는 고정 제작 바 밖의 디자인 예시 푸터에 둔다', () => {
    const design = SHOWCASE_INVITATIONS[3];
    render(
      <ShowcaseDocument {...buildShowcaseDocumentProps(design)} />
    );
    expect(screen.getByRole('link', { name: '홈' })).toHaveAttribute(
      'href',
      '/'
    );
    const galleryLink = screen.getByRole('link', { name: '갤러리' });
    expect(galleryLink).toHaveAttribute('href', '/gallery');
    expect(screen.getByText(/디자인 예시/).closest('footer')).toContainElement(
      galleryLink
    );
    const homeLink = screen.getByRole('link', { name: '홈' });
    expect(homeLink.closest('[data-showcase-action-dock]')).toBeNull();
    expect(galleryLink.closest('[data-showcase-action-dock]')).toBeNull();
  });

  it('미리보기 iframe에는 고정 바, 독립형 링크, 여백을 넣지 않는다', () => {
    mockEmbedded = true;
    const design = SHOWCASE_INVITATIONS[3];
    const { container } = render(
      <ShowcaseDocument {...buildShowcaseDocumentProps(design)} />
    );
    expect(
      screen.queryByRole('region', { name: '템플릿 제작' })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '이 디자인으로 만들기' })).toBeNull();
    expect(screen.queryByRole('link', { name: '홈' })).toBeNull();
    expect(screen.queryByRole('link', { name: '갤러리' })).toBeNull();
    expect(screen.getByText(/디자인 예시/)).toBeVisible();
    expect(container.querySelector('article')).not.toHaveClass(
      styles.standalone
    );
  });

  it('갤러리에서 고른 배경 효과를 바로 반영하고 기본 효과를 다시 적용한다', async () => {
    mockEmbedded = true;
    const design = SHOWCASE_INVITATIONS[0];
    const props = buildShowcaseDocumentProps(design);
    render(<ShowcaseDocument {...props} />);

    document.documentElement.setAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'snow');
    await waitFor(() => {
      const { bulkData } = jest.mocked(GuestRenderer).mock.lastCall![0];
      expect(bulkData.invitationEffects).toMatchObject({
        ambientScope: 'screen',
        ambientEffect: 'snow',
      });
    });

    document.documentElement.removeAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
    await waitFor(() => {
      expect(jest.mocked(GuestRenderer).mock.lastCall![0].bulkData).toBe(
        props.bulkData
      );
    });
  });

  it('사진 팝업에서 누른 Escape가 바깥 미리보기까지 닫지 않게 한다', () => {
    const design = SHOWCASE_INVITATIONS[0];
    render(
      <ShowcaseDocument {...buildShowcaseDocumentProps(design)} />
    );
    const popup = document.createElement('div');
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-modal', 'true');
    document.body.appendChild(popup);
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    popup.remove();
  });

  it('템플릿 전체 목록을 브라우저 코드로 가져오지 않는다', () => {
    const catalogs = [
      '@/shared/data/showcaseInvitations',
      '@/shared/data/invitationTemplates/catalog',
    ];
    jest.isolateModules(() => {
      for (const path of catalogs) {
        jest.doMock(path, () => {
          throw new Error(`${path}가 브라우저 번들에 포함된다`);
        });
      }
      expect(() => jest.requireActual('./ShowcaseDocument')).not.toThrow();
    });
    for (const path of catalogs) jest.dontMock(path);
  });
});
