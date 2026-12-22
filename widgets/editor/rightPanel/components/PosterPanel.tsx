'use client';

import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';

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
  const [previewId, setPreviewId] = useState<string | null>(null);
  const compact = useCompactEditor();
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
      className="flex h-full min-h-0 flex-1 flex-col gap-3 px-1"
      aria-label="표지 디자인 선택"
    >
      <nav className="flex shrink-0" aria-label="표지 카테고리">
        <CategoryRail>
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
      </nav>
      <div className="relative flex h-9 shrink-0 items-center gap-2 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 transition-colors focus-within:border-primary focus-within:bg-white">
        <Search size={14} className="shrink-0 text-neutral-400" />
        <label htmlFor="poster-search" className="sr-only">
          표지 검색
        </label>
        <input
          id="poster-search"
          type="search"
          value={searchQuery}
          onChange={event => setSearchQuery(event.target.value)}
          placeholder="표지 검색 (예: 클래식, 꽃)"
          className="w-full bg-transparent text-xs text-text-primary outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => setSearchQuery('')}
            className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:text-neutral-600"
          >
            <X size={12} />
          </button>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-2 text-[11px] text-text-secondary">
        <p>표지만 바꿔요. 본문은 그대로 유지돼요.</p>
        <span className="shrink-0 tabular-nums">
          {searchQuery.trim()
            ? `검색 결과 ${templates.length}개`
            : `총 ${templates.length}개`}
        </span>
      </div>
      <PosterPanelView
        templates={templates}
        isApplying={isApplying}
        onSelectTemplate={setPreviewId}
        onResetSearch={() => setSearchQuery('')}
      />
      {previewId && (
        <TemplatePreviewDialog
          posterOnly
          selectedId={previewId}
          templates={
            templates.some(t => t.id === previewId)
              ? templates
              : INVITATION_TEMPLATES
          }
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
