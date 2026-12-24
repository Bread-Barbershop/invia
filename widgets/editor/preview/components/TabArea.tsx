import { Search, X } from 'lucide-react';

import { CategoryRail } from '@/components/molecules/category-rail/CategoryRail';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import {
  componentCls,
  type SampleDataType,
} from '@/shared/data/componentsInfo/componentInfo';
import { prioritizeComponentCategories } from '@/shared/data/componentsInfo/componentOrder';
import type { InvitationType } from '@/shared/types/block';

interface Props {
  active: string;
  tabClick: (english: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  /** 지금 편집 중인 초대장 종류. 있으면 그 탭을 맨 앞에 두고 표시한다. */
  currentType?: InvitationType | null;
}

function TabArea({
  active,
  tabClick,
  searchQuery = '',
  onSearchChange,
  currentType = null,
}: Props) {
  const compact = useCompactEditor();
  const orderedCategories: SampleDataType[] = prioritizeComponentCategories(
    componentCls,
    currentType
  );

  return (
    <div className="flex min-w-0 items-center gap-2 px-3">
      <CategoryRail revealOnClick>
        <ul aria-label="페이지 분류" className="flex items-center gap-x-1">
          <li className="shrink-0">
            <button
              type="button"
              aria-current={active === 'all' ? 'location' : undefined}
              className={`min-w-11 h-11 px-1 cursor-pointer select-none whitespace-nowrap font-semibold text-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${active === 'all' ? 'text-text-primary border-b' : 'text-text-secondary'}`}
              onClick={() => tabClick('all')}
            >
              전체
            </button>
          </li>
          {orderedCategories.map(items => (
            <li key={items.english} className="shrink-0">
              <button
                type="button"
                aria-current={active === items.english ? 'location' : undefined}
                className={`min-w-11 h-11 px-1 cursor-pointer select-none flex-center gap-1 whitespace-nowrap font-semibold text-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${active === items.english ? 'text-text-primary border-b' : 'text-text-secondary border-0'}`}
                onClick={() => tabClick(items.english)}
              >
                {items.korea}
                {currentType === items.english && (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary"
                    />
                    <span className="sr-only">현재 초대장</span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      </CategoryRail>
      <div className="flex shrink-0 items-center">
        <div className="relative flex w-32 items-center">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 text-neutral-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange?.(e.target.value)}
            placeholder="페이지 검색"
            autoFocus={!compact}
            className="h-8 max-[1340px]:h-11 max-[1340px]:text-base w-full rounded-md border border-neutral-200 bg-neutral-50 pl-8 pr-7 text-xs text-text-primary placeholder:text-text-tertiary focus:border-primary focus:bg-white focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={() => onSearchChange?.('')}
              className="absolute right-2 flex size-4 items-center justify-center rounded-full text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TabArea;
