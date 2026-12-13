import { fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';

import { AfterPartyBlock } from './AfterPartyBlock';

const createBlock = (
  props: Partial<EditorBlock<'afterParty'>['props']> = {}
) =>
  ({
    id: 'after-party-1',
    type: 'wedding',
    component: 'afterParty',
    props: {
      title: '피로연 · 애프터파티',
      venue: '',
      address: '',
      dateTime: '',
      description: '',
      feeInfo: '',
      attendanceNote: '',
      mapUrl: '',
      ...props,
    },
  }) as EditorBlock<'afterParty'>;

describe('AfterPartyBlock 편집 패널', () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
    useEditorStore.getState().addBlock('wedding', 'afterParty', 'after-party-1');
  });

  it('모든 입력 필드와 래퍼가 왼쪽 패널 가로 너비를 가득 채운다', () => {
    render(<AfterPartyBlock blockInfo={createBlock()} id="after-party-1" />);

    const titleInput = screen.getByLabelText('제목');
    const fieldGroup = titleInput.closest('div');
    expect(fieldGroup).toHaveClass('w-full', 'min-w-0');

    for (const label of [
      '제목',
      '장소명',
      '주소',
      '일시',
      '안내 문구',
      '회비 및 식사 안내',
      '참석 안내',
      '지도 링크 (HTTPS)',
    ]) {
      expect(screen.getByLabelText(label)).toHaveClass('w-full', 'min-w-0');
    }
  });

  it('입력을 수정하면 블록 상태에 반영되고 잘못된 지도 링크에 경고를 표시한다', () => {
    render(
      <AfterPartyBlock
        blockInfo={createBlock({ mapUrl: 'http://example.com/map' })}
        id="after-party-1"
      />
    );

    fireEvent.change(screen.getByLabelText('장소명'), {
      target: { value: '라움 2층 홀' },
    });

    const updated = useEditorStore
      .getState()
      .block.find(item => item.id === 'after-party-1');
    expect(updated?.props).toMatchObject({ venue: '라움 2층 홀' });
    expect(screen.getByRole('alert')).toHaveTextContent(
      '지원되는 지도 서비스의 HTTPS 링크를 등록해 주세요.'
    );
  });
});
