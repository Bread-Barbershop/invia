import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FAQ_ITEMS } from '../data';

import FaqContent from './FaqContent';

jest.mock(
  '@/features/contact/components/ContactEmailActions',
  () => () => null
);

function prepare() {
  const user = userEvent.setup();
  render(<FaqContent />);
  const input = screen.getByRole('searchbox', { name: 'FAQ 검색' });
  const button = (name: string | RegExp) =>
    screen.getByRole('button', { name });
  const query = (value: string) =>
    fireEvent.change(input, { target: { value } });
  return { user, input, button, query };
}

describe('자주 묻는 질문', () => {
  it('첫 답변에서 빈 초대장과 갤러리 디자인의 로그인 시점을 구분한다', () => {
    const { button, query } = prepare();
    expect(button(/로그인 없이 어디까지/)).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByText(/빈 초대장/)).toHaveTextContent(
      /갤러리에서 고른 디자인으로 편집을 시작하거나.*Google 로그인/
    );
    query('비회원');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByText(/하객도/)).toHaveTextContent(/공개 링크/);
  });

  it('주요 질문만 보일 때도 전체 질문을 검색하고 나머지 질문을 펼칠 수 있다', async () => {
    const { user, button, query } = prepare();
    expect(screen.getAllByRole('article')).toHaveLength(5);
    query('저장소 공간');
    expect(button(/저장소 공간이 부족/)).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await user.click(button('검색어 지우기'));
    await user.click(button(/개 더 보기/));
    expect(screen.getAllByRole('article')).toHaveLength(FAQ_ITEMS.length);
  });

  it('기기 보관과 계정에 저장하는 방법을 구분해 안내한다', () => {
    const { button, query } = prepare();
    query('기기 보관 드라이브');
    expect(button(/기기 보관.*저장/)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/이 브라우저에만/)).toHaveTextContent(
      /나의 저장소/
    );
  });

  it('기기 별칭으로 찾은 답변은 바로 보이고, 접었다가 다시 열 수 있다', async () => {
    const { user, button, query } = prepare();
    expect(
      screen.getByRole('link', { name: '디자인 둘러보기' })
    ).toHaveAttribute('href', '/gallery');
    query('아이폰');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    const item = button(/모바일에서도 초대장/);
    expect(item).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: '편집기 열기' })).toHaveAttribute(
      'href',
      '/editor'
    );
    await user.click(item);
    expect(item).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByRole('link', { name: '편집기 열기' })
    ).not.toBeInTheDocument();
    await user.click(item);
    expect(item).toHaveAttribute('aria-expanded', 'true');
  });

  it('현재 분류에 없는 검색어는 입력한 내용 그대로 전체에서 다시 찾는다', async () => {
    const { user, input, button, query } = prepare();
    await user.click(button('초대장 편집'));
    expect(button('초대장 편집')).toHaveAttribute('aria-pressed', 'true');
    query('pc 이어서');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await user.click(button('전체에서 1개 보기'));
    expect(input).toHaveValue('pc 이어서');
    expect(button('전체')).toHaveAttribute('aria-pressed', 'true');
    expect(button(/PC에서 이어서/)).toHaveAttribute('aria-expanded', 'true');
    const steps = screen.getAllByRole('listitem');
    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveTextContent(/저장.*완료/);
    expect(steps[1]).toHaveTextContent(
      /더보기.*PC에서 이어서 편집.*내게 PC 링크 보내기/
    );
    expect(steps[2]).toHaveTextContent(/저장할 때 쓴 Google 계정/);
    expect(screen.getByText(/기기 보관/)).toHaveTextContent(
      /PC로 옮겨지지 않아요/
    );
    query('내게 PC 링크 보내기');
    expect(button(/PC에서 이어서/)).toHaveAttribute('aria-expanded', 'true');
  });

  it('일치 항목이 없으면 분류를 유지하고 입력란에서 다시 시작한다', async () => {
    const { user, input, button, query } = prepare();
    await user.click(button('계정 및 데이터'));
    query('찾을 수 없는 질문');
    await user.click(button('다시 검색하기'));
    expect(input).toHaveFocus();
    expect(input).toHaveValue('');
    expect(button('계정 및 데이터')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('article')).toHaveLength(
      FAQ_ITEMS.filter(item => item.category === 'account').length
    );
    query('구글 드라이브');
    await user.click(button('검색어 지우기'));
    expect(input).toHaveFocus();
    expect(input).toHaveValue('');
  });

  it('한글 조합이 끝나기 전까지는 기존 결과를 유지한다', () => {
    const { input, button, query } = prepare();
    query('드라이브');
    const results = screen.getAllByRole('article');
    expect(results.length).toBeGreaterThan(1);
    fireEvent.compositionStart(input);
    query('드라이브 ㅇ');
    expect(screen.getAllByRole('article')).toHaveLength(results.length);
    query('드라이브 용량');
    fireEvent.compositionEnd(input);
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(button(/저장소 공간이 부족/)).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });
});
