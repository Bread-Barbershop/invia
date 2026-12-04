'use client';

import { Eye, Pencil } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import ShowcasePreviewProvider, {
  useShowcasePreview,
} from '@/features/showcase/components/ShowcasePreviewProvider';
import { getInvitationTemplates } from '@/shared/data/invitationTemplates/catalog';
import { filterInvitationTemplates } from '@/shared/data/invitationTemplates/search';
import type { InvitationTemplate } from '@/shared/data/invitationTemplates/types';
import { trackTemplatePreviewOpen } from '@/shared/utils/analytics';
import { withParticle } from '@/shared/utils/koreanParticle';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import {
  GALLERY_LARGE_PRINT_PARAM,
  GALLERY_QUERY_PARAM,
  readGalleryFilters,
} from './gallerySearchParams';

const ACTION_CLASS =
  'grid min-h-11 cursor-pointer grid-cols-[28px_1fr_28px] items-center rounded-lg p-2 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';
const ACTION_STYLE = {
  boxShadow: '0 8px 24px 0 rgb(0 0 0 / 6%), 0 2px 10px 0 rgb(0 0 0 / 8%)',
};

export default function GalleryTemplateGrid() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { category, query, largePrintOnly } = readGalleryFilters(name =>
    searchParams.get(name)
  );
  const templates = useMemo(
    () =>
      filterInvitationTemplates(
        getInvitationTemplates(category, largePrintOnly),
        query
      ),
    [category, query, largePrintOnly]
  );

  const resetSearchParams = new URLSearchParams(searchParams);
  resetSearchParams.delete(GALLERY_QUERY_PARAM);
  const resetQuery = resetSearchParams.toString();
  const resetHref = resetQuery ? `${pathname}?${resetQuery}` : pathname;

  const withoutLargePrintParams = new URLSearchParams(searchParams);
  withoutLargePrintParams.delete(GALLERY_LARGE_PRINT_PARAM);
  const withoutLargePrintQuery = withoutLargePrintParams.toString();
  const withoutLargePrintHref = withoutLargePrintQuery
    ? `${pathname}?${withoutLargePrintQuery}`
    : pathname;

  const countLabel = query
    ? `‘${query}’ 검색 결과 ${templates.length}개 템플릿`
    : largePrintOnly
      ? `큰 글씨 템플릿 ${templates.length}개`
      : `총 ${templates.length}개 템플릿`;

  return (
    <div className="mt-2 flex flex-col gap-3 md:mt-10 md:gap-5">
      <p
        role="status"
        aria-live="polite"
        className="text-sm font-[550] tabular-nums text-[#494949] md:text-lg"
      >
        {countLabel}
      </p>
      <ShowcasePreviewProvider
        key={`${category}|${query}|${largePrintOnly}`}
        invitationIds={templates.map(({ id }) => id)}
        galleryEffects
      >
        <GalleryTemplateCards
          templates={templates}
          query={query}
          largePrintOnly={largePrintOnly}
          resetHref={resetHref}
          withoutLargePrintHref={withoutLargePrintHref}
        />
      </ShowcasePreviewProvider>
    </div>
  );
}

function GalleryTemplateCards({
  templates,
  query,
  largePrintOnly,
  resetHref,
  withoutLargePrintHref,
}: {
  templates: InvitationTemplate[];
  query: string;
  largePrintOnly: boolean;
  resetHref: string;
  withoutLargePrintHref: string;
}) {
  const openPreview = useShowcasePreview();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedId) return;

    function clearSelection(event: PointerEvent) {
      if (
        event.target instanceof Element &&
        !event.target.closest('[data-gallery-template-card], dialog[open]')
      ) {
        setSelectedId(null);
      }
    }

    document.addEventListener('pointerdown', clearSelection);
    return () => document.removeEventListener('pointerdown', clearSelection);
  }, [selectedId]);

  return (
    <section
      aria-label="초대장 디자인"
      className="grid w-full max-w-[1836px] grid-cols-[repeat(auto-fit,min(240px,100%))] justify-center gap-x-[26px] gap-y-6 md:justify-start md:gap-y-10"
    >
      {templates.map(template => {
        const isSelected = selectedId === template.id;

        return (
          <article
            key={template.id}
            data-gallery-template-card
            className="group relative aspect-[375/812] overflow-hidden rounded-2xl bg-white/72 shadow-edit backdrop-blur-sm motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1"
          >
            <button
              type="button"
              aria-label={template.name}
              aria-pressed={isSelected}
              className="absolute inset-0 w-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2"
              onClick={event => {
                setSelectedId(template.id);
                event.currentTarget.scrollIntoView({
                  block: 'center',
                  inline: 'nearest',
                });
              }}
            >
              <span className="block h-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.02]">
                <InvitationTemplatePoster template={template} sizes="240px" />
              </span>
              {template.largePrint && (
                <span className="absolute left-2 top-2 rounded bg-white px-2 py-1 text-sm font-bold text-neutral-900 shadow-sm">
                  큰 글씨
                </span>
              )}
            </button>

            {isSelected ? (
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-end gap-2 bg-black/16 px-5 py-8">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  className={`pointer-events-auto bg-bg-plain text-white hover:bg-[#202020] ${ACTION_CLASS}`}
                  style={ACTION_STYLE}
                  onClick={() => {
                    trackTemplatePreviewOpen({
                      id: template.id,
                      type: template.type,
                    });
                    openPreview(template.id);
                  }}
                >
                  <Eye className="size-5" aria-hidden="true" />
                  디자인 미리보기
                </button>
                <Link
                  href={`/editor?template=${encodeURIComponent(template.id)}`}
                  className={`pointer-events-auto bg-white text-text-plain hover:bg-[#FAFAFB] ${ACTION_CLASS}`}
                  style={ACTION_STYLE}
                >
                  <Pencil className="size-5" aria-hidden="true" />이 디자인으로
                  만들기
                </Link>
              </div>
            ) : (
              <div className="pointer-events-none absolute inset-0 transition-colors duration-200 group-hover:bg-black/6" />
            )}
          </article>
        );
      })}

      {templates.length === 0 && (
        <div className="col-span-full rounded-2xl bg-white/72 p-8 text-center shadow-edit backdrop-blur-sm">
          {query ? (
            <>
              <p className="text-lg font-semibold text-text-primary">
                {withParticle(`‘${query}’`, '과', '와', '와')} 맞는 템플릿이
                없어요.
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                다른 검색어로 찾아보거나 검색어를 지워보세요.
              </p>
              <Link
                href={resetHref}
                replace
                scroll={false}
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-black px-5 text-sm font-semibold text-white transition-colors hover:bg-[#202020]"
              >
                검색 초기화
              </Link>
            </>
          ) : largePrintOnly ? (
            <>
              <p className="text-lg font-semibold text-text-primary">
                이 분류에는 큰 글씨 템플릿이 아직 없어요.
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                큰 글씨 필터를 끄면 이 분류의 모든 디자인을 볼 수 있어요.
              </p>
              <Link
                href={withoutLargePrintHref}
                replace
                scroll={false}
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-black px-5 text-sm font-semibold text-white transition-colors hover:bg-[#202020]"
              >
                큰 글씨 필터 끄기
              </Link>
            </>
          ) : (
            <p className="text-lg font-semibold text-text-secondary">
              해당 카테고리에 등록된 디자인이 없습니다.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
