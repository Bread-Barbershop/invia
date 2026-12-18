import { StateCreator } from 'zustand';

import { componentCls } from '@/shared/data/componentsInfo/componentInfo';
import { BlockSlice, EditorBlock, EditorState } from '@/shared/types/block';
import { cloneBlockProps, createBlockId } from '@/shared/utils/blockManagement';
import { createDefaultProps } from '@/shared/utils/createDefaultProps';
import { getCalendarEventDateTime } from '@/shared/utils/eventDateTime';
import {
  isLegacyVisualEffectsBlock,
  normalizeInvitationEffects,
} from '@/shared/utils/invitationEffects';
import {
  isLegacyInvitationSettingsBlock,
  withoutLegacyInvitationSettingsBlocks,
} from '@/shared/utils/invitationSettingsBlocks';

export const createBlockSlice: StateCreator<EditorState, [], [], BlockSlice> = (
  set,
  get
) => ({
  block: [],
  addBlock: (type, component, id, initialProps) => {
    if (isLegacyInvitationSettingsBlock({ component })) return;
    // 새로 추가할 때만 일정을 복사한다. 다시 열거나 날짜를 지워도 재입력하지 않는다.
    const props = { ...createDefaultProps(component, type), ...initialProps };
    const hasInitialDate =
      initialProps &&
      ('eventDateTime' in initialProps || 'eventDateTimeDraft' in initialProps);
    if (component === 'countdown' && !hasInitialDate) {
      const calendars = get().block.filter(
        (block): block is EditorBlock<'calendar'> =>
          block.component === 'calendar'
      );
      if (calendars.length === 1) {
        const { date, time } = calendars[0].props;
        Object.assign(props, {
          eventDateTime: getCalendarEventDateTime(date, time),
        });
      }
    }
    set(state => ({
      block: [
        ...state.block,
        {
          id,
          type,
          component,
          props,
        },
      ],
    }));
  },
  updateBlock: (id, props) =>
    set(state => ({
      block: state.block.map(block =>
        block.id === id
          ? {
              ...block,
              props: {
                ...block.props,
                ...props,
              },
            }
          : block
      ),
    })),
  updateBlockAppearance: (id, appearance) =>
    set(state => ({
      block: state.block.map(block =>
        block.id === id
          ? { ...block, props: { ...block.props, ...appearance } }
          : block
      ),
    })),
  deleteBlock: (id: string) =>
    set(state => ({ block: state.block.filter(block => block.id !== id) })),
  duplicateBlock: (id: string) => {
    const source = get().block.find(block => block.id === id);
    if (!source || isLegacyInvitationSettingsBlock(source)) return null;

    const newId = createBlockId();
    const duplicated = {
      ...source,
      id: newId,
      props: cloneBlockProps(source.props),
    };

    set(state => {
      const sourceIndex = state.block.findIndex(block => block.id === id);
      if (sourceIndex < 0) return state;

      const next = [...state.block];
      next.splice(sourceIndex + 1, 0, duplicated);
      return { block: next };
    });

    return newId;
  },
  moveBlock: (from, to) =>
    set(state => {
      const next = [...state.block];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);

      return { block: next };
    }),
  addAllBlock: english => {
    const selectedType = componentCls.find(
      component => component.english === english
    );
    if (!selectedType) return;

    selectedType.list
      .filter(({ component }) => component !== 'bgm')
      .forEach((item, index) => {
        const id = crypto.randomUUID();
        // UISlice의 기능을 get()을 통해 참조 가능
        if (index === 0) get().selectedBlock(id);
        if (item.component) {
          get().addBlock(english, item.component, id);
        }
      });
  },
  setBlock: block =>
    set(state => ({
      block: withoutLegacyInvitationSettingsBlocks(block),
      ...(block.some(isLegacyVisualEffectsBlock) && {
        invitationEffects: normalizeInvitationEffects(
          state.invitationEffects,
          block
        ),
      }),
    })),
});
