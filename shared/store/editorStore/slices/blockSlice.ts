import { StateCreator } from 'zustand';

import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { componentCls } from '@/shared/data/componentsInfo/componentInfo';
import { BlockSlice, EditorState } from '@/shared/types/block';
import { cloneBlockProps, createBlockId } from '@/shared/utils/blockManagement';
import { createDefaultProps } from '@/shared/utils/createDefaultProps';

export const createBlockSlice: StateCreator<EditorState, [], [], BlockSlice> = (
  set,
  get
) => ({
  block: [],
  addBlock: (type, component, id, initialProps) =>
    set(state => ({
      block: [
        ...state.block,
        {
          id,
          type,
          component,
          props: { ...createDefaultProps(component, type), ...initialProps },
        },
      ],
    })),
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
  deleteBlock: (id: string) => {
    const blocks = get().block;
    const removesLastBgm =
      blocks.some(block => block.id === id && block.component === 'bgm') &&
      !blocks.some(block => block.id !== id && block.component === 'bgm');

    if (removesLastBgm) useBgmStore.getState().reset();
    set({ block: blocks.filter(block => block.id !== id) });
  },
  duplicateBlock: (id: string) => {
    const source = get().block.find(block => block.id === id);
    if (!source) return null;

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

    selectedType.list.forEach((item, index) => {
      const id = crypto.randomUUID();
      // UISlice의 기능을 get()을 통해 참조 가능
      if (index === 0) get().selectedBlock(id);
      if (item.component) {
        get().addBlock(english, item.component, id);
      }
    });
  },
  setBlock: block => set({ block }),
});
