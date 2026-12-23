'use client';

import { Search, X } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import { CategoryRail } from '@/components/molecules/category-rail/CategoryRail';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { filterInvitationTemplates } from '@/shared/data/invitationTemplates/search';
import type { InvitationTemplateType } from '@/shared/data/invitationTemplates/types';
import TemplatePreviewDialog from '@/widgets/editor/preview/components/TemplatePreviewDialog';
import { useInvitationTemplate } from '@/widgets/editor/preview/hooks/useInvitationTemplate';

import { PosterPanelView } from './PosterPanelView';

const CATEGORIES = [
  ['all', '전체'],
  ['wedding', '결혼식'],
  ['birthday', '생일'],
  ['seminar', '세미나'],
  ['firstBirthday', '돌잔치'],
  ['bridalShower', '브라이덜샤워'],
  ['homeParty', '홈파티'],
  ['yearEnd', '송년·신년'],
  ['exhibition', '전시·팝업'],
] as const;

export const PosterPanel = () => {
  const [category, setCategory] = useState<InvitationTemplateType | 'all'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const compact = useCompactEditor();
  const categoryName = CATEGORIES.find(([id]) => id === category)?.[1];
  const closeSearch = () => {
    setSearchQuery('');
    setSearchOpen(false);
    requestAnimationFrame(() => searchButton.current?.focus());
  };
  useLayoutEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);
  const { applyTemplate, isApplying } = useInvitationTemplate({
    onApplied: compact && !compact.split ? () => compact.open(null) : undefined,
  });
  const templates = useMemo(() => {
    const categorized = INVITATION_TEMPLATES.filter(
      template => category === 'all' || template.type === category
    );
    return filterInvitationTemplates(categorized, searchQuery);
  }, [category, searchQuery]);

  return (
    <section
      className={`flex h-full min-h-0 flex-1 flex-col px-1 ${compact ? 'gap-2' : 'gap-3'}`}
      data-poster-panel=""
      aria-label="표지 디자인 선택"
    >
      <nav
        className={
          compact && searchOpen ? 'hidden' : 'flex shrink-0 items-center gap-1'
        }
        aria-label="표지 카테고리"
      >
        <CategoryRail revealOnClick={!!compact}>
          {CATEGORIES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              disabled={isApplying}
              className={`h-11 shrink-0 whitespace-nowrap px-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary disabled:opacity-50 ${category === value ? 'border-b border-black font-semibold text-text-primary' : 'text-text-secondary'}`}
              onClick={() => setCategory(value)}
            >
              {label}
            </button>
          ))}
        </CategoryRail>
        {compact && (
          <button
            ref={searchButton}
            type="button"
            aria-label="표지 검색 열기"
            onClick={() => setSearchOpen(true)}
            disabled={isApplying}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-neutral-100 text-text-primary motion-safe:transition-transform motion-safe:duration-300 motion-safe:active:scale-95"
          >
            <Search size={18} aria-hidden="true" />
          </button>
        )}
      </nav>
      {(!compact || searchOpen) && (
        <div
          className="flex shrink-0 items-center gap-1"
          onKeyDown={event => {
            if (
              compact &&
              event.key === 'Escape' &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.stopPropagation();
              closeSearch();
            }
          }}
        >
          <div
            className={`flex min-w-0 flex-1 items-center gap-2 border border-neutral-200 bg-neutral-50 pl-2.5 transition-colors focus-within:border-primary focus-within:bg-white ${compact ? 'h-11 rounded-xl' : 'h-9 rounded-md'}`}
          >
            <Search size={14} className="shrink-0 text-neutral-400" />
            <label htmlFor="poster-search" className="sr-only">
              표지 검색
            </label>
            <input
              ref={searchInput}
              id="poster-search"
              type="search"
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              enterKeyHint="search"
              onKeyDown={event => {
                if (
                  compact &&
                  event.key === 'Enter' &&
                  !event.nativeEvent.isComposing
                )
                  event.currentTarget.blur();
              }}
              placeholder={
                compact
                  ? `${categoryName} 표지 검색`
                  : '표지 검색 (예: 클래식, 꽃)'
              }
              className="min-w-0 flex-1 bg-transparent text-xs text-text-primary outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="검색어 지우기"
                onClick={() => {
                  setSearchQuery('');
                  searchInput.current?.focus();
                }}
                className={`grid shrink-0 cursor-pointer place-items-center rounded-full text-neutral-500 transition-colors hover:text-neutral-600 ${compact ? 'size-11' : 'size-8'}`}
              >
                <X size={16} />
              </button>
            )}
          </div>
          {compact && (
            <button
              type="button"
              aria-label="표지 검색 닫기"
              className="size-11 text-sm font-medium text-text-primary"
              onClick={closeSearch}
            >
              취소
            </button>
          )}
        </div>
      )}
      <PosterPanelView
        compact={!!compact}
        showRecommendations={
          category === 'all' && !searchQuery.trim() && !searchOpen
        }
        searchLabel={
          searchQuery.trim()
            ? compact && category !== 'all'
              ? `${categoryName} 검색 결과`
              : '검색 결과'
            : undefined
        }
        templates={templates}
        isApplying={isApplying}
        onSelectTemplate={setPreviewId}
        onResetSearch={() => setSearchQuery('')}
      />
      {previewId && (
        <TemplatePreviewDialog
          posterOnly
          selectedId={previewId}
          templates={templates}
          onSelect={setPreviewId}
          onClose={() => setPreviewId(null)}
          onChoose={() => {
            setPreviewId(null);
            void applyTemplate(previewId, { posterOnly: true });
          }}
        />
      )}
    </section>
  );
};
