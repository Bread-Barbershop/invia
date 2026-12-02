import { Search } from 'lucide-react';
import { RefObject, useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import { UtilityButton } from '@/components/atoms/button';
import StarterBlockSetPicker from '@/features/editor/starter-block-set/StarterBlockSetPicker';
import { componentCls } from '@/shared/data/componentsInfo/componentInfo';
import { prioritizeComponentCategories } from '@/shared/data/componentsInfo/componentOrder';
import { filterComponentCategories } from '@/shared/data/componentsInfo/componentSearch';
import type { InvitationTemplateType } from '@/shared/data/invitationTemplates';
import { STARTER_BLOCK_SETS } from '@/shared/data/starterBlockSets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { InvitationType } from '@/shared/types/block';
import { BlockType } from '@/shared/types/editor';

import { BlockLabel } from './BlockLabel';

const COLORS = {
  wedding: 'bg-[#E96B8A]',
  firstBirthday: 'bg-[#F2A65A]',
  birthday: 'bg-[#7F7BFF]',
  bridalShower: 'bg-[#E393A8]',
  homeParty: 'bg-[#C98B6B]',
  exhibition: 'bg-[#1F3A8A]',
  seminar: 'bg-[#3B82F6]',
  etc: 'bg-[#2CB9A8]',
  layout: 'bg-[#64748B]',
  // event : '',
};

interface Props {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  searchQuery?: string;
  activeCategory?: string;
  /** 지금 편집 중인 초대장 종류. 있으면 그 분류를 맨 앞에 보여준다. */
  currentType?: InvitationType | null;
  onOpenTemplatePicker: (type: InvitationTemplateType) => void;
  onOpenMealMenuPicker: (type: InvitationType) => void;
  onAppliedStarterSet?: () => void;
}

function ContentsArea({
  scrollContainerRef,
  searchQuery = '',
  activeCategory = 'all',
  currentType = null,
  onOpenTemplatePicker,
  onOpenMealMenuPicker,
  onAppliedStarterSet,
}: Props) {
  const { addBlock, selectedBlock, addAllBlock, setIsEdit } = useEditorStore(
    useShallow(state => ({
      addBlock: state.addBlock,
      selectedBlock: state.selectedBlock,
      addAllBlock: state.addAllBlock,
      setIsEdit: state.setIsEdit,
    }))
  );

  const query = searchQuery.trim();
  const filteredCategories = useMemo(
    () => filterComponentCategories(componentCls, query),
    [query]
  );
  const orderedCategories = useMemo(
    // 검색 중에는 분류를 섞지 않고 원래 순서로 결과만 보여준다.
    () =>
      prioritizeComponentCategories(
        filteredCategories,
        query ? null : currentType
      ),
    [filteredCategories, query, currentType]
  );
  const visibleCategories =
    query || activeCategory === 'all'
      ? orderedCategories
      : orderedCategories.filter(
          category => category.english === activeCategory
        );

  const resolveInvitationType = (
    category: InvitationType | 'layout'
  ): InvitationType =>
    category === 'layout'
      ? (useEditorStore.getState().block[0]?.type ?? 'etc')
      : category;

  const handleAddComponent = (
    type: InvitationType | 'layout',
    component: BlockType | null
  ) => {
    if (!component) return;
    const id = crypto.randomUUID();
    addBlock(resolveInvitationType(type), component, id);

    selectedBlock(id);
    setIsEdit(false);
  };

  const handleAddAll = (category: (typeof componentCls)[number]) => {
    if (query) {
      category.list.forEach((item, index) => {
        if (item.component) {
          const id = crypto.randomUUID();
          if (index === 0) selectedBlock(id);
          addBlock(resolveInvitationType(category.english), item.component, id);
        }
      });
      setIsEdit(false);
    } else {
      if (category.english === 'layout') {
        category.list.forEach(item => {
          if (item.component)
            addBlock(
              resolveInvitationType(category.english),
              item.component,
              crypto.randomUUID()
            );
        });
        setIsEdit(false);
      } else {
        addAllBlock(category.english);
      }
    }
  };

  return (
    <div
      className="overflow-y-auto px-5 flex flex-col gap-5 popup-custom-scrollbar"
      ref={scrollContainerRef}
    >
      {visibleCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-text-tertiary select-none">
          <Search size={32} className="mb-2 text-neutral-300" />
          <p className="text-sm font-medium">검색 결과가 없습니다.</p>
          <p className="text-xs text-neutral-400 mt-1">
            다른 검색어로 다시 시도해보세요.
          </p>
        </div>
      ) : (
        visibleCategories.map(items => {
          const starterSet = query
            ? undefined
            : STARTER_BLOCK_SETS.find(set => set.type === items.english);

          return (
            <div key={items.english} data-type={items.english}>
              <div className="font-semibold flex justify-between items-center h-11">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-semibold">{items.korea}</h2>
                  {!query && items.english === currentType && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      현재 초대장
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {items.english !== 'etc' && items.english !== 'layout' && (
                    <UtilityButton
                      className="text-primary w-fit"
                      aria-label={`${items.korea} 템플릿 선택 열기`}
                      onClick={() => {
                        const type = items.english;
                        if (type !== 'etc' && type !== 'layout')
                          onOpenTemplatePicker(type);
                      }}
                    >
                      템플릿 사용하기
                    </UtilityButton>
                  )}
                  {starterSet ? (
                    <StarterBlockSetPicker
                      variant="compact"
                      set={starterSet}
                      onAddAll={() => handleAddAll(items)}
                      onApplied={onAppliedStarterSet}
                    />
                  ) : (
                    <UtilityButton
                      className="text-primary w-fit"
                      aria-label={`${items.korea} 모두 추가하기`}
                      onClick={() => handleAddAll(items)}
                    >
                      모두 추가하기
                    </UtilityButton>
                  )}
                </div>
              </div>
              <div>
                <ul className="grid grid-cols-5 gap-x-7 gap-y-0.5 ">
                  {items.list.map((item, index) => (
                    <li key={index} className="h-11 w-25.25">
                      <button
                        type="button"
                        className="flex size-full items-center gap-0.5 rounded-sm transition-opacity hover:opacity-80"
                        onClick={() => {
                          if (item.component === 'mealMenu') {
                            onOpenMealMenuPicker(
                              resolveInvitationType(items.english)
                            );
                          } else {
                            handleAddComponent(items.english, item.component);
                          }
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className={`shrink-0 text-white rounded-sm w-4.5 h-4.5 flex-center font-normal text-xs ${COLORS[items.english]}`}
                        >
                          {index + 1}
                        </span>
                        <span className="font-normal text-[13px] flex-1 flex flex-wrap justify-center text-center break-keep">
                          <BlockLabel component={item.component}>
                            {item.contents}
                          </BlockLabel>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default ContentsArea;
