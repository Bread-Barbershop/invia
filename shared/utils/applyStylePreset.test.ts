import { getStylePreset } from '@/shared/data/stylePresets';
import type { EditorBlock } from '@/shared/types/block';

import { buildStylePresetState } from './applyStylePreset';

jest.mock('@/components/molecules/text-editor/utils/tiptapJsonToHtml', () => {
  const actual = jest.requireActual<
    typeof import('@/components/molecules/text-editor/utils/tiptapJsonToHtml')
  >('@/components/molecules/text-editor/utils/tiptapJsonToHtml');

  return {
    ...actual,
    tiptapJsonToHtmlInBrowser: actual.tiptapJsonToHtmlUniversal,
  };
});

const greetingBlock = {
  id: 'greeting-1',
  type: 'wedding',
  component: 'greeting',
  props: {
    messageJson: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: '안녕하세요' }],
        },
      ],
    },
    messageHtml: '<p>안녕하세요</p>',
  },
} as unknown as EditorBlock;

const firstTextMark = (block: EditorBlock) => {
  const json = (block.props as { messageJson?: { content?: unknown } })
    .messageJson as {
    content?: { content?: { marks?: { type: string; attrs?: unknown }[] }[] }[];
  };

  return json.content?.[0]?.content?.[0]?.marks?.find(
    mark => mark.type === 'textStyle'
  )?.attrs as
    | { fontSize?: string; fontFamily?: string; fontWeight?: string }
    | undefined;
};

describe('buildStylePresetState', () => {
  it('프리셋의 제목·본문·배경·질감·카드 스타일을 상태로 만든다', () => {
    const preset = getStylePreset('ivory');
    expect(preset).toBeDefined();

    const next = buildStylePresetState(preset!, []);

    expect(next.titleData).toMatchObject({
      font: 'MaruBuri',
      fontWeight: '600',
      isDefault: false,
    });
    expect(next.bodyData).toMatchObject({
      font: 'Noto Serif KR',
      isDefault: false,
    });
    expect(next.backgroundColor).toBe(preset!.backgroundColor);
    expect(next.backgroundTexture).toEqual(preset!.backgroundTexture);
    expect(next.sectionStyle).toBe(preset!.sectionStyle);
  });

  it('본문 글꼴을 블록 리치 텍스트에도 반영한다', () => {
    const preset = getStylePreset('modern');
    const next = buildStylePresetState(preset!, [greetingBlock]);

    expect(next.block[0]).not.toBe(greetingBlock);
    expect(firstTextMark(next.block[0])).toMatchObject({
      fontSize: preset!.bodyData.fontSize,
      fontFamily: preset!.bodyData.font,
      fontWeight: preset!.bodyData.fontWeight,
      color: preset!.bodyData.color,
    });
  });

  it('어두운 프리셋은 자동 글자색으로 풀려 카드까지 어두워진다', () => {
    const preset = getStylePreset('midnight');
    const next = buildStylePresetState(preset!, [greetingBlock]);

    // usesDarkInvitationCards가 카드를 어둡게 바꾸려면 colorMode가 automatic이어야 한다.
    expect(next.titleData.colorMode).toBe('automatic');
    expect(next.bodyData.colorMode).toBe('automatic');
    expect(next.titleData.color).toBe('#FFFAF2');
    expect(next.bodyData.color).toBe('#E2E6ED');
    expect(firstTextMark(next.block[0])?.color).toBe('#E2E6ED');
  });

  it('바꿀 내용이 없으면 블록 배열을 그대로 둔다', () => {
    const preset = getStylePreset('modern');
    const next = buildStylePresetState(preset!, []);
    expect(next.block).toEqual([]);
  });
});
