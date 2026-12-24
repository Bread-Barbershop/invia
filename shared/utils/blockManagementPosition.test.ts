import {
  formatBlockMovedAnnouncement,
  getVisibleBlockPosition,
} from './blockManagement';

import type { EditorBlock } from '@/shared/types/block';

const block = (id: string, component: string) =>
  ({ id, component }) as unknown as EditorBlock;

describe('순서 목록 위치', () => {
  const blocks = [
    block('greeting-1', 'greeting'),
    block('transportation-1', 'transportation'),
    block('account-1', 'account'),
  ];

  it('보이는 블록의 순서를 1부터 세어 돌려준다', () => {
    expect(getVisibleBlockPosition(blocks, 'greeting-1')).toBe(1);
    expect(getVisibleBlockPosition(blocks, 'account-1')).toBe(3);
  });

  it('목록에 없는 블록이면 null 을 돌려준다', () => {
    expect(getVisibleBlockPosition(blocks, '없는블록')).toBeNull();
  });

  it('옮긴 뒤에는 몇 번째로 옮겼는지 한 문장으로 알린다', () => {
    expect(formatBlockMovedAnnouncement('계좌번호', 3)).toBe(
      '계좌번호 페이지를 3번째로 옮겼어요.'
    );
  });
});
