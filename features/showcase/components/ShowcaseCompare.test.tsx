import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ShowcasePreviewProvider, {
  useShowcasePreview,
} from './ShowcasePreviewProvider';

function Sample() {
  const show = useShowcasePreview();
  return (
    <button type="button" onClick={() => show('showcase-0')}>
      테스트 표지
    </button>
  );
}

async function open(ids = ['showcase-0', 'showcase-1', 'showcase-2']) {
  const user = userEvent.setup();
  render(
    <ShowcasePreviewProvider invitationIds={ids}>
      <Sample />
    </ShowcasePreviewProvider>
  );
  await user.click(screen.getByRole('button', { name: '테스트 표지' }));
  return user;
}

const launch = () => screen.getByRole('button', { name: /^표지 비교,/ });
const comparison = () => screen.getByRole('dialog', { name: '표지 비교' });
const preview = () => screen.getByRole('dialog', { name: '클래식 모먼트' });

describe('표지 비교', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
  });

  it('목록을 열기 전에는 표지를 불러오지 않고, 둘러보거나 취소해도 현재 문서를 유지한다', async () => {
    const user = await open();
    const frame = screen.getByTitle('클래식 모먼트 초대장 내용');
    expect(preview().querySelector('figure img')).toBeNull();
    expect(launch()).toHaveAccessibleName(/1 \/ 3/);
    await user.click(launch());
    const dialog = comparison();
    const choices = within(dialog).getAllByRole('radio');
    expect(choices).toHaveLength(2);
    expect(choices[0]).toBeChecked();
    await user.click(choices[1]);
    expect(choices[1]).toBeChecked();
    expect(dialog.querySelectorAll('figure img')[1]).toHaveAttribute(
      'src',
      '/showcase/showcase-2/poster'
    );
    expect(preview().querySelectorAll('iframe')).toHaveLength(1);
    expect(frame).toHaveAttribute('src', '/showcase/showcase-0');
    fireEvent(dialog, new Event('cancel', { bubbles: true, cancelable: true }));
    expect(dialog).not.toHaveAttribute('open');
    expect(launch()).toHaveFocus();
    expect(screen.getByTitle('클래식 모먼트 초대장 내용')).toBe(frame);
  });

  it('보기로 확정하면 편집 링크도 바뀌며 이전 표지를 다시 비교할 수 있다', async () => {
    const user = await open();
    await user.click(launch());
    await user.click(within(comparison()).getAllByRole('radio')[1]);
    await user.click(
      within(comparison()).getByRole('button', { name: /보기$/ })
    );
    expect(launch()).toHaveAccessibleName(/3 \/ 3/);
    expect(screen.getByRole('link', { name: '이거 쓸래요' })).toHaveAttribute(
      'href',
      '/editor?template=showcase-2'
    );
    await user.click(launch());
    expect(
      within(comparison()).getByRole('radio', { name: '클래식 모먼트' })
    ).toBeChecked();
    await user.click(screen.getByRole('button', { name: '표지 비교 닫기' }));
    await user.click(screen.getByRole('button', { name: '이전 초대장' }));
    await user.click(launch());
    expect(within(comparison()).getAllByRole('radio')[1]).toBeChecked();
  });

  it('두 디자인만 있으면 선택 목록 없이 나란히 본다', async () => {
    const user = await open(['showcase-0', 'showcase-2']);
    await user.click(launch());
    expect(comparison().querySelectorAll('figure img')).toHaveLength(2);
    expect(
      within(comparison()).queryByRole('radiogroup')
    ).not.toBeInTheDocument();
  });

  it('한 장만 있으면 비교와 넘기기를 제공하지 않는다', async () => {
    await open(['showcase-0']);
    expect(
      within(preview()).queryByRole('button', { name: /^표지 비교/ })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '이전 초대장' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '다음 초대장' })).toBeDisabled();
  });
});
