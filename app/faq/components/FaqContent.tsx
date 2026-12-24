'use client';

import { ArrowRight, ChevronDown, Plus, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { CollapsiblePanel } from '@/components/atoms/collapsible-panel/CollapsiblePanel';
import ContactEmailActions from '@/features/contact/components/ContactEmailActions';

import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  FEATURED_FAQ,
  type FaqCategoryId,
} from '../data';
import { filterFaqItems, normalizeFaqSearchText } from '../search';

import styles from './FaqContent.module.css';

function FaqContent() {
  const [selectedCategory, setSelectedCategory] =
    useState<FaqCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [beforeComposition, setBeforeComposition] = useState<string | null>(
    null
  );
  const [openedItemId, setOpenedItemId] = useState<string | null | undefined>(
    undefined
  );
  const input = useRef<HTMLInputElement>(null);
  const topics = useRef<HTMLDivElement>(null);
  const firstExtraQuestion = useRef<HTMLButtonElement>(null);
  const [showAll, setShowAll] = useState(false);

  // 한글을 조합하는 동안에는 직전 검색 결과를 유지한다.
  const query = beforeComposition ?? searchQuery;
  const matches = filterFaqItems(FAQ_ITEMS, { category: 'all', query });
  const filteredItems =
    selectedCategory === 'all'
      ? matches
      : matches.filter(item => item.category === selectedCategory);
  // 처음과 분류별 목록은 첫 답변부터, 검색 중에는 하나만 남았을 때 펼친다.
  const searching = Boolean(normalizeFaqSearchText(query));
  const isOverview = selectedCategory === 'all' && !searching;
  const visibleItems = isOverview && !showAll ? FEATURED_FAQ : filteredItems;
  const expandFirst = !searching || filteredItems.length === 1;
  const activeId =
    openedItemId === undefined && expandFirst
      ? filteredItems[0]?.id
      : openedItemId;

  const clearSearch = () => {
    setSearchQuery('');
    setBeforeComposition(null);
    setOpenedItemId(undefined);
    input.current?.focus({ preventScroll: true });
  };

  const chooseCategory = (category: FaqCategoryId) => {
    if (category !== selectedCategory) setOpenedItemId(undefined);
    setSelectedCategory(category);
  };

  useEffect(() => {
    if (showAll) firstExtraQuestion.current?.focus({ preventScroll: true });
  }, [showAll]);

  // 회전이나 분할 화면으로 목록 폭이 바뀌어도 현재 분류가 화면 밖에 남지 않도록 한다.
  useEffect(() => {
    const list = topics.current;
    if (!list) return;
    const alignCategory = () => {
      if (list.scrollWidth <= list.clientWidth) return;
      const chip = list.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!chip) return;
      list.scrollTo({
        left: chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2,
      });
    };
    alignCategory();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(alignCategory);
    observer.observe(list);
    return () => observer.disconnect();
  }, [selectedCategory]);

  const count = (
    <span role="status" className="shrink-0 text-sm tabular-nums text-black/55">
      <span className="sr-only">질문 </span>
      {filteredItems.length}개
    </span>
  );

  return (
    <div className="w-full px-5 pb-16 pt-5 text-[#171717] sm:px-8 lg:px-12 lg:pb-20 xl:pt-16">
      <section className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-baseline justify-between gap-2 xl:hidden">
          <h1 className="text-[clamp(22px,6.4vw,30px)] font-semibold tracking-[-0.055em]">
            무엇을 도와드릴까요?
          </h1>
          {count}
        </div>
        <div className="xl:grid xl:grid-cols-[1fr_360px] xl:items-end xl:gap-16 xl:border-b xl:border-black/15 xl:pb-14">
          <div className="hidden xl:block">
            <p className="mb-5 text-[13px] font-semibold tracking-[0.02em] text-black/45">
              도움말
            </p>
            {/* 바로 아래 목록 제목이 '무엇을 도와드릴까요?'라서 여기서는 화면 이름을 쓴다. */}
            <h1 className="max-w-3xl break-keep text-[clamp(2.4rem,5.6vw,4.6rem)] font-semibold leading-[1.14] tracking-[-0.045em]">
              자주 묻는
              <br />
              질문
            </h1>
            <p className="mt-7 text-base leading-7 text-black/60 sm:whitespace-nowrap sm:text-lg sm:leading-8">
              Invia 이용 중 궁금한 점을 빠르게 찾아보세요. 필요한 답변이 없다면
              언제든 문의를 남겨주세요.
            </p>
          </div>
          <form
            role="search"
            className={styles.search}
            onSubmit={event => {
              event.preventDefault();
              if (beforeComposition === null) input.current?.blur();
            }}
          >
            <Search
              className="size-5 shrink-0 text-black/55"
              aria-hidden="true"
            />
            <input
              ref={input}
              aria-label="FAQ 검색"
              type="search"
              value={searchQuery}
              onCompositionStart={() => setBeforeComposition(searchQuery)}
              onCompositionEnd={event => {
                setSearchQuery(event.currentTarget.value);
                setBeforeComposition(null);
                setOpenedItemId(undefined);
              }}
              onChange={event => {
                setSearchQuery(event.target.value);
                if (beforeComposition === null) setOpenedItemId(undefined);
              }}
              placeholder="궁금한 내용을 검색해 보세요"
              className="placeholder:text-black/45"
            />
            {searchQuery && (
              <button
                type="button"
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-black/60 motion-safe:animate-fade-in"
                aria-label="검색어 지우기"
                onClick={clearSearch}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </form>
        </div>

        <div className="grid min-w-0 pb-10 xl:grid-cols-[220px_1fr] xl:gap-16 xl:py-14">
          <aside className="min-w-0">
            <p className="mb-4 hidden text-[13px] font-semibold tracking-[0.02em] text-black/40 xl:block">
              주제
            </p>
            <div
              ref={topics}
              role="group"
              aria-label="질문 분류"
              className={`relative ${styles.topics}`}
            >
              {FAQ_CATEGORIES.map(category => (
                <button
                  key={category.id}
                  type="button"
                  aria-label={category.label}
                  aria-pressed={selectedCategory === category.id}
                  onClick={() => chooseCategory(category.id)}
                >
                  <span className="hidden sm:inline">{category.label}</span>
                  <span className="sm:hidden">{category.shortLabel}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="min-w-0 border-t border-black/15 xl:border-t-0">
            <div className="mb-3 hidden items-end justify-between border-b border-black pb-4 xl:flex">
              <h2 className="text-3xl font-semibold tracking-[-0.05em]">
                무엇을 도와드릴까요?
              </h2>
              {count}
            </div>

            {filteredItems.length > 0 ? (
              <div
                key={selectedCategory}
                className="motion-safe:animate-fade-in"
              >
                {visibleItems.map((item, index) => {
                  const isOpened = activeId === item.id;
                  const answerId = `${item.id}-answer`;
                  return (
                    <article key={item.id} className="border-b border-black/15">
                      <button
                        ref={
                          isOverview && index === FEATURED_FAQ.length
                            ? firstExtraQuestion
                            : undefined
                        }
                        type="button"
                        aria-expanded={isOpened}
                        aria-controls={answerId}
                        onClick={() =>
                          setOpenedItemId(isOpened ? null : item.id)
                        }
                        className="flex w-full cursor-pointer items-start gap-2 py-4 text-left sm:gap-7 sm:py-6"
                      >
                        <span
                          aria-hidden="true"
                          className="w-5 shrink-0 pt-1 text-xs font-semibold tabular-nums text-black/40"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="flex-1 break-keep text-base font-semibold leading-6 tracking-[-0.02em] sm:text-lg sm:leading-7">
                          {item.question}
                        </span>
                        <span
                          className={`relative flex size-6 shrink-0 items-center justify-center rounded-full border border-black/20 transition-colors motion-reduce:transition-none sm:size-7 ${isOpened ? 'bg-black text-white' : ''}`}
                        >
                          <Plus
                            aria-hidden="true"
                            className={`size-3.5 transition-transform duration-(--duration-accordion) motion-reduce:transition-none ${isOpened ? 'rotate-45' : ''}`}
                          />
                        </span>
                      </button>
                      <CollapsiblePanel id={answerId} open={isOpened}>
                        <div className="break-keep pb-5 pl-7 pr-1 text-[15px] leading-[1.8] text-black/70 sm:pb-7 sm:pl-12 sm:pr-16 sm:text-base">
                          {item.steps && (
                            <ol className="mb-3 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-black">
                              {item.steps.map(step => (
                                <li key={step}>{step}</li>
                              ))}
                            </ol>
                          )}
                          <p className="whitespace-pre-line">{item.answer}</p>
                          {item.next && (
                            <Link
                              href={item.next.href}
                              className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-black/5 px-4 text-sm font-semibold text-[#171717] transition-colors hover:bg-black/10"
                            >
                              {item.next.label}
                              <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </CollapsiblePanel>
                    </article>
                  );
                })}
                {isOverview && FAQ_ITEMS.length > FEATURED_FAQ.length && (
                  <button
                    type="button"
                    className="mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 text-sm font-semibold"
                    aria-expanded={showAll}
                    onClick={() => {
                      if (
                        showAll &&
                        !FEATURED_FAQ.some(item => item.id === activeId)
                      ) {
                        setOpenedItemId(null);
                      }
                      setShowAll(!showAll);
                    }}
                  >
                    {showAll
                      ? '접기'
                      : `질문 ${FAQ_ITEMS.length - FEATURED_FAQ.length}개 더 보기`}
                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className={showAll ? 'rotate-180' : ''}
                    />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center gap-4 border-b border-black/15 px-2 text-center motion-safe:animate-fade-in">
                <p className="break-keep text-lg font-semibold">
                  {matches.length
                    ? '다른 분류에 답변이 있어요.'
                    : '일치하는 질문이 없어요.'}
                </p>
                <button
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-black px-5 text-sm font-semibold text-white"
                  type="button"
                  onClick={() =>
                    matches.length ? chooseCategory('all') : clearSearch()
                  }
                >
                  {matches.length
                    ? `전체에서 ${matches.length}개 보기`
                    : '다시 검색하기'}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        <section className="mt-4 grid gap-7 rounded-[2rem] bg-[#171717] px-7 py-8 text-white sm:px-10 sm:py-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.02em] text-white/45">
              1:1 문의
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.06em] sm:text-4xl">
              찾는 답변이 없나요?
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/60 sm:text-base">
              문의를 남겨주시면 확인 후 답변드리겠습니다.
            </p>
          </div>

          <ContactEmailActions />
        </section>
      </section>
    </div>
  );
}

export default FaqContent;
