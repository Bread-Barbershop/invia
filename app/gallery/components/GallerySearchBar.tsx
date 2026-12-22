'use client';

import { Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import GalleryMood from './GalleryMood';
import { GALLERY_QUERY_PARAM } from './gallerySearchParams';
import GallerySearchReturn from './GallerySearchReturn';

/**
 * 갤러리 템플릿 검색 입력. 검색어는 주소(?q=)에 남겨
 * 분류를 바꾸거나 링크를 공유해도 같은 결과가 이어지게 한다.
 */
function GallerySearchBar() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get(GALLERY_QUERY_PARAM) ?? '';
  const [value, setValue] = useState(urlQuery);
  const [composing, setComposing] = useState(false);
  const currentParams = searchParams.toString();
  // 우리가 방금 주소에 밀어 넣은 검색어. 주소가 이 값으로 바뀐 것은 되돌리지 않는다.
  const pushedQuery = useRef<{ term: string; from: string } | null>(null);

  // 뒤로가기나 분류 이동처럼 주소의 검색어가 바뀌면 입력창도 따라간다.
  useEffect(() => {
    if (urlQuery === pushedQuery.current?.term) return;
    pushedQuery.current = null;
    setValue(urlQuery);
  }, [urlQuery]);

  const buildHref = (nextValue: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    const trimmed = nextValue.trim();
    if (trimmed) {
      nextParams.set(GALLERY_QUERY_PARAM, trimmed);
    } else {
      nextParams.delete(GALLERY_QUERY_PARAM);
    }
    const query = nextParams.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const replaceQuery = (nextValue: string) => {
    pushedQuery.current = { term: nextValue.trim(), from: currentParams };
    router.replace(buildHref(nextValue), { scroll: false });
  };

  useEffect(() => {
    if (
      composing ||
      value.trim() === urlQuery ||
      (pushedQuery.current?.term === value.trim() &&
        pushedQuery.current.from === currentParams)
    )
      return;

    const timer = setTimeout(() => replaceQuery(value), 300);
    return () => clearTimeout(timer);
    // replaceQuery는 현재 주소를 그대로 쓰므로, 주소 구성요소가 바뀔 때만 다시 건다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composing, value, urlQuery, pathname, currentParams]);

  const choose = (term: string) => {
    setComposing(false);
    setValue(term);
    replaceQuery(term);
  };

  return (
    <form
      role="search"
      tabIndex={-1}
      onSubmit={event => {
        event.preventDefault();
        if (composing) return;
        replaceQuery(value);
        event.currentTarget.querySelector('input')?.blur();
      }}
      className="relative flex h-11 w-full shrink-0 items-center gap-2 rounded-full bg-white px-4 shadow-edit has-[input:focus]:ring-2 has-[input:focus]:ring-[#1e5ca9] xl:h-12 xl:w-72 xl:px-5"
    >
      <Search
        size={16}
        className="shrink-0 text-neutral-400"
        aria-hidden="true"
      />
      <label htmlFor="gallery-search" className="sr-only">
        템플릿 검색
      </label>
      <input
        id="gallery-search"
        type="search"
        value={value}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
        onChange={event => setValue(event.target.value)}
        placeholder="이름·분위기로 찾기"
        className="min-w-0 w-full bg-transparent text-base text-[#111] outline-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => choose('')}
          className="flex size-11 -mx-2 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:text-neutral-700"
        >
          <X size={14} />
        </button>
      )}
      <GalleryMood
        category={searchParams.get('category') || 'all'}
        query={value}
        choose={choose}
      />
      <GallerySearchReturn />
    </form>
  );
}

export default GallerySearchBar;
