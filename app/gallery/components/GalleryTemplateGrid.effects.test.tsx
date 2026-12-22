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
import { SHOWCASE_AMBIENT_ATTRIBUTE } from '@/features/showcase/components/showcaseAmbientPreview';
import {
  INVITATION_OPENINGS,
  type InvitationOpening,
} from '@/shared/utils/invitationOpenings';
import { SHOWCASE_PHOTOS } from '@/shared/data/showcaseImages';
import { showcaseEventDate } from '@/shared/data/showcaseSchedule';
import { formatExampleDateForIso } from '@/shared/data/invitationTemplates/posterDate';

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

async function selectEffect(
  user: ReturnType<typeof userEvent.setup>,
  selector: HTMLElement,
  label: string
) {
  await user.click(selector);
  const list = screen.getByRole('listbox', {
    name: selector.getAttribute('aria-label')!,
  });
  await user.click(
    within(list).getByRole('option', {
      name: name => name === label || name === `${label} · 추천`,
    })
  );
}

async function expectSelectedEffect(
  user: ReturnType<typeof userEvent.setup>,
  selector: HTMLElement,
  label: string,
  recommended = false
) {
  await user.click(selector);
  const list = screen.getByRole('listbox', {
    name: selector.getAttribute('aria-label')!,
  });
  const selected = within(list).getByRole('option', { selected: true });
  expect(
    within(list).getByRole('option', {
      name: name =>
        recommended
          ? name === `${label} · 추천`
          : name === label || name === `${label} · 추천`,
    })
  ).toBe(selected);
  await user.keyboard('{Escape}');
  expect(selector).toHaveAttribute('aria-expanded', 'false');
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
    ['firstBirthday', '비단에 담은 첫돌', 'gift', 'showcase-25'],
    ['wedding', '어반 모노크롬', 'polaroid', 'showcase-1'],
  ])(
    '%s 추천 오프닝이 자동 재생되고 끝나면 다시 체험할 수 있다',
    async (category, name, opening, id) => {
      const user = userEvent.setup();
      const preview = within(await openPreview(user, category, name));
      const frame = preview.getByTitle(`${name} 초대장 내용`);
      const selector = preview.getByRole('combobox', { name: '오프닝' });
      const root = mockPreviewScroll(frame, 200);

      await expectSelectedEffect(
        user,
        selector,
        INVITATION_OPENINGS[opening as InvitationOpening].label,
        true
      );
      expect(
        screen.queryByRole('dialog', { name: '초대장 오프닝' })
      ).toBeNull();
      await user.click(preview.getByRole('button', { name: '재생하기' }));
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
    const selector = preview.getByRole('combobox', { name: '오프닝' });

    await selectEffect(user, selector, INVITATION_OPENINGS.ribbon.label);
    await user.click(preview.getByRole('button', { name: '재생하기' }));
    await waitFor(() => expect(mountOpeningPlayer).toHaveBeenCalledTimes(1));
    finishCanvasPreview();

    await selectEffect(user, selector, INVITATION_OPENINGS.envelope.label);
    await user.click(preview.getByRole('button', { name: '재생하기' }));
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
    [
      'wedding',
      '클래식 모먼트',
      'gift',
      '민성 · 아현',
      'The Beginning of Forever',
    ],
    ['firstBirthday', '비단에 담은 첫돌', 'ribbon', '민준', '첫돌 잔치'],
  ])(
    '%s 템플릿에서 다른 오프닝을 골라도 실제 행사 문구를 사용한다',
    async (category, name, kind, posterTitle, posterOccasion) => {
      const user = userEvent.setup();
      const preview = within(await openPreview(user, category, name));

      await selectEffect(
        user,
        preview.getByRole('combobox', { name: '오프닝' }),
        INVITATION_OPENINGS[kind as InvitationOpening].label
      );
      await user.click(preview.getByRole('button', { name: '재생하기' }));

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

    const ambient = preview.getByRole('combobox', { name: '배경' });
    await selectEffect(user, ambient, '눈송이');
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'snow');
    expect(root.scrollTop).toBe(200);
    expect(preview.getByTitle('커피 감각 연구소 초대장 내용')).toBe(frame);

    await selectEffect(user, ambient, '없음');
    expect(root).toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE, 'none');

    await selectEffect(user, ambient, '템플릿 기본');
    expect(root).not.toHaveAttribute(SHOWCASE_AMBIENT_ATTRIBUTE);
    expect(frame).toHaveAttribute('src', '/showcase/showcase-40');
  });

  it('오프닝, 배경, 재생 순서로 이동하며 두 효과를 독립적으로 고른다', async () => {
    const user = userEvent.setup();
    const preview = within(await openPreview(user, 'wedding', '클래식 모먼트'));
    const controls = within(
      preview.getByRole('group', { name: '초대장 효과 체험' })
    );
    const opening = controls.getByRole('combobox', { name: '오프닝' });
    const background = controls.getByRole('combobox', { name: '배경' });
    const play = controls.getByRole('button', { name: '재생하기' });
    expect(controls.getAllByRole('combobox')).toEqual([opening, background]);
    expect(controls.queryByText('시그니처 조합')).toBeNull();
    expect(controls.queryByText('배경·조합')).toBeNull();

    await selectEffect(user, opening, INVITATION_OPENINGS.direct.label);
    await selectEffect(user, background, '오로라');
    await expectSelectedEffect(user, opening, INVITATION_OPENINGS.direct.label);
    expect(play).toHaveAttribute('aria-disabled', 'true');
    await selectEffect(user, opening, INVITATION_OPENINGS.ribbon.label);
    await expectSelectedEffect(user, background, '오로라');
    await user.tab({ shift: true });
    expect(opening).toHaveFocus();
    await user.tab();
    expect(background).toHaveFocus();
    await user.tab();
    expect(play).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(opening).toBeDisabled();
    expect(background).toBeDisabled();
    await waitFor(() => expect(mountOpeningPlayer).toHaveBeenCalledTimes(1));
    finishCanvasPreview();
    expect(controls.getByRole('button', { name: '다시 보기' })).toHaveFocus();
    expect(background).toBeEnabled();
  });

  it('콩이의 생일 촛불과 우편 초대장은 반려견 표지의 공개 사진과 시간을 쓴다', async () => {
    const user = userEvent.setup();
    const preview = within(
      await openPreview(user, 'birthday', '콩이의 첫 생일')
    );
    const opening = preview.getByRole('combobox', { name: '오프닝' });
    await expectSelectedEffect(
      user,
      opening,
      INVITATION_OPENINGS.birthdayCandle.label
    );
    await user.click(preview.getByRole('button', { name: '재생하기' }));

    await waitFor(() =>
      expect(jest.mocked(mountOpeningPlayer).mock.lastCall?.[2]).toMatchObject({
        kind: 'birthdayCandle',
        posterOccasion: '콩이의 첫 생일',
        posterDate: formatExampleDateForIso(
          '2026.12.20 · 17:00',
          showcaseEventDate()
        ),
        posterNames: [],
        photoUrl: SHOWCASE_PHOTOS.petCover,
      })
    );

    finishCanvasPreview();
    expect(opening).toBeEnabled();
    await selectEffect(user, opening, INVITATION_OPENINGS.birthdayPost.label);
    await user.click(preview.getByRole('button', { name: '재생하기' }));

    await waitFor(() =>
      expect(jest.mocked(mountOpeningPlayer).mock.lastCall?.[2]).toMatchObject({
        kind: 'birthdayPost',
        posterTitle: '콩이의 첫 생일',
        posterNames: [],
        posterUrl: '/showcase/showcase-68/poster',
        stampCrop: { x: 28.5 / 375, width: 318 / 375 },
      })
    );
  });
});
