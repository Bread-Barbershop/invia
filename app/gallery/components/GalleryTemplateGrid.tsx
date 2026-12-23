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
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import { MyPicksLink, PickButton, PicksHeading } from './GalleryPicks';
import styles from './GalleryPicks.module.css';
import {
  galleryNoSearchResultMessage,
  galleryResultCountLabel,
  type GalleryFilterSummary,
} from './galleryResultLabel';
import {
  GALLERY_QUERY_PARAM,
  PICKS_PARAM,
  readGalleryFilters,
} from './gallerySearchParams';
import {
  pickedTemplates,
  useGalleryPicks,
  type GalleryPicks,
} from './useGalleryPicks';

const ACTION_CLASS =
  'flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 xl:grid xl:grid-cols-[28px_1fr_28px] xl:gap-0';
const ACTION_STYLE = {
  boxShadow: '0 8px 24px 0 rgb(0 0 0 / 6%), 0 2px 10px 0 rgb(0 0 0 / 8%)',
};

export default function GalleryTemplateGrid() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { category, query } = readGalleryFilters(name =>
    searchParams.get(name)
  );
  const templates = useMemo(
    () => filterInvitationTemplates(getInvitationTemplates(category), query),
    [category, query]
  );

  const resetSearchParams = new URLSearchParams(searchParams);
  resetSearchParams.delete(GALLERY_QUERY_PARAM);
  const resetQuery = resetSearchParams.toString();
  const resetHref = resetQuery ? `${pathname}?${resetQuery}` : pathname;

  const filters = { category, query };
  const countLabel = galleryResultCountLabel(filters, templates.length);

  const picks = useGalleryPicks();
  const collection = searchParams.get(PICKS_PARAM);
  const mine = collection === 'mine';
  const visible =
    collection === null
      ? templates
      : mine
        ? picks.saved
        : pickedTemplates(collection);
  const browse = new URLSearchParams(searchParams);
  browse.delete(PICKS_PARAM);
  const back = browse.size ? `${pathname}?${browse}` : pathname;
  browse.set(PICKS_PARAM, 'mine');

  return (
    <div
      className={`mt-2 flex flex-col gap-3 xl:gap-5 ${collection !== null ? styles.collection : 'xl:mt-10'}`}
    >
      {collection !== null ? (
        <PicksHeading
          mine={mine}
          ids={visible.map(item => item.id)}
          back={back}
          ready={!mine || picks.ready}
        />
      ) : (
        <div className="flex items-center justify-between gap-2">
          <p
            role="status"
            aria-live="polite"
            className="min-w-0 break-words text-sm font-[550] tabular-nums text-[#494949] xl:text-lg"
          >
            {countLabel}
          </p>
          <MyPicksLink
            count={picks.saved.length}
            href={`${pathname}?${browse}`}
          />
        </div>
      )}
      {picks.temporary && (
        <p className="text-sm text-[#854751]">
          기기 저장이 꺼져 있어 이 탭을 닫거나 새로고침하면 모음이 사라져요.
        </p>
      )}
      <ShowcasePreviewProvider
        key={JSON.stringify([category, query, collection])}
        invitationIds={visible.map(({ id }) => id)}
        renderPreviewAction={design => (
          <PickButton design={design} picks={picks} />
        )}
      >
        {(visible.length > 0 || collection === null) && (
          <GalleryTemplateCards
            templates={visible}
            collection={collection !== null}
            picks={picks}
            filters={filters}
            resetHref={resetHref}
          />
        )}
      </ShowcasePreviewProvider>
    </div>
  );
}

// 휴대폰 첫 화면에 보이는 두 줄(2열)까지만 먼저 받는다.
const PRIORITY_POSTER_COUNT = 4;

function GalleryPoster({
  template,
  priority,
}: {
  template: InvitationTemplate;
  priority: boolean;
}) {
  const [ready, setReady] = useState(false);
  const reveal = () => setReady(true);

  return (
    <span
      // 이미지가 JS보다 먼저 도착해도 표지를 숨기지 않는다.
      data-ready={ready}
      style={{ backgroundColor: template.colors.background }}
      className="block aspect-[375/812] max-xl:motion-safe:transition-opacity max-xl:motion-safe:duration-[360ms] max-xl:motion-safe:ease-out max-xl:motion-safe:[@media(scripting:enabled)]:data-[ready=false]:opacity-80 xl:motion-safe:transition-transform xl:motion-safe:duration-300 xl:motion-safe:group-hover:scale-[1.02]"
    >
      <InvitationTemplatePoster
        template={template}
        priority={priority}
        sizes="(min-width: 1280px) 240px, (min-width: 800px) calc((100vw - 76px) / 4), (min-width: 560px) calc((100vw - 64px) / 3), calc((100vw - 52px) / 2)"
        onLoad={reveal}
        onError={reveal}
      />
    </span>
  );
}

function GalleryTemplateCards({
  templates,
  collection,
  picks,
  filters,
  resetHref,
}: {
  templates: InvitationTemplate[];
  collection: boolean;
  picks: GalleryPicks;
  filters: GalleryFilterSummary;
  resetHref: string;
}) {
  const { query } = filters;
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
      className="grid w-full max-w-[1836px] grid-cols-2 items-start gap-x-3 gap-y-5 min-[560px]:grid-cols-3 min-[800px]:grid-cols-4 xl:grid-cols-[repeat(auto-fit,min(240px,100%))] xl:gap-x-[26px] xl:gap-y-10"
    >
      {templates.map((template, index) => {
        const isSelected = selectedId === template.id;

        return (
          <article
            key={template.id}
            data-gallery-template-card
            className="group relative min-w-0 overflow-hidden rounded-xl bg-white/80 shadow-edit xl:rounded-2xl xl:motion-safe:transition-transform xl:motion-safe:duration-200 xl:motion-safe:hover:-translate-y-1"
          >
            <button
              type="button"
              aria-label={template.name}
              aria-pressed={isSelected}
              className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:-outline-offset-2"
              onClick={event => {
                setSelectedId(template.id);
                event.currentTarget.scrollIntoView({
                  block: window.innerWidth >= 1280 ? 'center' : 'nearest',
                  inline: 'nearest',
                });
              }}
            >
              <GalleryPoster
                template={template}
                priority={index < PRIORITY_POSTER_COUNT}
              />
              {collection && (
                <span className={styles.name}>{template.name}</span>
              )}
            </button>

            {isSelected ? (
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-end gap-1.5 bg-black/16 p-2 xl:gap-2 xl:px-5 xl:py-8">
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
                  <Eye className="size-4 xl:size-5" aria-hidden="true" />
                  <span>
                    <span className="max-xl:sr-only">디자인 </span>미리보기
                  </span>
                </button>
                <Link
                  href={`/editor?template=${encodeURIComponent(template.id)}`}
                  className={`pointer-events-auto bg-white text-text-plain hover:bg-[#FAFAFB] ${ACTION_CLASS}`}
                  style={ACTION_STYLE}
                >
                  <Pencil className="size-4 xl:size-5" aria-hidden="true" />
                  <span>
                    <span className="max-xl:sr-only">이 디자인으로 </span>만들기
                  </span>
                </Link>
              </div>
            ) : (
              <div className="pointer-events-none absolute inset-0 transition-colors duration-200 xl:group-hover:bg-black/6" />
            )}
            {(isSelected || picks.ids.has(template.id)) && (
              <PickButton design={template} picks={picks} onPoster />
            )}
          </article>
        );
      })}

      {templates.length === 0 && (
        <div className="col-span-full rounded-2xl bg-white/72 p-8 text-center shadow-edit backdrop-blur-sm">
          {query ? (
            <>
              <p className="text-lg font-semibold text-text-primary">
                {galleryNoSearchResultMessage(filters)}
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
