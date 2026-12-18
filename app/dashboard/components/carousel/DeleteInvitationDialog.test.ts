import { getFullDeletePrompt } from './DeleteInvitationDialog';

import type { InvitationCardTitleParts } from '@/app/dashboard/utils/invitationCardA11y';

const namedTitle: InvitationCardTitleParts = {
  title: '민서·지훈 결혼식',
  meta: '2026년 12월 13일 오후 5:22 생성',
  isGeneric: false,
};

const genericTitle: InvitationCardTitleParts = {
  title: '초대장',
  meta: '2026년 12월 13일 오후 5:22 생성 · /i/PkG2',
  isGeneric: true,
};

describe('초대장 삭제 확인창 문구', () => {
  it('제목이 있는 초대장은 제목으로 대상을 특정한다', () => {
    expect(getFullDeletePrompt(namedTitle, [])).toEqual({
      message: '‘민서·지훈 결혼식’ 초대장을 삭제할까요?',
      description: '2026년 12월 13일 오후 5:22 생성\n이미 보낸 링크로도 초대장을 열 수 없어요.',
      confirmText: '초대장 삭제',
    });
  });

  it('제목이 기본값이면 생성일과 공유 링크 코드로 대상을 특정한다', () => {
    const prompt = getFullDeletePrompt(genericTitle, []);

    expect(prompt.message).toBe('초대장을 삭제할까요?');
    expect(prompt.description).toContain('제목 없는 초대장');
    expect(prompt.description).toContain('2026년 12월 13일 오후 5:22 생성');
    expect(prompt.description).toContain('/i/PkG2');
  });

  it('하객 그룹이 함께 삭제되면 그룹 수를 안내한다', () => {
    const prompt = getFullDeletePrompt(genericTitle, [
      { folderId: 'folder-a', name: '가족' },
      { folderId: 'folder-b', name: '직장' },
    ]);

    expect(prompt.message).toBe('초대장 전체를 삭제할까요?');
    expect(prompt.description).toContain('하객 그룹 2개(가족·직장)');
    expect(prompt.description).toContain('/i/PkG2');
  });

  it('범위를 확인하는 중에는 버튼 이름을 바꾸지 않고 진행 상태만 본문에 알린다', () => {
    const prompt = getFullDeletePrompt(genericTitle, 'loading');

    expect(prompt.confirmText).toBe('삭제');
    expect(prompt.confirmText).not.toContain('확인 중');
    expect(prompt.description).toContain('함께 삭제될 하객 그룹을 확인하고 있어요.');
  });
});
