import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import { mountOpeningPlayer } from '@/components/organisms/visualEffects/openings/openingPlayer';
import {
  SHOWCASE_AMBIENT_ATTRIBUTE,
  SHOWCASE_AMBIENT_MOTION_ATTRIBUTE,
} from '@/features/showcase/components/showcaseAmbientPreview';

import GalleryTemplateGrid from './GalleryTemplateGrid';

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useSearchParams: jest.fn(),
}));

jest.mock(
  '@/components/organisms/visualEffects/openings/openingPlayer',
  () => ({
    mountOpeningPlayer: jest.fn(),
  })
);

async function openPreview(
  user: ReturnType<typeof userEvent.setup>,
  category: string,
  name: string
) {
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams({ category }) as ReadonlyURLSearchParams
    );
  render(<GalleryTemplateGrid />);
  await user.click(screen.getByRole('button', { name }));
  await user.click(screen.getByRole('button', { name: '디자인 미리보기' }));
  return screen.getByRole('dialog', { name });
}

function mockPreviewScroll(frame: HTMLElement, scrollTop: number) {
  const frameDocument = (frame as HTMLIFrameElement).contentDocument!;
  const root =
    frameDocument.documentElement ??
    frameDocument.appendChild(frameDocument.createElement('html'));
  Object.defineProperty(frameDocument, 'scrollingElement', { value: root });
  Object.defineProperty(root, 'scrollTo', {
    value: ({ top }: { top?: number }) => {
      root.scrollTop = top ?? root.scrollTop;
    },
  });
  root.scrollTop = scrollTop;
  return root;
}

function finishCanvasPreview() {
  act(() => jest.mocked(mountOpeningPlayer).mock.lastCall![4]());
}

describe('갤러리 초대장 효과 체험', () => {
  beforeEach(() => {
    jest
      .mocked(mountOpeningPlayer)
      .mockClear()
      .mockImplementation((_stage, _canvas, _options, onReady) => {
        onReady();
        return { dispose: jest.fn() };
      });
    HTMLElement.prototype.scrollIntoView = jest.fn();
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it.each([
    ['wedding', '정갈한 혼례 초대', 'ribbon', 'showcase-44'],
    ['firstBirthday', '비단에 담은 첫돌', 'gift', 'showcase-25'],
  ])(
    '%s 추천 오프닝이 자동 재생되고 끝나면 다시 체험할 수 있다',
    async (category, name, opening, id) => {
      const user = userEvent.setup();
      const preview = within(await openPreview(user, category, name));
      const frame = preview.getByTitle(`${name} 초대장 내용`);
      const selector = preview.getByRole('combobox', { name: '오프닝 효과' });
      const root = mockPreviewScroll(frame, 200);

      expect(selector).toHaveValue(opening);
      expect(
        within(selector).getByRole('option', { selected: true })
      ).toHaveTextContent('추천');
      expect(
        screen.queryByRole('dialog', { name: '초대장 오프닝' })
      ).toBeNull();
      await user.click(preview.getByRole('button', { name: '오프닝 체험' }));
      expect(root.scrollTop).toBe(0);

      const intro = within(
        screen.getByRole('dialog', { name: '초대장 오프닝' })
      );
      await waitFor(() => expect(mountOpeningPlayer).toHaveBeenCalledTimes(1));
      expect(intro.queryByRole('button')).not.toBeInTheDocument();
      finishCanvasPreview();
      expect(
        screen.queryByRole('dialog', { name: '초대장 오프닝' })
      ).toBeNull();
      expect(preview.getByRole('button', { name: '다시 보기' })).toHaveFocus();
      expect(preview.getByTitle(`${name} 초대장 내용`)).toBe(frame);
      expect(frame).toHaveAttribute('src', `/showcase/${id}`);
      expect(
        preview.getByRole('link', { name: '이 템플릿으로 시작하기' })
      ).toHaveAttribute('href', `/editor?template=${id}`);

      root.scrollTop = 200;
      await user.click(preview.getByRole('button', { name: '다시 보기' }));
      expect(root.scrollTop).toBe(0);
      await waitFor(() => expect(mountOpeningPlayer).toHaveBeenCalledTimes(2));
      finishCanvasPreview();
      expect(
        screen.queryByRole('dialog', { name: '초대장 오프닝' })
      ).toBeNull();
      expect(preview.getByTitle(`${name} 초대장 내용`)).toBe(frame);
    }
  );

  it('추천 효과가 있어도 봉투와 다른 오프닝을 골라서 확인할 수 있다', async () => {
    const user = userEvent.setup();
    const preview = within(
      await openPreview(user, 'firstBirthday', '비단에 담은 첫돌')
    );
    const selector = preview.getByRole('combobox', { name: '오프닝 효과' });

    await user.selectOptions(selector, 'ribbon');
    await user.click(preview.getByRole('button', { name: '오프닝 체험' }));
    await waitFor(() => expect(mountOpeningPlayer).toHaveBeenCalledTimes(1));
    finishCanvasPreview();

    await user.selectOptions(selector, 'envelope');
    await user.click(preview.getByRole('button', { name: '오프닝 체험' }));
    const envelope = preview.getByRole('dialog', { name: '봉투 오프닝' });
    expect(within(envelope).queryByRole('button')).not.toBeInTheDocument();
    fireEvent.animationEnd(envelope);
    expect(envelope).not.toBeInTheDocument();
    expect(preview.getByRole('button', { name: '다시 보기' })).toHaveFocus();
  });

  it.each([
    [
      'seminar',
      '커피 감각 연구소',
      'ribbon',
      '한 잔을 읽는 세 가지 감각',
      '세미나',
    ],
    [
      'seminar',
      '커피 감각 연구소',
      'gift',
      '한 잔을 읽는 세 가지 감각',
      '세미나',
    ],
    ['wedding', '정갈한 혼례 초대', 'gift', '민서와 지훈', '결혼식'],
    ['firstBirthday', '비단에 담은 첫돌', 'ribbon', '민준', '첫돌 잔치'],
  ])(
    '%s 템플릿에서 다른 오프닝을 골라도 실제 행사 문구를 사용한다',
    async (category, name, kind, posterTitle, posterOccasion) => {
      const user = userEvent.setup();
      const preview = within(await openPreview(user, category, name));

      await user.selectOptions(
        preview.getByRole('combobox', { name: '오프닝 효과' }),
        kind
      );
      await user.click(preview.getByRole('button', { name: '오프닝 체험' }));

      await waitFor(() => {
        expect(
          jest.mocked(mountOpeningPlayer).mock.lastCall?.[2]
        ).toMatchObject({
          kind,
          posterTitle,
          posterOccasion,
        });
      });
    }
  );

  it('본문을 다시 불러오지 않고 배경을 바꾸거나 템플릿 기본 효과로 복원한다', async () => {
    const user = userEvent.setup();
    const preview = within(
      await openPreview(user, 'seminar', '커피 감각 연구소')
    );
    const frame = preview.getByTitle('커피 감각 연구소 초대장 내용');
    const root = mockPreviewScroll(frame, 200);
    fireEvent.load(frame);

    await user.click(preview.getByRole('button', { name: '배경·조합' }));
    const ambient = preview.getByRole('combobox', { name: '배경 효과' });
    await user.selectOptions(ambient, 'snow');
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'snow');
    expect(root.scrollTop).toBe(200);
    expect(preview.getByTitle('커피 감각 연구소 초대장 내용')).toBe(frame);

    await user.selectOptions(
      ambient,
      within(ambient).getByRole('option', { name: '없음' })
    );
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'none');

    await user.selectOptions(
      ambient,
      within(ambient).getByRole('option', { name: '템플릿 기본' })
    );
    expect(root).not.toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
    expect(frame).toHaveAttribute('src', '/showcase/showcase-40');
  });

  it('배경·조합 패널을 키보드로 열고 닫으며 오프닝 재생을 시작하면 패널을 닫는다', async () => {
    const user = userEvent.setup();
    const preview = within(
      await openPreview(user, 'wedding', '정갈한 혼례 초대')
    );
    const toggle = preview.getByRole('button', { name: '배경·조합' });
    const panel = document.getElementById(
      toggle.getAttribute('aria-controls')!
    );

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    expect(
      preview.queryByRole('combobox', { name: '시그니처 조합' })
    ).toBeNull();

    toggle.focus();
    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');
    const preset = preview.getByRole('combobox', { name: '시그니처 조합' });
    const background = preview.getByRole('combobox', { name: '배경 효과' });
    const opening = preview.getByRole('combobox', { name: '오프닝 효과' });
    for (const select of [opening, preset, background]) {
      expect(select).toHaveClass('animated-select');
    }
    await user.tab();
    expect(preset).toHaveFocus();
    await user.tab({ shift: true });

    await user.keyboard(' ');
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    expect(preview.queryByRole('combobox', { name: '배경 효과' })).toBeNull();

    await user.keyboard('{Enter}');
    await user.click(preview.getByRole('button', { name: '오프닝 체험' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    await waitFor(() => expect(mountOpeningPlayer).toHaveBeenCalledTimes(1));
    finishCanvasPreview();
    expect(preview.getByRole('button', { name: '다시 보기' })).toHaveFocus();
  });

  it('콩이의 생일 촛불과 우편 초대장은 반려견 표지의 공개 사진과 시간을 쓴다', async () => {
    const user = userEvent.setup();
    const preview = within(
      await openPreview(user, 'birthday', '콩이의 첫 생일')
    );
    const opening = preview.getByRole('combobox', { name: '오프닝 효과' });
    expect(opening).toHaveValue('birthdayCandle');
    await user.click(preview.getByRole('button', { name: '오프닝 체험' }));

    await waitFor(() =>
      expect(jest.mocked(mountOpeningPlayer).mock.lastCall?.[2]).toMatchObject({
        kind: 'birthdayCandle',
        posterOccasion: '콩이의 첫 생일',
        posterDate: '2026.12.20 · 17:00',
        posterNames: [],
        photoUrl: '/images/showcase/dog-cover.webp',
      })
    );

    finishCanvasPreview();
    expect(opening).toBeEnabled();
    await user.selectOptions(opening, 'birthdayPost');
    await user.click(preview.getByRole('button', { name: '오프닝 체험' }));

    await waitFor(() =>
      expect(jest.mocked(mountOpeningPlayer).mock.lastCall?.[2]).toMatchObject({
        kind: 'birthdayPost',
        posterTitle: '콩이의 첫 생일',
        posterNames: [],
        posterUrl: '/templates/thumbnails/birthday_14.webp',
        stampCrop: { x: 28.5 / 375, width: 318 / 375 },
      })
    );
  });

  it('시그니처 조합은 선택한 뒤에만 적용되며 배경을 직접 선택하면 조합 표시를 지운다', async () => {
    const user = userEvent.setup();
    const preview = within(
      await openPreview(user, 'seminar', '커피 감각 연구소')
    );
    const frame = preview.getByTitle(/초대장 내용/);
    const root = mockPreviewScroll(frame, 0);
    fireEvent.load(frame);
    await user.click(preview.getByRole('button', { name: '배경·조합' }));
    const preset = preview.getByRole('combobox', { name: '시그니처 조합' });

    expect(preset).toHaveValue('');
    await user.selectOptions(preset, 'softFocus');
    expect(preview.getByRole('combobox', { name: '오프닝 효과' })).toHaveValue(
      'dreamBlur'
    );
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'bokeh');
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_MOTION_ATTRIBUTE);
    await user.selectOptions(
      preview.getByRole('combobox', { name: '배경 효과' }),
      'aurora'
    );
    expect(preset).toHaveValue('');
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'aurora');
    expect(root).not.toHaveAttribute(SHOWCASE_AMBIENT_MOTION_ATTRIBUTE);
  });
});
